import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { purchaseRequestSchema } from "@/lib/validation";
import { badOrigin, consumeRateLimit, limited, sameOrigin } from "@/lib/api";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return badOrigin();
  const parsed = purchaseRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "That product could not be found." }, { status: 400 });

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Log in before requesting purchase review." }, { status: 401 });
  if (!await consumeRateLimit(supabase, user, "purchase:request", 10, 3600)) return limited();

  const [{ data: product }, { data: robloxAccount }] = await Promise.all([
    supabase.from("products").select("id, is_free, game_pass_id, status").eq("id", parsed.data.productId).maybeSingle(),
    supabase.from("roblox_accounts").select("roblox_user_id, verified_at").eq("user_id", user.id).maybeSingle(),
  ]);
  if (!product || product.status !== "published" || product.is_free) return NextResponse.json({ error: "This paid product is no longer available." }, { status: 404 });
  if (!product.game_pass_id) return NextResponse.json({ error: "The creator has not connected a Game Pass for this listing." }, { status: 409 });
  if (!robloxAccount?.verified_at) return NextResponse.json({ error: "Connect and verify your Roblox account before requesting review." }, { status: 409 });

  const { data: existing } = await supabase.from("purchases").select("id, status").eq("buyer_id", user.id).eq("product_id", product.id).maybeSingle();
  if (existing) {
    if (existing.status === "confirmed") return NextResponse.json({ error: "This product is already in your library." }, { status: 409 });
    return NextResponse.json({ error: "A purchase request for this product already exists." }, { status: 409 });
  }

  const { data: purchase, error } = await supabase.from("purchases").insert({
    buyer_id: user.id,
    product_id: product.id,
    roblox_user_id: robloxAccount.roblox_user_id,
    game_pass_id: product.game_pass_id,
    status: "pending",
  }).select("id").single();
  if (error || !purchase) return NextResponse.json({ error: "The request could not be recorded. Please try again." }, { status: 500 });

  return NextResponse.json({ ok: true, message: "Request recorded as pending. No library access was granted." }, { status: 201 });
}
