-- Create storage buckets for recruitment documents
-- Note: This script should be run in Supabase dashboard or via SQL editor

-- Create passports bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('passports', 'passports', false, 5242880, ARRAY['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'])
ON CONFLICT (id) DO NOTHING;

-- Create highschool_diplomas bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('highschool_diplomas', 'highschool_diplomas', false, 5242880, ARRAY['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'])
ON CONFLICT (id) DO NOTHING;

-- Add RLS policies for passports bucket
CREATE POLICY "Allow authenticated users to upload passport files" 
ON storage.objects FOR INSERT TO authenticated 
WITH CHECK (bucket_id = 'passports' AND auth.uid() = owner);

CREATE POLICY "Allow authenticated users to view their passport files" 
ON storage.objects FOR SELECT TO authenticated 
USING (bucket_id = 'passports' AND auth.uid() = owner);

CREATE POLICY "Allow authenticated users to update their passport files" 
ON storage.objects FOR UPDATE TO authenticated 
USING (bucket_id = 'passports' AND auth.uid() = owner)
WITH CHECK (bucket_id = 'passports' AND auth.uid() = owner);

CREATE POLICY "Allow authenticated users to delete their passport files" 
ON storage.objects FOR DELETE TO authenticated 
USING (bucket_id = 'passports' AND auth.uid() = owner);

-- Add RLS policies for highschool_diplomas bucket
CREATE POLICY "Allow authenticated users to upload highschool diploma files" 
ON storage.objects FOR INSERT TO authenticated 
WITH CHECK (bucket_id = 'highschool_diplomas' AND auth.uid() = owner);

CREATE POLICY "Allow authenticated users to view their highschool diploma files" 
ON storage.objects FOR SELECT TO authenticated 
USING (bucket_id = 'highschool_diplomas' AND auth.uid() = owner);

CREATE POLICY "Allow authenticated users to update their highschool diploma files" 
ON storage.objects FOR UPDATE TO authenticated 
USING (bucket_id = 'highschool_diplomas' AND auth.uid() = owner)
WITH CHECK (bucket_id = 'highschool_diplomas' AND auth.uid() = owner);

CREATE POLICY "Allow authenticated users to delete their highschool diploma files" 
ON storage.objects FOR DELETE TO authenticated 
USING (bucket_id = 'highschool_diplomas' AND auth.uid() = owner);