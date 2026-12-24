import type { EventRecord } from './domain.ts';
const escapeText = (s: string) =>
  s
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
const utc = (s: string) =>
  new Date(s)
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}Z$/, 'Z');
function fold(line: string) {
  const encoder = new TextEncoder();
  let length = 0;
  let out = '';
  for (const char of line) {
    const size = encoder.encode(char).length;
    if (length + size > 75) {
      out += '\r\n ';
      length = 1;
    }
    out += char;
    length += size;
  }
  return out;
}
export function eventCalendar(e: EventRecord, now = new Date()) {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Welcome to Lyon//Events//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${e.id}@welcome-to-lyon`,
    `DTSTAMP:${utc(now.toISOString())}`,
    `SUMMARY:${escapeText(e.title)}`,
    `LOCATION:${escapeText([e.venue, e.address ?? e.city].filter(Boolean).join(', '))}`,
    `URL:${e.sourceUrl}`,
    `DESCRIPTION:${escapeText('Source: ' + e.sourceUrl + (e.precision === 'date' ? '\nDate only; event hours are not confirmed.' : ''))}`,
  ];
  if (e.precision === 'date') {
    lines.push('DTSTART;VALUE=DATE:' + e.start.replaceAll('-', ''));
    const exclusive = new Date(
      Date.parse((e.end || e.start).slice(0, 10)) + 86400000,
    )
      .toISOString()
      .slice(0, 10);
    lines.push('DTEND;VALUE=DATE:' + exclusive.replaceAll('-', ''));
  } else {
    lines.push('DTSTART:' + utc(e.start));
    if (e.end) lines.push('DTEND:' + utc(e.end));
  }
  lines.push(
    'STATUS:' +
      (e.status === 'cancelled'
        ? 'CANCELLED'
        : e.status === 'postponed'
          ? 'TENTATIVE'
          : 'CONFIRMED'),
    'END:VEVENT',
    'END:VCALENDAR',
  );
  return lines.map(fold).join('\r\n') + '\r\n';
}
