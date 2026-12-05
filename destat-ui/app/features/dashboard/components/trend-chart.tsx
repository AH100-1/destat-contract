import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "~/components/ui/chart";

export interface ChartData {
  date: string; // YYYY-MM-DD
  data: number;
}

const chartConfig = {
  data: {
    label: "Count",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

export default function TrendChart({
  title,
  description,
  periodMessage,
  chartData,
}: {
  title: string;
  description: string;
  periodMessage?: string;
  chartData: ChartData[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-60 w-full">
          <AreaChart accessibilityLayer data={chartData} margin={{ left: 0, right: 12 }}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value: string) => value.slice(5)}
            />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={28} />
            <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="line" />} />
            <Area
              dataKey="data"
              type="natural"
              fill="var(--color-data)"
              fillOpacity={0.4}
              stroke="var(--color-data)"
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
      {periodMessage && (
        <CardFooter className="text-sm text-muted-foreground">{periodMessage}</CardFooter>
      )}
    </Card>
  );
}
