CREATE TABLE `editorial_audit` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`event_id` text NOT NULL,
	`actor` text NOT NULL,
	`at` text NOT NULL,
	`before` text NOT NULL,
	`after` text NOT NULL
);
--> statement-breakpoint
ALTER TABLE `events` ADD `manual_locked` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `events` ADD `review_pending` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `events` ADD `source_payload` text;--> statement-breakpoint
ALTER TABLE `events` ADD `revision` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `events` ADD `edited_by` text;--> statement-breakpoint
UPDATE events SET source_payload=payload;
--> statement-breakpoint
CREATE TRIGGER audit_editor_change AFTER UPDATE OF edited_by ON events
WHEN NEW.edited_by IS NOT NULL
BEGIN
 INSERT INTO editorial_audit(event_id,actor,at,before,after)
 VALUES(NEW.id,NEW.edited_by,NEW.last_changed,
 json_object('payload',json(OLD.payload),'publication',OLD.publication,'locked',OLD.manual_locked),
 json_object('payload',json(NEW.payload),'publication',NEW.publication,'locked',NEW.manual_locked));
END;
