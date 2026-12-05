import { useAccount } from "wagmi";
import type { Route } from "./+types/my-survey";
import { Button } from "~/components/ui/button";
import { rabbykit } from "~/lib/wallet";
import SurveyGrid from "~/features/survey/components/survey-grid";
import { fetchAllSurveys } from "~/features/survey/lib/onchain";
import { fetchSurveyRows } from "~/features/survey/lib/offchain";

export async function clientLoader() {
  const [surveys, rows] = await Promise.all([fetchAllSurveys(), fetchSurveyRows()]);
  return { surveys, rows };
}

export default function MySurvey({ loaderData }: Route.ComponentProps) {
  const { surveys, rows } = loaderData;
  const { address } = useAccount();
  const mine = address
    ? surveys.filter((s) => rows.get(s.address.toLowerCase())?.owner === address.toLowerCase())
    : [];
  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold">My surveys</h1>
        <p className="text-muted-foreground">Surveys created with the connected wallet</p>
      </div>
      {address ? (
        <SurveyGrid surveys={mine} rows={rows} empty="You haven't created any surveys yet." />
      ) : (
        <Button onClick={() => rabbykit.open()}>Connect wallet</Button>
      )}
    </div>
  );
}
