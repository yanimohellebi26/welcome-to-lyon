import { isSourceDue } from '@/lib/events/domain';
import { sources } from '@/lib/events/sources';
import { env } from 'cloudflare:workers';
import { runCollection } from '@/lib/events/repository';
export async function POST(request: Request) {
  const secret = (env as unknown as { COLLECTOR_SECRET?: string })
    .COLLECTOR_SECRET;
  if (!secret)
    return Response.json(
      { error: 'Collector authentication is not configured' },
      { status: 503 },
    );
  if (request.headers.get('authorization') !== `Bearer ${secret}`)
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const sourceId = new URL(request.url).searchParams.get('source') ?? undefined;
  if (sourceId && !sources.some((s) => s.id === sourceId && s.enabled))
    return Response.json(
      { error: 'Unknown or disabled source' },
      { status: 400 },
    );
  let browserBatch: unknown;
  if (sourceId === 'shotgun') {
    const body = await request.text();
    if (body.length > 2_000_000)
      return Response.json({ error: 'Batch too large' }, { status: 413 });
    try {
      browserBatch = JSON.parse(body);
    } catch {
      return Response.json(
        { error: 'Browser batch required' },
        { status: 400 },
      );
    }
  }
  return Response.json(
    {
      results: await runCollection(
        new URL(request.url).searchParams.get('force') === '1',
        sourceId,
        browserBatch,
      ),
    },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}

export async function GET(request: Request) {
  const secret = (env as unknown as { COLLECTOR_SECRET?: string })
    .COLLECTOR_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`)
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const lastRuns = await env.DB.prepare(
    'SELECT source_id,MAX(started_at) AS started_at FROM ingestion_runs GROUP BY source_id',
  ).all<{ source_id: string; started_at: string }>();
  return Response.json(
    {
      sources: sources
        .filter((s) => s.enabled)
        .map((s) => {
          const last = lastRuns.results.find((r) => r.source_id === s.id);
          return {
            id: s.id,
            cadenceHours: s.cadenceHours,
            transport: s.transport,
            due:
              !last || isSourceDue(s.cadenceHours, last.started_at, new Date()),
          };
        }),
    },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
