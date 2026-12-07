import { Link } from "react-router";
import type { Route } from "./+types/dashboard";
import { Button } from "~/components/ui/button";
import TrendCard from "../components/trend-card";
import TrendChart from "../components/trend-chart";
import {
  countVisit,
  fetchDailyLiveSurveys,
  fetchDailyVisitors,
  toDailyChart,
  toSnapshotChart,
  weeklyTrend,
} from "../query";
import SurveyGrid from "~/features/survey/components/survey-grid";
import { fetchAllSurveys } from "~/features/survey/lib/onchain";
import { fetchAnswerRows, fetchSurveyRows } from "~/features/survey/lib/offchain";

// [Number] Live Surveys / Finished Surveys / Total Responses / Visitors
// [Graph]  일별 Live Surveys / Archived Surveys (Supabase Cron 이 매일 자정 집계)

// SPA mode (ssr: false) => clientLoader
export async function clientLoader() {
  await countVisit();
  const [surveys, rows, answers, visitors, daily] = await Promise.all([
    fetchAllSurveys(),
    fetchSurveyRows(),
    fetchAnswerRows(),
    fetchDailyVisitors(),
    fetchDailyLiveSurveys(),
  ]);
  const liveChart = toSnapshotChart(daily.map((d) => ({ created_at: d.created_at, value: d.count })));
  const archivedChart = toSnapshotChart(
    daily.map((d) => ({ created_at: d.created_at, value: d.archived_count })),
  );

  const surveyChart = toDailyChart([...rows.values()].map((r) => ({ date: r.created_at })));
  const answerChart = toDailyChart(answers.map((a) => ({ date: a.created_at })));
  const visitorChart = toDailyChart(visitors.map((v) => ({ date: v.day, value: v.count })));

  return {
    live: surveys.filter((s) => !s.finished).length,
    finished: surveys.filter((s) => s.finished).length,
    responses: surveys.reduce((acc, s) => acc + s.answerCount, 0),
    liveChart,
    archivedChart,
    surveyTrend: weeklyTrend(surveyChart),
    answerTrend: weeklyTrend(answerChart),
    visitorTrend: weeklyTrend(visitorChart),
    latest: surveys.filter((s) => !s.finished).slice(0, 3),
    rows,
  };
}

export default function Dashboard({ loaderData }: Route.ComponentProps) {
  const d = loaderData;
  return (
    <div className="space-y-5 p-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">On-chain surveys on Kaia Kairos testnet</p>
        </div>
        <Button asChild>
          <Link to="/survey/create">Create survey</Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        <TrendCard
          title="Live Surveys"
          value={d.live.toLocaleString()}
          trendValue={d.surveyTrend.value}
          up={d.surveyTrend.up}
          trendMessage={d.surveyTrend.up ? "Trending up" : "Trending down"}
          periodMessage="new surveys vs last week"
        />
        <TrendCard
          title="Finished Surveys"
          value={d.finished.toLocaleString()}
          periodMessage="reached target responses"
        />
        <TrendCard
          title="Total Responses"
          value={d.responses.toLocaleString()}
          trendValue={d.answerTrend.value}
          up={d.answerTrend.up}
          trendMessage={d.answerTrend.up ? "Trending up" : "Trending down"}
          periodMessage="responses vs last week"
        />
        <TrendCard
          title="Total Visitors"
          value={d.visitorTrend.thisWeek.toLocaleString()}
          trendValue={d.visitorTrend.value}
          up={d.visitorTrend.up}
          trendMessage={d.visitorTrend.up ? "Trending up" : "Trending down"}
          periodMessage="last 7 days"
        />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <TrendChart
          title="Live Surveys"
          description="Daily live survey count (collected every midnight)"
          chartData={d.liveChart}
        />
        <TrendChart
          title="Archived Surveys"
          description="Daily archived survey count (collected every midnight)"
          chartData={d.archivedChart}
        />
      </div>

      <section className="space-y-3 pt-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Latest live surveys</h2>
          <Link to="/survey/all" className="text-sm underline">
            View all
          </Link>
        </div>
        <SurveyGrid surveys={d.latest} rows={d.rows} empty="No live surveys." />
      </section>
    </div>
  );
}
