// 질문별 선택지 득표 막대 (결과 페이지, 응답 완료 후 상세 페이지에서 공용)
export function countAnswers(
  questions: { options: readonly string[] }[],
  answers: { answers: readonly number[] }[],
) {
  return questions.map((q, qi) =>
    q.options.map((_, oi) => answers.filter((a) => Number(a.answers[qi]) === oi).length),
  );
}

export default function SurveyResultView({
  questions,
  counts,
  total,
  mine,
}: {
  questions: { question: string; options: readonly string[] }[];
  counts: number[][];
  total: number;
  mine?: readonly number[]; // 내가 고른 선택지 (있으면 표시)
}) {
  return (
    <div className="space-y-6">
      {questions.map((q, qi) => (
        <div key={qi} className="space-y-3 overflow-hidden rounded-xl border p-4">
          <h2 className="font-medium">
            {qi + 1}. {q.question}
          </h2>
          {q.options.map((o, oi) => {
            const n = counts[qi]?.[oi] ?? 0;
            const pct = total ? Math.round((n / total) * 100) : 0;
            const picked = mine !== undefined && Number(mine[qi]) === oi;
            return (
              <div key={oi} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className={picked ? "font-semibold" : undefined}>
                    {o}
                    {picked && " ✓"}
                  </span>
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
