import { NextResponse } from "next/server";
import { z } from "zod";
import { badOrigin, consumeRateLimit, limited, sameOrigin, signedInClient } from "@/lib/api";

const schema = z.object({ suggestionId: z.uuid(), voted: z.boolean() });

export async function POST(request: Request) {
  if (!sameOrigin(request)) return badOrigin();
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "That idea could not be updated." }, { status: 400 });
  const { supabase, user } = await signedInClient();
  if (!user) return NextResponse.json({ error: "Log in to vote on ideas." }, { status: 401 });
  if (!await consumeRateLimit(supabase, user, "suggestion:vote", 30, 60)) return limited();
  const result = parsed.data.voted
    ? await supabase.from("suggestion_votes").upsert({ user_id: user.id, suggestion_id: parsed.data.suggestionId }, { onConflict: "suggestion_id,user_id" })
    : await supabase.from("suggestion_votes").delete().eq("user_id", user.id).eq("suggestion_id", parsed.data.suggestionId);
  if (result.error) return NextResponse.json({ error: "That vote could not be saved." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
