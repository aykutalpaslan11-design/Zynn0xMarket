import { createHash, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const endpoint = "https://apis.roblox.com/oauth/v1/authorize";
const cookieOptions = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/api/roblox", maxAge: 600 };

export async function GET(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL("/auth/login?next=%2Fsettings%2Froblox", request.url));

  const clientId = process.env.ROBLOX_OAUTH_CLIENT_ID;
  const redirectUri = process.env.ROBLOX_REDIRECT_URI;
  if (!clientId || !redirectUri) return NextResponse.redirect(new URL("/settings/roblox?error=setup", request.url));

  const state = randomBytes(32).toString("base64url");
  const nonce = randomBytes(32).toString("base64url");
  const verifier = randomBytes(48).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  const url = new URL(endpoint);
  url.search = new URLSearchParams({ client_id: clientId, redirect_uri: redirectUri, response_type: "code", scope: "openid profile", state, nonce, code_challenge: challenge, code_challenge_method: "S256" }).toString();

  const response = NextResponse.redirect(url);
  response.cookies.set("roblox_oauth_state", state, cookieOptions);
  response.cookies.set("roblox_oauth_nonce", nonce, cookieOptions);
  response.cookies.set("roblox_oauth_verifier", verifier, cookieOptions);
  response.cookies.set("roblox_oauth_user", user.id, cookieOptions);
  return response;
}
