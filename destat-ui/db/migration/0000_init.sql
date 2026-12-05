CREATE TABLE "answer" (
	"id" serial PRIMARY KEY NOT NULL,
	"survey_id" varchar NOT NULL,
	"respondent" varchar NOT NULL,
	"answers" jsonb NOT NULL,
	"tx_hash" varchar,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "survey" (
	"id" varchar PRIMARY KEY NOT NULL,
	"title" varchar NOT NULL,
	"description" text NOT NULL,
	"target_number" integer NOT NULL,
	"reward_amount" double precision NOT NULL,
	"questions" jsonb NOT NULL,
	"owner" varchar NOT NULL,
	"image" text,
	"view" bigint DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "answer" ADD CONSTRAINT "answer_survey_id_survey_id_fk" FOREIGN KEY ("survey_id") REFERENCES "public"."survey"("id") ON DELETE cascade ON UPDATE no action;