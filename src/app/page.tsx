import Link from "next/link";
import { LEVELS } from "@/lib/progress";
import { Welcome } from "@/components/Welcome";

const MISSIONS_PHARES = [
  "Allumer et protéger une LED sur une pile 9 V",
  "Consigner un circuit avant intervention",
  "Câbler la cuisine d'un appartement neuf",
  "Concevoir l'alimentation 12 V d'un éclairage LED",
  "Réaliser une alarme à détecteur de présence",
  "Câbler le démarrage d'un convoyeur avec inversion de sens",
  "Diagnostiquer une panne dans une armoire en production",
];

export default function Home() {
  return (
    <main className="band">
      <div className="wrap">
        <h1>Ton parcours, des bases à l&apos;armoire industrielle</h1>
        <p className="muted">Sept niveaux. Chacun se termine par une certification pratique qui débloque le suivant.</p>
        <Welcome />
        <ol className="parcours">
          {LEVELS.map(({ name, cert }, i) => {
            const open = i === 0;
            return (
              <li key={name} className={open ? "open" : "locked"}>
                <span className="num">{i + 1}</span>
                <div>
                  <h3>{name}</h3>
                  <p className="muted small">Mission phare : {MISSIONS_PHARES[i]} · Certification : {cert}</p>
                </div>
                {open ? <Link className="btn pri" href="/niveau/1">Commencer</Link> : <span className="muted small">Verrouillé</span>}
              </li>
            );
          })}
        </ol>
      </div>
    </main>
  );
}
