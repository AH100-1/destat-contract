import type { OnchainSurvey } from "../lib/onchain";
import type { SurveyRow } from "../lib/offchain";

type CardMeta = Pick<SurveyRow, "image" | "view"> | { image: string | null; view: number | null };
import SurveyCard from "./survey-card";

export default function SurveyGrid({
  surveys,
  rows,
  empty = "No surveys yet.",
}: {
  surveys: OnchainSurvey[];
  rows?: Map<string, CardMeta>;
  empty?: string;
}) {
  if (surveys.length === 0) {
    return <p className="text-muted-foreground">{empty}</p>;
  }
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
      {surveys.map((s) => (
        <SurveyCard key={s.address} survey={s} row={rows?.get(s.address.toLowerCase())} />
      ))}
    </div>
  );
}
