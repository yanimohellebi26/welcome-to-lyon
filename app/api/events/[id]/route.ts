import { findEvent } from '@/lib/events/repository';
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!/^[a-f0-9]{24}$/.test(id))
    return Response.json({ error: 'Not found' }, { status: 404 });
  try {
    const event = await findEvent(id);
    return event
      ? Response.json({ event }, { headers: { 'Cache-Control': 'no-store' } })
      : Response.json({ error: 'Not found' }, { status: 404 });
  } catch {
    return Response.json({ error: 'Unavailable' }, { status: 503 });
  }
}
