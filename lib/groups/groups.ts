import groups from '../../data/groups.json' with { type: 'json' };
import type { Group } from './themes.ts';

export const allGroups = groups as Group[];
/** Open meet-ups of a weekday, the earliest first; those without an hour come last. */
export function meetupsOn(day: number, list = allGroups) {
  return list
    .filter((g) => g.open !== false)
    .flatMap((g) =>
      g.meetups
        .filter((m) => m.days?.includes(day))
        .map((meetup) => ({ group: g, meetup })),
    )
    .sort((a, b) =>
      (a.meetup.from ?? '99').localeCompare(b.meetup.from ?? '99'),
    );
}
