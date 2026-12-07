import { bigint, date, pgTable, serial, timestamp } from "drizzle-orm/pg-core";

// 일별 방문자 수 (대시보드 진입 시 increment_daily_visitor RPC 로 +1)
export const dailyVisitor = pgTable("daily_visitor", {
  id: serial().primaryKey(),
  day: date().notNull().unique(),
  count: bigint({ mode: "number" }).notNull().default(0),
});

// 일별 진행중/종료 설문 수 스냅샷 (Supabase Cron 이 매일 자정에 1행 추가)
export const dailyLiveSurvey = pgTable("daily_live_survey", {
  id: serial().primaryKey(),
  count: bigint({ mode: "number" }).notNull().default(0),
  archived_count: bigint({ mode: "number" }).notNull().default(0),
  created_at: timestamp({ withTimezone: true }).notNull().defaultNow(),
});
