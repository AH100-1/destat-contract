import { Link } from "react-router";
import type { Address } from "viem";
import type { Route } from "./+types/survey-result";
import { fetchAnswers, fetchQuestions, fetchSurvey } from "../lib/onchain";
import { fetchSurveyRows } from "../lib/offchain";

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const address = params.surveyId as Address;
  const [survey, questions, answers, rows] = await Promise.all([
    fetchSurvey(address),
    fetchQuestions(address),
    fetchAnswers(address),
    fetchSurveyRows(),
  ]);
  const image = rows.get(address.toLowerCase())?.image ?? null;
  // 질문별 선택지 득표 수 집계
  const counts = questions.map((q, qi) =>
    q.options.map((_, oi) => answers.filter((a) => Number(a.answers[qi]) === oi).length),
  );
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

      {questions.map((q, qi) => (
        <div key={qi} className="space-y-3 rounded-xl border p-4">
          <h2 className="font-medium">
            {qi + 1}. {q.question}
          </h2>
          {q.options.map((o, oi) => {
            const n = counts[qi][oi];
            const pct = total ? Math.round((n / total) * 100) : 0;
            return (
              <div key={oi} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>{o}</span>
                  <span className="text-muted-foreground">
                    {n} ({pct}%)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-muted">
                  <div className="h-2 rounded-full bg-primary" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
