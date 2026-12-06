import { Lightbulb } from "lucide-react";
import { SuggestionForm } from "@/components/suggestion-form";
import { SuggestionVoteButton } from "@/components/suggestion-vote-button";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { SupabaseSetupNotice } from "@/components/supabase-setup-notice";

export const metadata = { title: "Community ideas" };

export default async function SuggestionsPage() {
  if (!isSupabaseConfigured()) return <SupabaseSetupNotice />;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const [{ data: suggestions }, { data: myVotes }] = await Promise.all([
    supabase.from("suggestions").select("id,title,description,status,created_at,user_id").eq("is_public", true).order("created_at", { ascending: false }).limit(60),
    user ? supabase.from("suggestion_votes").select("suggestion_id").eq("user_id", user.id) : Promise.resolve({ data: [] }),
  ]);
  const ids = (suggestions || []).map((item) => item.id);
  const { data: votes } = ids.length ? await supabase.from("suggestion_votes").select("suggestion_id").in("suggestion_id", ids) : { data: [] };
  const voted = new Set((myVotes || []).map((item) => item.suggestion_id));
  return <div className="mx-auto min-h-[70vh] max-w-[1120px] px-5 py-10 sm:px-8 lg:py-14"><p className="text-[10px] font-bold uppercase tracking-[0.22em] text-cyan-200/65">Community</p><h1 className="mt-2 flex items-center gap-2 text-3xl font-semibold text-white"><Lightbulb className="text-cyan-100/70" size={24} />Ideas for the market</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">Share improvements for Zynn0x Market. Ideas and votes are visible to the community.</p>
    <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_340px]"><section className="grid content-start gap-3">{(suggestions || []).map((idea) => { const count = (votes || []).filter((vote) => vote.suggestion_id === idea.id).length; return <article key={idea.id} className="flex gap-4 rounded-xl border border-white/[0.07] bg-[#09131b]/65 p-4"><SuggestionVoteButton suggestionId={idea.id} initialVoted={voted.has(idea.id)} count={count} /><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="text-sm font-semibold text-slate-100">{idea.title}</h2><span className="rounded-full border border-white/10 px-2 py-0.5 text-[9px] capitalize text-slate-500">{idea.status.replaceAll("_", " ")}</span></div><p className="mt-2 whitespace-pre-wrap text-xs leading-6 text-slate-400">{idea.description}</p><time className="mt-3 block text-[10px] text-slate-600" dateTime={idea.created_at}>{new Date(idea.created_at).toLocaleDateString()}</time></div></article>; })}{!suggestions?.length ? <div className="rounded-xl border border-dashed border-white/10 p-8 text-center text-xs text-slate-500">No community ideas have been posted yet.</div> : null}</section>
      <aside className="h-fit rounded-xl border border-white/[0.07] bg-[#09131b]/65 p-4"><h2 className="mb-4 text-sm font-semibold text-white">Share an idea</h2><SuggestionForm /><p className="mt-3 text-[10px] leading-5 text-slate-600">Please keep ideas kind, specific, and about improving the creator community. No personal information is needed.</p></aside>
    </div>
  </div>;
}
