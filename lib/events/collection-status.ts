export function collectionStatus(result: {
  empty?: boolean;
  truncated: boolean;
  failedDetails?: string[];
}): 'success' | 'partial' | 'empty' {
  if (result.truncated || result.failedDetails?.length) return 'partial';
  return result.empty ? 'empty' : 'success';
}
