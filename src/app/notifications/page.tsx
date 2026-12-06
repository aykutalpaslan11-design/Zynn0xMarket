import { redirect } from "next/navigation";
import { Bell } from "lucide-react";
import { NotificationList } from "@/components/notification-list";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { SupabaseSetupNotice } from "@/components/supabase-setup-notice";

export const metadata = { title: "Notifications" };

export default async function NotificationsPage() {
  if (!isSupabaseConfigured()) return <SupabaseSetupNotice />;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login?next=%2Fnotifications");
  const { data } = await supabase.from("notifications").select("id,title,message,created_at,read_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(50);
  return <div className="mx-auto min-h-[70vh] max-w-[920px] px-5 py-10 sm:px-8 lg:py-14"><p className="text-[10px] font-bold uppercase tracking-[0.22em] text-cyan-200/65">Your account</p><h1 className="mt-2 flex items-center gap-2 text-3xl font-semibold text-white"><Bell size={23} className="text-cyan-100/70" />Notifications</h1><p className="mt-3 text-sm text-slate-500">Updates about your library, purchases, and product reviews.</p><div className="mt-7">{(data || []).length ? <NotificationList items={data!} /> : <div className="rounded-xl border border-dashed border-white/10 p-8 text-center text-xs text-slate-500">You’re all caught up. New account updates will appear here.</div>}</div></div>;
}
