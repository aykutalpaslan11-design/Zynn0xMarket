import { NextResponse } from "next/server";
import { z } from "zod";
import { badOrigin, consumeRateLimit, limited, sameOrigin, signedInClient } from "@/lib/api";

const schema = z.object({ productId: z.uuid(), rating: z.number().int().min(1).max(5), body: z.string().trim().min(10).max(2000) });

export async function POST(request: Request) {
  if (!sameOrigin(request)) return badOrigin();
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Add a rating and a review of at least 10 characters." }, { status: 400 });
  const { supabase, user } = await signedInClient();
  if (!user) return NextResponse.json({ error: "Log in to leave a review." }, { status: 401 });
  if (!await consumeRateLimit(supabase, user, "review:create", 3, 3600)) return limited();
  const { error } = await supabase.from("reviews").insert({ product_id: parsed.data.productId, user_id: user.id, rating: parsed.data.rating, body: parsed.data.body });
  if (error?.code === "23505") return NextResponse.json({ error: "You’ve already reviewed this product." }, { status: 409 });
  if (error) return NextResponse.json({ error: "A verified purchase is required before reviewing." }, { status: 403 });
  return NextResponse.json({ ok: true }, { status: 201 });
}
