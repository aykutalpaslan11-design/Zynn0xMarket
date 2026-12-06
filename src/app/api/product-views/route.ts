import { NextResponse } from "next/server";
import { z } from "zod";
import { badOrigin, consumeRateLimit, limited, sameOrigin, signedInClient } from "@/lib/api";

const schema = z.object({ productId: z.uuid() });

export async function POST(request: Request) {
  if (!sameOrigin(request)) return badOrigin();
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "That page view could not be recorded." }, { status: 400 });
  const { supabase, user } = await signedInClient();
  if (!user) return new NextResponse(null, { status: 204 });
  if (!await consumeRateLimit(supabase, user, "product:view", 60, 60)) return limited();
  const { error } = await supabase.from("product_views").insert({ product_id: parsed.data.productId, user_id: user.id });
  if (error) return new NextResponse(null, { status: 204 });
  return new NextResponse(null, { status: 204 });
}
