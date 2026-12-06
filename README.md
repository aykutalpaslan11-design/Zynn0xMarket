# Zynn0x Market

A Roblox creator resource marketplace built with Next.js, TypeScript, and Supabase.

## Local development

Requirements: Node.js 20.9 or newer, npm, a Supabase project, and the Supabase CLI.

1. Install dependencies with `npm ci`.
2. Copy `.env.example` to `.env.local` in the project root (`Copy-Item .env.example .env.local` in Windows PowerShell).
3. Replace the example values with your Supabase project URL and publishable key. The app accepts either the lowercase names shown in `.env.example` or the uppercase `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` names. In Supabase, find a server-side key under **Project Settings → API Keys**: newer projects may call it a **secret key**, while older projects show **service_role**. Put either key in `SUPABASE_SERVICE_ROLE_KEY`. It bypasses Row Level Security, so keep it server-side and never add a `NEXT_PUBLIC_` prefix.
4. Apply the database schema with the Supabase CLI:

   ```sh
   supabase link --project-ref your-project-id
   supabase db push
   ```

5. In Supabase Auth, configure the site URL and redirect allowlist for both `http://localhost:3000` and your production domain. Configure email confirmation and password recovery for your chosen email provider.
6. Start the app with `npm run dev`.

The migration creates the marketplace tables, access policies, and storage buckets. Without Supabase configuration, public pages remain browsable, while account, creator, library, and community features show a setup notice.

## Deploying the website

The app runs locally with `npm run dev`; to make it public, deploy the project to Netlify or Vercel.

### Netlify

1. Push the project to GitHub and import it in Netlify, or run `npm run deploy:netlify` from a signed-in Netlify CLI session.
2. Keep the Netlify build command and publish directory from `netlify.toml`.
3. Add `next_public_supabase_url` and `next_public_supabase_publishable_key` (or their uppercase `NEXT_PUBLIC_...` equivalents) in Netlify's **Site configuration → Environment variables** settings. Set the values from your Supabase project and keep secret keys out of GitHub.
4. Deploy, then update Supabase Auth's allowed redirect URLs to include the Netlify website address.

The `netlify.toml` file pins the build as a Next.js app and enables Netlify's Next.js runtime. If Netlify still shows `Site not found`, open the Netlify deploy page and verify that a deployment completed successfully; a generated `.netlify.app` URL is created after the first successful deployment, not before it.

Netlify provides a free `your-project.netlify.app` address. Connect a purchased custom domain from Netlify's domain settings.

### Vercel

1. Push the project to a GitHub repository and import it into Vercel.
2. Add the same environment variables from `.env.local` in the Vercel project's environment settings. Keep secret keys out of GitHub.
3. Deploy, then update Supabase Auth's allowed redirect URLs to include the deployed website address.

Vercel provides a free `your-project.vercel.app` address. That's a hosted subdomain, not a custom domain. A domain like `yourname.com` normally has to be purchased from a domain registrar; if you already own one, you can connect it to Vercel by following its DNS instructions.

## First administrator

After creating and confirming your owner account through the deployed website:

1. Apply both files in `supabase/migrations` using the Supabase SQL Editor or `supabase db push`.
2. Open **Supabase Dashboard → SQL Editor**.
3. Run this query, replacing the email with the account you registered:

```sql
INSERT INTO public.admin_roles (user_id, role, assigned_by)
SELECT id, 'owner', NULL
FROM auth.users
WHERE email = 'your-account@example.com'
ON CONFLICT (user_id) DO UPDATE SET role = EXCLUDED.role;
```

The database trigger automatically updates the matching profile role. Sign out and sign back in after assigning the role, then open `/admin`.

Only grant the owner role to an account you control.

## Optional Roblox account linking

Create a Roblox OAuth application with the `openid profile` scopes. Add its client ID and secret to `.env.local`, and register the exact redirect URI in both the Roblox application and `ROBLOX_REDIRECT_URI`. For local development, the callback is `http://localhost:3000/api/roblox/callback`; use your production domain in deployment.

## Checks

```sh
npm run typecheck
npm run lint
npm test
npm run build
```

Set all `NEXT_PUBLIC_` values in the deployment environment before building, since Next.js includes them in the browser bundle at build time. Apply the database migration and configure server-only keys in the host's environment settings before enabling account features.

Paid Roblox Game Pass ownership is not verified automatically by this app. Purchase requests remain pending until authorized staff review them; do not promise automatic fulfillment.
