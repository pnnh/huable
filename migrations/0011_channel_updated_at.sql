ALTER TABLE `channels` ADD `updated_at` integer NOT NULL DEFAULT 0;--> statement-breakpoint
UPDATE `channels` SET `updated_at` = `created_at`;
