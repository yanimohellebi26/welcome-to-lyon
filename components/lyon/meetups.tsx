import type { Group, Meetup } from '@/lib/groups/themes';
export function MeetupList({
  items,
  locale,
}: {
  items: { group: Group; meetup: Meetup }[];
  locale: string;
}) {
  const fr = locale === 'fr';
  const lang = fr ? 'fr' : 'en';
  return (
    <ul className="meetup-list">
      {items.map(({ group, meetup }) => (
        <li key={`${group.id}-${meetup.what.en}-${meetup.from}`}>
          <span className="event-time">
            {meetup.from ?? (
              <small>
                {meetup.note?.[lang] ??
                  (fr ? 'heure à vérifier' : 'check the time')}
              </small>
            )}
          </span>
          <span className="event-what">
            <a href={group.link}>{meetup.what[lang]}</a>
            <span className="event-where">
              {[group.name, meetup.place].filter(Boolean).join(', ')}
            </span>
            {meetup.from && meetup.note && (
              <span className="event-where">{meetup.note[lang]}</span>
            )}
          </span>
          {group.english && (
            <span className="event-side">
              <strong data-free>{group.english[lang]}</strong>
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
