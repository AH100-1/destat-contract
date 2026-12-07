import { CoinsIcon, EyeIcon, UsersIcon } from "lucide-react";
import { Link } from "react-router";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import type { OnchainSurvey } from "../lib/onchain";
import type { SurveyRow } from "../lib/offchain";

type CardMeta = Pick<SurveyRow, "image" | "view"> | { image: string | null; view: number | null };

export default function SurveyCard({
  survey,
  row,
}: {
  survey: OnchainSurvey;
  row?: CardMeta;
}) {
  const to = survey.finished
    ? `/survey/${survey.address}/result`
    : `/survey/${survey.address}`;
  const progress = Math.min(100, (survey.answerCount / survey.targetNumber) * 100);

  return (
    <Card className="h-full">
      <CardHeader>
        <div className="flex flex-row items-center justify-between gap-2">
          <CardTitle className="truncate">{survey.title}</CardTitle>
          <div className="flex shrink-0 flex-row gap-2 text-xs">
            <div className="flex flex-row items-center gap-0.5">
              <EyeIcon size={17} /> {row?.view ?? 0}
            </div>
            <div className="flex flex-row items-center gap-0.5">
              <UsersIcon size={17} /> {survey.answerCount}/{survey.targetNumber}
            </div>
          </div>
        </div>
        <CardDescription className="line-clamp-2 min-h-10">
          {survey.description}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {row?.image ? (
          <img className="h-44 w-full rounded-2xl object-cover" src={row.image} alt={survey.title} />
        ) : (
          <div className="flex h-44 w-full items-center justify-center rounded-2xl bg-muted text-4xl font-bold text-muted-foreground">
            {survey.title.slice(0, 1)}
          </div>
        )}
        <div className="h-1.5 w-full rounded-full bg-muted">
          <div className="h-1.5 rounded-full bg-primary" style={{ width: `${progress}%` }} />
        </div>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <CoinsIcon size={14} /> {survey.reward} KAIA per response
        </div>
      </CardContent>
      <CardFooter className="mt-auto">
        <Button asChild className="w-full" variant={survey.finished ? "outline" : "default"}>
          <Link to={to}>{survey.finished ? "View Results" : "Join"}</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
