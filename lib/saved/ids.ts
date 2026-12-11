export const maxSaved = 100;
export function validIds(input: unknown): string[] {
  return Array.isArray(input)
    ? [
        ...new Set(
          input.filter(
            (id): id is string =>
              typeof id === 'string' && /^[a-f0-9]{24}$/.test(id),
          ),
        ),
      ].slice(0, maxSaved)
    : [];
}
export function parsePlan(value: string): string[] | null {
  if (value.length > 1249) return null;
  const parts = value.split(',');
  if (parts.length > 50 || parts.some((id) => !/^[a-f0-9]{24}$/.test(id)))
    return null;
  return [...new Set(parts)];
}
