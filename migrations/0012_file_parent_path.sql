ALTER TABLE `files` ADD `parent_path` text NOT NULL DEFAULT '';--> statement-breakpoint
UPDATE `files` SET `parent_path` = COALESCE((
  WITH RECURSIVE split(rest, parent) AS (
    SELECT `key`, ''
    UNION ALL
    SELECT substr(rest, instr(rest, '/') + 1),
           CASE WHEN parent = '' THEN substr(rest, 1, instr(rest, '/') - 1)
                ELSE parent || '/' || substr(rest, 1, instr(rest, '/') - 1) END
    FROM split
    WHERE instr(rest, '/') > 0
  )
  SELECT parent FROM split WHERE instr(rest, '/') = 0
), '');--> statement-breakpoint
CREATE INDEX `files_channel_status_parent_idx` ON `files` (`channel_id`,`approval_status`,`parent_path`);--> statement-breakpoint
CREATE INDEX `files_user_space_parent_idx` ON `files` (`user_id`,`space_key`,`parent_path`);--> statement-breakpoint
CREATE INDEX `files_status_updated_idx` ON `files` (`approval_status`,`updated_at`);
