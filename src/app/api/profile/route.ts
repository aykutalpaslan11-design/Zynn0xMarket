import { NextResponse } from "next/server";
import { z } from "zod";
import { badOrigin, consumeRateLimit, limited, sameOrigin, signedInClient } from "@/lib/api";

const schema = z.object({
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9_-]{3,24}$/),
  displayName: z.string().trim().min(2).max(40),
  biography: z.string().trim().max(600),
  isPublic: z.boolean(),
  avatarPath: z.string().max(300).nullable().optional(),
});

export async function PATCH(request: Request) {
  if (!sameOrigin(request)) return badOrigin();
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Check the profile fields and try again." }, { status: 400 });
  const { supabase, user } = await signedInClient();
  if (!user) return NextResponse.json({ error: "Log in to update your profile." }, { status: 401 });
  if (!await consumeRateLimit(supabase, user, "profile:update", 5, 60)) return limited();
  let avatarUrl: string | null = null;
  if (parsed.data.avatarPath) {
    if (!parsed.data.avatarPath.startsWith(`${user.id}/`) || parsed.data.avatarPath.includes("..")) return NextResponse.json({ error: "That profile image is not available." }, { status: 400 });
    avatarUrl = supabase.storage.from("avatars").getPublicUrl(parsed.data.avatarPath).data.publicUrl;
  }
  const updates = { username: parsed.data.username, display_name: parsed.data.displayName, biography: parsed.data.biography || null, is_public: parsed.data.isPublic, updated_at: new Date().toISOString(), ...(parsed.data.avatarPath !== undefined ? { avatar_url: avatarUrl } : {}) };
  const { error } = await supabase.from("profiles").update(updates).eq("id", user.id);
  if (error?.code === "23505") return NextResponse.json({ error: "That username is already in use." }, { status: 409 });
  if (error) return NextResponse.json({ error: "Your profile could not be saved." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
