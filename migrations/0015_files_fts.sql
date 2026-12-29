CREATE VIRTUAL TABLE `files_fts` USING fts5(
	`file_id` UNINDEXED,
	`key`,
	`body`,
	tokenize = 'trigram'
);--> statement-breakpoint
INSERT INTO `files_fts` (`file_id`, `key`, `body`)
SELECT `id`, `key`, `body` FROM `files`
WHERE `key` != '.keep' AND `key` NOT LIKE '%/.keep';
