ALTER TABLE `sessions` ADD `token_hash` text;--> statement-breakpoint
CREATE UNIQUE INDEX `sessions_token_hash_unique` ON `sessions` (`token_hash`);