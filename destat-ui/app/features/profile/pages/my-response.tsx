import { useAccount } from "wagmi";
import type { Route } from "./+types/my-response";
import { Button } from "~/components/ui/button";
import { rabbykit } from "~/lib/wallet";
import SurveyGrid from "~/features/survey/components/survey-grid";
import { fetchAllSurveys, fetchAnswers } from "~/features/survey/lib/onchain";
import { fetchSurveyRows } from "~/features/survey/lib/offchain";

// 응답자 정보는 온체인 getAnswers 의 respondent 로 판별
export async function clientLoader() {
  const [surveys, rows] = await Promise.all([fetchAllSurveys(), fetchSurveyRows()]);
  const respondents = await Promise.all(
    surveys.map(async (s) =>
      (await fetchAnswers(s.address)).map((a) => a.respondent.toLowerCase()),
    ),
  );
  return { surveys, rows, respondents };
}

export default function MyResponse({ loaderData }: Route.ComponentProps) {
  const { surveys, rows, respondents } = loaderData;
  const { address } = useAccount();
  const me = address?.toLowerCase();
  const answered = me ? surveys.filter((_, i) => respondents[i].includes(me)) : [];
  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold">My responses</h1>
        <p className="text-muted-foreground">Surveys answered with the connected wallet</p>
      </div>
      {address ? (
        <SurveyGrid surveys={answered} rows={rows} empty="You haven't answered any surveys yet." />
      ) : (
        <Button onClick={() => rabbykit.open()}>Connect wallet</Button>
      )}
    </div>
  );
}
