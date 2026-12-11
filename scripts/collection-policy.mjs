export const MAX_ATTEMPTS = 4;
export const RETRY_MS = 60 * 60 * 1000;
export function completed(result) {
  return ['success', 'empty'].includes(result?.status) &&
    !result.truncated && !result.failedDetails?.length;
}
export function due(entry, now = Date.now()) {
  return !completed(entry?.result) && (entry?.attempts ?? 0) < MAX_ATTEMPTS &&
    (!entry?.nextRetryAt || Date.parse(entry.nextRetryAt) <= now);
}
export function reportStatus(entries) {
  if (entries.every(e => completed(e.result))) return 'complete';
  return entries.some(e => !completed(e.result) && e.attempts < MAX_ATTEMPTS)
    ? 'retry-pending' : 'needs-attention';
}
