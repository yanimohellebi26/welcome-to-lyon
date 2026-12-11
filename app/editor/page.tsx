import { EditorLink } from '@/components/editor/editor-link';
import { ReportReview } from '@/components/editor/report-review';
import Link from 'next/link';
import { env } from 'cloudflare:workers';
import { getEditor } from '@/lib/editor/auth';
import { chatGPTSignInPath, getChatGPTUser } from '@/app/chatgpt-auth';
import { sources } from '@/lib/events/sources';
import { EventReview } from '@/components/editor/event-review';
import type { EventRecord } from '@/lib/events/domain';
export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Editorial desk · Welcome to Lyon',
  robots: { index: false, follow: false },
};
type Run = {
  source_id: string;
  started_at: string;
  status: string;
  count: number;
  message: string | null;
};
type Row = {
  id: string;
  payload: string;
  source_payload: string | null;
  publication: string;
  revision: number;
  manual_locked: number;
  review_pending: number;
};
export default async function EditorPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const editor = await getEditor();
  if (!editor) {
    const user = await getChatGPTUser();
    return (
      <main className="editor-desk">
        <h1>Editorial desk</h1>
        <p>Access is limited to configured editors.</p>
        {!user && (
          <a href={chatGPTSignInPath('/editor')} target="_top">
            Sign in with ChatGPT
          </a>
        )}
        <p>
          <Link href="/en">Back to the agenda</Link>
        </p>
      </main>
    );
  }
  const params = await searchParams;
  const page = Math.max(1, Math.min(1000, Number(params.page) || 1)) | 0;
  const review = params.review === '1';
  const eventId =
    typeof params.event === 'string' && /^[a-f0-9]{24}$/.test(params.event)
      ? params.event
      : '';
  const where = eventId
    ? `WHERE id='${eventId}'`
    : review
      ? 'WHERE review_pending=1'
      : '';
  const [runs, rows, counts, audit, reports] = await Promise.all([
    env.DB.prepare(
      `SELECT source_id,started_at,status,count,message FROM ingestion_runs r WHERE id=(SELECT id FROM ingestion_runs WHERE source_id=r.source_id ORDER BY started_at DESC LIMIT 1)`,
    ).all<Run>(),
    env.DB.prepare(
      `SELECT id,payload,source_payload,publication,revision,manual_locked,review_pending FROM events ${where} ORDER BY review_pending DESC,start DESC LIMIT 20 OFFSET ?`,
    )
      .bind((page - 1) * 20)
      .all<Row>(),
    env.DB.prepare(
      `SELECT COUNT(*) AS total, unixepoch()*1000 AS now FROM events ${where}`,
    ).first<{
      total: number;
      now: number;
    }>(),
    env.DB.prepare(
      'SELECT event_id,actor,at,before,after FROM editorial_audit ORDER BY id DESC LIMIT 20',
    ).all<{
      event_id: string;
      actor: string;
      at: string;
      before: string;
      after: string;
    }>(),
    env.DB.prepare(
      "SELECT r.*,e.title FROM correction_reports r JOIN events e ON e.id=r.event_id ORDER BY CASE WHEN r.status='open' THEN 0 ELSE 1 END,r.created_at DESC LIMIT 50",
    ).all<{
      id: string;
      event_id: string;
      title: string;
      reason: string;
      details: string;
      created_at: string;
      status: string;
      resolved_at: string | null;
      resolved_by: string | null;
    }>(),
  ]);
  return (
    <main className="editor-desk">
      <Link href="/en">← Agenda</Link>
      <h1>Editorial desk</h1>
      <p>
        Signed in as {editor.displayName}. Corrections stay protected during
        collection. Hiding an event also removes its public detail, calendar and
        shared-plan entry.
      </p>
      <h2>Source health</h2>
      <p>
        Counts describe the last collection, including past events. An empty
        response is distinct from a failed request. Partial means that the page
        limit was reached or some details could not be collected.
      </p>
      <div className="editor-table">
        <table>
          <thead>
            <tr>
              <th>Source</th>
              <th>Schedule</th>
              <th>Last attempt</th>
              <th>Result</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {sources.map((source) => {
              const run = runs.results.find((r) => r.source_id === source.id);
              const stale =
                source.enabled &&
                (!run ||
                  (counts?.now ?? 0) - Date.parse(run.started_at) >
                    source.cadenceHours * 3600000 * 2);
              return (
                <tr key={source.id}>
                  <td>{source.name}</td>
                  <td>
                    {source.enabled
                      ? `${source.cadenceHours} hours`
                      : 'Disabled'}
                  </td>
                  <td>{run?.started_at ?? 'Never'}</td>
                  <td>
                    {run ? `${run.status} · ${run.count} events` : 'No run'}
                    {stale ? ' · Overdue' : ''}
                  </td>
                  <td aria-label="Collection notes">
                    <details>
                      <summary>Collection notes</summary>
                      <p>{source.status}</p>
                      <pre>{run?.message}</pre>
                    </details>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <h2>Visitor reports</h2>
      <p>
        Up to 50 reports, open first. Check the source and correct the event
        before marking a report resolved. Reports never change public facts
        automatically.
      </p>
      {!reports.results.length && <p>No reports yet.</p>}
      {reports.results.map((report) => (
        <section key={report.id} className="editor-event">
          <h3>{report.title}</h3>
          <p>
            {report.created_at} · {report.reason} · {report.status}
          </p>
          <p className="report-details">{report.details}</p>
          <p>
            <a href={`/editor?event=${report.event_id}`}>Review this event</a> ·{' '}
            <a href={`/en/events/${report.event_id}`}>Public detail</a>
          </p>
          {report.status === 'open' ? (
            <ReportReview id={report.id} />
          ) : (
            <p>
              {report.resolved_at} · {report.resolved_by}
            </p>
          )}
        </section>
      ))}
      <h2>Create an event</h2>
      <details>
        <summary>New verified event — private draft</summary>
        <EventReview
          create
          facts={{
            id: '',
            title: '',
            venue: '',
            city: 'Lyon',
            start: '',
            end: null,
            precision: 'date',
            categories: [],
            priceCents: null,
            currency: null,
            status: 'scheduled',
            sourceId: 'editorial',
            sourceUrl: '',
            fetchedAt: '',
          }}
          id=""
          revision={0}
          title=""
          venue=""
          publication="draft"
          locked
          pending={false}
        />
      </details>
      <h2>Event review</h2>
      <p>
        <EditorLink href="/editor/duplicates">
          Possible duplicates across sources
        </EditorLink>
      </p>
      <p>
        <Link href="/editor">All events</Link> ·{' '}
        <Link href="/editor?review=1">Source changes needing review</Link> ·{' '}
        {counts?.total ?? 0} matching events
      </p>
      <p>
        Save a correction to protect the event facts and editorial text. Compare
        the saved event with the latest source before restoring: restoration
        replaces the complete record and removes manual protection.
      </p>
      {rows.results.map((row) => {
        const event = JSON.parse(row.payload) as EventRecord;
        const source = JSON.parse(
          row.source_payload ?? row.payload,
        ) as EventRecord;
        return (
          <section key={row.id}>
            <h3>
              {event.start} · {event.sourceId} · FR{' '}
              {event.editorialText?.fr ? '✓' : '—'} / EN{' '}
              {event.editorialText?.en ? '✓' : '—'}
            </h3>
            <EventReview
              facts={event}
              id={row.id}
              revision={row.revision}
              title={event.title}
              venue={event.venue}
              publication={row.publication}
              locked={!!row.manual_locked}
              pending={!!row.review_pending}
              source={source}
            />
          </section>
        );
      })}
      <nav aria-label="Review pages">
        {page > 1 && (
          <a href={`/editor?page=${page - 1}&review=${review ? '1' : '0'}`}>
            Previous
          </a>
        )}{' '}
        <span>Page {page}</span>{' '}
        {page * 20 < (counts?.total ?? 0) && (
          <a href={`/editor?page=${page + 1}&review=${review ? '1' : '0'}`}>
            Next
          </a>
        )}
      </nav>
      <h2>Recent editorial history</h2>
      {audit.results.length === 0 ? (
        <p>No corrections yet.</p>
      ) : (
        audit.results.map((entry, index) => (
          <details key={index}>
            <summary>
              {entry.at} · {entry.event_id} · {entry.actor}
            </summary>
            <pre>
              Before: {entry.before}
              {'\n'}After: {entry.after}
            </pre>
          </details>
        ))
      )}
    </main>
  );
}
