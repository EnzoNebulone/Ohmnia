"use client";

import { useState } from "react";
import { useProgress } from "./ProgressProvider";

const STATUS = { off: "Hors ligne", syncing: "Synchronisation…", ok: "À jour", error: "Erreur de synchronisation" };

/** Connexion par lien magique et état de la sauvegarde en ligne. */
export function CloudPanel({ compact = false }: { compact?: boolean }) {
  const { cloud } = useProgress();
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  if (!cloud.configured) {
    return compact ? null : (
      <p className="muted">
        La sauvegarde en ligne n&apos;est pas encore configurée sur cette installation. Renseigne les variables
        <code> NEXT_PUBLIC_SUPABASE_URL</code> et <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code> (voir le README).
      </p>
    );
  }

  if (cloud.email) {
    const at = cloud.lastSync ? new Date(cloud.lastSync).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : null;
    return (
      <div className="cloud">
        <p>
          Connecté avec <b>{cloud.email}</b>.<br />
          <span className={`sync ${cloud.status}`}>{STATUS[cloud.status]}</span>
          {at && cloud.status === "ok" ? <span className="muted"> · dernière sauvegarde à {at}</span> : null}
        </p>
        {cloud.error && <p className="st bad">{cloud.error}</p>}
        <div className="seg">
          <button className="btn" onClick={cloud.syncNow} aria-busy={cloud.status === "syncing" || undefined}>{cloud.status === "syncing" ? "Synchronisation…" : "Synchroniser maintenant"}</button>
          <button className="btn" onClick={cloud.signOut}>Se déconnecter</button>
        </div>
      </div>
    );
  }

  return (
    <form
      className="cloud"
      onSubmit={async (e) => {
        e.preventDefault();
        const clean = email.trim();
        if (!clean) return;
        setBusy(true);
        setErr(null);
        const error = await cloud.signIn(clean);
        setBusy(false);
        if (error) setErr(error);
        else setSentTo(clean);
      }}
    >
      <p>
        {compact
          ? "Tu as déjà un profil sauvegardé en ligne ? Connecte-toi pour le récupérer."
          : "Connecte-toi pour sauvegarder ta progression en ligne et la retrouver sur tous tes appareils."}
      </p>
      {sentTo ? (
        <p className="st ok">Lien envoyé à {sentTo}. Ouvre-le dans ce navigateur pour te connecter.</p>
      ) : (
        <div className="ansrow">
          <label className="sr" htmlFor="cloud-email">Adresse e-mail</label>
          <input id="cloud-email" className="field" type="email" autoComplete="email" placeholder="ton adresse e-mail" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <button className="btn pri" type="submit" disabled={busy} aria-busy={busy || undefined}>{busy ? "Envoi…" : "Recevoir un lien"}</button>
        </div>
      )}
      {err && <p className="st bad">{err}</p>}
    </form>
  );
}
