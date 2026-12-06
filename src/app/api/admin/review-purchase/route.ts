import { NextResponse } from "next/server";
import { z } from "zod";
import { badOrigin, consumeRateLimit, limited, sameOrigin, signedInClient } from "@/lib/api";

const schema = z.object({ purchaseId: z.uuid(), decision: z.enum(["confirm", "reject"]), note: z.string().trim().min(12).max(1000), reference: z.string().trim().max(500).optional().default(""), evidenceUrl: z.url().max(1000).nullable().optional() });

export async function POST(request: Request) {
  if (!sameOrigin(request)) return badOrigin();
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Add a clear review note." }, { status: 400 });
  if (parsed.data.decision === "confirm" && (parsed.data.note.length < 40 || parsed.data.reference.length < 6)) return NextResponse.json({ error: "Confirming requires a detailed evidence note and a reference." }, { status: 400 });
  const { supabase, user } = await signedInClient();
  if (!user) return NextResponse.json({ error: "Log in to review requests." }, { status: 401 });
  if (!await consumeRateLimit(supabase, user, "admin:review_purchase", 30, 60)) return limited();
  const { error } = await supabase.rpc("admin_review_purchase", { p_purchase_id: parsed.data.purchaseId, p_decision: parsed.data.decision, p_evidence_note: parsed.data.note, p_evidence_url: parsed.data.evidenceUrl ?? null, p_evidence_reference: parsed.data.reference });
  if (error) return NextResponse.json({ error: "This purchase request could not be reviewed." }, { status: 403 });
  return NextResponse.json({ ok: true });
}
