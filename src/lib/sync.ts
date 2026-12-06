/**
 * Synchronisation entre la progression du navigateur et la sauvegarde en ligne.
 * Règle simple pour un seul utilisateur : la version modifiée en dernier l'emporte,
 * sauf si l'une des deux est vide.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { migrate, type Progress } from "./progress";

export const isBlank = (p: Progress) => !p.profile && p.xp === 0 && p.badges.length === 0;

export function choose(local: Progress, remote: Progress | null): "local" | "remote" {
  if (!remote || isBlank(remote)) return "local";
  if (isBlank(local)) return "remote";
  return (remote.updatedAt ?? 0) > (local.updatedAt ?? 0) ? "remote" : "local";
}

export async function fetchRemote(sb: SupabaseClient, userId: string): Promise<Progress | null> {
  const { data, error } = await sb.from("progress").select("data").eq("user_id", userId).maybeSingle();
  if (error) throw new Error(error.message);
  return data ? migrate(data.data) : null;
}

export async function pushRemote(sb: SupabaseClient, userId: string, p: Progress): Promise<void> {
  const { error } = await sb
    .from("progress")
    .upsert({ user_id: userId, data: p, updated_at: new Date(p.updatedAt || Date.now()).toISOString() });
  if (error) throw new Error(error.message);
}
