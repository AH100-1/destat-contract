import type { Route } from "./+types/finished-survey";
import SurveyGrid from "~/features/survey/components/survey-grid";
import { fetchAllSurveys } from "~/features/survey/lib/onchain";
import { fetchSurveyRows } from "~/features/survey/lib/offchain";

export async function clientLoader() {
  const [surveys, rows] = await Promise.all([fetchAllSurveys(), fetchSurveyRows()]);
  return { surveys: surveys.filter((s) => s.finished), rows };
}

export default function FinishedSurvey({ loaderData }: Route.ComponentProps) {
  const { surveys, rows } = loaderData;
  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold">Finished surveys</h1>
        <p className="text-muted-foreground">Surveys that reached their target respondents</p>
      </div>
      <SurveyGrid surveys={surveys} rows={rows} empty="No finished surveys yet." />
    </div>
  );
}
