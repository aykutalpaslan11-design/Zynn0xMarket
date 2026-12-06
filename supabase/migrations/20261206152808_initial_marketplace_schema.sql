-- Zynn0x Market marketplace schema. Public catalog rows are separate from
-- ownership records; purchases are never confirmed from a browser redirect.

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO authenticated;

CREATE TYPE public.user_role AS ENUM ('owner', 'admin', 'moderator', 'support', 'user');
CREATE TYPE public.product_status AS ENUM ('draft', 'pending_review', 'published', 'rejected', 'archived');
CREATE TYPE public.purchase_status AS ENUM ('pending', 'confirmed', 'rejected', 'refunded');
CREATE TYPE public.suggestion_status AS ENUM ('submitted', 'under_review', 'planned', 'completed', 'rejected');

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text NOT NULL UNIQUE CHECK (username ~ '^[a-z0-9_-]{3,24}$'),
  display_name text NOT NULL CHECK (char_length(display_name) BETWEEN 2 AND 40),
  avatar_url text,
  biography text CHECK (char_length(coalesce(biography, '')) <= 600),
  is_public boolean NOT NULL DEFAULT true,
  role public.user_role NOT NULL DEFAULT 'user',
  roblox_verified boolean NOT NULL DEFAULT false,
  suspended_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.admin_roles (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  role public.user_role NOT NULL CHECK (role <> 'user'),
  permissions text[] NOT NULL DEFAULT '{}',
  assigned_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.roblox_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  roblox_user_id text NOT NULL UNIQUE CHECK (roblox_user_id ~ '^[0-9]{1,30}$'),
  roblox_username text NOT NULL CHECK (char_length(roblox_username) BETWEEN 1 AND 64),
  profile_url text NOT NULL,
  verified_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE CHECK (char_length(name) BETWEEN 2 AND 48),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]{2,48}$'),
  description text NOT NULL DEFAULT '' CHECK (char_length(description) <= 240),
  sort_order smallint NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  category_id uuid NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  title text NOT NULL CHECK (char_length(title) BETWEEN 3 AND 80),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]{3,120}$'),
  short_description text NOT NULL CHECK (char_length(short_description) BETWEEN 8 AND 180),
  description text NOT NULL CHECK (char_length(description) BETWEEN 20 AND 6000),
  price_robux integer NOT NULL DEFAULT 0 CHECK (price_robux BETWEEN 0 AND 1000000),
  original_price_robux integer CHECK (original_price_robux IS NULL OR original_price_robux BETWEEN 1 AND 1000000),
  is_free boolean NOT NULL DEFAULT false,
  game_pass_id text CHECK (game_pass_id IS NULL OR game_pass_id ~ '^[0-9]{1,24}$'),
  status public.product_status NOT NULL DEFAULT 'draft',
  version text NOT NULL DEFAULT '1.0.0' CHECK (version ~ '^[A-Za-z0-9._+-]{1,32}$'),
  thumbnail_path text,
  features text[] NOT NULL DEFAULT '{}',
  requirements text CHECK (char_length(coalesce(requirements, '')) <= 1200),
  installation text CHECK (char_length(coalesce(installation, '')) <= 3000),
  compatibility text CHECK (char_length(coalesce(compatibility, '')) <= 600),
  confirmed_sales_count integer NOT NULL DEFAULT 0 CHECK (confirmed_sales_count >= 0),
  rating_average numeric(3,2) CHECK (rating_average IS NULL OR rating_average BETWEEN 1 AND 5),
  review_count integer NOT NULL DEFAULT 0 CHECK (review_count >= 0),
  published_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT product_free_price_consistency CHECK ((is_free AND price_robux = 0 AND game_pass_id IS NULL) OR (NOT is_free AND price_robux > 0)),
  CONSTRAINT product_discount_consistency CHECK (original_price_robux IS NULL OR original_price_robux >= price_robux)
);

CREATE TABLE public.product_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  version text NOT NULL CHECK (version ~ '^[A-Za-z0-9._+-]{1,32}$'),
  changelog text NOT NULL DEFAULT '' CHECK (char_length(changelog) <= 4000),
  created_by uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (product_id, version),
  UNIQUE (id, product_id)
);

CREATE TABLE public.product_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  version_id uuid NOT NULL,
  uploader_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  storage_key text NOT NULL UNIQUE CHECK (char_length(storage_key) <= 500),
  file_name text NOT NULL CHECK (char_length(file_name) BETWEEN 1 AND 180),
  file_size bigint NOT NULL CHECK (file_size BETWEEN 1 AND 104857600),
  content_type text NOT NULL CHECK (char_length(content_type) <= 100),
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (version_id, product_id) REFERENCES public.product_versions(id, product_id) ON DELETE CASCADE
);

CREATE TABLE public.purchases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  roblox_user_id text NOT NULL CHECK (roblox_user_id ~ '^[0-9]{1,30}$'),
  game_pass_id text NOT NULL CHECK (game_pass_id ~ '^[0-9]{1,24}$'),
  status public.purchase_status NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  verified_at timestamptz,
  UNIQUE (buyer_id, product_id)
);

CREATE TABLE public.purchase_verifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  purchase_id uuid NOT NULL UNIQUE REFERENCES public.purchases(id) ON DELETE CASCADE,
  method text NOT NULL CHECK (char_length(method) BETWEEN 2 AND 48),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'rejected')),
  evidence_note text CHECK (char_length(coalesce(evidence_note, '')) <= 2000),
  evidence_url text CHECK (evidence_url IS NULL OR char_length(evidence_url) <= 1000),
  verification_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  reviewed_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.library_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  purchase_id uuid UNIQUE REFERENCES public.purchases(id) ON DELETE RESTRICT,
  source text NOT NULL CHECK (source IN ('purchase', 'free_claim', 'admin_grant')),
  granted_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, product_id),
  CONSTRAINT purchase_source_consistency CHECK ((source = 'purchase' AND purchase_id IS NOT NULL) OR (source <> 'purchase' AND purchase_id IS NULL))
);

CREATE TABLE public.sales (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL UNIQUE REFERENCES public.products(id) ON DELETE CASCADE,
  original_price_robux integer NOT NULL CHECK (original_price_robux BETWEEN 1 AND 1000000),
  sale_price_robux integer NOT NULL CHECK (sale_price_robux BETWEEN 1 AND 1000000),
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (sale_price_robux < original_price_robux),
  CHECK (ends_at > starts_at)
);

CREATE TABLE public.wishlist_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, product_id)
);

CREATE TABLE public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  body text NOT NULL CHECK (char_length(body) BETWEEN 10 AND 2000),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (product_id, user_id)
);

CREATE TABLE public.suggestions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (char_length(title) BETWEEN 4 AND 120),
  description text NOT NULL CHECK (char_length(description) BETWEEN 20 AND 4000),
  status public.suggestion_status NOT NULL DEFAULT 'submitted',
  is_public boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.suggestion_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  suggestion_id uuid NOT NULL REFERENCES public.suggestions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  body text NOT NULL CHECK (char_length(body) BETWEEN 2 AND 1500),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.suggestion_votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  suggestion_id uuid NOT NULL REFERENCES public.suggestions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (suggestion_id, user_id)
);

CREATE TABLE public.suggestion_rewards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  suggestion_id uuid NOT NULL REFERENCES public.suggestions(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reward_type text NOT NULL CHECK (reward_type IN ('discount_code', 'platform_badge', 'other')),
  reward_value text NOT NULL CHECK (char_length(reward_value) BETWEEN 1 AND 240),
  status text NOT NULL DEFAULT 'issued' CHECK (status IN ('issued', 'claimed', 'cancelled')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 120),
  message text NOT NULL CHECK (char_length(message) BETWEEN 1 AND 1000),
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  action text NOT NULL CHECK (char_length(action) BETWEEN 1 AND 80),
  target_type text NOT NULL CHECK (char_length(target_type) BETWEEN 1 AND 80),
  target_id text,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  target_type text NOT NULL CHECK (target_type IN ('product', 'review', 'user', 'suggestion')),
  target_id uuid NOT NULL,
  reason text NOT NULL CHECK (char_length(reason) BETWEEN 10 AND 1200),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_review', 'resolved', 'dismissed')),
  created_at timestamptz NOT NULL DEFAULT now(),
  resolved_at timestamptz
);

CREATE TABLE public.download_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  product_file_id uuid NOT NULL REFERENCES public.product_files(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.product_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  view_date date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (product_id, user_id, view_date)
);

CREATE TABLE public.product_stats (
  product_id uuid PRIMARY KEY REFERENCES public.products(id) ON DELETE CASCADE,
  views_count bigint NOT NULL DEFAULT 0 CHECK (views_count >= 0),
  downloads_count bigint NOT NULL DEFAULT 0 CHECK (downloads_count >= 0),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE private.rate_limits (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  action_key text NOT NULL CHECK (action_key ~ '^[a-z0-9:_-]{1,64}$'),
  window_started_at timestamptz NOT NULL DEFAULT now(),
  request_count integer NOT NULL DEFAULT 0 CHECK (request_count >= 0),
  PRIMARY KEY (user_id, action_key)
);
REVOKE ALL ON private.rate_limits FROM PUBLIC, anon, authenticated;

CREATE INDEX products_public_latest_idx ON public.products (published_at DESC) WHERE status = 'published';
CREATE INDEX products_creator_status_idx ON public.products (creator_id, status, updated_at DESC);
CREATE INDEX products_category_status_idx ON public.products (category_id, status, published_at DESC);
CREATE INDEX products_popular_idx ON public.products (confirmed_sales_count DESC, published_at DESC) WHERE status = 'published';
CREATE INDEX products_rating_idx ON public.products (rating_average DESC NULLS LAST, review_count DESC) WHERE status = 'published';
CREATE INDEX purchases_product_status_idx ON public.purchases (product_id, status, created_at DESC);
CREATE INDEX purchases_buyer_created_idx ON public.purchases (buyer_id, created_at DESC);
CREATE INDEX library_user_granted_idx ON public.library_entries (user_id, granted_at DESC);
CREATE INDEX product_files_product_version_idx ON public.product_files (product_id, version_id);
CREATE INDEX notifications_unread_idx ON public.notifications (user_id, created_at DESC) WHERE read_at IS NULL;
CREATE INDEX suggestions_public_created_idx ON public.suggestions (created_at DESC) WHERE is_public;
CREATE INDEX audit_logs_created_idx ON public.audit_logs (created_at DESC);

INSERT INTO public.categories (name, slug, description, sort_order) VALUES
  ('Scripts', 'scripts', 'Reusable code and focused utilities.', 1),
  ('Systems', 'systems', 'Complete gameplay systems and mechanics.', 2),
  ('Maps', 'maps', 'Worlds, environments, and level assets.', 3),
  ('Models', 'models', 'Production-ready 3D assets and props.', 4),
  ('Plugins', 'plugins', 'Tools that improve your Studio workflow.', 5),
  ('UI Kits', 'ui-kits', 'Interfaces, icons, and design kits.', 6),
  ('Combat', 'combat', 'Combat systems, abilities, and effects.', 7),
  ('Frameworks', 'frameworks', 'Foundations for scalable experiences.', 8),
  ('AI Tools', 'ai-tools', 'AI-assisted resources for game creators.', 9),
  ('Other', 'other', 'More useful resources for Roblox builders.', 10)
ON CONFLICT (slug) DO NOTHING;

CREATE VIEW public.product_catalog WITH (security_invoker = true, security_barrier = true) AS
SELECT
  p.*,
  coalesce(pr.display_name, 'Creator') AS creator_name,
  coalesce(pr.username, 'creator') AS creator_username,
  coalesce(pr.roblox_verified, false) AS creator_verified,
  c.name AS category_name,
  c.slug AS category_slug,
  coalesce(s.sale_price_robux, p.price_robux) AS display_price_robux,
  CASE WHEN s.id IS NULL THEN NULL ELSE s.original_price_robux END AS sale_original_price_robux,
  s.ends_at AS sale_ends_at
FROM public.products p
JOIN public.categories c ON c.id = p.category_id
LEFT JOIN public.profiles pr ON pr.id = p.creator_id
LEFT JOIN public.sales s ON s.product_id = p.id AND s.active AND s.starts_at <= now() AND s.ends_at > now();

CREATE OR REPLACE FUNCTION public.consume_rate_limit(p_action_key text, p_max_requests integer, p_window_seconds integer)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE current_count integer;
BEGIN
  IF auth.uid() IS NULL OR p_action_key !~ '^[a-z0-9:_-]{1,64}$'
    OR p_max_requests < 1 OR p_max_requests > 100
    OR p_window_seconds < 1 OR p_window_seconds > 86400 THEN
    RETURN false;
  END IF;

  INSERT INTO private.rate_limits AS current_window (user_id, action_key, window_started_at, request_count)
  VALUES ((SELECT auth.uid()), p_action_key, now(), 1)
  ON CONFLICT (user_id, action_key) DO UPDATE SET
    window_started_at = CASE
      WHEN current_window.window_started_at + make_interval(secs => p_window_seconds) <= now() THEN now()
      ELSE current_window.window_started_at
    END,
    request_count = CASE
      WHEN current_window.window_started_at + make_interval(secs => p_window_seconds) <= now() THEN 1
      ELSE current_window.request_count + 1
    END
  RETURNING current_window.request_count INTO current_count;

  RETURN current_count <= p_max_requests;
END;
$function$;
REVOKE ALL ON FUNCTION public.consume_rate_limit(text, integer, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.consume_rate_limit(text, integer, integer) TO authenticated;

CREATE OR REPLACE FUNCTION private.has_any_role(allowed_roles public.user_role[])
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT auth.uid() IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.admin_roles ar
    WHERE ar.user_id = (SELECT auth.uid()) AND ar.role = ANY (allowed_roles)
  );
$function$;

CREATE OR REPLACE FUNCTION private.can_access_product(target_product_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT auth.uid() IS NOT NULL AND (
    EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = target_product_id AND p.creator_id = (SELECT auth.uid())
    ) OR EXISTS (
      SELECT 1 FROM public.library_entries le
      WHERE le.product_id = target_product_id AND le.user_id = (SELECT auth.uid())
    )
  );
$function$;

REVOKE ALL ON FUNCTION private.has_any_role(public.user_role[]) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION private.can_access_product(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.has_any_role(public.user_role[]) TO authenticated;
GRANT EXECUTE ON FUNCTION private.can_access_product(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION private.touch_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $function$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION private.handle_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  requested_username text;
  safe_display_name text;
BEGIN
  requested_username := lower(coalesce(NEW.raw_user_meta_data ->> 'username', ''));
  IF requested_username !~ '^[a-z0-9_-]{3,24}$' THEN
    requested_username := 'creator-' || left(replace(NEW.id::text, '-', ''), 10);
  END IF;
  safe_display_name := left(regexp_replace(coalesce(NEW.raw_user_meta_data ->> 'display_name', requested_username), '[[:cntrl:]]', '', 'g'), 40);
  IF char_length(safe_display_name) < 2 THEN safe_display_name := requested_username; END IF;

  BEGIN
    INSERT INTO public.profiles (id, username, display_name) VALUES (NEW.id, requested_username, safe_display_name);
  EXCEPTION WHEN unique_violation THEN
    INSERT INTO public.profiles (id, username, display_name)
    VALUES (NEW.id, 'creator-' || left(replace(NEW.id::text, '-', ''), 10), safe_display_name);
  END;
  RETURN NEW;
END;
$function$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION private.handle_new_auth_user();
CREATE TRIGGER profiles_touch_updated_at BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION private.touch_updated_at();
CREATE TRIGGER products_touch_updated_at BEFORE UPDATE ON public.products
FOR EACH ROW EXECUTE FUNCTION private.touch_updated_at();
CREATE TRIGGER suggestions_touch_updated_at BEFORE UPDATE ON public.suggestions
FOR EACH ROW EXECUTE FUNCTION private.touch_updated_at();
CREATE TRIGGER reviews_touch_updated_at BEFORE UPDATE ON public.reviews
FOR EACH ROW EXECUTE FUNCTION private.touch_updated_at();

CREATE OR REPLACE FUNCTION private.sync_admin_profile_role()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  IF TG_OP = 'DELETE' THEN
    UPDATE public.profiles SET role = 'user' WHERE id = OLD.user_id;
    RETURN OLD;
  END IF;
  UPDATE public.profiles SET role = NEW.role WHERE id = NEW.user_id;
  RETURN NEW;
END;
$function$;
CREATE TRIGGER sync_admin_role_to_profile
AFTER INSERT OR UPDATE OF role OR DELETE ON public.admin_roles
FOR EACH ROW EXECUTE FUNCTION private.sync_admin_profile_role();

CREATE OR REPLACE FUNCTION private.sync_profile_roblox_verified()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  IF TG_OP = 'DELETE' THEN
    UPDATE public.profiles SET roblox_verified = false WHERE id = OLD.user_id;
    RETURN OLD;
  END IF;
  UPDATE public.profiles SET roblox_verified = true WHERE id = NEW.user_id;
  RETURN NEW;
END;
$function$;
CREATE TRIGGER sync_roblox_verification_to_profile
AFTER INSERT OR UPDATE OF verified_at OR DELETE ON public.roblox_accounts
FOR EACH ROW EXECUTE FUNCTION private.sync_profile_roblox_verified();

CREATE OR REPLACE FUNCTION private.initialize_product_stats()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  INSERT INTO public.product_stats (product_id) VALUES (NEW.id) ON CONFLICT DO NOTHING;
  RETURN NEW;
END;
$function$;
CREATE TRIGGER initialize_product_stats_after_insert
AFTER INSERT ON public.products FOR EACH ROW EXECUTE FUNCTION private.initialize_product_stats();

CREATE OR REPLACE FUNCTION private.update_product_rating()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  target_product_id uuid;
BEGIN
  target_product_id := coalesce(NEW.product_id, OLD.product_id);
  UPDATE public.products p SET
    review_count = summary.review_count,
    rating_average = summary.rating_average
  FROM (
    SELECT count(*)::integer AS review_count, round(avg(rating)::numeric, 2) AS rating_average
    FROM public.reviews WHERE product_id = target_product_id
  ) summary
  WHERE p.id = target_product_id;
  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$function$;
CREATE TRIGGER reviews_update_product_rating
AFTER INSERT OR UPDATE OR DELETE ON public.reviews
FOR EACH ROW EXECUTE FUNCTION private.update_product_rating();

CREATE OR REPLACE FUNCTION private.create_purchase_verification_request()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  INSERT INTO public.purchase_verifications (purchase_id, method, status, evidence_note, verification_data)
  VALUES (NEW.id, 'external_game_pass_request', 'pending', 'Buyer requested a review after visiting the external Game Pass page.', jsonb_build_object('game_pass_id', NEW.game_pass_id));
  RETURN NEW;
END;
$function$;
CREATE TRIGGER purchases_create_pending_verification
AFTER INSERT ON public.purchases
FOR EACH ROW EXECUTE FUNCTION private.create_purchase_verification_request();

CREATE OR REPLACE FUNCTION private.handle_purchase_status_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status AND NEW.status = 'confirmed' THEN
    IF NOT EXISTS (
      SELECT 1 FROM public.purchase_verifications pv
      WHERE pv.purchase_id = NEW.id
        AND pv.status = 'confirmed'
        AND pv.method = 'manual_evidence'
        AND pv.reviewed_by = (SELECT auth.uid())
        AND pv.reviewed_at IS NOT NULL
        AND char_length(coalesce(pv.evidence_note, '')) >= 40
        AND (pv.evidence_url IS NOT NULL OR pv.verification_data ? 'evidence_reference')
    ) THEN
      RAISE EXCEPTION 'A purchase needs reviewed evidence before confirmation';
    END IF;
    NEW.verified_at := now();
    UPDATE public.products SET confirmed_sales_count = confirmed_sales_count + 1 WHERE id = NEW.product_id;
    UPDATE public.product_stats SET updated_at = now() WHERE product_id = NEW.product_id;
    INSERT INTO public.library_entries (user_id, product_id, purchase_id, source)
    VALUES (NEW.buyer_id, NEW.product_id, NEW.id, 'purchase') ON CONFLICT (user_id, product_id) DO NOTHING;
    INSERT INTO public.notifications (user_id, title, message)
    VALUES (NEW.buyer_id, 'Purchase verified', 'The product is now available in your library.');
    INSERT INTO public.audit_logs (admin_id, action, target_type, target_id, details)
    VALUES ((SELECT auth.uid()), 'purchase_confirmed', 'purchase', NEW.id::text, jsonb_build_object('product_id', NEW.product_id));
  ELSIF OLD.status IS DISTINCT FROM NEW.status AND NEW.status = 'rejected' THEN
    INSERT INTO public.notifications (user_id, title, message)
    VALUES (NEW.buyer_id, 'Purchase review update', 'Your purchase request was not verified. Contact support if you think this was a mistake.');
    INSERT INTO public.audit_logs (admin_id, action, target_type, target_id, details)
    VALUES ((SELECT auth.uid()), 'purchase_rejected', 'purchase', NEW.id::text, jsonb_build_object('product_id', NEW.product_id));
  END IF;
  RETURN NEW;
END;
$function$;
CREATE TRIGGER purchases_handle_status_change
BEFORE UPDATE OF status ON public.purchases
FOR EACH ROW EXECUTE FUNCTION private.handle_purchase_status_change();

CREATE OR REPLACE FUNCTION private.track_download_event()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  UPDATE public.product_stats SET downloads_count = downloads_count + 1, updated_at = now()
  WHERE product_id = NEW.product_id;
  RETURN NEW;
END;
$function$;
CREATE TRIGGER download_events_increment_stats
AFTER INSERT ON public.download_events
FOR EACH ROW EXECUTE FUNCTION private.track_download_event();

CREATE OR REPLACE FUNCTION private.track_product_view()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  UPDATE public.product_stats SET views_count = views_count + 1, updated_at = now()
  WHERE product_id = NEW.product_id;
  RETURN NEW;
END;
$function$;
CREATE TRIGGER product_views_increment_stats
AFTER INSERT ON public.product_views
FOR EACH ROW EXECUTE FUNCTION private.track_product_view();

CREATE OR REPLACE FUNCTION private.review_requires_verified_purchase()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.purchases p
    WHERE p.product_id = NEW.product_id AND p.buyer_id = NEW.user_id AND p.status = 'confirmed'
  ) THEN
    RAISE EXCEPTION 'Only confirmed purchasers can review a product';
  END IF;
  RETURN NEW;
END;
$function$;
CREATE TRIGGER reviews_require_confirmed_purchase
BEFORE INSERT OR UPDATE OF product_id, user_id ON public.reviews
FOR EACH ROW EXECUTE FUNCTION private.review_requires_verified_purchase();

CREATE OR REPLACE FUNCTION private.reviews_are_public_only_for_listings()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.products p WHERE p.id = NEW.product_id AND p.status = 'published') THEN
    RAISE EXCEPTION 'Reviews are only available for published products';
  END IF;
  RETURN NEW;
END;
$function$;
CREATE TRIGGER reviews_require_published_product
BEFORE INSERT OR UPDATE OF product_id ON public.reviews
FOR EACH ROW EXECUTE FUNCTION private.reviews_are_public_only_for_listings();

CREATE OR REPLACE FUNCTION private.notify_product_version_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  INSERT INTO public.notifications (user_id, title, message)
  SELECT le.user_id, 'Product updated', p.title || ' now has version ' || NEW.version || '.'
  FROM public.library_entries le
  JOIN public.products p ON p.id = le.product_id
  WHERE le.product_id = NEW.product_id AND le.granted_at < NEW.created_at;
  RETURN NEW;
END;
$function$;
CREATE TRIGGER product_version_notify_owners
AFTER INSERT ON public.product_versions
FOR EACH ROW EXECUTE FUNCTION private.notify_product_version_update();

CREATE OR REPLACE FUNCTION public.admin_review_purchase(
  p_purchase_id uuid,
  p_decision text,
  p_evidence_note text,
  p_evidence_url text,
  p_evidence_reference text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  purchase_row public.purchases%ROWTYPE;
  updated_count integer;
BEGIN
  IF auth.uid() IS NULL OR NOT private.has_any_role(ARRAY['owner','admin']::public.user_role[]) THEN
    RAISE EXCEPTION 'Insufficient permission to review purchases';
  END IF;
  IF p_decision NOT IN ('confirm','reject') THEN RAISE EXCEPTION 'Invalid purchase decision'; END IF;
  IF p_decision = 'confirm' AND (char_length(trim(coalesce(p_evidence_note, ''))) < 40 OR char_length(trim(coalesce(p_evidence_reference, ''))) < 6) THEN
    RAISE EXCEPTION 'Purchase confirmation requires a detailed evidence note and a reference';
  END IF;
  IF p_decision = 'reject' AND char_length(trim(coalesce(p_evidence_note, ''))) < 12 THEN
    RAISE EXCEPTION 'Purchase rejection requires a review note';
  END IF;

  SELECT p.* INTO purchase_row FROM public.purchases p WHERE p.id = p_purchase_id FOR UPDATE;
  IF purchase_row.id IS NULL OR purchase_row.status <> 'pending' THEN RAISE EXCEPTION 'Purchase is not pending review'; END IF;

  UPDATE public.purchase_verifications
  SET method = 'manual_evidence',
      status = CASE WHEN p_decision = 'confirm' THEN 'confirmed' ELSE 'rejected' END,
      evidence_note = trim(p_evidence_note),
      evidence_url = nullif(trim(coalesce(p_evidence_url, '')), ''),
      verification_data = jsonb_build_object(
        'game_pass_id', purchase_row.game_pass_id,
        'roblox_user_id', purchase_row.roblox_user_id,
        'evidence_reference', trim(coalesce(p_evidence_reference, ''))
      ),
      reviewed_by = (SELECT auth.uid()),
      reviewed_at = now()
  WHERE purchase_id = p_purchase_id AND status = 'pending';
  GET DIAGNOSTICS updated_count = ROW_COUNT;
  IF updated_count <> 1 THEN RAISE EXCEPTION 'Pending verification record is unavailable'; END IF;

  UPDATE public.purchases SET status = CASE WHEN p_decision = 'confirm' THEN 'confirmed'::public.purchase_status ELSE 'rejected'::public.purchase_status END
  WHERE id = p_purchase_id;
END;
$function$;
REVOKE ALL ON FUNCTION public.admin_review_purchase(uuid, text, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_review_purchase(uuid, text, text, text, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_review_product(
  p_product_id uuid,
  p_decision text,
  p_review_note text,
  p_evidence_reference text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  product_row public.products%ROWTYPE;
  target_status public.product_status;
BEGIN
  IF auth.uid() IS NULL OR NOT private.has_any_role(ARRAY['owner','admin','moderator']::public.user_role[]) THEN
    RAISE EXCEPTION 'Insufficient permission to review products';
  END IF;
  IF p_decision NOT IN ('publish','reject') OR char_length(trim(coalesce(p_review_note, ''))) < 12 THEN
    RAISE EXCEPTION 'A review decision and note are required';
  END IF;
  SELECT p.* INTO product_row FROM public.products p WHERE p.id = p_product_id FOR UPDATE;
  IF product_row.id IS NULL OR product_row.status <> 'pending_review' THEN RAISE EXCEPTION 'Product is not pending review'; END IF;
  IF p_decision = 'publish' AND NOT product_row.is_free THEN
    IF product_row.game_pass_id IS NULL OR char_length(trim(coalesce(p_evidence_reference, ''))) < 6 THEN
      RAISE EXCEPTION 'Paid listings need a Game Pass and a manual ownership review reference';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.roblox_accounts ra WHERE ra.user_id = product_row.creator_id AND ra.verified_at IS NOT NULL) THEN
      RAISE EXCEPTION 'Paid listings require the creator to link a verified Roblox account';
    END IF;
  END IF;

  target_status := CASE WHEN p_decision = 'publish' THEN 'published'::public.product_status ELSE 'rejected'::public.product_status END;
  UPDATE public.products SET status = target_status, published_at = CASE WHEN target_status = 'published' THEN now() ELSE published_at END WHERE id = p_product_id;
  INSERT INTO public.audit_logs (admin_id, action, target_type, target_id, details)
  VALUES ((SELECT auth.uid()), 'product_' || p_decision, 'product', p_product_id::text,
    jsonb_build_object('review_note', trim(p_review_note), 'evidence_reference', trim(coalesce(p_evidence_reference, ''))));
  INSERT INTO public.notifications (user_id, title, message)
  VALUES (product_row.creator_id,
    CASE WHEN target_status = 'published' THEN 'Listing approved' ELSE 'Listing review update' END,
    CASE WHEN target_status = 'published' THEN product_row.title || ' is now published.' ELSE product_row.title || ' needs changes before it can be published.' END);
END;
$function$;
REVOKE ALL ON FUNCTION public.admin_review_product(uuid, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_review_product(uuid, text, text, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.owner_set_admin_role(p_user_id uuid, p_role public.user_role, p_permissions text[] DEFAULT '{}')
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  IF auth.uid() IS NULL OR NOT private.has_any_role(ARRAY['owner']::public.user_role[]) THEN
    RAISE EXCEPTION 'Only the owner can manage administrator roles';
  END IF;
  IF p_role = 'user' THEN
    DELETE FROM public.admin_roles WHERE user_id = p_user_id;
    INSERT INTO public.audit_logs (admin_id, action, target_type, target_id, details)
    VALUES ((SELECT auth.uid()), 'role_removed', 'user', p_user_id::text, '{}'::jsonb);
    RETURN;
  END IF;
  INSERT INTO public.admin_roles (user_id, role, permissions, assigned_by)
  VALUES (p_user_id, p_role, coalesce(p_permissions, '{}'), (SELECT auth.uid()))
  ON CONFLICT (user_id) DO UPDATE SET role = EXCLUDED.role, permissions = EXCLUDED.permissions, assigned_by = EXCLUDED.assigned_by;
  INSERT INTO public.audit_logs (admin_id, action, target_type, target_id, details)
  VALUES ((SELECT auth.uid()), 'role_assigned', 'user', p_user_id::text, jsonb_build_object('role', p_role));
END;
$function$;
REVOKE ALL ON FUNCTION public.owner_set_admin_role(uuid, public.user_role, text[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.owner_set_admin_role(uuid, public.user_role, text[]) TO authenticated;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.roblox_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.purchase_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.library_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suggestions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suggestion_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suggestion_votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.suggestion_rewards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.download_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_stats ENABLE ROW LEVEL SECURITY;

CREATE POLICY profiles_select_public_or_self ON public.profiles FOR SELECT TO anon, authenticated USING (is_public OR id = (SELECT auth.uid()));
CREATE POLICY profiles_update_self ON public.profiles FOR UPDATE TO authenticated USING (id = (SELECT auth.uid())) WITH CHECK (id = (SELECT auth.uid()));
CREATE POLICY profiles_admin_update ON public.profiles FOR UPDATE TO authenticated USING (private.has_any_role(ARRAY['owner','admin']::public.user_role[])) WITH CHECK (private.has_any_role(ARRAY['owner','admin']::public.user_role[]));

CREATE POLICY admin_roles_select_self_or_admin ON public.admin_roles FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()) OR private.has_any_role(ARRAY['owner','admin']::public.user_role[]));
CREATE POLICY roblox_accounts_select_self ON public.roblox_accounts FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));

CREATE POLICY categories_public_select ON public.categories FOR SELECT TO anon, authenticated USING (is_active);
CREATE POLICY categories_admin_select ON public.categories FOR SELECT TO authenticated USING (private.has_any_role(ARRAY['owner','admin','moderator']::public.user_role[]));
CREATE POLICY categories_admin_insert ON public.categories FOR INSERT TO authenticated WITH CHECK (private.has_any_role(ARRAY['owner','admin']::public.user_role[]));
CREATE POLICY categories_admin_update ON public.categories FOR UPDATE TO authenticated USING (private.has_any_role(ARRAY['owner','admin']::public.user_role[])) WITH CHECK (private.has_any_role(ARRAY['owner','admin']::public.user_role[]));
CREATE POLICY categories_admin_delete ON public.categories FOR DELETE TO authenticated USING (private.has_any_role(ARRAY['owner']::public.user_role[]));

CREATE POLICY products_public_select ON public.products FOR SELECT TO anon USING (status = 'published');
CREATE POLICY products_authenticated_select ON public.products FOR SELECT TO authenticated USING (status = 'published' OR private.can_access_product(id) OR private.has_any_role(ARRAY['owner','admin','moderator','support']::public.user_role[]));
CREATE POLICY products_creator_insert ON public.products FOR INSERT TO authenticated WITH CHECK (creator_id = (SELECT auth.uid()) AND status IN ('draft','pending_review') AND EXISTS (SELECT 1 FROM public.profiles pr WHERE pr.id = (SELECT auth.uid()) AND pr.suspended_at IS NULL));
CREATE POLICY products_creator_update ON public.products FOR UPDATE TO authenticated USING (creator_id = (SELECT auth.uid()) AND status IN ('draft','pending_review','published')) WITH CHECK (creator_id = (SELECT auth.uid()) AND status IN ('draft','pending_review'));
CREATE POLICY products_moderator_update ON public.products FOR UPDATE TO authenticated USING (private.has_any_role(ARRAY['owner','admin','moderator']::public.user_role[])) WITH CHECK (private.has_any_role(ARRAY['owner','admin','moderator']::public.user_role[]));
CREATE POLICY products_creator_delete ON public.products FOR DELETE TO authenticated USING (creator_id = (SELECT auth.uid()) AND status IN ('draft','rejected'));
CREATE POLICY products_admin_delete ON public.products FOR DELETE TO authenticated USING (private.has_any_role(ARRAY['owner','admin']::public.user_role[]));

CREATE POLICY versions_creator_select ON public.product_versions FOR SELECT TO authenticated USING (private.can_access_product(product_id) OR private.has_any_role(ARRAY['owner','admin','moderator']::public.user_role[]));
CREATE POLICY versions_creator_insert ON public.product_versions FOR INSERT TO authenticated WITH CHECK (created_by = (SELECT auth.uid()) AND EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND p.creator_id = (SELECT auth.uid()) AND p.status IN ('draft','pending_review')));
CREATE POLICY versions_creator_update ON public.product_versions FOR UPDATE TO authenticated USING (created_by = (SELECT auth.uid()) AND EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND p.creator_id = (SELECT auth.uid()) AND p.status IN ('draft','pending_review'))) WITH CHECK (created_by = (SELECT auth.uid()));
CREATE POLICY versions_admin_manage ON public.product_versions FOR ALL TO authenticated USING (private.has_any_role(ARRAY['owner','admin']::public.user_role[])) WITH CHECK (private.has_any_role(ARRAY['owner','admin']::public.user_role[]));

CREATE POLICY files_creator_or_owner_select ON public.product_files FOR SELECT TO authenticated USING (uploader_id = (SELECT auth.uid()) OR private.can_access_product(product_id) OR private.has_any_role(ARRAY['owner','admin','moderator']::public.user_role[]));
CREATE POLICY files_creator_insert ON public.product_files FOR INSERT TO authenticated WITH CHECK (uploader_id = (SELECT auth.uid()) AND EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND p.creator_id = (SELECT auth.uid()) AND p.status IN ('draft','pending_review')));
CREATE POLICY files_creator_delete ON public.product_files FOR DELETE TO authenticated USING (uploader_id = (SELECT auth.uid()) AND EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND p.creator_id = (SELECT auth.uid()) AND p.status IN ('draft','pending_review')));
CREATE POLICY files_admin_manage ON public.product_files FOR ALL TO authenticated USING (private.has_any_role(ARRAY['owner','admin']::public.user_role[])) WITH CHECK (private.has_any_role(ARRAY['owner','admin']::public.user_role[]));

CREATE POLICY purchases_buyer_select ON public.purchases FOR SELECT TO authenticated USING (buyer_id = (SELECT auth.uid()) OR private.has_any_role(ARRAY['owner','admin','support']::public.user_role[]));
CREATE POLICY purchases_buyer_insert_pending ON public.purchases FOR INSERT TO authenticated WITH CHECK (
  buyer_id = (SELECT auth.uid()) AND status = 'pending' AND verified_at IS NULL
  AND EXISTS (SELECT 1 FROM public.products p WHERE p.id = purchases.product_id AND p.status = 'published' AND NOT p.is_free AND p.game_pass_id = purchases.game_pass_id)
  AND EXISTS (SELECT 1 FROM public.roblox_accounts ra WHERE ra.user_id = (SELECT auth.uid()) AND ra.roblox_user_id = purchases.roblox_user_id)
);
CREATE POLICY purchases_admin_update ON public.purchases FOR UPDATE TO authenticated USING (private.has_any_role(ARRAY['owner','admin']::public.user_role[])) WITH CHECK (private.has_any_role(ARRAY['owner','admin']::public.user_role[]) AND status IN ('confirmed','rejected','refunded'));

CREATE POLICY verification_buyer_select ON public.purchase_verifications FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.purchases p WHERE p.id = purchase_id AND p.buyer_id = (SELECT auth.uid())) OR private.has_any_role(ARRAY['owner','admin','support']::public.user_role[]));
CREATE POLICY verification_admin_insert ON public.purchase_verifications FOR INSERT TO authenticated WITH CHECK (private.has_any_role(ARRAY['owner','admin']::public.user_role[]));
CREATE POLICY verification_admin_update ON public.purchase_verifications FOR UPDATE TO authenticated USING (private.has_any_role(ARRAY['owner','admin']::public.user_role[])) WITH CHECK (private.has_any_role(ARRAY['owner','admin']::public.user_role[]));

CREATE POLICY library_select_self ON public.library_entries FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()) OR private.has_any_role(ARRAY['owner','admin','support']::public.user_role[]));
CREATE POLICY library_free_claim ON public.library_entries FOR INSERT TO authenticated WITH CHECK (
  user_id = (SELECT auth.uid()) AND source = 'free_claim' AND purchase_id IS NULL
  AND EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND p.status = 'published' AND p.is_free)
);
CREATE POLICY library_admin_insert ON public.library_entries FOR INSERT TO authenticated WITH CHECK (private.has_any_role(ARRAY['owner','admin']::public.user_role[]));

CREATE POLICY sales_public_read ON public.sales FOR SELECT TO anon, authenticated USING (
  active AND starts_at <= now() AND ends_at > now() AND EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND p.status = 'published')
);
CREATE POLICY sales_creator_read ON public.sales FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND p.creator_id = (SELECT auth.uid())) OR private.has_any_role(ARRAY['owner','admin']::public.user_role[]));
CREATE POLICY sales_creator_insert ON public.sales FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND p.creator_id = (SELECT auth.uid()) AND p.status IN ('draft','pending_review','published')));
CREATE POLICY sales_creator_update ON public.sales FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND p.creator_id = (SELECT auth.uid()))) WITH CHECK (EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND p.creator_id = (SELECT auth.uid())));
CREATE POLICY sales_admin_manage ON public.sales FOR ALL TO authenticated USING (private.has_any_role(ARRAY['owner','admin']::public.user_role[])) WITH CHECK (private.has_any_role(ARRAY['owner','admin']::public.user_role[]));

CREATE POLICY wishlist_select_self ON public.wishlist_items FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
CREATE POLICY wishlist_insert_self ON public.wishlist_items FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()) AND EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND p.status = 'published'));
CREATE POLICY wishlist_delete_self ON public.wishlist_items FOR DELETE TO authenticated USING (user_id = (SELECT auth.uid()));

CREATE POLICY reviews_public_select ON public.reviews FOR SELECT TO anon, authenticated USING (EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND p.status = 'published') OR user_id = (SELECT auth.uid()));
CREATE POLICY reviews_verified_insert ON public.reviews FOR INSERT TO authenticated WITH CHECK (
  user_id = (SELECT auth.uid()) AND EXISTS (SELECT 1 FROM public.purchases p WHERE p.product_id = reviews.product_id AND p.buyer_id = (SELECT auth.uid()) AND p.status = 'confirmed')
);
CREATE POLICY reviews_owner_update ON public.reviews FOR UPDATE TO authenticated USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY reviews_owner_delete ON public.reviews FOR DELETE TO authenticated USING (user_id = (SELECT auth.uid()));
CREATE POLICY reviews_moderator_delete ON public.reviews FOR DELETE TO authenticated USING (private.has_any_role(ARRAY['owner','admin','moderator']::public.user_role[]));

CREATE POLICY suggestions_public_select ON public.suggestions FOR SELECT TO anon, authenticated USING (is_public OR user_id = (SELECT auth.uid()));
CREATE POLICY suggestions_user_insert ON public.suggestions FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()) AND status = 'submitted' AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = (SELECT auth.uid()) AND p.suspended_at IS NULL));
CREATE POLICY suggestions_moderator_update ON public.suggestions FOR UPDATE TO authenticated USING (private.has_any_role(ARRAY['owner','admin','moderator']::public.user_role[])) WITH CHECK (private.has_any_role(ARRAY['owner','admin','moderator']::public.user_role[]));
CREATE POLICY suggestions_moderator_delete ON public.suggestions FOR DELETE TO authenticated USING (private.has_any_role(ARRAY['owner','admin']::public.user_role[]));

CREATE POLICY suggestion_comments_public_select ON public.suggestion_comments FOR SELECT TO anon, authenticated USING (EXISTS (SELECT 1 FROM public.suggestions s WHERE s.id = suggestion_id AND s.is_public) OR user_id = (SELECT auth.uid()));
CREATE POLICY suggestion_comments_user_insert ON public.suggestion_comments FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()) AND EXISTS (SELECT 1 FROM public.suggestions s WHERE s.id = suggestion_id AND s.is_public));
CREATE POLICY suggestion_comments_owner_delete ON public.suggestion_comments FOR DELETE TO authenticated USING (user_id = (SELECT auth.uid()));
CREATE POLICY suggestion_comments_moderator_delete ON public.suggestion_comments FOR DELETE TO authenticated USING (private.has_any_role(ARRAY['owner','admin','moderator']::public.user_role[]));

CREATE POLICY suggestion_votes_public_select ON public.suggestion_votes FOR SELECT TO anon, authenticated USING (EXISTS (SELECT 1 FROM public.suggestions s WHERE s.id = suggestion_id AND s.is_public));
CREATE POLICY suggestion_votes_user_insert ON public.suggestion_votes FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()) AND EXISTS (SELECT 1 FROM public.suggestions s WHERE s.id = suggestion_id AND s.is_public));
CREATE POLICY suggestion_votes_user_delete ON public.suggestion_votes FOR DELETE TO authenticated USING (user_id = (SELECT auth.uid()));

CREATE POLICY suggestion_rewards_select_self_or_admin ON public.suggestion_rewards FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()) OR private.has_any_role(ARRAY['owner','admin','support']::public.user_role[]));
CREATE POLICY suggestion_rewards_admin_manage ON public.suggestion_rewards FOR ALL TO authenticated USING (private.has_any_role(ARRAY['owner','admin']::public.user_role[])) WITH CHECK (private.has_any_role(ARRAY['owner','admin']::public.user_role[]));

CREATE POLICY notifications_select_self ON public.notifications FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()) OR private.has_any_role(ARRAY['owner','admin','support']::public.user_role[]));
CREATE POLICY notifications_mark_read_self ON public.notifications FOR UPDATE TO authenticated USING (user_id = (SELECT auth.uid())) WITH CHECK (user_id = (SELECT auth.uid()));
CREATE POLICY notifications_admin_insert ON public.notifications FOR INSERT TO authenticated WITH CHECK (private.has_any_role(ARRAY['owner','admin']::public.user_role[]));

CREATE POLICY audit_logs_admin_select ON public.audit_logs FOR SELECT TO authenticated USING (private.has_any_role(ARRAY['owner','admin']::public.user_role[]));
CREATE POLICY audit_logs_admin_insert ON public.audit_logs FOR INSERT TO authenticated WITH CHECK (private.has_any_role(ARRAY['owner','admin']::public.user_role[]));

CREATE POLICY reports_select_owner_or_moderator ON public.reports FOR SELECT TO authenticated USING (reporter_id = (SELECT auth.uid()) OR private.has_any_role(ARRAY['owner','admin','moderator','support']::public.user_role[]));
CREATE POLICY reports_insert_self ON public.reports FOR INSERT TO authenticated WITH CHECK (reporter_id = (SELECT auth.uid()) AND status = 'open');
CREATE POLICY reports_moderator_update ON public.reports FOR UPDATE TO authenticated USING (private.has_any_role(ARRAY['owner','admin','moderator']::public.user_role[])) WITH CHECK (private.has_any_role(ARRAY['owner','admin','moderator']::public.user_role[]));

CREATE POLICY download_events_insert_owner ON public.download_events FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()) AND private.can_access_product(download_events.product_id) AND EXISTS (SELECT 1 FROM public.product_files f WHERE f.id = download_events.product_file_id AND f.product_id = download_events.product_id));
CREATE POLICY product_views_insert_self ON public.product_views FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()) AND EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND p.status = 'published' AND p.creator_id <> (SELECT auth.uid())));
CREATE POLICY product_stats_creator_select ON public.product_stats FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND p.creator_id = (SELECT auth.uid())) OR private.has_any_role(ARRAY['owner','admin']::public.user_role[]));

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.categories, public.products, public.reviews, public.suggestions, public.suggestion_comments, public.suggestion_votes TO anon;
GRANT SELECT ON public.product_catalog, public.sales TO anon, authenticated;
GRANT SELECT ON public.profiles TO anon, authenticated;
GRANT UPDATE (username, display_name, avatar_url, biography, is_public, updated_at) ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.categories, public.products, public.product_versions, public.product_files, public.purchases, public.purchase_verifications, public.library_entries, public.sales, public.wishlist_items, public.reviews, public.suggestions, public.suggestion_comments, public.suggestion_votes, public.suggestion_rewards, public.notifications, public.audit_logs, public.reports, public.download_events, public.product_views, public.product_stats, public.admin_roles, public.roblox_accounts TO authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.admin_roles, public.roblox_accounts FROM authenticated;
REVOKE DELETE, UPDATE ON public.purchases, public.library_entries FROM authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.audit_logs FROM authenticated;
REVOKE UPDATE, DELETE ON public.purchase_verifications FROM authenticated;
REVOKE UPDATE, DELETE ON public.product_stats, public.product_views FROM authenticated;
REVOKE UPDATE ON public.suggestion_votes FROM authenticated;
REVOKE UPDATE ON public.notifications FROM authenticated;
GRANT UPDATE (read_at) ON public.notifications TO authenticated;
GRANT UPDATE ON public.purchase_verifications TO authenticated;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('product-media', 'product-media', true, 5242880, ARRAY['image/png','image/jpeg','image/webp']),
  ('product-downloads', 'product-downloads', false, 104857600, ARRAY['application/zip','application/pdf','text/plain','text/x-lua','application/octet-stream','image/png','image/jpeg','image/webp']),
  ('avatars', 'avatars', true, 2097152, ARRAY['image/png','image/jpeg','image/webp'])
ON CONFLICT (id) DO UPDATE SET public = EXCLUDED.public, file_size_limit = EXCLUDED.file_size_limit, allowed_mime_types = EXCLUDED.allowed_mime_types;

CREATE POLICY product_media_public_read ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'product-media');
CREATE POLICY product_media_creator_insert ON storage.objects FOR INSERT TO authenticated WITH CHECK (
  bucket_id = 'product-media' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  AND EXISTS (SELECT 1 FROM public.products p WHERE p.id::text = (storage.foldername(name))[2] AND p.creator_id = (SELECT auth.uid()) AND p.status IN ('draft','pending_review'))
);
CREATE POLICY product_media_creator_update ON storage.objects FOR UPDATE TO authenticated USING (
  bucket_id = 'product-media' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
) WITH CHECK (bucket_id = 'product-media' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);
CREATE POLICY product_media_creator_delete ON storage.objects FOR DELETE TO authenticated USING (
  bucket_id = 'product-media' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
);

CREATE POLICY product_downloads_creator_insert ON storage.objects FOR INSERT TO authenticated WITH CHECK (
  bucket_id = 'product-downloads' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  AND EXISTS (SELECT 1 FROM public.products p WHERE p.id::text = (storage.foldername(name))[2] AND p.creator_id = (SELECT auth.uid()) AND p.status IN ('draft','pending_review'))
);
CREATE POLICY product_downloads_creator_read ON storage.objects FOR SELECT TO authenticated USING (
  bucket_id = 'product-downloads' AND (
    (storage.foldername(name))[1] = (SELECT auth.uid())::text
    OR EXISTS (SELECT 1 FROM public.product_files f WHERE f.storage_key = name AND private.can_access_product(f.product_id))
  )
);
CREATE POLICY product_downloads_creator_update ON storage.objects FOR UPDATE TO authenticated USING (
  bucket_id = 'product-downloads' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
) WITH CHECK (bucket_id = 'product-downloads' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);
CREATE POLICY product_downloads_creator_delete ON storage.objects FOR DELETE TO authenticated USING (
  bucket_id = 'product-downloads' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
);

CREATE POLICY avatars_public_read ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'avatars');
CREATE POLICY avatars_owner_insert ON storage.objects FOR INSERT TO authenticated WITH CHECK (
  bucket_id = 'avatars' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
);
CREATE POLICY avatars_owner_update ON storage.objects FOR UPDATE TO authenticated USING (
  bucket_id = 'avatars' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
) WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);
CREATE POLICY avatars_owner_delete ON storage.objects FOR DELETE TO authenticated USING (
  bucket_id = 'avatars' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
);
