import { NextResponse } from "next/server";
import { z } from "zod";
import { badOrigin, consumeRateLimit, limited, sameOrigin, signedInClient } from "@/lib/api";

const schema = z.object({ userId: z.uuid(), role: z.enum(["owner", "admin", "moderator", "support", "user"]) });

export async function POST(request: Request) {
  if (!sameOrigin(request)) return badOrigin();
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Choose a valid user and role." }, { status: 400 });
  const { supabase, user } = await signedInClient();
  if (!user) return NextResponse.json({ error: "Log in to manage roles." }, { status: 401 });
  if (!await consumeRateLimit(supabase, user, "admin:roles", 10, 60)) return limited();
  const { error } = await supabase.rpc("owner_set_admin_role", { p_user_id: parsed.data.userId, p_role: parsed.data.role, p_permissions: [] });
  if (error) return NextResponse.json({ error: "Only the marketplace owner can manage roles." }, { status: 403 });
  return NextResponse.json({ ok: true });
}
