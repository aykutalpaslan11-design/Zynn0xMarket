import { NextResponse } from "next/server";
import { z } from "zod";
import { badOrigin, consumeRateLimit, limited, sameOrigin, signedInClient } from "@/lib/api";

const schema = z.object({ productId: z.uuid(), decision: z.enum(["publish", "reject"]), note: z.string().trim().min(12).max(1000), evidenceReference: z.string().trim().max(500).optional().default("") });

export async function POST(request: Request) {
  if (!sameOrigin(request)) return badOrigin();
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Add a review note with at least 12 characters." }, { status: 400 });
  const { supabase, user } = await signedInClient();
  if (!user) return NextResponse.json({ error: "Log in to review listings." }, { status: 401 });
  if (!await consumeRateLimit(supabase, user, "admin:review_product", 30, 60)) return limited();
  const { error } = await supabase.rpc("admin_review_product", { p_product_id: parsed.data.productId, p_decision: parsed.data.decision, p_review_note: parsed.data.note, p_evidence_reference: parsed.data.evidenceReference });
  if (error) return NextResponse.json({ error: error.message.includes("permission") ? "Your account cannot review listings." : "This listing could not be reviewed." }, { status: 403 });
  return NextResponse.json({ ok: true });
}
