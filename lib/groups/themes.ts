type Text = { fr: string; en: string };
export type Meetup = {
  what: Text;
  /** ISO weekdays, Monday = 1. */
  days?: number[];
  dates?: string[];
  from?: string;
  to?: string;
  place?: string;
  address?: string;
  note?: Text;
};
export type Group = {
  id: string;
  name: string;
  theme: string;
  text: Text;
  /** null: the association does not say. */
  open: boolean | null;
  reserved?: Text;
  english?: Text;
  free?: boolean;
  feeEur?: number;
  link: string;
  checked: string;
  meetups: Meetup[];
};
export const themeLabels: Record<string, [string, string]> = {
  international: ['International students', 'Étudiants internationaux'],
  languages: ['Languages', 'Langues'],
  sport: ['Sport', 'Sport'],
  culture: ['Music, theatre, dance', 'Musique, théâtre, danse'],
  games: ['Games', 'Jeux'],
  tech: ['Tech', 'Tech'],
  volunteering: ['Volunteering', 'Bénévolat'],
  lgbt: ['LGBT+', 'LGBT+'],
};
