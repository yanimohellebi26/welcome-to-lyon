import steps from '../../data/steps.json' with { type: 'json' };

type Text = { fr: string; en: string };
type List = { fr: string[]; en: string[] };
export const phases = ['before', 'week1', 'month1', 'later'] as const;
export type Phase = (typeof phases)[number];
export type Origin = 'eu' | 'non-eu';
export type Step = {
  id: string;
  when: Phase;
  who: 'all' | Origin;
  title: Text;
  summary: Text;
  deadline: Text | null;
  cost: Text | null;
  needs: List;
  steps: List;
  link: { label: string; url: string };
  source: { label: string; url: string };
  checked: string;
  /** Legal deadline counted from the day of arrival. */
  dueMonths?: number;
};
export type Profile = { origin: Origin | ''; arrival: string };
export const allSteps = steps as Step[];

export const phaseLabels: Record<Phase, [string, string]> = {
  before: ['Before you leave', 'Avant de partir'],
  week1: ['Your first week', 'La première semaine'],
  month1: ['Your first month', 'Le premier mois'],
  later: ['During the year', 'Pendant l’année'],
};

export function stepsFor(origin: Origin | '') {
  return allSteps.filter((s) => !origin || s.who === 'all' || s.who === origin);
}

const iso = (date: Date) => date.toISOString().slice(0, 10);
/** Same day some months later, or the last day of a shorter month. */
export function addMonths(day: string, months: number) {
  const date = new Date(day);
  const wanted = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + months + 1, 0);
  date.setUTCDate(Math.min(wanted, date.getUTCDate()));
  return iso(date);
}
const addDays = (day: string, n: number) =>
  iso(new Date(Date.parse(day) + n * 86400000));

export function dueDate(step: Step, arrival: string) {
  return step.dueMonths && arrival ? addMonths(arrival, step.dueMonths) : null;
}

/** First and last day of a phase, null when it has no bound. */
export function phaseDates(phase: Phase, arrival: string) {
  if (!arrival) return null;
  if (phase === 'before') return { from: null, to: addDays(arrival, -1) };
  if (phase === 'week1') return { from: arrival, to: addDays(arrival, 6) };
  if (phase === 'month1') return { from: arrival, to: addMonths(arrival, 1) };
  return { from: addMonths(arrival, 1), to: null };
}

export function currentPhase(arrival: string, today: string): Phase {
  if (!arrival || today < arrival) return 'before';
  if (today <= addDays(arrival, 6)) return 'week1';
  return today <= addMonths(arrival, 1) ? 'month1' : 'later';
}

/** What is left to do, the present phase first, then what was skipped, then the rest. */
export function nextSteps(profile: Profile, done: string[], today: string) {
  const now = phases.indexOf(currentPhase(profile.arrival, today));
  const rank = (s: Step) => {
    if (dueDate(s, profile.arrival) && today >= profile.arrival) return -1;
    const phase = phases.indexOf(s.when);
    return phase === now ? 0 : phase < now ? now - phase : 4 + phase;
  };
  return stepsFor(profile.origin)
    .filter((s) => !done.includes(s.id))
    .sort((a, b) => rank(a) - rank(b));
}
