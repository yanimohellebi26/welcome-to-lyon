import {
  duplicateGroups,
  occurrenceKey,
  type DuplicateRecord,
} from './duplicates.ts';

export type MergeInput = {
  duplicateId: string;
  duplicateRevision: number;
  canonicalId: string;
  canonicalRevision: number;
  note: string;
  sameSession?: boolean;
};
const eventId = (value: unknown) =>
  typeof value === 'string' && /^[a-f0-9]{24}$/.test(value);
const revision = (value: unknown) =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
export function validMerge(value: unknown): value is MergeInput {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    eventId(v.duplicateId) &&
    eventId(v.canonicalId) &&
    v.duplicateId !== v.canonicalId &&
    revision(v.duplicateRevision) &&
    revision(v.canonicalRevision) &&
    typeof v.note === 'string' &&
    v.note.trim().length >= 10 &&
    v.note.length <= 1000
  );
}
/** Recheck current facts on the server: the form only proposes a pair. */
export function mergeProblem(
  pair: DuplicateRecord[],
  sameSession: boolean,
  now = new Date(),
) {
  const [group] = duplicateGroups(pair, now);
  if (group?.events.length !== 2)
    return 'These events are no longer a possible duplicate. Reload.';
  if (group.timing === 'different-times' && !sameSession)
    return 'Start times differ. Confirm that this is one session.';
  return null;
}
// One statement checks and writes, so two editors cannot build a chain or act on
// facts that changed after the comparison. Triggers write the audit entries.
export const insertMerge = `INSERT INTO event_merges (id,duplicate_id,canonical_id,note,created_at,created_by)
SELECT ?,d.id,c.id,?,?,? FROM events d JOIN events c ON c.id=?
WHERE d.id=? AND d.id!=c.id AND d.revision=? AND c.revision=?
AND d.publication='published' AND c.publication='published'
AND NOT EXISTS (SELECT 1 FROM event_merges m WHERE m.undone_at IS NULL
 AND (m.duplicate_id IN (d.id,c.id) OR m.canonical_id=d.id))`;
export const undoMerge = `UPDATE event_merges SET undone_at=?,undone_by=? WHERE id=? AND undone_at IS NULL`;

type MergedEvent = Pick<
  DuplicateRecord,
  'title' | 'start' | 'precision' | 'venue' | 'city' | 'sourceId'
> & { publication: string };
const eventJson = (alias: string) =>
  `json_object('title',${alias}.title,'start',${alias}.start,'precision',${alias}.precision,'venue',${alias}.venue,'city',${alias}.city,'sourceId',${alias}.source_id,'publication',${alias}.publication)`;
export type ActiveMergeRow = {
  id: string;
  duplicateId: string;
  canonicalId: string;
  note: string;
  createdAt: string;
  createdBy: string;
  duplicate: string;
  kept: string;
};
export const mergePageSize = 20;
export const activeMergesQuery = `SELECT m.id,m.duplicate_id AS duplicateId,m.canonical_id AS canonicalId,
m.note,m.created_at AS createdAt,m.created_by AS createdBy,
${eventJson('d')} AS duplicate,${eventJson('c')} AS kept
FROM event_merges m JOIN events d ON d.id=m.duplicate_id JOIN events c ON c.id=m.canonical_id
WHERE m.undone_at IS NULL ORDER BY m.created_at DESC,m.id LIMIT ${mergePageSize} OFFSET ?`;
/** A later collection or correction may separate two events merged earlier. */
export function activeMerge(row: ActiveMergeRow) {
  const duplicate = JSON.parse(row.duplicate) as MergedEvent;
  const kept = JSON.parse(row.kept) as MergedEvent;
  const key = occurrenceKey(duplicate)?.key;
  return {
    ...row,
    duplicate,
    kept,
    drifted: !key || key !== occurrenceKey(kept)?.key,
  };
}
