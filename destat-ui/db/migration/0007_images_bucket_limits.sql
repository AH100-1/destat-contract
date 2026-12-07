-- Custom SQL migration file, put your code below! ---- images 버킷: 파일당 2MB, 이미지 타입만 허용
UPDATE storage.buckets
SET file_size_limit = 2097152, allowed_mime_types = ARRAY['image/*']
WHERE id = 'images';
