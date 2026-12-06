import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(_request: Request, { params }: { params: Promise<{ fileId: string }> }) {
  const { fileId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Log in to download this file." }, { status: 401 });

  const { data: file } = await supabase.from("product_files").select("id, product_id, uploader_id, storage_key, file_name").eq("id", fileId).maybeSingle();
  if (!file) return NextResponse.json({ error: "The file is unavailable." }, { status: 404 });

  const [libraryResult, productResult] = await Promise.all([
    supabase.from("library_entries").select("id").eq("user_id", user.id).eq("product_id", file.product_id).maybeSingle(),
    supabase.from("products").select("creator_id").eq("id", file.product_id).maybeSingle(),
  ]);
  if (!libraryResult.data && productResult.data?.creator_id !== user.id) {
    return NextResponse.json({ error: "This account does not have access to that download." }, { status: 403 });
  }

  const { data: signed, error } = await supabase.storage.from("product-downloads").createSignedUrl(file.storage_key, 60, { download: file.file_name });
  if (error || !signed?.signedUrl) return NextResponse.json({ error: "The secure download could not be created." }, { status: 500 });

  await supabase.from("download_events").insert({ user_id: user.id, product_id: file.product_id, product_file_id: file.id });
  return NextResponse.redirect(signed.signedUrl, 302);
}
