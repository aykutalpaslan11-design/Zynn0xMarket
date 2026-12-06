import { NextResponse } from "next/server";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";
import { createClient } from "@/lib/supabase/server";

export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (origin) return origin === new URL(request.url).origin;
  const referer = request.headers.get("referer");
  return Boolean(referer && new URL(referer).origin === new URL(request.url).origin);
}

export async function signedInClient() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  return { supabase, user: error ? null : user };
}

export async function consumeRateLimit(
  supabase: SupabaseClient<Database>, user: User, action: string, maximum = 10, seconds = 60,
) {
  const { data, error } = await supabase.rpc("consume_rate_limit", {
    p_action_key: action,
    p_max_requests: maximum,
    p_window_seconds: seconds,
  });
  return !error && data === true;
}

export function badOrigin() {
  return NextResponse.json({ error: "Reload this page and try again." }, { status: 403 });
}

export function limited() {
  return NextResponse.json({ error: "You’re doing that too quickly. Wait a minute and try again." }, { status: 429 });
}
