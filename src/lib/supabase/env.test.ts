import { afterEach, describe, expect, it, vi } from "vitest";
import { getSupabaseEnv } from "@/lib/supabase/env";

afterEach(() => {
  vi.unstubAllEnvs();
});

function clearSupabaseEnv() {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "");
  vi.stubEnv("next_public_supabase_url", "");
  vi.stubEnv("next_public_supabase_publishable_key", "");
}

describe("getSupabaseEnv", () => {
  it("accepts lowercase environment variable names", () => {
    clearSupabaseEnv();
    vi.stubEnv("next_public_supabase_url", "https://example.supabase.co");
    vi.stubEnv("next_public_supabase_publishable_key", "publishable-key");

    expect(getSupabaseEnv()).toEqual({
      url: "https://example.supabase.co",
      key: "publishable-key",
    });
  });

  it("continues accepting uppercase environment variable names", () => {
    clearSupabaseEnv();
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://upper.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "upper-key");

    expect(getSupabaseEnv()).toEqual({
      url: "https://upper.supabase.co",
      key: "upper-key",
    });
  });

  it("returns null until both values are provided", () => {
    clearSupabaseEnv();
    vi.stubEnv("next_public_supabase_url", "https://example.supabase.co");

    expect(getSupabaseEnv()).toBeNull();
  });
});
