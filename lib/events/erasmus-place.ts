const months = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
];
function plain(s: string) {
  return s
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}
export function parisInstant(day: string, time: string): string | null {
  if (!/^\d{2}:\d{2}$/.test(time)) return null;
  const wall = Date.parse(`${day}T${time}:00Z`);
  if (!Number.isFinite(wall)) return null;
  const matches: string[] = [];
  for (const offset of [1, 2]) {
    const d = new Date(wall - offset * 3600000);
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Europe/Paris',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(d);
    const get = (type: string) => parts.find((p) => p.type === type)?.value;
    if (
      `${get('year')}-${get('month')}-${get('day')}` === day &&
      `${get('hour')}:${get('minute')}` === time
    )
      matches.push(d.toISOString());
  }
  return matches.length === 1 ? matches[0] : null;
}
export function parseErasmusPlace(html: string, url: string) {
  const heading = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  const text = plain(html);
  const facts = text.match(
    /Où\s*:\s*(.*?)\s+Date\s*:\s*(?:\p{L}+\s+)?(\d{1,2})\s+(\p{L}+)\s+(\d{4})\s+Horaire\s*:\s*(\d{2}:\d{2})(?:\s+Horaire de fin\s*:\s*(\d{2}:\d{2}))?/u,
  );
  if (!heading || !facts) return null;
  const month = months.indexOf(facts[3].toLowerCase()) + 1;
  if (!month) return null;
  const day = `${facts[4]}-${String(month).padStart(2, '0')}-${facts[2].padStart(2, '0')}`;
  const venue = facts[1];
  const city = /\bLyon\b/i.test(venue)
    ? 'Lyon'
    : /\bVilleurbanne\b/i.test(venue)
      ? 'Villeurbanne'
      : '';
  if (!city) return null;
  const start = parisInstant(day, facts[5]);
  let end: string | null = null;
  if (start && facts[6]) {
    const endDay =
      facts[6] < facts[5]
        ? new Date(Date.parse(day) + 86400000).toISOString().slice(0, 10)
        : day;
    end = parisInstant(endDay, facts[6]);
  }
  const following = html.slice(
    (heading.index || 0) + heading[0].length,
    (heading.index || 0) + heading[0].length + 1200,
  );
  const theme = following
    .match(
      /<div class="elementor-widget-container">\s*([^<]{1,100})<\/div>/,
    )?.[1]
    ?.trim();
  return {
    name: plain(heading[1]) + (theme ? ` — ${plain(theme)}` : ''),
    url,
    startDate: start || day,
    endDate: end,
    location: { name: venue, address: { addressLocality: city } },
  };
}

export function parseErasmusTrip(html: string, url: string) {
  if (!/^\/region\/lyon\/voyages\/[^/]+\/$/.test(new URL(url).pathname))
    return null;
  const heading = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  const text = plain(html);
  // This is a departure-from-Lyon programme, not merely a Lyon category URL.
  if (!heading || !/Départ de Lyon/i.test(text)) return null;
  const date = (label: string) => {
    const m = text.match(
      new RegExp(
        label + '\\s*:\\s*(?:\\p{L}+\\s+)?(\\d{1,2})\\s+(\\p{L}+)\\s+(\\d{4})',
        'u',
      ),
    );
    if (!m) return null;
    const month = months.indexOf(m[2].toLowerCase()) + 1;
    return month
      ? `${m[3]}-${String(month).padStart(2, '0')}-${m[1].padStart(2, '0')}`
      : null;
  };
  const startDay = date('Date de départ'),
    endDay = date('Date de retour');
  if (!startDay || !endDay || endDay < startDay) return null;
  const startTime = text.match(/Heure de départ\s*:\s*(\d{2}:\d{2})/)?.[1];
  const endTime = text.match(/Heure de retour\s*:\s*(\d{2}:\d{2})/)?.[1];
  const departure = text.match(
    /Lieu de départ et de retour\s*:\s*(.*?)\s+Prix membre\s*:/,
  )?.[1];
  const following = html.slice(
    (heading.index ?? 0) + heading[0].length,
    (heading.index ?? 0) + heading[0].length + 1600,
  );
  const destination = following
    .match(
      /<div class="elementor-widget-container">\s*([^<]{1,150})<\/div>/,
    )?.[1]
    ?.trim();
  if (!destination || !departure) return null;
  const start = startTime ? parisInstant(startDay, startTime) : null;
  const end = endTime ? parisInstant(endDay, endTime) : null;
  return {
    name: plain(heading[1]),
    url,
    trip: true,
    startDate: start && end ? start : startDay,
    endDate: start && end ? end : endDay,
    destination: /notre|pr[ée]f[ée]r[ée]|inoubliable|unique|aventure/i.test(
      destination,
    )
      ? (plain(heading[1]).match(/(?:à|au|sur la|en)\s+(.+)$/i)?.[1] ?? null)
      : plain(destination),
    departureLocation: `${departure} · Lyon`,
    location: {
      name: plain(destination),
      address: { addressLocality: plain(destination) },
    },
  };
}
