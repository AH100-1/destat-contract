-- Custom SQL migration file, put your code below! ---- RLS: 누구나 조회 가능, anon 키로 설문/응답 등록 가능
ALTER TABLE "survey" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
ALTER TABLE "answer" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY "survey_select" ON "survey" FOR SELECT TO anon, authenticated USING (true);
--> statement-breakpoint
CREATE POLICY "survey_insert" ON "survey" FOR INSERT TO anon, authenticated WITH CHECK (true);
--> statement-breakpoint
CREATE POLICY "answer_select" ON "answer" FOR SELECT TO anon, authenticated USING (true);
--> statement-breakpoint
CREATE POLICY "answer_insert" ON "answer" FOR INSERT TO anon, authenticated WITH CHECK (true);
--> statement-breakpoint
-- 설문 상세 진입 시 조회수 증가
CREATE OR REPLACE FUNCTION public.increment_survey_view(p_id varchar)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public
AS $$ UPDATE public.survey SET view = view + 1 WHERE id = p_id; $$;
--> statement-breakpoint
GRANT EXECUTE ON FUNCTION public.increment_survey_view(varchar) TO anon, authenticated;
