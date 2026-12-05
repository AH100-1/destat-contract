CREATE TABLE "daily_visitor" (
	"id" serial PRIMARY KEY NOT NULL,
	"day" date NOT NULL,
	"count" bigint DEFAULT 0 NOT NULL,
	CONSTRAINT "daily_visitor_day_unique" UNIQUE("day")
);
