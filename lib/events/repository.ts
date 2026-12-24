import { collectionStatus } from './collection-status';
import { normalizeShotgunBatch } from './shotgun';
import {
  eventPageQuery,
  eventByIdQuery,
  esnOccurrenceQuery,
} from './retrieval';
import { matchesPeriod, startingFirst } from './period';
import { eventUpsert } from './upsert';
import {
  reconcileOccurrences,
  sourceOccurrencesQuery,
  type StoredOccurrence,
} from './reconcile';
import { env } from 'cloudflare:workers';
import { sources } from './sources';
import { collectSource } from './collector';
import { matches, upcoming, isSourceDue, type EventRecord } from './domain';
export async function listEvents(
  q = '',
  category = '',
  free = false,
  source = '',
  period = '',
) {
  const matching: EventRecord[] = [];
  let cursorStart = '',
    cursorId = '';
  const now = new Date();
  while (true) {
    const result = await env.DB.prepare(eventPageQuery)
      .bind(source, source, cursorStart, cursorStart, cursorId)
      .all<{ id: string; start: string; payload: string }>();
    for (const row of result.results) {
      const e = JSON.parse(row.payload) as EventRecord;
      if (
        upcoming(e, now) &&
        matches(e, q, category, free) &&
        matchesPeriod(e, period)
      )
        matching.push(e);
    }
    if (result.results.length < 400) break;
    const last = result.results[result.results.length - 1];
    cursorStart = last.start;
    cursorId = last.id;
  }
  return startingFirst(matching, now);
}
export async function resolveEvent(id: string) {
  const row = await env.DB.prepare(eventByIdQuery)
    .bind(id)
    .first<{ payload: string; mergedInto: string | null }>();
  return row
    ? {
        event: { ...(JSON.parse(row.payload) as EventRecord), id },
        mergedInto: row.mergedInto,
      }
    : null;
}
// Keep the requested ID so saved lists and calendars stay consistent.
export async function findEvent(id: string) {
  return (await resolveEvent(id))?.event ?? null;
}
export async function runCollection(
  force = false,
  sourceId?: string,
  browserBatch?: unknown,
) {
  const results = [];
  for (const source of sources.filter(
    (s) => s.enabled && (!sourceId || s.id === sourceId),
  )) {
    const started = new Date().toISOString();
    const last = await env.DB.prepare(
      'SELECT started_at FROM ingestion_runs WHERE source_id = ? ORDER BY started_at DESC LIMIT 1',
    )
      .bind(source.id)
      .first<{ started_at: string }>();
    if (
      last &&
      !isSourceDue(source.cadenceHours, last.started_at, new Date(), force)
    ) {
      results.push({ source: source.id, status: 'not-due' });
      continue;
    }
    try {
      if (source.transport === 'browser' && !browserBatch) {
        results.push({ source: source.id, status: 'browser-required' });
        continue;
      }
      const collected =
        source.transport === 'browser'
          ? await normalizeShotgunBatch(browserBatch, source, started)
          : await collectSource(source, started);
      let status = collectionStatus(collected);
      if (source.id === 'esn') {
        for (const event of collected.events) {
          const existing = await env.DB.prepare(esnOccurrenceQuery)
            .bind(event.sourceUrl, event.start)
            .first<{ id: string }>();
          if (existing) event.id = existing.id;
        }
      }
      const stored = await env.DB.prepare(sourceOccurrencesQuery)
        .bind(source.id)
        .all<StoredOccurrence>();
      const reconciled = reconcileOccurrences(collected.events, stored.results);
      if (reconciled.issues.length) status = 'partial';
      const statements = reconciled.events.map((e) => {
        const payload = JSON.stringify(e);
        return env.DB.prepare(eventUpsert).bind(
          e.id,
          e.sourceId,
          e.sourceUrl,
          e.title,
          e.start,
          e.end,
          e.precision,
          e.venue,
          e.city,
          payload,
          started,
          started,
          started,
          payload,
        );
      });
      const message = JSON.stringify({
        raw: collected.rawCount,
        pages: collected.pages,
        truncated: collected.truncated,
        images: reconciled.events.filter((e) => e.image).length,
        reconciliation: {
          reused: reconciled.reused,
          issues: reconciled.issues,
        },
        excluded: 'excluded' in collected ? collected.excluded : [],
        failedDetails:
          'failedDetails' in collected ? collected.failedDetails : [],
      });
      statements.push(
        env.DB.prepare(
          'INSERT INTO ingestion_runs (id,source_id,started_at,finished_at,status,count,message) VALUES (?,?,?,?,?,?,?)',
        ).bind(
          crypto.randomUUID(),
          source.id,
          started,
          new Date().toISOString(),
          status,
          reconciled.events.length,
          message,
        ),
      );
      await env.DB.batch(statements);
      results.push({
        source: source.id,
        status,
        count: reconciled.events.length,
        ...JSON.parse(message),
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Collection failed';
      await env.DB.prepare(
        'INSERT INTO ingestion_runs (id,source_id,started_at,finished_at,status,count,message) VALUES (?,?,?,?,?,?,?)',
      )
        .bind(
          crypto.randomUUID(),
          source.id,
          started,
          new Date().toISOString(),
          'failed',
          0,
          message,
        )
        .run();
      results.push({ source: source.id, status: 'failed', message });
    }
  }
  return results;
}
