"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/browser";

type ProfileValues = { username: string; display_name: string; biography: string | null; is_public: boolean; avatar_url: string | null };

export function ProfileSettingsForm({ profile }: { profile: ProfileValues }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const router = useRouter();
  async function submit(form: FormData) {
    setBusy(true); setError(""); setSaved(false);
    const supabase = createClient();
    let avatarPath: string | undefined;
    try {
      const avatar = form.get("avatar");
      if (avatar instanceof File && avatar.size) {
        if (!(["image/png", "image/jpeg", "image/webp"].includes(avatar.type)) || avatar.size > 2 * 1024 * 1024) throw new Error("Choose a PNG, JPG, or WebP image under 2 MB.");
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error("Log in again before changing your profile image.");
        const extension = avatar.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "png";
        avatarPath = `${user.id}/${crypto.randomUUID()}.${extension}`;
        const { error: uploadError } = await supabase.storage.from("avatars").upload(avatarPath, avatar, { contentType: avatar.type, upsert: false });
        if (uploadError) throw new Error("The profile image could not be uploaded.");
      }
      const response = await fetch("/api/profile", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ username: form.get("username"), displayName: form.get("displayName"), biography: form.get("biography"), isPublic: form.get("isPublic") === "on", ...(avatarPath ? { avatarPath } : {}) }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "The profile could not be saved.");
      setSaved(true); router.refresh();
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Try again in a moment."); }
    finally { setBusy(false); }
  }
  return <form action={submit} className="grid gap-5">
    <div className="flex items-center gap-4">{profile.avatar_url ? <img src={profile.avatar_url} alt="Current profile" className="size-16 rounded-full object-cover" /> : <div className="grid size-16 place-items-center rounded-full border border-cyan-300/15 bg-cyan-300/[0.05] text-xl font-semibold text-cyan-100">{profile.display_name.slice(0, 1).toUpperCase()}</div>}<label className="grid gap-2 text-xs text-slate-300">Profile image<input name="avatar" type="file" accept="image/png,image/jpeg,image/webp" className="text-[11px] text-slate-500 file:mr-3 file:rounded-md file:border-0 file:bg-white/10 file:px-3 file:py-2 file:text-[10px] file:font-semibold file:text-slate-200" /><span className="text-[10px] text-slate-600">PNG, JPG, or WebP · 2 MB max</span></label></div>
    <label className="grid gap-2 text-xs text-slate-300">Display name<input name="displayName" defaultValue={profile.display_name} required minLength={2} maxLength={40} className="form-control" /></label>
    <label className="grid gap-2 text-xs text-slate-300">Username<input name="username" defaultValue={profile.username} required minLength={3} maxLength={24} pattern="[A-Za-z0-9_-]+" className="form-control" /><span className="text-[10px] text-slate-600">3–24 letters, numbers, underscores, or hyphens.</span></label>
    <label className="grid gap-2 text-xs text-slate-300">Developer bio<textarea name="biography" defaultValue={profile.biography || ""} maxLength={600} rows={5} className="form-control resize-y" placeholder="What do you make for Roblox creators?" /></label>
    <label className="flex items-center gap-3 text-xs text-slate-300"><input name="isPublic" type="checkbox" defaultChecked={profile.is_public} className="accent-cyan-300" />Show my developer profile publicly</label>
    {error ? <p role="alert" className="text-xs text-rose-200/80">{error}</p> : null}
    {saved ? <p role="status" className="text-xs text-emerald-200/80">Profile saved.</p> : null}
    <button disabled={busy} className="focus-ring justify-self-start rounded-lg bg-cyan-300 px-5 py-3 text-xs font-bold text-[#041116] hover:bg-cyan-200 disabled:opacity-60">{busy ? "Saving…" : "Save profile"}</button>
  </form>;
}
