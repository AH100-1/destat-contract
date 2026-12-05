import { TrendingDownIcon, TrendingUpIcon } from "lucide-react";
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";

export default function TrendCard({
  title,
  value,
  trendValue,
  up = true,
  trendMessage,
  periodMessage,
}: {
  title: string;
  value: string;
  trendValue?: string;
  up?: boolean;
  trendMessage?: string;
  periodMessage: string;
}) {
  const Icon = up ? TrendingUpIcon : TrendingDownIcon;
  return (
    <Card className="@container/card">
      <CardHeader>
        <CardDescription>{title}</CardDescription>
        <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">
          {value}
        </CardTitle>
        {trendValue && (
          <CardAction className="flex items-center gap-1 text-sm">
            <Icon className="size-4" />
            {trendValue}
          </CardAction>
        )}
      </CardHeader>
      <CardFooter className="flex-col items-start gap-1.5 text-sm">
        {trendMessage && (
          <div className="line-clamp-1 flex gap-2 font-medium">
            {trendMessage} <Icon className="size-4" />
          </div>
        )}
        <div className="text-muted-foreground">{periodMessage}</div>
      </CardFooter>
    </Card>
  );
}
