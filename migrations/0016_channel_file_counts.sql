ALTER TABLE `channels` ADD `file_count` integer NOT NULL DEFAULT 0;--> statement-breakpoint
ALTER TABLE `channels` ADD `public_file_count` integer NOT NULL DEFAULT 0;--> statement-breakpoint
UPDATE `channels` SET
	`file_count` = (
		SELECT count(*) FROM `files`
		WHERE `files`.`channel_id` = `channels`.`id`
			AND `files`.`key` != '.keep'
			AND `files`.`key` NOT LIKE '%/.keep'
	),
	`public_file_count` = (
		SELECT count(*) FROM `files`
		WHERE `files`.`channel_id` = `channels`.`id`
			AND `files`.`approval_status` = 'approved'
			AND `files`.`key` != '.keep'
			AND `files`.`key` NOT LIKE '%/.keep'
	);
