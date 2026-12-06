import { NextResponse } from "next/server";
import { z } from "zod";
import { badOrigin, consumeRateLimit, limited, sameOrigin, signedInClient } from "@/lib/api";

const schema = z.object({ salePrice: z.number().int().min(1).max(1000000), durationDays: z.number().int().min(1).max(30) });

export async function POST(request: Request, { params }: { params: Promise<{ productId: string }> }) {
  if (!sameOrigin(request)) return badOrigin();
  const { productId } = await params;
  if (!z.uuid().safeParse(productId).success) return NextResponse.json({ error: "That listing could not be found." }, { status: 404 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Choose a valid price and sale duration." }, { status: 400 });
  const { supabase, user } = await signedInClient();
  if (!user) return NextResponse.json({ error: "Log in to manage a sale." }, { status: 401 });
  if (!await consumeRateLimit(supabase, user, "product:sale", 10, 3600)) return limited();
  const { data: product } = await supabase.from("products").select("id,creator_id,price_robux,is_free,status").eq("id", productId).maybeSingle();
  if (!product || product.creator_id !== user.id || product.is_free || product.status === "archived") return NextResponse.json({ error: "A sale cannot be set for this listing." }, { status: 403 });
  if (parsed.data.salePrice >= product.price_robux) return NextResponse.json({ error: "The sale price must be lower than the listing’s Robux price." }, { status: 400 });
  const startsAt = new Date();
  const endsAt = new Date(startsAt.getTime() + parsed.data.durationDays * 86400000);
  const { error } = await supabase.from("sales").upsert({ product_id: product.id, original_price_robux: product.price_robux, sale_price_robux: parsed.data.salePrice, starts_at: startsAt.toISOString(), ends_at: endsAt.toISOString(), active: true }, { onConflict: "product_id" });
  if (error) return NextResponse.json({ error: "The sale could not be saved." }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ productId: string }> }) {
  if (!sameOrigin(request)) return badOrigin();
  const { productId } = await params;
  const { supabase, user } = await signedInClient();
  if (!user) return NextResponse.json({ error: "Log in to manage a sale." }, { status: 401 });
  if (!await consumeRateLimit(supabase, user, "product:sale", 10, 3600)) return limited();
  const { error } = await supabase.from("sales").update({ active: false }).eq("product_id", productId);
  if (error) return NextResponse.json({ error: "The sale could not be ended." }, { status: 403 });
  return NextResponse.json({ ok: true });
}
