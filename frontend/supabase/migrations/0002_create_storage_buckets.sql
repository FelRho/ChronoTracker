-- Create public Supabase Storage buckets for watch, strap, and user avatar blobs.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'watch-images',
    'watch-images',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'strap-images',
    'strap-images',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'user-avatars',
    'user-avatars',
    true,
    2097152,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  )
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;--> statement-breakpoint

-- Public read access for ChronoTracker media buckets.
DROP POLICY IF EXISTS "Public read access for ChronoTracker media" ON storage.objects;--> statement-breakpoint
CREATE POLICY "Public read access for ChronoTracker media"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id IN ('watch-images', 'strap-images', 'user-avatars'));--> statement-breakpoint

-- Dev-friendly write policies while login uses lightweight username lookup (anon key).
-- TODO(auth): Restrict INSERT/UPDATE/DELETE to `authenticated` (and check `owner_id = auth.uid()::text`)
-- once full Supabase Auth sessions are enabled.
DROP POLICY IF EXISTS "Dev upload access for ChronoTracker media" ON storage.objects;--> statement-breakpoint
CREATE POLICY "Dev upload access for ChronoTracker media"
  ON storage.objects FOR INSERT
  TO anon, authenticated
  WITH CHECK (bucket_id IN ('watch-images', 'strap-images', 'user-avatars'));--> statement-breakpoint

DROP POLICY IF EXISTS "Dev update access for ChronoTracker media" ON storage.objects;--> statement-breakpoint
CREATE POLICY "Dev update access for ChronoTracker media"
  ON storage.objects FOR UPDATE
  TO anon, authenticated
  USING (bucket_id IN ('watch-images', 'strap-images', 'user-avatars'))
  WITH CHECK (bucket_id IN ('watch-images', 'strap-images', 'user-avatars'));--> statement-breakpoint

DROP POLICY IF EXISTS "Dev delete access for ChronoTracker media" ON storage.objects;--> statement-breakpoint
CREATE POLICY "Dev delete access for ChronoTracker media"
  ON storage.objects FOR DELETE
  TO anon, authenticated
  USING (bucket_id IN ('watch-images', 'strap-images', 'user-avatars'));
