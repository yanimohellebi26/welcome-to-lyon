import { findEvent } from '@/lib/events/repository';
import { eventCalendar } from '@/lib/events/calendar';
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!/^[a-f0-9]{24}$/.test(id))
    return new Response('Not found', { status: 404 });
  const event = await findEvent(id);
  if (!event) return new Response('Not found', { status: 404 });
  return new Response(eventCalendar(event), {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `attachment; filename="lyon-${id}.ics"`,
      'Cache-Control': 'no-store',
    },
  });
}
