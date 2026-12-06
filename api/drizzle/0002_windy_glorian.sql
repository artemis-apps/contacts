ALTER TABLE `contacts` ADD `prefix` text;--> statement-breakpoint
ALTER TABLE `contacts` ADD `middle_name` text;--> statement-breakpoint
ALTER TABLE `contacts` ADD `suffix` text;--> statement-breakpoint
ALTER TABLE `contacts` ADD `nickname` text;--> statement-breakpoint
ALTER TABLE `contacts` ADD `phonetic_first_name` text;--> statement-breakpoint
ALTER TABLE `contacts` ADD `phonetic_middle_name` text;--> statement-breakpoint
ALTER TABLE `contacts` ADD `phonetic_last_name` text;--> statement-breakpoint
ALTER TABLE `contacts` ADD `emails` text DEFAULT '[]' NOT NULL;--> statement-breakpoint
ALTER TABLE `contacts` ADD `phones` text DEFAULT '[]' NOT NULL;--> statement-breakpoint
ALTER TABLE `contacts` ADD `addresses` text DEFAULT '[]' NOT NULL;--> statement-breakpoint
ALTER TABLE `contacts` ADD `department` text;--> statement-breakpoint
ALTER TABLE `contacts` ADD `job_title` text;--> statement-breakpoint
ALTER TABLE `contacts` ADD `dates` text DEFAULT '[]' NOT NULL;--> statement-breakpoint
ALTER TABLE `contacts` ADD `websites` text DEFAULT '[]' NOT NULL;--> statement-breakpoint
ALTER TABLE `contacts` ADD `relations` text DEFAULT '[]' NOT NULL;--> statement-breakpoint
ALTER TABLE `contacts` ADD `note` text;--> statement-breakpoint
ALTER TABLE `contacts` ADD `favorite` integer DEFAULT false NOT NULL;--> statement-breakpoint
UPDATE `contacts` SET `emails` = json_array(json_object('address', `email`, 'type', 'other', 'label', null)) WHERE `email` IS NOT NULL;--> statement-breakpoint
UPDATE `contacts` SET `phones` = json_array(json_object('number', `phone`, 'type', 'mobile', 'label', null)) WHERE `phone` IS NOT NULL;
