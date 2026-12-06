import { NextResponse } from "next/server";
import { z } from "zod";
import { badOrigin, consumeRateLimit, limited, sameOrigin, signedInClient } from "@/lib/api";

const schema = z.object({ productId: z.uuid(), saved: z.boolean() });

export async function POST(request: Request) {
  if (!sameOrigin(request)) return badOrigin();
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "That product could not be saved." }, { status: 400 });
  const { supabase, user } = await signedInClient();
  if (!user) return NextResponse.json({ error: "Log in to use your wishlist." }, { status: 401 });
  if (!await consumeRateLimit(supabase, user, "wishlist:update", 30, 60)) return limited();
  const result = parsed.data.saved
    ? await supabase.from("wishlist_items").upsert({ user_id: user.id, product_id: parsed.data.productId }, { onConflict: "user_id,product_id" })
    : await supabase.from("wishlist_items").delete().eq("user_id", user.id).eq("product_id", parsed.data.productId);
  if (result.error) return NextResponse.json({ error: "The wishlist could not be updated." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
