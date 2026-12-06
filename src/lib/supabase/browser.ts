"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { Database } from "@/lib/database.types";
import { getSupabaseEnv } from "@/lib/supabase/env";

export function createClient() {
  const config = getSupabaseEnv();
  if (!config) throw new Error("Supabase is not configured. Add the project URL and publishable key to .env.local.");
  return createBrowserClient<Database>(config.url, config.key);
}
