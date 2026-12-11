export type BrowserBudget = {
  consecutiveAccessFailures: number;
  failures: number;
};
export function recordBrowserOutcome(
  state: BrowserBudget,
  outcome: 'cached' | 'success' | 'access-failure' | 'failure',
) {
  if (outcome === 'success') state.consecutiveAccessFailures = 0;
  if (outcome === 'access-failure') state.consecutiveAccessFailures++;
  if (outcome === 'access-failure' || outcome === 'failure') state.failures++;
  return state.consecutiveAccessFailures >= 3 || state.failures >= 10;
}
