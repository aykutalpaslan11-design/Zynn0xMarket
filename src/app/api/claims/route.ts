import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { claimSchema } from "@/lib/validation";
import { badOrigin, consumeRateLimit, limited, sameOrigin } from "@/lib/api";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return badOrigin();
  const parsed = claimSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "That resource could not be found." }, { status: 400 });

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Log in to add a free resource to your library." }, { status: 401 });
  if (!await consumeRateLimit(supabase, user, "claim:create", 20, 60)) return limited();

  const { data: product } = await supabase.from("products").select("id, is_free, status").eq("id", parsed.data.productId).maybeSingle();
  if (!product || product.status !== "published" || !product.is_free) {
    return NextResponse.json({ error: "This free resource is no longer available." }, { status: 404 });
  }

  const { error } = await supabase.from("library_entries").insert({ user_id: user.id, product_id: product.id, source: "free_claim" });
  if (error?.code === "23505") return NextResponse.json({ ok: true, message: "This resource is already in your library." });
  if (error) return NextResponse.json({ error: "The resource could not be added right now." }, { status: 500 });
  return NextResponse.json({ ok: true, message: "Added to your library." }, { status: 201 });
}
