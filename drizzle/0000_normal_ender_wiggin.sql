CREATE TABLE `events` (
	`id` text PRIMARY KEY NOT NULL,
	`source_id` text NOT NULL,
	`source_url` text NOT NULL,
	`title` text NOT NULL,
	`start` text NOT NULL,
	`end` text,
	`precision` text NOT NULL,
	`venue` text NOT NULL,
	`city` text NOT NULL,
	`payload` text NOT NULL,
	`publication` text DEFAULT 'published' NOT NULL,
	`first_collected` text NOT NULL,
	`last_fetched` text NOT NULL,
	`last_changed` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_events_publication_start` ON `events` (`publication`,`start`);--> statement-breakpoint
CREATE INDEX `idx_events_source` ON `events` (`source_id`);--> statement-breakpoint
CREATE TABLE `ingestion_runs` (
	`id` text PRIMARY KEY NOT NULL,
	`source_id` text NOT NULL,
	`started_at` text NOT NULL,
	`finished_at` text NOT NULL,
	`status` text NOT NULL,
	`count` integer NOT NULL,
	`message` text
);
--> statement-breakpoint
CREATE INDEX `idx_runs_source_started` ON `ingestion_runs` (`source_id`,`started_at`);