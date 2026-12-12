"use client";
/** Les réglages : mode test, sauvegarde en ligne, export, import et remise à zéro de la progression. */
import { useState } from "react";
import { useProgress } from "./ProgressProvider";
import { CloudPanel } from "./CloudPanel";
import { EMPTY_PROGRESS, dayKey, formatDay, migrate } from "@/lib/progress";

export function Reglages() {
  const { progress } = useProgress();
  return (
    <main className="band reg">
      <div className="wrap">
        <header className="pick-head">
          <p className="kicker">Ton compte et tes données</p>
          <h1>Réglages</h1>
          {progress.profile && <p className="muted">Membre depuis le {formatDay(progress.profile.createdAt)}.</p>}
        </header>
        <section className="reg-bloc">
          <h2>Sauvegarde en ligne</h2>
          <CloudPanel />
        </section>
        <section className="reg-bloc">
          <h2>Mes données</h2>
          <DataTools />
        </section>
        <section className="reg-bloc">
          <h2>Mode test</h2>
          <TestMode />
        </section>
        <p className="muted small">Certificats internes à Ohmnia : ils ne remplacent ni un diplôme ni une habilitation électrique.</p>
      </div>
    </main>
  );
}

/** Interrupteur du mode test : tout ouvrir sans toucher à la vraie progression. */
function TestMode() {
  const { testMode, setTestMode } = useProgress();
  return (
    <div className="testmode">
      <p className="muted">
        Tout est débloqué et fini à 3 étoiles : cours, missions, défis, établis, boss, certificats de tous les niveaux,
        tous les badges, toute la collection, tous les articles de la boutique et 1 000 000 de crédits.
        Rien n&apos;est enregistré : en quittant le mode test, ta vraie progression revient telle quelle.
      </p>
      <button className={testMode ? "btn" : "btn pri"} onClick={() => setTestMode(!testMode)}>
        {testMode ? "Quitter le mode test" : "Activer le mode test"}
      </button>
    </div>
  );
}

function DataTools() {
  const { progress, replace, toast } = useProgress();
  const [importing, setImporting] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);

  const exportFile = () => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `ohmnia-progression-${dayKey()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const doImport = (raw: string) => {
    try {
      const p = migrate(JSON.parse(raw));
      if (!p.profile) throw new Error("profil manquant");
      replace(p);
      setImporting(false);
      setText("");
      setError("");
      toast("Progression importée");
    } catch {
      setError("Ce fichier n'est pas une sauvegarde Ohmnia valide.");
    }
  };

  return (
    <div className="data">
      <p>Ta progression est toujours gardée dans ce navigateur, et en ligne si tu es connecté. L&apos;export te donne en plus une copie dans un fichier.</p>
      <div className="seg">
        <button className="btn" onClick={exportFile}>Exporter ma progression</button>
        <button className="btn" onClick={() => setImporting((v) => !v)}>Importer une sauvegarde</button>
        <button className="btn danger" onClick={() => setConfirmReset(true)}>Tout remettre à zéro</button>
      </div>
      {importing && (
        <div className="importbox">
          <label className="lab" htmlFor="impfile">Fichier de sauvegarde (.json)</label>
          <input id="impfile" type="file" accept="application/json,.json" onChange={async (e) => {
            const f = e.target.files?.[0];
            if (f) doImport(await f.text());
          }} />
          <label className="lab" htmlFor="imptext">ou colle son contenu</label>
          <textarea id="imptext" className="field" rows={4} value={text} onChange={(e) => setText(e.target.value)} />
          <button className="btn pri" disabled={!text.trim()} onClick={() => doImport(text)}>Importer</button>
          {error && <p className="st bad">{error}</p>}
        </div>
      )}
      {confirmReset && (
        <div className="st bad">
          Tout ton profil, ton XP, tes badges et tes certifications seront effacés de ce navigateur, et de ta sauvegarde en ligne si tu es connecté.
          <div className="seg" style={{ marginTop: 10 }}>
            <button className="btn danger" onClick={() => { replace(EMPTY_PROGRESS); setConfirmReset(false); toast("Progression remise à zéro"); }}>Oui, tout effacer</button>
            <button className="btn" onClick={() => setConfirmReset(false)}>Annuler</button>
          </div>
        </div>
      )}
    </div>
  );
}
