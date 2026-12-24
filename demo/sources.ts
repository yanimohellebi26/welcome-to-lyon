// Only the sources present in the snapshot are offered as filters.
import snapshot from '../data/snapshot.json';
import { sources as all } from '../lib/events/sources.ts';

const present = new Set(snapshot.events.map((e) => e.sourceId));
export const sources = all.filter((s) => present.has(s.id));
