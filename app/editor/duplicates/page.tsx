import { EditorLink } from '@/components/editor/editor-link';
import { env } from 'cloudflare:workers';
import { getEditor } from '@/lib/editor/auth';
import {
  duplicateGroups,
  duplicateScanLimit,
  duplicateScanQuery,
  type DuplicateRecord,
} from '@/lib/editor/duplicates';
import {
  activeMerge,
  activeMergesQuery,
  mergePageSize,
  type ActiveMergeRow,
} from '@/lib/editor/merges';
import { MergeForm, UndoMerge } from '@/components/editor/merge-review';
import { safeUrl } from '@/lib/events/domain';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Possible duplicates · Editorial desk',
  robots: { index: false, follow: false },
};
const timingLabels = {
  'same-instant': 'Announced start times agree',
  'different-times': 'Start times differ — check for separate sessions',
  'time-unconfirmed': 'At least one source does not confirm a time',
};
const pageNumber = (value: string | string[] | undefined, pages: number) => {
  const requested = typeof value === 'string' ? Number(value) : 1;
  return Number.isSafeInteger(requested)
    ? Math.max(1, Math.min(pages, requested))
    : 1;
};
export default async function DuplicatePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (!(await getEditor()))
    return (
      <main className="editor-desk">
        <h1>Possible duplicates</h1>
        <p>Access is limited to configured editors.</p>
        <EditorLink href="/editor">Sign in at the editorial desk</EditorLink>
      </main>
    );
  const now = new Date();
  // Include yesterday in UTC to avoid discarding ongoing overnight events;
  // the domain check below makes the final Paris-day decision.
  const lowerDate = new Date(now.valueOf() - 86400000)
    .toISOString()
    .slice(0, 10);
  const records = await env.DB.prepare(duplicateScanQuery)
    .bind(lowerDate)
    .all<DuplicateRecord>();
  const truncated = records.results.length > duplicateScanLimit;
  const scanned = records.results.slice(0, duplicateScanLimit);
  const groups = duplicateGroups(scanned, now);
  const params = await searchParams;
  const pages = Math.max(1, Math.ceil(groups.length / 10));
  const page = pageNumber(params.page, pages);
  const mergeCount =
    (await env.DB.prepare(
      'SELECT COUNT(*) AS total FROM event_merges WHERE undone_at IS NULL',
    ).first<number>('total')) ?? 0;
  const mergePages = Math.max(1, Math.ceil(mergeCount / mergePageSize));
  const mergesPage = pageNumber(params.merges, mergePages);
  const merges = await env.DB.prepare(activeMergesQuery)
    .bind((mergesPage - 1) * mergePageSize)
    .all<ActiveMergeRow>();
  return (
    <main className="editor-desk duplicate-review">
      <EditorLink href="/editor">← Editorial desk</EditorLink>
      <h1>Possible duplicates</h1>
      <p>
        Same title, Paris calendar day, venue and city across different sources.
        Accents, punctuation and letter case are ignored. These are suggestions
        to verify: nothing is merged until you decide. A merge lists only the
        event you keep and sends links to the duplicate there. Both records stay
        stored, and you can undo the merge below.
      </p>
      <p>
        {groups.length} possible groups from {scanned.length} published records
        checked. Private records are excluded.
      </p>
      {truncated && (
        <p>
          Scan limited to {duplicateScanLimit} records. Later records have not
          been checked; this list is incomplete.
        </p>
      )}
      {!groups.length && (
        <p>
          No matches under these rules. Different titles, venue spellings or
          dates may still describe the same event.
        </p>
      )}
      {groups.slice((page - 1) * 10, page * 10).map((group) => (
        <section key={group.key} className="duplicate-group">
          <h2>
            {group.events[0].title} · {group.day}
          </h2>
          <p>
            {group.events[0].venue} · {group.events[0].city}
          </p>
          <p>
            <strong>{timingLabels[group.timing]}</strong>
          </p>
          <div className="duplicate-records">
            {group.events.map((event) => {
              const source = safeUrl(event.sourceUrl);
              return (
                <article className="editor-event" key={event.id}>
                  <h3>
                    {event.sourceId} · {event.title}
                  </h3>
                  <dl>
                    <dt>Start</dt>
                    <dd>
                      {event.start}
                      {event.precision === 'date' ? ' · Time unknown' : ''}
                    </dd>
                    <dt>End</dt>
                    <dd>{event.end ?? 'Unknown'}</dd>
                    <dt>Price</dt>
                    <dd>
                      {event.priceCents === null
                        ? 'Unknown'
                        : `${(event.priceCents / 100).toFixed(2)} ${event.currency ?? 'currency unspecified'}`}
                    </dd>
                    <dt>Status</dt>
                    <dd>{event.status}</dd>
                    <dt>Source observed</dt>
                    <dd>{event.fetchedAt}</dd>
                  </dl>
                  <p>
                    {source && (
                      <a
                        href={source}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Official reference
                      </a>
                    )}
                  </p>
                  <p>
                    <EditorLink href={`/editor?event=${event.id}`}>
                      Review this record
                    </EditorLink>{' '}
                    · <a href={`/en/events/${event.id}`}>Public detail</a>
                  </p>
                </article>
              );
            })}
          </div>
          <details>
            <summary>Merge two of these events</summary>
            <MergeForm events={group.events} />
          </details>
        </section>
      ))}
      {pages > 1 && (
        <nav aria-label="Duplicate review pages">
          {page > 1 && (
            <a
              href={`/editor/duplicates?page=${page - 1}&merges=${mergesPage}`}
            >
              Previous
            </a>
          )}{' '}
          <span>
            Page {page} of {pages}
          </span>{' '}
          {page < pages && (
            <a
              href={`/editor/duplicates?page=${page + 1}&merges=${mergesPage}`}
            >
              Next
            </a>
          )}
        </nav>
      )}
      <h2>Active merges ({mergeCount})</h2>
      {!mergeCount && <p>No merged events.</p>}
      {merges.results.map(activeMerge).map((merge) => (
        <section key={merge.id} className="editor-event merge-decision">
          <h3>{merge.kept.title}</h3>
          <dl>
            <dt>Kept</dt>
            <dd>
              {merge.kept.sourceId} · {merge.kept.start} ·{' '}
              <EditorLink href={`/editor?event=${merge.canonicalId}`}>
                Review the kept event
              </EditorLink>
            </dd>
            <dt>Merged duplicate</dt>
            <dd>
              {merge.duplicate.sourceId} · {merge.duplicate.start} ·{' '}
              <EditorLink href={`/editor?event=${merge.duplicateId}`}>
                Review the duplicate
              </EditorLink>
            </dd>
            <dt>Decision</dt>
            <dd>
              {merge.createdAt} · {merge.createdBy} · {merge.note}
            </dd>
          </dl>
          {merge.drifted && (
            <p>
              <strong>
                These events no longer match. Check them, and undo the merge if
                they are different events.
              </strong>
            </p>
          )}
          {merge.kept.publication !== 'published' && (
            <p>
              <strong>
                The kept event is not published, so neither event is public.
              </strong>
            </p>
          )}
          <UndoMerge id={merge.id} />
        </section>
      ))}
      {mergePages > 1 && (
        <nav aria-label="Active merge pages">
          {mergesPage > 1 && (
            <a
              href={`/editor/duplicates?page=${page}&merges=${mergesPage - 1}`}
            >
              Previous
            </a>
          )}{' '}
          <span>
            Page {mergesPage} of {mergePages}
          </span>{' '}
          {mergesPage < mergePages && (
            <a
              href={`/editor/duplicates?page=${page}&merges=${mergesPage + 1}`}
            >
              Next
            </a>
          )}
        </nav>
      )}
    </main>
  );
}
