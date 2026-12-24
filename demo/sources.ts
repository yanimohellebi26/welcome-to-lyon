// The public site names the sources present in its snapshot, and no other.
import snapshot from '../data/snapshot.json';

export const sources = snapshot.sources.map((s) => ({ ...s, enabled: true }));
