import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core';
export const events = sqliteTable(
  'events',
  {
    id: text('id').primaryKey(),
    sourceId: text('source_id').notNull(),
    sourceUrl: text('source_url').notNull(),
    title: text('title').notNull(),
    start: text('start').notNull(),
    end: text('end'),
    precision: text('precision').notNull(),
    venue: text('venue').notNull(),
    city: text('city').notNull(),
    payload: text('payload').notNull(),
    publication: text('publication').notNull().default('published'),
    manualLocked: integer('manual_locked').notNull().default(0),
    reviewPending: integer('review_pending').notNull().default(0),
    sourcePayload: text('source_payload'),
    revision: integer('revision').notNull().default(0),
    editedBy: text('edited_by'),
    firstCollected: text('first_collected').notNull(),
    lastFetched: text('last_fetched').notNull(),
    lastChanged: text('last_changed').notNull(),
  },
  (t) => [
    index('idx_events_publication_start').on(t.publication, t.start),
    index('idx_events_source').on(t.sourceId),
  ],
);
export const ingestionRuns = sqliteTable(
  'ingestion_runs',
  {
    id: text('id').primaryKey(),
    sourceId: text('source_id').notNull(),
    startedAt: text('started_at').notNull(),
    finishedAt: text('finished_at').notNull(),
    status: text('status').notNull(),
    count: integer('count').notNull(),
    message: text('message'),
  },
  (t) => [index('idx_runs_source_started').on(t.sourceId, t.startedAt)],
);

export const editorialAudit = sqliteTable('editorial_audit', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  eventId: text('event_id').notNull(),
  actor: text('actor').notNull(),
  at: text('at').notNull(),
  before: text('before').notNull(),
  after: text('after').notNull(),
});

export const correctionReports = sqliteTable(
  'correction_reports',
  {
    id: text('id').primaryKey(),
    eventId: text('event_id')
      .notNull()
      .references(() => events.id),
    reason: text('reason').notNull(),
    details: text('details').notNull(),
    createdAt: text('created_at').notNull(),
    status: text('status').notNull().default('open'),
    resolvedAt: text('resolved_at'),
    resolvedBy: text('resolved_by'),
  },
  (t) => [
    index('idx_reports_status_created').on(t.status, t.createdAt),
    index('idx_reports_event_created').on(t.eventId, t.createdAt),
  ],
);
