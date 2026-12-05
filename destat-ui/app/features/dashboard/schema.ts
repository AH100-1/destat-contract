import { bigint, date, pgTable, serial } from "drizzle-orm/pg-core";

// 일별 방문자 수 (대시보드 진입 시 increment_daily_visitor RPC 로 +1)
export const dailyVisitor = pgTable("daily_visitor", {
  id: serial().primaryKey(),
  day: date().notNull().unique(),
  count: bigint({ mode: "number" }).notNull().default(0),
});
