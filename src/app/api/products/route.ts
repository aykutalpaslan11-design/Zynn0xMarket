import { NextResponse } from "next/server";
import { slugify } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { productSubmissionSchema } from "@/lib/validation";
import { badOrigin, consumeRateLimit, limited, sameOrigin } from "@/lib/api";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return badOrigin();
  const parsed = productSubmissionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "Check the product information." }, { status: 400 });

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Log in to publish a resource." }, { status: 401 });
  if (!await consumeRateLimit(supabase, user, "product:create", 5, 3600)) return limited();

  const { data: category } = await supabase.from("categories").select("id").eq("slug", parsed.data.categorySlug).eq("is_active", true).maybeSingle();
  if (!category) return NextResponse.json({ error: "Choose an active category." }, { status: 400 });

  const { data: product, error } = await supabase.from("products").insert({
    creator_id: user.id,
    category_id: category.id,
    title: parsed.data.title,
    slug: `${slugify(parsed.data.title)}-${crypto.randomUUID().slice(0, 8)}`,
    short_description: parsed.data.shortDescription,
    description: parsed.data.description,
    price_robux: parsed.data.isFree ? 0 : parsed.data.priceRobux,
    is_free: parsed.data.isFree,
    game_pass_id: parsed.data.isFree ? null : parsed.data.gamePassId,
    version: parsed.data.version,
    features: parsed.data.features,
    requirements: parsed.data.requirements,
    installation: parsed.data.installation,
    compatibility: parsed.data.compatibility,
    status: "pending_review",
  }).select("id, slug").single();

  if (error || !product) return NextResponse.json({ error: "The product could not be saved. Check your account and try again." }, { status: 500 });
  const { error: versionError } = await supabase.from("product_versions").insert({
    product_id: product.id,
    version: parsed.data.version,
    changelog: "Initial release.",
    created_by: user.id,
  });
  if (versionError) {
    await supabase.from("products").delete().eq("id", product.id).eq("creator_id", user.id);
    return NextResponse.json({ error: "The initial product version could not be recorded." }, { status: 500 });
  }
  return NextResponse.json({ ok: true, product, message: "Submitted for review." }, { status: 201 });
}
