import { cookies } from "next/headers";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const issuer = "https://apis.roblox.com/oauth";

function clearFlow(response: NextResponse) {
  for (const name of ["roblox_oauth_state", "roblox_oauth_nonce", "roblox_oauth_verifier", "roblox_oauth_user"]) response.cookies.set(name, "", { path: "/api/roblox", maxAge: 0 });
  return response;
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const cookieStore = await cookies();
  const state = cookieStore.get("roblox_oauth_state")?.value;
  const nonce = cookieStore.get("roblox_oauth_nonce")?.value;
  const verifier = cookieStore.get("roblox_oauth_verifier")?.value;
  const expectedUser = cookieStore.get("roblox_oauth_user")?.value;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const errorResponse = (reason: string) => clearFlow(NextResponse.redirect(new URL(`/settings/roblox?error=${reason}`, request.url)));

  if (!state || !nonce || !verifier || !expectedUser || !user || expectedUser !== user.id || url.searchParams.get("state") !== state) return errorResponse("state");
  const code = url.searchParams.get("code");
  if (!code || url.searchParams.has("error")) return errorResponse("denied");

  const clientId = process.env.ROBLOX_OAUTH_CLIENT_ID;
  const clientSecret = process.env.ROBLOX_OAUTH_CLIENT_SECRET;
  const redirectUri = process.env.ROBLOX_REDIRECT_URI;
  const admin = createAdminClient();
  if (!clientId || !clientSecret || !redirectUri || !admin) return errorResponse("setup");

  try {
    const discoveryResponse = await fetch(`${issuer}/.well-known/openid-configuration`, { cache: "no-store" });
    if (!discoveryResponse.ok) throw new Error("OAuth discovery unavailable");
    const discovery = await discoveryResponse.json() as { issuer?: string; token_endpoint?: string; jwks_uri?: string };
    if (discovery.issuer !== issuer || !discovery.token_endpoint || !discovery.jwks_uri) throw new Error("Unexpected OAuth issuer");
    for (const value of [discovery.token_endpoint, discovery.jwks_uri]) if (new URL(value).hostname !== "apis.roblox.com") throw new Error("Unexpected OAuth host");

    const tokenResponse = await fetch(discovery.token_endpoint, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ grant_type: "authorization_code", code, client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri, code_verifier: verifier }),
      cache: "no-store",
    });
    if (!tokenResponse.ok) throw new Error("Token exchange failed");
    const tokens = await tokenResponse.json() as { id_token?: string };
    if (!tokens.id_token) throw new Error("Identity token is missing");
    const jwks = createRemoteJWKSet(new URL(discovery.jwks_uri));
    const { payload } = await jwtVerify(tokens.id_token, jwks, { issuer, audience: clientId, algorithms: ["RS256"] });
    if (payload.nonce !== nonce) throw new Error("Identity token nonce did not match");
    const robloxUserId = typeof payload.sub === "string" && /^\d{1,30}$/.test(payload.sub) ? payload.sub : null;
    const username = typeof payload.preferred_username === "string" ? payload.preferred_username : typeof payload.name === "string" ? payload.name : null;
    if (!robloxUserId || !username) throw new Error("Roblox profile claims are missing");

    const { error } = await admin.from("roblox_accounts").upsert({ user_id: user.id, roblox_user_id: robloxUserId, roblox_username: username.slice(0, 64), profile_url: `https://www.roblox.com/users/${robloxUserId}/profile`, verified_at: new Date().toISOString() }, { onConflict: "user_id" });
    if (error) throw error;
    return clearFlow(NextResponse.redirect(new URL("/settings/roblox?connected=1", request.url)));
  } catch {
    return errorResponse("verify");
  }
}
