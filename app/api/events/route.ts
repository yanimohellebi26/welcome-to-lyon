import { periods, type Period } from '@/lib/events/period';
import { sources } from '@/lib/events/sources';
import { listEvents } from '@/lib/events/repository';
export async function GET(request: Request) {
  const p = new URL(request.url).searchParams;
  const q = p.get('q') || '';
  const period = p.get('period') || '';
  const source = p.get('source') || '';
  const category = p.get('category') || '';
  const page = Number(p.get('page') || 1);
  if (
    q.length > 100 ||
    !periods.includes(period as Period) ||
    (source !== '' && !sources.some((s) => s.id === source)) ||
    ![
      '',
      'trips',
      'nightlife',
      'music',
      'culture',
      'student',
      'sport',
      'social',
      'activities',
    ].includes(category) ||
    !Number.isInteger(page) ||
    page < 1 ||
    page > 100 ||
    !['0', '1', null].includes(p.get('free'))
  )
    return Response.json({ error: 'Invalid filters' }, { status: 400 });
  try {
    const events = await listEvents(
      q,
      category,
      p.get('free') === '1',
      source,
      period,
    );
    return Response.json(
      {
        events: events.slice((page - 1) * 24, page * 24),
        total: events.length,
        page,
      },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch {
    return Response.json(
      { error: 'Event catalogue temporarily unavailable' },
      { status: 503 },
    );
  }
}
