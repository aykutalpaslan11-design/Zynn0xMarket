import { NextResponse } from "next/server";
import { z } from "zod";
import { badOrigin, consumeRateLimit, limited, sameOrigin, signedInClient } from "@/lib/api";

const schema = z.object({ title: z.string().trim().min(4).max(120), description: z.string().trim().min(20).max(4000) });

export async function POST(request: Request) {
  if (!sameOrigin(request)) return badOrigin();
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Add a short title and describe the idea in at least 20 characters." }, { status: 400 });
  const { supabase, user } = await signedInClient();
  if (!user) return NextResponse.json({ error: "Log in to share an idea." }, { status: 401 });
  if (!await consumeRateLimit(supabase, user, "suggestion:create", 3, 3600)) return limited();
  const { error } = await supabase.from("suggestions").insert({ user_id: user.id, title: parsed.data.title, description: parsed.data.description, status: "submitted", is_public: true });
  if (error) return NextResponse.json({ error: "Your idea could not be saved." }, { status: 500 });
  return NextResponse.json({ ok: true }, { status: 201 });
}
