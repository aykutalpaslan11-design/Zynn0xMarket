import { NextResponse } from "next/server";
import { z } from "zod";
import { badOrigin, consumeRateLimit, limited, sameOrigin, signedInClient } from "@/lib/api";

const schema = z.object({ notificationId: z.uuid() });

export async function POST(request: Request) {
  if (!sameOrigin(request)) return badOrigin();
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "That notification could not be updated." }, { status: 400 });
  const { supabase, user } = await signedInClient();
  if (!user) return NextResponse.json({ error: "Log in to update notifications." }, { status: 401 });
  if (!await consumeRateLimit(supabase, user, "notification:read", 30, 60)) return limited();
  const { error } = await supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("id", parsed.data.notificationId).eq("user_id", user.id);
  if (error) return NextResponse.json({ error: "The notification could not be updated." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
