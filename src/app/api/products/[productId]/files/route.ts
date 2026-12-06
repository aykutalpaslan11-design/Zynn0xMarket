import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { badOrigin, consumeRateLimit, limited, sameOrigin } from "@/lib/api";

const allowedExtensions = new Set(["zip", "pdf", "txt", "lua", "rbxm", "rbxmx", "png", "jpg", "jpeg", "webp"]);
const schema = z.object({
  storageKey: z.string().min(1).max(500),
  fileName: z.string().min(1).max(180),
  fileSize: z.number().int().positive().max(100 * 1024 * 1024),
  contentType: z.string().max(100),
  version: z.string().min(1).max(32),
});

export async function POST(request: Request, { params }: { params: Promise<{ productId: string }> }) {
  if (!sameOrigin(request)) return badOrigin();
  const { productId } = await params;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "The file information is invalid." }, { status: 400 });
  const extension = parsed.data.fileName.split(".").pop()?.toLowerCase() || "";
  if (!allowedExtensions.has(extension)) return NextResponse.json({ error: "This file type is not allowed." }, { status: 415 });

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Log in to attach product files." }, { status: 401 });
  if (!await consumeRateLimit(supabase, user, "product:file", 30, 60)) return limited();
  if (!parsed.data.storageKey.startsWith(`${user.id}/${productId}/`)) return NextResponse.json({ error: "Invalid file path." }, { status: 400 });

  const { data: product } = await supabase.from("products").select("id, creator_id, status").eq("id", productId).maybeSingle();
  if (!product || product.creator_id !== user.id || !["draft", "pending_review"].includes(product.status)) return NextResponse.json({ error: "This listing cannot accept files." }, { status: 403 });
  const { data: version } = await supabase.from("product_versions").select("id").eq("product_id", productId).eq("version", parsed.data.version).maybeSingle();
  if (!version) return NextResponse.json({ error: "Create the product version before adding files." }, { status: 409 });

  const { error } = await supabase.from("product_files").insert({
    product_id: productId,
    version_id: version.id,
    uploader_id: user.id,
    storage_key: parsed.data.storageKey,
    file_name: parsed.data.fileName,
    file_size: parsed.data.fileSize,
    content_type: parsed.data.contentType,
  });
  if (error) return NextResponse.json({ error: "The file could not be attached to the listing." }, { status: 500 });
  return NextResponse.json({ ok: true }, { status: 201 });
}
