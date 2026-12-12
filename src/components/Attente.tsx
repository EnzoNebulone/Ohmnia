/**
 * L'attente d'une page : l'anneau jaune autour du Ω, au milieu de la zone de contenu. Sert de repli pendant qu'une
 * page arrive (app/loading.tsx) ou s'éveille au premier chargement (Suspense). N'apparaît qu'après un court délai :
 * une page qui arrive tout de suite ne clignote pas.
 */
export function Attente({ titre = "Chargement" }: { titre?: string }) {
  return (
    <div className="page-attente" role="status" aria-live="polite">
      <span className="load3d-mark" aria-hidden="true">
        <i className="load3d-ring" />
        <i className="load3d-ring b" />
        <b>Ω</b>
      </span>
      <strong>{titre}</strong>
      <span className="load3d-bar" aria-hidden="true"><i /></span>
    </div>
  );
}
