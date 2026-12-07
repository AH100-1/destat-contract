-- Custom SQL migration file, put your code below! --ALTER TABLE "daily_live_survey" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY "daily_live_survey_select" ON "daily_live_survey" FOR SELECT TO anon, authenticated USING (true);
--> statement-breakpoint
-- Supabase Integrations > Cron 확장 활성화
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;
--> statement-breakpoint
-- 응답 수가 목표 인원 미만이면 진행중(live), 이상이면 종료(archived)
CREATE OR REPLACE FUNCTION public.collect_live_survey()
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public
AS $$
  INSERT INTO public.daily_live_survey (count, archived_count)
  SELECT
    count(*) FILTER (WHERE answered < target_number),
    count(*) FILTER (WHERE answered >= target_number)
  FROM (
    SELECT s.target_number,
      (SELECT count(*) FROM public.answer a WHERE a.survey_id = s.id) AS answered
    FROM public.survey s
  ) t;
$$;
--> statement-breakpoint
-- Cron Job "collect-live-survey": 매일 자정(KST) = 15:00 UTC
SELECT cron.schedule('collect-live-survey', '0 15 * * *', 'SELECT public.collect_live_survey()');
--> statement-breakpoint
SELECT public.collect_live_survey();
