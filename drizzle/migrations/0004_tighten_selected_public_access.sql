CREATE OR REPLACE VIEW public.customer_visible_reviews WITH (security_invoker = false) AS
SELECT id, product_id, user_name, rating, comment, created_at, images
FROM public.reviews;

GRANT SELECT ON public.customer_visible_reviews TO anon, authenticated;

DROP POLICY IF EXISTS "Reviews are publicly readable" ON public.reviews;
CREATE POLICY "Users and admins can read reviews"
ON public.reviews
FOR SELECT
TO authenticated
USING (auth.uid() = user_id OR public.has_admin_access(auth.uid()));

DROP POLICY IF EXISTS "Anyone can record external clicks" ON public.external_clicks;
CREATE POLICY "Only valid external product clicks can be recorded"
ON public.external_clicks
FOR INSERT
TO anon, authenticated
WITH CHECK (
  product_id IS NOT NULL
  AND device_type IN ('tablet', 'mobile', 'desktop')
  AND EXISTS (
    SELECT 1
    FROM public.products AS product
    WHERE product.id = external_clicks.product_id
      AND product.product_type = 'external'
      AND product.source_platform IS NOT DISTINCT FROM external_clicks.source_platform
  )
);

DROP POLICY IF EXISTS "Anyone can read site settings" ON public.site_settings;
CREATE POLICY "Public can read checkout settings only"
ON public.site_settings
FOR SELECT
TO anon, authenticated
USING (key IN ('whatsapp_number', 'payment_bkash_number', 'payment_nagad_number', 'payment_bank_details'));

DROP POLICY IF EXISTS "Platforms are publicly readable" ON public.marketplace_platforms;
CREATE POLICY "Public can read active platforms"
ON public.marketplace_platforms
FOR SELECT
TO anon, authenticated
USING (is_active = true);