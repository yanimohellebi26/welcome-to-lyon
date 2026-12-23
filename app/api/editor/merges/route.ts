import { env } from 'cloudflare:workers';
import { getEditor } from '@/lib/editor/auth';
import {
  duplicatePairQuery,
  type DuplicateRecord,
} from '@/lib/editor/duplicates';
import {
  insertMerge,
  mergeProblem,
  undoMerge,
  validMerge,
} from '@/lib/editor/merges';
const refuse = (error: string, status: number) =>
  Response.json({ error }, { status });
export async function POST(request: Request) {
  const editor = await getEditor();
  if (!editor || request.headers.get('origin') !== new URL(request.url).origin)
    return refuse('Editor access required', 403);
  if (!request.headers.get('content-type')?.startsWith('application/json'))
    return refuse('JSON required', 415);
  const body = await request.text();
  if (body.length > 4096) return refuse('Request too large', 413);
  let input: Record<string, unknown> | null;
  try {
    input = JSON.parse(body);
  } catch {
    return refuse('Invalid JSON', 400);
  }
  const now = new Date();
  if (input?.action === 'undo') {
    if (typeof input.id !== 'string' || !/^[a-f0-9-]{36}$/.test(input.id))
      return refuse('Invalid merge', 400);
    const undone = await env.DB.prepare(undoMerge)
      .bind(now.toISOString(), editor.userId, input.id)
      .run();
    if (!undone.meta.changes)
      return refuse('Merge already undone or missing. Reload.', 409);
    return Response.json(
      { saved: true },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  }
  if (input?.action !== 'merge' || !validMerge(input))
    return refuse('Choose two events and add a short verification note', 400);
  const pair = await env.DB.prepare(duplicatePairQuery)
    .bind(input.duplicateId, input.canonicalId)
    .all<DuplicateRecord>();
  const problem = mergeProblem(pair.results, input.sameSession === true, now);
  if (problem) return refuse(problem, 409);
  const id = crypto.randomUUID();
  const merged = await env.DB.prepare(insertMerge)
    .bind(
      id,
      input.note.trim(),
      now.toISOString(),
      editor.userId,
      input.canonicalId,
      input.duplicateId,
      input.duplicateRevision,
      input.canonicalRevision,
    )
    .run();
  if (!merged.meta.changes)
    return refuse(
      'An event changed, or other events are already merged into this duplicate. Reload and check.',
      409,
    );
  return Response.json(
    { saved: true, id },
    { status: 201, headers: { 'Cache-Control': 'no-store' } },
  );
}
