import { findEvent } from '@/lib/events/repository';
import { nextSession } from '@/lib/events/period';
import { eventCalendar } from '@/lib/events/calendar';
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!/^[a-f0-9]{24}$/.test(id))
    return new Response('Not found', { status: 404 });
  const found = await findEvent(id);
  const day = new URL(request.url).searchParams.get('day') ?? '';
  const event =
    found && /^\d{4}-\d{2}-\d{2}$/.test(day)
      ? (nextSession(found, day) ?? found)
      : found;
  if (!event) return new Response('Not found', { status: 404 });
  return new Response(eventCalendar(event), {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `attachment; filename="lyon-${id}.ics"`,
      'Cache-Control': 'no-store',
    },
  });
}
