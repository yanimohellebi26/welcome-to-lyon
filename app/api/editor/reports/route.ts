import { env } from 'cloudflare:workers';
import { getEditor } from '@/lib/editor/auth';
import { resolveReport } from '@/lib/editor/reports';
export async function POST(request: Request) {
  const editor = await getEditor();
  if (!editor || request.headers.get('origin') !== new URL(request.url).origin)
    return Response.json({ error: 'Editor access required' }, { status: 403 });
  if (!request.headers.get('content-type')?.startsWith('application/json'))
    return Response.json({ error: 'JSON required' }, { status: 415 });
  const body = await request.text();
  if (body.length > 1024)
    return Response.json({ error: 'Request too large' }, { status: 413 });
  let v;
  try {
    v = JSON.parse(body);
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 });
  }
  if (
    !v ||
    typeof v.id !== 'string' ||
    !/^[a-f0-9-]{36}$/.test(v.id) ||
    !['resolved', 'dismissed'].includes(v.status)
  )
    return Response.json({ error: 'Invalid resolution' }, { status: 400 });
  const result = await env.DB.prepare(resolveReport)
    .bind(v.status, new Date().toISOString(), editor.userId, v.id)
    .run();
  if (!result.meta.changes)
    return Response.json(
      { error: 'Report already reviewed or missing. Reload.' },
      { status: 409 },
    );
  return Response.json(
    { saved: true },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
