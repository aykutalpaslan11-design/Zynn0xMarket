CREATE OR REPLACE FUNCTION public.creator_archive_product(p_product_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE archived_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  UPDATE public.products
  SET status = 'archived', updated_at = now()
  WHERE id = p_product_id
    AND creator_id = (SELECT auth.uid())
    AND status IN ('draft','pending_review','published','rejected')
  RETURNING id INTO archived_id;
  IF archived_id IS NULL THEN RAISE EXCEPTION 'Listing cannot be archived'; END IF;
END;
$function$;
REVOKE ALL ON FUNCTION public.creator_archive_product(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.creator_archive_product(uuid) TO authenticated;
