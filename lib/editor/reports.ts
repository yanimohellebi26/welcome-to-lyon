export const reportReasons = [
  'date',
  'venue',
  'price',
  'cancelled',
  'other',
] as const;
export function validReport(
  value: unknown,
): value is { eventId: string; reason: string; details: string } {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.eventId === 'string' &&
    /^[a-f0-9]{24}$/.test(v.eventId) &&
    typeof v.reason === 'string' &&
    (reportReasons as readonly string[]).includes(v.reason) &&
    typeof v.details === 'string' &&
    v.details.trim().length >= 10 &&
    v.details.length <= 1500
  );
}
// A single atomic insert bounds anonymous submissions without storing visitor identities.
export const insertReport = `INSERT INTO correction_reports (id,event_id,reason,details,created_at)
SELECT ?,id,?,?,? FROM events WHERE id=? AND publication='published'
AND (SELECT count(*) FROM correction_reports WHERE event_id=events.id AND created_at>=?)<10
AND NOT EXISTS (SELECT 1 FROM correction_reports WHERE event_id=events.id AND reason=? AND details=? AND status='open')`;
export const resolveReport = `UPDATE correction_reports SET status=?,resolved_at=?,resolved_by=? WHERE id=? AND status='open'`;
