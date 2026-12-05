-- Custom SQL migration file, put your code below! ---- 설문 대표 이미지 저장용 public 버킷
INSERT INTO storage.buckets (id, name, public)
VALUES ('images', 'images', true)
ON CONFLICT (id) DO NOTHING;
--> statement-breakpoint
CREATE POLICY "images_select" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'images');
--> statement-breakpoint
CREATE POLICY "images_insert" ON storage.objects FOR INSERT TO anon, authenticated WITH CHECK (bucket_id = 'images');
