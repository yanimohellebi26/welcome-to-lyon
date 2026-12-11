import {
  newEditorialEvent,
  insertEditorialDraft,
  insertCreationAudit,
} from '@/lib/editor/create';
import { env } from 'cloudflare:workers';
import { getEditor } from '@/lib/editor/auth';
import { correctedEvent, editorialUpdate } from '@/lib/editor/correction';
import { validEdit } from '@/lib/editor/policy';
import type { EventRecord } from '@/lib/events/domain';
export async function POST(request: Request) {
  const editor = await getEditor();
  if (!editor)
    return Response.json({ error: 'Editor access required' }, { status: 403 });
  if (request.headers.get('origin') !== new URL(request.url).origin)
    return Response.json({ error: 'Invalid origin' }, { status: 403 });
  if (!request.headers.get('content-type')?.startsWith('application/json'))
    return Response.json({ error: 'JSON required' }, { status: 415 });
  const body = await request.text();
  if (body.length > 16000)
    return Response.json({ error: 'Request too large' }, { status: 413 });
  let input: Record<string, unknown>;
  try {
    input = JSON.parse(body);
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 });
  }
  if (input && input.action === 'create') {
    let created: EventRecord;
    try {
      created = await newEditorialEvent(input);
    } catch (error) {
      return Response.json(
        { error: error instanceof Error ? error.message : 'Invalid draft' },
        { status: 400 },
      );
    }
    const existing = await env.DB.prepare('SELECT id FROM events WHERE id=?')
      .bind(created.id)
      .first();
    if (existing)
      return Response.json(
        { error: 'This draft already exists', id: created.id },
        { status: 409 },
      );
    const payload = JSON.stringify(created);
    try {
      await env.DB.batch([
        env.DB.prepare(insertEditorialDraft).bind(
          created.id,
          created.sourceId,
          created.sourceUrl,
          created.title,
          created.start,
          created.end,
          created.precision,
          created.venue,
          created.city,
          payload,
          created.fetchedAt,
          created.fetchedAt,
          created.fetchedAt,
          editor.userId,
        ),
        env.DB.prepare(insertCreationAudit).bind(
          created.id,
          editor.userId,
          created.fetchedAt,
          payload,
        ),
      ]);
    } catch (error) {
      if (
        error instanceof Error &&
        /UNIQUE constraint failed: events.id/.test(error.message)
      )
        return Response.json(
          { error: 'This draft already exists', id: created.id },
          { status: 409 },
        );
      throw error;
    }
    return Response.json(
      { saved: true, id: created.id, publication: 'draft' },
      { status: 201, headers: { 'Cache-Control': 'no-store' } },
    );
  }
  if (!input || !validEdit(input))
    return Response.json({ error: 'Invalid correction' }, { status: 400 });
  const row = await env.DB.prepare(
    'SELECT payload,source_payload FROM events WHERE id=?',
  )
    .bind(input.id)
    .first<{ payload: string; source_payload: string | null }>();
  if (!row) return Response.json({ error: 'Event not found' }, { status: 404 });
  const restore = input.action === 'restore';
  let event: EventRecord = JSON.parse(
    restore ? (row.source_payload ?? row.payload) : row.payload,
  );
  if (restore && event.sourceId === 'editorial')
    return Response.json(
      {
        error: 'Manually created events have no collector snapshot to restore',
      },
      { status: 400 },
    );
  if (!restore) {
    try {
      event = correctedEvent(event, input);
    } catch (error) {
      return Response.json(
        { error: error instanceof Error ? error.message : 'Invalid facts' },
        { status: 400 },
      );
    }
  }
  const result = await env.DB.prepare(editorialUpdate)
    .bind(
      event.title,
      event.venue,
      event.city,
      event.start,
      event.end,
      event.precision,
      JSON.stringify(event),
      input.publication,
      restore ? 0 : 1,
      editor.userId,
      new Date().toISOString(),
      input.id,
      input.revision,
    )
    .run();
  if (!result.meta.changes)
    return Response.json(
      { error: 'This event changed. Reload before saving.' },
      { status: 409 },
    );
  return Response.json(
    { saved: true },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
