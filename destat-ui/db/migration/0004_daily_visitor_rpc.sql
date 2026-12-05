-- Custom SQL migration file, put your code below! --ALTER TABLE "daily_visitor" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY "daily_visitor_select" ON "daily_visitor" FOR SELECT TO anon, authenticated USING (true);
--> statement-breakpoint
-- 오늘 방문자 +1 (upsert)
CREATE OR REPLACE FUNCTION public.increment_daily_visitor(p_day date)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public
AS $$
  INSERT INTO public.daily_visitor (day, count) VALUES (p_day, 1)
  ON CONFLICT (day) DO UPDATE SET count = daily_visitor.count + 1;
$$;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION public.increment_daily_visitor(date) TO anon, authenticated;
