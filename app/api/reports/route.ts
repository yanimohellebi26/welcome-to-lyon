import { env } from 'cloudflare:workers';
import { insertReport, validReport } from '@/lib/editor/reports';
export async function POST(request: Request) {
  if (request.headers.get('origin') !== new URL(request.url).origin)
    return Response.json({ error: 'Invalid origin' }, { status: 403 });
  if (!request.headers.get('content-type')?.startsWith('application/json'))
    return Response.json({ error: 'JSON required' }, { status: 415 });
  const body = await request.text();
  if (body.length > 8192)
    return Response.json({ error: 'Request too large' }, { status: 413 });
  let input: unknown;
  try {
    input = JSON.parse(body);
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 });
  }
  if (!validReport(input))
    return Response.json({ error: 'Invalid report' }, { status: 400 });
  const now = new Date();
  const result = await env.DB.prepare(insertReport)
    .bind(
      crypto.randomUUID(),
      input.reason,
      input.details.trim(),
      now.toISOString(),
      input.eventId,
      new Date(now.getTime() - 86400000).toISOString(),
      input.reason,
      input.details.trim(),
    )
    .run();
  if (!result.meta.changes)
    return Response.json(
      { error: 'Unavailable, already reported or daily limit reached' },
      { status: 409 },
    );
  return Response.json(
    { received: true },
    { status: 201, headers: { 'Cache-Control': 'no-store' } },
  );
}
