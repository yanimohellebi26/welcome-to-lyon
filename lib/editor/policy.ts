export function isEditor(
  userId: string | undefined,
  allowlist: string | undefined,
) {
  return (
    !!userId &&
    !!allowlist
      ?.split(',')
      .map((id) => id.trim())
      .filter(Boolean)
      .includes(userId)
  );
}
export function validEdit(input: Record<string, unknown>) {
  return (
    typeof input.id === 'string' &&
    /^[a-f0-9]{24}$/.test(input.id) &&
    typeof input.revision === 'number' &&
    Number.isSafeInteger(input.revision) &&
    input.revision >= 0 &&
    typeof input.title === 'string' &&
    input.title.trim().length > 0 &&
    input.title.length <= 250 &&
    typeof input.venue === 'string' &&
    input.venue.trim().length > 0 &&
    input.venue.length <= 250 &&
    ['draft', 'published', 'hidden'].includes(String(input.publication)) &&
    ['correct', 'restore'].includes(String(input.action))
  );
}
