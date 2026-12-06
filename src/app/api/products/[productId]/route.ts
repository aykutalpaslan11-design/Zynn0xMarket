import { NextResponse } from "next/server";
import { z } from "zod";
import { badOrigin, consumeRateLimit, limited, sameOrigin, signedInClient } from "@/lib/api";
import { productSubmissionSchema } from "@/lib/validation";

export async function PATCH(request: Request, { params }: { params: Promise<{ productId: string }> }) {
  if (!sameOrigin(request)) return badOrigin();
  const { productId } = await params;
  if (!z.uuid().safeParse(productId).success) return NextResponse.json({ error: "That listing could not be found." }, { status: 404 });
  const parsed = productSubmissionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Check the product information." }, { status: 400 });
  const { supabase, user } = await signedInClient();
  if (!user) return NextResponse.json({ error: "Log in to edit a listing." }, { status: 401 });
  if (!await consumeRateLimit(supabase, user, "product:update", 10, 3600)) return limited();
  const [{ data: product }, { data: category }] = await Promise.all([
    supabase.from("products").select("id,creator_id,status").eq("id", productId).maybeSingle(),
    supabase.from("categories").select("id").eq("slug", parsed.data.categorySlug).eq("is_active", true).maybeSingle(),
  ]);
  if (!product || product.creator_id !== user.id || !["draft", "pending_review", "rejected", "published"].includes(product.status)) return NextResponse.json({ error: "You cannot edit this listing." }, { status: 403 });
  if (!category) return NextResponse.json({ error: "Choose an active category." }, { status: 400 });
  const { error } = await supabase.from("products").update({
    category_id: category.id, title: parsed.data.title, short_description: parsed.data.shortDescription, description: parsed.data.description,
    price_robux: parsed.data.isFree ? 0 : parsed.data.priceRobux, is_free: parsed.data.isFree,
    game_pass_id: parsed.data.isFree ? null : parsed.data.gamePassId, version: parsed.data.version, features: parsed.data.features,
    requirements: parsed.data.requirements, installation: parsed.data.installation, compatibility: parsed.data.compatibility, status: "pending_review", updated_at: new Date().toISOString(),
  }).eq("id", productId).eq("creator_id", user.id);
  if (error) return NextResponse.json({ error: "The listing could not be updated." }, { status: 500 });
  const { data: version } = await supabase.from("product_versions").select("id").eq("product_id", productId).eq("version", parsed.data.version).maybeSingle();
  if (!version) {
    const { error: versionError } = await supabase.from("product_versions").insert({ product_id: productId, version: parsed.data.version, changelog: "Listing update submitted for review.", created_by: user.id });
    if (versionError) return NextResponse.json({ error: "Listing saved, but the version record could not be added." }, { status: 500 });
  }
  return NextResponse.json({ ok: true, message: "Updated and submitted for review." });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ productId: string }> }) {
  if (!sameOrigin(request)) return badOrigin();
  const { productId } = await params;
  if (!z.uuid().safeParse(productId).success) return NextResponse.json({ error: "That listing could not be found." }, { status: 404 });
  const { supabase, user } = await signedInClient();
  if (!user) return NextResponse.json({ error: "Log in to archive a listing." }, { status: 401 });
  if (!await consumeRateLimit(supabase, user, "product:archive", 10, 3600)) return limited();
  const { error } = await supabase.rpc("creator_archive_product", { p_product_id: productId });
  if (error) return NextResponse.json({ error: "This listing could not be archived." }, { status: 403 });
  return NextResponse.json({ ok: true });
}
