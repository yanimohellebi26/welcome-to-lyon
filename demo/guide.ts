// Turns the open data of Lyon Night Guide into the records of this site.
import { createHash } from 'node:crypto';
import type { EventRecord } from '../lib/events/domain.ts';
import type { Group } from '../lib/groups/themes.ts';
import { parisInstant } from '../lib/events/erasmus-place.ts';
import { parisDay } from '../lib/events/period.ts';

type Session = { date: string; heure_debut?: string; heure_fin?: string };
type GuideEvent = Session & {
  id: string;
  titre: string;
  type: string;
  categories?: string[];
  prix_entree?: string;
  gratuit?: boolean;
  gratuit_etudiants?: boolean;
  lieu_nom?: string;
  adresse?: string;
  zone?: string;
  seances?: Session[];
  regulier?: unknown;
  du?: string;
  au?: string;
  source: string;
  url: string;
};
type GuideState = { sources: { id: string; lu_le: string }[] };
type Text = { fr: string; en: string };
type GuideGroup = {
  id: string;
  nom: string;
  theme: string;
  description: Text;
  ouvert_a_tous?: boolean | null;
  reserve?: Text;
  sans_francais?: Text;
  gratuit?: boolean;
  adhesion_eur?: number;
  site?: string | null;
  instagram?: string | null;
  source: string;
  verifie_le: string;
  rendez_vous?: {
    quoi: Text;
    jours?: number[];
    dates?: string[];
    semaines?: unknown;
    heure_debut?: string;
    heure_fin?: string;
    lieu?: string;
    adresse?: string;
    note?: Text;
  }[];
};

const nextDay = (day: string) =>
  new Date(Date.parse(day) + 86400000).toISOString().slice(0, 10);

function session({ date, heure_debut: from, heure_fin: to }: Session) {
  const start = (from && parisInstant(date, from)) || date;
  if (start === date) return { start, end: null };
  // An end earlier than the start is the following morning.
  const end = to ? parisInstant(to <= from! ? nextDay(date) : date, to) : null;
  return { start, end };
}

/** The commune at the end of the address, "Lyon" when it is one of its districts. */
function cityOf(zone = '', address = '') {
  if (/villeurbanne/i.test(`${zone} ${address}`)) return 'Villeurbanne';
  const city = /\b69\d{3}\s+(\D+)$/.exec(address)?.[1].trim();
  return !city || /^lyon/i.test(city) ? 'Lyon' : city;
}

const categoryOf: Record<string, string> = {
  concert: 'music',
  soiree: 'nightlife',
  culture: 'culture',
  sport: 'sport',
  etudiant: 'student',
  langues: 'languages',
  tech: 'activities',
};

function categoriesOf(e: GuideEvent) {
  const found = new Set(
    (e.categories ?? []).map((c) => categoryOf[c]).filter(Boolean),
  );
  if (e.regulier) found.add('social');
  if (found.has('languages')) found.add('social');
  if (!found.size) found.add('activities');
  return [...found];
}

export function guideEvents(
  events: GuideEvent[],
  state: GuideState,
  now: Date,
): EventRecord[] {
  const today = parisDay(now);
  const read = new Map(state.sources.map((s) => [s.id, s.lu_le]));
  const kept: EventRecord[] = [];
  for (const e of events) {
    // Shows for young children: not what a student is after.
    if (e.categories?.includes('famille')) continue;
    if (!e.url.startsWith('https://')) continue;
    const run = !e.seances?.length && e.du && e.au && e.du < e.au;
    const sessions = (e.seances?.length ? e.seances : [e])
      .filter((s) => s.date >= today)
      .map(session)
      .sort((a, b) => a.start.localeCompare(b.start));
    if (run ? e.au! < today : !sessions.length) continue;
    const address = e.adresse?.trim();
    kept.push({
      id: createHash('sha256').update(e.id).digest('hex').slice(0, 24),
      title: e.titre.trim(),
      start: run ? e.du! : sessions[0].start,
      end: run ? e.au! : sessions[0].end,
      precision: run || sessions[0].start.length === 10 ? 'date' : 'datetime',
      ...(!run && sessions.length > 1 ? { sessions } : {}),
      venue: e.lieu_nom?.trim() || address?.split(',')[0] || '',
      city: cityOf(e.zone, address),
      ...(address ? { address } : {}),
      sourceId: e.source,
      sourceUrl: e.url,
      categories: categoriesOf(e),
      priceCents: e.gratuit ? 0 : null,
      currency: e.gratuit ? 'EUR' : null,
      ...(!e.gratuit && e.prix_entree ? { priceText: e.prix_entree } : {}),
      ...(e.gratuit_etudiants ? { freeForStudents: true } : {}),
      status: 'scheduled',
      fetchedAt: `${read.get(e.source) ?? today}T12:00:00.000Z`,
    });
  }
  return kept.sort((a, b) => a.start.localeCompare(b.start));
}

const themes: Record<string, string> = {
  international: 'international',
  langues: 'languages',
  sport: 'sport',
  culture: 'culture',
  jeux: 'games',
  tech: 'tech',
  benevolat: 'volunteering',
  lgbt: 'lgbt',
};

export function guideGroups(groups: GuideGroup[]): Group[] {
  return groups
    .filter((g) => themes[g.theme])
    .map((g) => ({
      id: g.id,
      name: g.nom,
      theme: themes[g.theme],
      text: g.description,
      open: g.ouvert_a_tous ?? null,
      ...(g.reserve ? { reserved: g.reserve } : {}),
      ...(g.sans_francais ? { english: g.sans_francais } : {}),
      ...(g.gratuit ? { free: true } : {}),
      ...(g.adhesion_eur ? { feeEur: g.adhesion_eur } : {}),
      link:
        g.site ??
        (g.instagram ? `https://www.instagram.com/${g.instagram}/` : g.source),
      checked: g.verifie_le,
      meetups: (g.rendez_vous ?? []).map((r) => ({
        what: r.quoi,
        ...(r.jours ? { days: r.jours } : {}),
        ...(r.dates ? { dates: r.dates } : {}),
        ...(r.heure_debut ? { from: r.heure_debut } : {}),
        ...(r.heure_fin ? { to: r.heure_fin } : {}),
        ...(r.lieu ? { place: r.lieu } : {}),
        ...(r.adresse ? { address: r.adresse } : {}),
        ...(r.note ? { note: r.note } : {}),
      })),
    }));
}
