import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { badOrigin, consumeRateLimit, limited, sameOrigin } from "@/lib/api";

const schema = z.object({ storageKey: z.string().min(1).max(500) });

export async function POST(request: Request, { params }: { params: Promise<{ productId: string }> }) {
  if (!sameOrigin(request)) return badOrigin();
  const { productId } = await params;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "The thumbnail could not be linked." }, { status: 400 });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Log in to update this listing." }, { status: 401 });
  if (!await consumeRateLimit(supabase, user, "product:thumbnail", 10, 60)) return limited();
  const expectedPrefix = `${user.id}/${productId}/thumbnail.`;
  if (!parsed.data.storageKey.startsWith(expectedPrefix)) return NextResponse.json({ error: "Invalid thumbnail path." }, { status: 400 });
  const { error } = await supabase.from("products").update({ thumbnail_path: parsed.data.storageKey }).eq("id", productId).eq("creator_id", user.id);
  if (error) return NextResponse.json({ error: "The thumbnail could not be linked." }, { status: 403 });
  return NextResponse.json({ ok: true });
}
