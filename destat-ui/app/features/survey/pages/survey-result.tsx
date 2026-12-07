import { Link } from "react-router";
import type { Address } from "viem";
import type { Route } from "./+types/survey-result";
import { fetchAnswers, fetchQuestions, fetchSurvey } from "../lib/onchain";
import { fetchSurveyRows } from "../lib/offchain";
import SurveyResultView, { countAnswers } from "../components/survey-result-view";

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const address = params.surveyId as Address;
  const [survey, questions, answers, rows] = await Promise.all([
    fetchSurvey(address),
    fetchQuestions(address),
    fetchAnswers(address),
    fetchSurveyRows(),
  ]);
  const image = rows.get(address.toLowerCase())?.image ?? null;
  const counts = countAnswers(questions, answers);
  return { image, survey, questions, counts, total: answers.length };
}

export default function SurveyResult({ loaderData }: Route.ComponentProps) {
  const { image, survey, questions, counts, total } = loaderData;
  return (
    <div className="mx-auto max-w-2xl space-y-6 p-6">
      {image && <img src={image} alt={survey.title} className="h-56 w-full rounded-xl object-cover" />}
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">{survey.title} · Results</h1>
        <p className="text-muted-foreground">{survey.description}</p>
        <p className="text-sm">
          {total} / {survey.targetNumber} responses {survey.finished ? "(finished)" : "(live)"}
        </p>
        {!survey.finished && (
          <Link to={`/survey/${survey.address}`} className="text-sm underline">
            Answer this survey
          </Link>
        )}
      </div>

      <SurveyResultView questions={questions} counts={counts} total={total} />
    </div>
  );
}
