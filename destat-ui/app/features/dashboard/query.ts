import { DateTime } from "luxon";
import { supabase } from "~/postgres/supaclient";
import type { ChartData } from "./components/trend-chart";

export const DAYS = 14;

// 오늘 방문 기록 (+1)
export async function countVisit() {
  const { error } = await supabase().rpc("increment_daily_visitor", {
    p_day: DateTime.now().toISODate(),
  });
  if (error) console.error(error);
}

export async function fetchDailyVisitors(): Promise<{ day: string; count: number }[]> {
  const from = DateTime.now().minus({ days: DAYS - 1 }).toISODate();
  const { data, error } = await supabase()
    .from("daily_visitor")
    .select("day, count")
    .gte("day", from);
  if (error) {
    console.error(error);
    return [];
  }
  return data as { day: string; count: number }[];
}

// 최근 DAYS 일의 날짜 버킷에 값을 채워 차트 데이터로 변환
export function toDailyChart(entries: { date: string; value?: number }[]): ChartData[] {
  const today = DateTime.now().startOf("day");
  const days = Array.from({ length: DAYS }, (_, i) =>
    today.minus({ days: DAYS - 1 - i }).toISODate()!,
  );
  const counts = new Map(days.map((d) => [d, 0]));
  for (const { date, value = 1 } of entries) {
    const day = DateTime.fromISO(date).toISODate();
    if (day && counts.has(day)) counts.set(day, counts.get(day)! + value);
  }
  return days.map((date) => ({ date, data: counts.get(date)! }));
}

// 최근 7일 vs 그 전 7일 증감률
export function weeklyTrend(chart: ChartData[]) {
  const sum = (xs: ChartData[]) => xs.reduce((acc, x) => acc + x.data, 0);
  const lastWeek = sum(chart.slice(0, 7));
  const thisWeek = sum(chart.slice(7));
  const diff = lastWeek
    ? Math.round(((thisWeek - lastWeek) / lastWeek) * 100)
    : thisWeek
      ? 100
      : 0;
  return { value: `${diff >= 0 ? "+" : ""}${diff}%`, up: diff >= 0, thisWeek };
}
