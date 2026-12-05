import type { Route } from "./+types/all-survey";
import SurveyGrid from "../components/survey-grid";
import { fetchAllSurveys } from "../lib/onchain";
import { fetchSurveyRows } from "../lib/offchain";

export async function clientLoader() {
  const [surveys, rows] = await Promise.all([fetchAllSurveys(), fetchSurveyRows()]);
  return { surveys, rows };
}

export default function AllSurvey({ loaderData }: Route.ComponentProps) {
  const { surveys, rows } = loaderData;
  const live = surveys.filter((s) => !s.finished);
  const finished = surveys.filter((s) => s.finished);
  return (
    <div className="space-y-8 p-6">
      <div>
        <h1 className="text-2xl font-bold">All surveys</h1>
        <p className="text-muted-foreground">
          Join a live survey and get KAIA rewards
        </p>
      </div>
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Live ({live.length})</h2>
        <SurveyGrid surveys={live} rows={rows} empty="No live surveys." />
      </section>
      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Finished ({finished.length})</h2>
        <SurveyGrid surveys={finished} rows={rows} empty="No finished surveys." />
      </section>
    </div>
  );
}
