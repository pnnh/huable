CREATE TABLE `directory_entries` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`space_key` text NOT NULL,
	`channel_id` text,
	`parent_path` text NOT NULL,
	`name` text NOT NULL,
	`path` text NOT NULL,
	`kind` text NOT NULL,
	`file_id` text,
	`mime_type` text NOT NULL,
	`approval_status` text NOT NULL,
	`public_visible` integer NOT NULL,
	`updated_at` integer NOT NULL
);--> statement-breakpoint
CREATE UNIQUE INDEX `directory_entries_user_space_path_unique` ON `directory_entries` (`user_id`,`space_key`,`path`);--> statement-breakpoint
CREATE INDEX `directory_entries_space_parent_idx` ON `directory_entries` (`user_id`,`space_key`,`parent_path`,`kind`,`name`);--> statement-breakpoint
CREATE INDEX `directory_entries_channel_public_parent_idx` ON `directory_entries` (`channel_id`,`public_visible`,`parent_path`,`kind`,`name`);--> statement-breakpoint
INSERT INTO `directory_entries` (
	`id`, `user_id`, `space_key`, `channel_id`, `parent_path`, `name`, `path`, `kind`, `file_id`, `mime_type`, `approval_status`, `public_visible`, `updated_at`
)
SELECT
	`id`,
	`user_id`,
	`space_key`,
	`channel_id`,
	`parent_path`,
	CASE WHEN instr(`key`, '/') = 0 THEN `key` ELSE substr(`key`, length(`parent_path`) + 2) END,
	`key`,
	'file',
	`id`,
	`mime_type`,
	`approval_status`,
	CASE WHEN `approval_status` = 'approved' THEN 1 ELSE 0 END,
	`updated_at`
FROM `files`
WHERE `key` != '.keep' AND `key` NOT LIKE '%/.keep';--> statement-breakpoint
INSERT INTO `directory_entries` (
	`id`, `user_id`, `space_key`, `channel_id`, `parent_path`, `name`, `path`, `kind`, `file_id`, `mime_type`, `approval_status`, `public_visible`, `updated_at`
)
SELECT
	'd' || lower(hex(randomblob(12))),
	walk.`user_id`,
	walk.`space_key`,
	walk.`channel_id`,
	CASE WHEN instr(walk.`dir_path`, '/') = 0 THEN '' ELSE substr(walk.`dir_path`, 1, length(walk.`dir_path`) - length(substr(walk.`dir_path`, instr(walk.`dir_path`, '/') + 1)) - 1) END,
	CASE WHEN instr(walk.`dir_path`, '/') = 0 THEN walk.`dir_path` ELSE substr(walk.`dir_path`, instr(walk.`dir_path`, '/') + 1) END,
	walk.`dir_path`,
	'directory',
	NULL,
	'directory',
	'',
	MAX(CASE WHEN walk.`approval_status` = 'approved' THEN 1 ELSE 0 END),
	MAX(walk.`updated_at`)
FROM (
	WITH RECURSIVE walk(`user_id`, `space_key`, `channel_id`, `dir_path`, `rest`, `updated_at`, `approval_status`) AS (
		SELECT `user_id`, `space_key`, `channel_id`, '', `key`, `updated_at`, `approval_status` FROM `files`
		UNION ALL
		SELECT
			`user_id`,
			`space_key`,
			`channel_id`,
			CASE WHEN `dir_path` = '' THEN substr(`rest`, 1, instr(`rest`, '/') - 1)
				 ELSE `dir_path` || '/' || substr(`rest`, 1, instr(`rest`, '/') - 1) END,
			substr(`rest`, instr(`rest`, '/') + 1),
			`updated_at`,
			`approval_status`
		FROM walk
		WHERE instr(`rest`, '/') > 0
	)
	SELECT * FROM walk WHERE `dir_path` != ''
) AS walk
GROUP BY walk.`user_id`, walk.`space_key`, walk.`dir_path`;
