/**
 * Figures des défis, façon travaux dirigés : un schéma paramétré par la question
 * (valeurs, appareil de mesure, grandeur cherchée), dessiné avec les symboles du cours.
 */
import type { DefiFig } from "@/engine/defi";
import { ACC, Bat, Dot, Frame, I, INK, Lamp, M, MUT, R, Sw, T, U, W, type P } from "./parts";

const Charge = ({ fig, a, b, side = -1 }: { fig: Extract<DefiFig, { t: "boucle" }>; a: P; b: P; side?: 1 | -1 }) =>
  fig.charge === "lampe" ? <Lamp a={a} b={b} label={fig.nom} labelSide={side} on={fig.on} /> : <R a={a} b={b} label={fig.nom} labelSide={side} />;

function Boucle({ fig }: { fig: Extract<DefiFig, { t: "boucle" }> }) {
  const x0 = 110, x1 = 400, y0 = 70, y1 = 220;
  const sw = fig.sw, a = fig.app;
  // Le haut de la boucle : interrupteur puis ampèremètre, s'ils existent.
  const top: P[][] = [];
  let x = x0;
  const seg = (to: number) => { top.push([[x, y0], [to, y0]]); x = to; };
  return (
    <Frame w={520} h={262} label="Schéma de la question">
      <W p={[[x0, y0], [x0, 110]]} /><W p={[[x0, 180], [x0, y1], [x1, y1], [x1, 180]]} />
      <Bat a={[x0, 180]} b={[x0, 110]} label={fig.u} labelSide={a === "v-pile" ? -1 : 1} />
      {sw && (seg(150), <Sw a={[150, y0]} b={[230, y0]} closed={sw === "ferme"} label="K" />)}
      {sw && (x = 230, null)}
      {a === "a" && (seg(260), <M a={[260, y0]} b={[340, y0]} letter="A" />)}
      {a === "a" && (x = 340, null)}
      {(seg(x1), null)}
      {top.map((p, i) => <W key={i} p={p} />)}
      <W p={[[x1, y0], [x1, 110]]} />
      <Charge fig={fig} a={[x1, 110]} b={[x1, 180]} side={a === "v-charge" || a === "a-court" ? 1 : -1} />
      {(a === "v-charge" || a === "a-court") && <>
        <W p={[[x1, 90], [470, 90], [470, 110]]} /><W p={[[470, 180], [470, 200], [x1, 200]]} />
        <Dot at={[x1, 90]} /><Dot at={[x1, 200]} />
        <M a={[470, 110]} b={[470, 180]} letter={a === "a-court" ? "A" : "V"} />
      </>}
      {a === "v-pile" && <>
        <W p={[[x0, 90], [40, 90], [40, 110]]} /><W p={[[40, 180], [40, 200], [x0, 200]]} />
        <Dot at={[x0, 90]} /><Dot at={[x0, 200]} />
        <M a={[40, 110]} b={[40, 180]} letter="V" />
      </>}
      {a === "v-inter" && sw && <>
        <W p={[[150, y0], [150, 28], [173, 28]]} /><W p={[[207, 28], [230, 28], [230, y0]]} />
        <M a={[173, 28]} b={[207, 28]} letter="V" />
      </>}
      {fig.i && <I at={[250, y1]} dir="left" label={fig.i} />}
      {fig.q && <T at={[260, 254]} c={ACC} bold size={16}>{fig.q}</T>}
    </Frame>
  );
}

function Serie({ fig }: { fig: Extract<DefiFig, { t: "serie" }> }) {
  const [r1, r2, r3] = fig.r;
  return (
    <Frame w={480} h={262} label="Schéma de la question">
      <W p={[[80, 60], [80, 110]]} /><W p={[[80, 180], [80, 220]]} />
      <Bat a={[80, 180]} b={[80, 110]} label={fig.u} labelSide={1} />
      <R a={[80, 60]} b={[380, 60]} label={r1} />
      <R a={[380, 60]} b={[380, 220]} label={r2} labelSide={-1} />
      {r3 ? <R a={[380, 220]} b={[80, 220]} label={r3} labelSide={1} /> : <W p={[[380, 220], [80, 220]]} />}
      {fig.i && <I at={[150, 60]} label={fig.i} />}
      {fig.fleche === 0 && <U from={[262, 60]} to={[198, 60]} off={34} label="U1" c={ACC} />}
      {fig.fleche === 1 && <U from={[380, 172]} to={[380, 108]} off={-34} label="U2" c={ACC} />}
      {fig.q && <T at={[230, 254]} c={ACC} bold size={16}>{fig.q}</T>}
    </Frame>
  );
}

function Parallele({ fig }: { fig: Extract<DefiFig, { t: "parallele" }> }) {
  const xs = fig.r.length === 3 ? [220, 320, 420] : [250, 390];
  const xe = xs[xs.length - 1];
  return (
    <Frame w={480} h={262} label="Schéma de la question">
      <W p={[[80, 110], [80, 60], [xe, 60]]} /><W p={[[80, 180], [80, 220], [xe, 220]]} />
      <Bat a={[80, 180]} b={[80, 110]} label={fig.u} labelSide={1} />
      {xs.map((x, k) => (
        <g key={k}>
          <R a={[x, 60]} b={[x, 220]} label={fig.r[k]} labelSide={-1} />
          {k < xs.length - 1 && <><Dot at={[x, 60]} /><Dot at={[x, 220]} /></>}
          {fig.branches && <I at={[x, 92]} dir="down" label={`I${k + 1}`} />}
        </g>
      ))}
      {fig.i && <I at={[150, 60]} label={fig.i} />}
      {fig.q && <T at={[240, 254]} c={ACC} bold size={16}>{fig.q}</T>}
    </Frame>
  );
}

function Diviseur({ fig }: { fig: Extract<DefiFig, { t: "diviseur" }> }) {
  return (
    <Frame w={480} h={262} label="Schéma de la question">
      <W p={[[90, 105], [90, 40], [220, 40]]} /><W p={[[90, 175], [90, 230], [fig.charge ? 330 : 220, 230]]} />
      <Bat a={[90, 175]} b={[90, 105]} label={fig.u} labelSide={1} />
      <R a={[220, 40]} b={[220, 135]} label={fig.r1} labelSide={1} />
      <R a={[220, 135]} b={[220, 230]} label={fig.r2} labelSide={1} />
      <Dot at={[220, 135]} />
      <W p={[[220, 135], [fig.charge ? 330 : 300, 135]]} />
      {fig.charge ? <><R a={[330, 135]} b={[330, 230]} label={fig.charge} labelSide={-1} /><Dot at={[220, 230]} /></> : <circle cx={304} cy={135} r={4} fill="none" stroke={INK} strokeWidth={2} />}
      <U from={[fig.charge ? 440 : 330, 230]} to={[fig.charge ? 440 : 330, 141]} off={-6} label={fig.vs ?? "Vs"} c={ACC} />
      {fig.q && <T at={[240, 256]} c={ACC} bold size={16}>{fig.q}</T>}
    </Frame>
  );
}

function Mixte({ fig }: { fig: Extract<DefiFig, { t: "mixte" }> }) {
  return (
    <Frame w={480} h={262} label="Schéma de la question">
      <W p={[[80, 60], [80, 110]]} /><W p={[[80, 180], [80, 220], [400, 220]]} />
      <Bat a={[80, 180]} b={[80, 110]} label={fig.u} labelSide={1} />
      <R a={[80, 60]} b={[270, 60]} label={fig.r1} />
      <W p={[[270, 60], [400, 60]]} /><Dot at={[270, 60]} /><Dot at={[270, 220]} />
      <R a={[270, 60]} b={[270, 220]} label={fig.r2} labelSide={1} />
      <R a={[400, 60]} b={[400, 220]} label={fig.r3} labelSide={-1} />
      {fig.q && <T at={[240, 254]} c={ACC} bold size={16}>{fig.q}</T>}
    </Frame>
  );
}

/** La figure d'une question de défi. */
export function Fig({ fig }: { fig: DefiFig }) {
  return (
    <figure className="schema td-fig">
      {fig.t === "boucle" ? <Boucle fig={fig} /> : fig.t === "serie" ? <Serie fig={fig} /> : fig.t === "parallele" ? <Parallele fig={fig} /> : fig.t === "diviseur" ? <Diviseur fig={fig} /> : <Mixte fig={fig} />}
      {fig.legende && <figcaption style={{ color: MUT }}>{fig.legende}</figcaption>}
    </figure>
  );
}
