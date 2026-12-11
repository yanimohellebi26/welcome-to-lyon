export type Source = {
  id: string;
  name: string;
  url: string;
  cadenceHours: number;
  adapter:
    | 'jsonld'
    | 'tribe'
    | 'esn'
    | 'erasmus-place'
    | 'jsonld-links'
    | 'lyon2'
    | 'rayonne'
    | 'periscope';
  enabled: boolean;
  transport?: 'browser';
  imageHosts?: string[];
  maxPages?: number;
  detailPath?: string;
  maxDetails?: number;
  status: string;
  categories: string[];
};
export const sources: Source[] = [
  {
    id: 'periscope',
    name: 'Le Périscope',
    url: 'https://www.periscope-lyon.com/concerts/',
    cadenceHours: 24,
    adapter: 'periscope',
    detailPath: '/concerts/',
    maxDetails: 80,
    enabled: true,
    categories: ['music', 'culture'],
    status:
      'Public programme and detail pages. Only explicitly dated events at Le Péri or Grande Scène; unknown ticket tiers remain unknown. Publisher-hosted artwork references.',
  },
  {
    id: 'rayonne',
    name: 'La Rayonne',
    url: 'https://larayonne.org/agenda/',
    cadenceHours: 24,
    adapter: 'rayonne',
    detailPath: '/evenement/',
    maxDetails: 80,
    enabled: true,
    categories: ['culture', 'music', 'nightlife'],
    status:
      'Official event pages with explicit dates and venue postcodes. Offsite or ambiguous locations/ranges excluded; publisher artwork references.',
  },
  {
    id: 'lyon2-culture',
    name: 'Université Lyon 2 · Culture',
    url: 'https://www.univ-lyon2.fr/vie-des-campus/culture-lyon2/agenda',
    cadenceHours: 24,
    adapter: 'lyon2',
    enabled: true,
    categories: ['student', 'culture'],
    status:
      'Official student culture listing; explicit dates/ranges and one identified Lyon/Bron campus. Ambiguous multi-site programmes excluded.',
  },
  {
    id: 'marche-gare',
    name: 'Marché Gare',
    url: 'https://marchegare.fr/agenda',
    cadenceHours: 24,
    adapter: 'jsonld-links',
    detailPath: '/agenda/',
    maxDetails: 80,
    enabled: true,
    categories: ['music', 'culture'],
    status:
      'Official programme and individual Event structured data, including publisher artwork; prices remain unknown until ticket conditions are parsed.',
  },
  {
    id: 'crous',
    name: 'Crous Lyon',
    url: 'https://www.crous-lyon.fr/wp-json/tribe/events/v1/events?per_page=50',
    cadenceHours: 24,
    adapter: 'tribe',
    enabled: true,
    status:
      'Public calendar API, all-day precision retained; Saint-Étienne entries rejected',
    categories: ['student', 'culture'],
  },
  {
    id: 'ninkasi',
    maxPages: 60,
    name: 'Ninkasi',
    url: 'https://www.ninkasi.fr/agenda/',
    cadenceHours: 24,
    adapter: 'jsonld',
    enabled: true,
    status:
      'Structured facts and publisher-hosted event artwork references; bounded pagination; no copied descriptions',
    categories: ['music', 'nightlife', 'social'],
  },
  {
    id: 'ville-morte',
    name: 'Ville Morte',
    url: 'https://villemorte.fr/wp-json/tribe/events/v1/events?per_page=50',
    cadenceHours: 24,
    adapter: 'tribe',
    enabled: true,
    status: 'Public calendar API; validate each venue locality',
    categories: ['culture', 'music'],
  },
  {
    id: 'shotgun',
    name: 'Shotgun Lyon',
    transport: 'browser',
    imageHosts: ['res.cloudinary.com'],
    url: 'https://shotgun.live/fr/cities/lyon',
    cadenceHours: 24,
    adapter: 'jsonld',
    enabled: true,
    status:
      'Public pages rendered by isolated local Chrome; structured event facts and images. Direct server HTTP remains blocked. Requires browser CLI.',
    categories: ['nightlife', 'music'],
  },
  {
    id: 'lyon-campus',
    name: 'Lyon Campus',
    url: 'https://www.lyoncampus.com/sortir/agenda',
    cadenceHours: 24,
    adapter: 'jsonld',
    enabled: false,
    status:
      'Public HTML identified; reuse restrictions on legal page. Obtain permitted feed/permission before enabling bulk republication.',
    categories: ['student', 'sport', 'culture', 'support'],
  },
  {
    id: 'esn',
    imageHosts: ['app.assoconnect.com'],
    name: 'ESN CosmoLyon',
    url: 'https://www.esnlyon.org/page/2334789-nos-evenements',
    cadenceHours: 24,
    adapter: 'esn',
    enabled: true,
    status:
      'Public calendar POST endpoint discovered in official page; no member data imported',
    categories: ['student', 'social', 'trips'],
  },
  {
    id: 'visiter-lyon',
    name: 'Office du tourisme de Lyon',
    url: 'https://www.visiterlyon.com/sortir/l-agenda/tous-les-evenements',
    cadenceHours: 24,
    adapter: 'jsonld',
    enabled: false,
    status: 'Candidate: investigate licensed tourism feed and geography',
    categories: ['culture', 'sport', 'activities'],
  },
  {
    id: 'erasmus-place',
    name: 'Erasmus Place Lyon',
    url: 'https://erasmusplace.com/evenement-sitemap.xml',
    cadenceHours: 24,
    adapter: 'erasmus-place',
    enabled: true,
    status:
      'Public event and travel sitemaps; Lyon event venues or explicit Lyon trip departure, real destinations and images',
    categories: ['student', 'nightlife', 'trips'],
  },
  {
    id: 'sports-lyon',
    name: 'Office des sports de Lyon',
    url: 'https://oslyon.com/',
    cadenceHours: 168,
    adapter: 'jsonld',
    enabled: false,
    status: 'Candidate: find current event feed',
    categories: ['sport'],
  },
  {
    id: 'erasmus-party',
    name: 'Erasmus Party in Lyon',
    url: 'https://www.erasmuspartyinlyon.com/tickets',
    cadenceHours: 24,
    adapter: 'jsonld',
    enabled: false,
    status:
      'Official Wix ticket embed identified: Shotgun white-party-erasmus-international-students-loftclub-lyon. Linked event returns security checkpoint; dated metadata unavailable.',
    categories: ['student', 'nightlife'],
  },
];

// Student and international programmes are collected and presented first.
const studentPriority = ['esn', 'erasmus-place', 'crous', 'lyon2-culture'];
sources.sort(
  (a, b) =>
    (studentPriority.indexOf(a.id) < 0 ? 99 : studentPriority.indexOf(a.id)) -
    (studentPriority.indexOf(b.id) < 0 ? 99 : studentPriority.indexOf(b.id)),
);
