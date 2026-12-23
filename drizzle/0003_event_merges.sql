CREATE TABLE `event_merges` (
	`id` text PRIMARY KEY NOT NULL,
	`duplicate_id` text NOT NULL,
	`canonical_id` text NOT NULL,
	`note` text NOT NULL,
	`created_at` text NOT NULL,
	`created_by` text NOT NULL,
	`undone_at` text,
	`undone_by` text,
	FOREIGN KEY (`duplicate_id`) REFERENCES `events`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`canonical_id`) REFERENCES `events`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_merges_active_duplicate` ON `event_merges` (`duplicate_id`) WHERE undone_at IS NULL;--> statement-breakpoint
CREATE INDEX `idx_merges_canonical` ON `event_merges` (`canonical_id`);
--> statement-breakpoint
CREATE TRIGGER audit_event_merge AFTER INSERT ON event_merges
BEGIN
 INSERT INTO editorial_audit(event_id,actor,at,before,after)
 VALUES(NEW.duplicate_id,NEW.created_by,NEW.created_at,
 json_object('mergedInto',NULL),
 json_object('mergedInto',NEW.canonical_id,'merge',NEW.id,'note',NEW.note));
END;
--> statement-breakpoint
CREATE TRIGGER audit_event_merge_undo AFTER UPDATE OF undone_at ON event_merges
WHEN OLD.undone_at IS NULL AND NEW.undone_at IS NOT NULL
BEGIN
 INSERT INTO editorial_audit(event_id,actor,at,before,after)
 VALUES(NEW.duplicate_id,NEW.undone_by,NEW.undone_at,
 json_object('mergedInto',NEW.canonical_id,'merge',NEW.id),
 json_object('mergedInto',NULL,'merge',NEW.id));
END;
