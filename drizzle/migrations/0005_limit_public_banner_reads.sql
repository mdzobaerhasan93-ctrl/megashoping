DROP POLICY IF EXISTS "Banners are publicly readable" ON public.banners;
CREATE POLICY "Banners are publicly readable"
ON public.banners
FOR SELECT
TO anon, authenticated
USING (is_active = true);