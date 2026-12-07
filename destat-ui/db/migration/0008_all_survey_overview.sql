-- Custom SQL migration file, put your code below! ---- All Survey 페이지용 뷰: 설문 메타데이터 + DB에 저장된 응답 수
CREATE OR REPLACE VIEW public.all_survey_overview
WITH (security_invoker = on) AS
SELECT
  s.id,
  s.title,
  s.description,
  s.image,
  s.view,
  (SELECT count(*) FROM public.answer a WHERE a.survey_id = s.id) AS count
FROM public.survey s
ORDER BY s.created_at DESC;
--> statement-breakpoint
GRANT SELECT ON public.all_survey_overview TO anon, authenticated;
