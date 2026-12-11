import { EditorLink } from '@/components/editor/editor-link';
import { env } from 'cloudflare:workers';
import { getEditor } from '@/lib/editor/auth';
import {
  duplicateGroups,
  duplicateScanLimit,
  duplicateScanQuery,
  type DuplicateRecord,
} from '@/lib/editor/duplicates';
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
  const requested = typeof params.page === 'string' ? Number(params.page) : 1;
  const page = Number.isSafeInteger(requested)
    ? Math.max(1, Math.min(pages, requested))
    : 1;
  return (
    <main className="editor-desk duplicate-review">
      <EditorLink href="/editor">← Editorial desk</EditorLink>
      <h1>Possible duplicates</h1>
      <p>
        Same title, Paris calendar day, venue and city across different sources.
        Accents, punctuation and letter case are ignored. These are suggestions
        to verify; no records are merged or hidden here.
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
        </section>
      ))}
      {pages > 1 && (
        <nav aria-label="Duplicate review pages">
          {page > 1 && (
            <a href={`/editor/duplicates?page=${page - 1}`}>Previous</a>
          )}{' '}
          <span>
            Page {page} of {pages}
          </span>{' '}
          {page < pages && (
            <a href={`/editor/duplicates?page=${page + 1}`}>Next</a>
          )}
        </nav>
      )}
    </main>
  );
}
