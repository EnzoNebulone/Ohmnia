/**
 * Figures des défis, façon travaux dirigés : un schéma paramétré par la question
 * (valeurs, appareil de mesure, grandeur cherchée), dessiné avec les symboles du cours.
 */
import type React from "react";
import type { DefiFig } from "@/engine/defi";
import { AC, ACC, Axes, BG, Bat, C, D, Dot, Frame, I, INK, L, Lamp, M, MUT, Plot, R, Sw, T, U, W, type P } from "./parts";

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

type Fg<K extends DefiFig["t"]> = Extract<DefiFig, { t: K }>;
const Quest = ({ fig, x = 240 }: { fig: DefiFig; x?: number }) => (fig.q ? <T at={[x, 254]} c={ACC} bold size={16}>{fig.q}</T> : null);
/** Flèche de tension verticale, son nom écrit à droite. */
const Vs = ({ x, y1, y2, label }: { x: number; y1: number; y2: number; label: string }) => <><U from={[x, y1]} to={[x, y2]} c={ACC} /><T at={[x + 10, (y1 + y2) / 2 + 5]} c={ACC} anchor="start" bold>{label}</T></>;
const Borne = ({ at }: { at: P }) => <circle cx={at[0]} cy={at[1]} r={4} fill={BG} stroke={INK} strokeWidth={2} />;
/** Un composant passif entre deux points : résistance, condensateur ou bobine. */
const El = ({ k, a, b, label, side = -1 }: { k: "r" | "c" | "l"; a: P; b: P; label?: string; side?: 1 | -1 }) =>
  k === "r" ? <R a={a} b={b} label={label} labelSide={side} /> : k === "c" ? <C a={a} b={b} label={label} labelSide={side} /> : <L a={a} b={b} label={label} labelSide={side} />;
/** Générateur de signaux carrés. */
const Carre = ({ at }: { at: P }) => (
  <g>
    <circle cx={at[0]} cy={at[1]} r={18} fill={BG} stroke={INK} strokeWidth={2.4} />
    <path d={`M${at[0] - 10} ${at[1] + 6} v-12 h10 v12 h10 v-12`} stroke={INK} strokeWidth={2.4} fill="none" />
  </g>
);
const Source = ({ src, u, x = 80 }: { src: "pile" | "ac" | "carre"; u?: string; x?: number }) => (
  src === "pile" ? <Bat a={[x, 180]} b={[x, 110]} label={u} labelSide={1} />
    : src === "ac" ? <AC a={[x, 180]} b={[x, 110]} label={u} labelSide={1} />
    : <><W p={[[x, 110], [x, 127]]} /><W p={[[x, 163], [x, 180]]} /><Carre at={[x, 145]} />{u && <T at={[x - 30, 150]} c={INK} anchor="end" bold>{u}</T>}</>
);

function Led({ fig }: { fig: Fg<"led"> }) {
  const n = fig.leds.length, pas = 160 / n;
  return (
    <Frame w={500} h={262} label="Schéma de la question">
      <W p={[[80, 60], [80, 110]]} /><W p={[[80, 180], [80, 220], [330, 220]]} />
      <Bat a={[80, 180]} b={[80, 110]} label={fig.u} labelSide={1} />
      <R a={[80, 60]} b={[330, 60]} label={fig.r} />
      {fig.leds.map((l, k) => <D key={k} a={[330, 60 + k * pas]} b={[330, 60 + (k + 1) * pas]} label={l} labelSide={-1} led={ACC} />)}
      {fig.i && <I at={[205, 220]} dir="left" label={fig.i} />}
      <Quest fig={fig} />
    </Frame>
  );
}

function Cellule({ fig }: { fig: Fg<"cellule"> }) {
  return (
    <Frame w={520} h={262} label="Schéma de la question">
      <W p={[[80, 110], [80, 60]]} /><W p={[[80, 180], [80, 220], [300, 220]]} />
      <Source src={fig.src} u={fig.u} />
      <El k={fig.serie[0]} a={[80, 60]} b={[300, 60]} label={fig.serie[1]} />
      <El k={fig.shunt[0]} a={[300, 60]} b={[300, 220]} label={fig.shunt[1]} side={1} />
      {fig.vs && <>
        <W p={[[300, 60], [370, 60]]} /><Dot at={[300, 60]} /><Borne at={[374, 60]} />
        <W p={[[300, 220], [370, 220]]} /><Dot at={[300, 220]} /><Borne at={[374, 220]} />
        <Vs x={400} y1={212} y2={68} label={fig.vs} />
      </>}
      <Quest fig={fig} x={190} />
    </Frame>
  );
}

const onde = (forme: "sinus" | "carre") => (t: number) => { const v = Math.sin(2 * Math.PI * t); return forme === "sinus" ? v : v >= 0 ? 1 : -1; };

function Ecran({ fig }: { fig: Fg<"ecran"> }) {
  const d = 26, x0 = 20, y0 = 14, f = onde(fig.forme);
  return (
    <Frame w={480} h={262} label="Écran de l'oscilloscope">
      <rect x={x0} y={y0} width={10 * d} height={8 * d} fill="#101012" stroke={MUT} strokeWidth={2} rx={6} />
      {Array.from({ length: 9 }, (_, k) => <line key={`v${k}`} x1={x0 + (k + 1) * d} y1={y0} x2={x0 + (k + 1) * d} y2={y0 + 8 * d} stroke={MUT} strokeWidth={k === 4 ? 1.4 : 0.5} opacity={k === 4 ? 0.9 : 0.6} />)}
      {Array.from({ length: 7 }, (_, k) => <line key={`h${k}`} x1={x0} y1={y0 + (k + 1) * d} x2={x0 + 10 * d} y2={y0 + (k + 1) * d} stroke={MUT} strokeWidth={k === 3 ? 1.4 : 0.5} opacity={k === 3 ? 0.9 : 0.6} />)}
      <Plot x={x0} y={y0} w={10 * d} h={8 * d} f={(t) => fig.amp * f(t)} from={0} to={10 / fig.per} min={-4} max={4} n={240} />
      <T at={[x0 - 4, y0 + 4 * d + 5]} c={ACC} anchor="end" size={12}>0</T>
      {fig.vdiv && <><T at={[385, 60]} c={MUT} size={13}>Calibre</T><T at={[385, 82]} c={INK} bold size={16}>{fig.vdiv}</T></>}
      {fig.tdiv && <><T at={[385, 130]} c={MUT} size={13}>Base de temps</T><T at={[385, 152]} c={INK} bold size={16}>{fig.tdiv}</T></>}
      {fig.q && <T at={[385, 205]} c={ACC} bold size={15}>{fig.q}</T>}
    </Frame>
  );
}

function Onde({ fig }: { fig: Fg<"onde"> }) {
  const x = 60, y = 50, w = 380, h = 150, z = y + h / 2, f = onde(fig.forme);
  const xc = x + w / 8, xt = x + (3 * w) / 8;
  return (
    <Frame w={480} h={262} label="Signal de la question">
      <Axes x={x} y={y - 12} w={w + 14} h={h + 24} zero={z} xl="temps" yl="tension" />
      <Plot x={x} y={y} w={w} h={h} f={f} from={0} to={2} n={240} />
      {(fig.crete || fig.cc) && <line x1={x} y1={y} x2={x + w} y2={y} stroke={MUT} strokeDasharray="4 5" />}
      {fig.cc && <line x1={x} y1={y + h} x2={x + w} y2={y + h} stroke={MUT} strokeDasharray="4 5" />}
      {fig.crete && <U from={[xc, z]} to={[xc, y]} label={fig.crete} c={INK} />}
      {fig.cc && <U from={[xt + w / 2, y + h]} to={[xt + w / 2, y]} off={0} label={fig.cc} c={INK} />}
      {fig.periode && <>
        <path d={`M${xc} ${y - 22} H${xc + w / 2} M${xc} ${y - 28} v12 M${xc + w / 2} ${y - 28} v12`} stroke={INK} strokeWidth={2} fill="none" />
        <T at={[xc + w / 4, y - 28]} c={INK} bold>{fig.periode}</T>
      </>}
      <Quest fig={fig} />
    </Frame>
  );
}

function Lc({ fig }: { fig: Fg<"lc"> }) {
  const xs = fig.c2 ? [310, 410] : [340];
  const xe = xs[xs.length - 1], xg = fig.r ? 60 : 200;
  return (
    <Frame w={540} h={262} label="Schéma de la question">
      {fig.r ? <><R a={[60, 60]} b={[200, 60]} label={fig.r} /><Borne at={[56, 60]} /><Borne at={[56, 220]} /></> : null}
      <W p={[[200, 60], [xe, 60]]} /><W p={[[xg, 220], [xe, 220]]} />
      <L a={[200, 60]} b={[200, 220]} label={fig.l} labelSide={-1} />
      {xs.map((x, k) => <g key={k}><C a={[x, 60]} b={[x, 220]} label={k ? fig.c2 : fig.c} labelSide={-1} />{k < xs.length - 1 && <><Dot at={[x, 60]} /><Dot at={[x, 220]} /></>}</g>)}
      {fig.r && <><Dot at={[200, 60]} /><Dot at={[200, 220]} /></>}
      <Quest fig={fig} x={260} />
    </Frame>
  );
}

function Redresseur({ fig }: { fig: Fg<"redresseur"> }) {
  const xr = fig.charge ? 450 : 330;
  return (
    <Frame w={580} h={262} label="Schéma de la question">
      <W p={[[60, 110], [60, 60]]} /><W p={[[60, 180], [60, 220]]} />
      <AC a={[60, 180]} b={[60, 110]} label={fig.u} labelSide={-1} />
      {fig.pont ? <>
        <W p={[[60, 60], [150, 60]]} /><W p={[[60, 220], [150, 220]]} />
        <rect x={150} y={44} width={76} height={192} fill={BG} stroke={INK} strokeWidth={2.4} rx={6} />
        <T at={[188, 132]} c={INK} bold>Pont</T><T at={[188, 150]} size={12}>4 diodes</T>
        <T at={[214, 66]} c={ACC} bold>+</T><T at={[214, 226]} c={ACC} bold>−</T>
        <W p={[[226, 60], [xr, 60]]} /><W p={[[226, 220], [xr, 220]]} />
      </> : <>
        <D a={[60, 60]} b={[330, 60]} /><W p={[[330, 60], [xr, 60]]} /><W p={[[60, 220], [xr, 220]]} />
      </>}
      {fig.c && <><C a={[330, 60]} b={[330, 220]} label={fig.c} labelSide={1} pol />{fig.charge && <><Dot at={[330, 60]} /><Dot at={[330, 220]} /></>}</>}
      {fig.charge && <R a={[450, 60]} b={[450, 220]} label={fig.charge} labelSide={1} />}
      {fig.vs && <Vs x={xr + 40} y1={214} y2={66} label={fig.vs} />}
      <Quest fig={fig} x={290} />
    </Frame>
  );
}

function Transfo({ fig }: { fig: Fg<"transfo"> }) {
  return (
    <Frame w={500} h={262} label="Schéma de la question">
      <W p={[[70, 100], [70, 60], [200, 60]]} /><W p={[[70, 170], [70, 210], [200, 210]]} />
      <AC a={[70, 170]} b={[70, 100]} label={fig.u1} labelSide={-1} />
      <L a={[200, 210]} b={[200, 60]} />
      <L a={[262, 60]} b={[262, 210]} />
      <path d="M227 70 V200 M235 70 V200" stroke={INK} strokeWidth={2.4} />
      <W p={[[262, 60], [400, 60]]} /><W p={[[262, 210], [400, 210]]} />
      {fig.charge ? <R a={[400, 60]} b={[400, 210]} label={fig.charge} labelSide={-1} /> : <><Borne at={[404, 60]} /><Borne at={[404, 210]} /></>}
      <T at={[330, 140]} c={ACC} bold size={16}>{fig.u2}</T>
      {fig.n1 && <T at={[212, 236]} c={INK} anchor="end">{fig.n1}</T>}
      {fig.n2 && <T at={[250, 236]} c={INK} anchor="start">{fig.n2}</T>}
      {fig.q && <T at={[250, 30]} c={ACC} bold size={16}>{fig.q}</T>}
    </Frame>
  );
}

function Relais({ fig }: { fig: Fg<"relais"> }) {
  return (
    <Frame w={500} h={262} label="Schéma de la question">
      <W p={[[80, 110], [80, 60], [130, 60]]} /><W p={[[80, 180], [80, 220], [fig.diode ? 430 : 330, 220]]} />
      <Bat a={[80, 180]} b={[80, 110]} label={fig.u} labelSide={1} />
      <Sw a={[130, 60]} b={[230, 60]} closed={fig.sw === "ferme"} label="K" />
      <W p={[[230, 60], [fig.diode ? 430 : 330, 60]]} />
      <L a={[330, 60]} b={[330, 220]} label={fig.nom} labelSide={1} />
      {fig.diode && <><D a={[430, 220]} b={[430, 60]} label="diode" labelSide={1} /><Dot at={[330, 60]} /><Dot at={[330, 220]} /></>}
      {fig.i && <I at={[280, 60]} label={fig.i} />}
      <Quest fig={fig} x={250} />
    </Frame>
  );
}

function Condos({ fig }: { fig: Fg<"condos"> }) {
  const [c1, c2] = fig.c;
  const gauche = fig.u
    ? <><W p={[[80, 110], [80, 60]]} /><W p={[[80, 180], [80, 220]]} /><Bat a={[80, 180]} b={[80, 110]} label={fig.u} labelSide={1} /></>
    : <><Borne at={[76, 60]} /><Borne at={[76, 220]} /><T at={[60, 65]} c={INK} bold>A</T><T at={[60, 225]} c={INK} bold>B</T></>;
  return (
    <Frame w={480} h={262} label="Schéma de la question">
      {gauche}
      {fig.mode === "serie" ? <>
        <C a={[80, 60]} b={[360, 60]} label={c1} /><C a={[360, 60]} b={[360, 220]} label={c2} labelSide={-1} /><W p={[[360, 220], [80, 220]]} />
      </> : fig.mode === "parallele" ? <>
        <W p={[[80, 60], [380, 60]]} /><W p={[[80, 220], [380, 220]]} />
        <C a={[250, 60]} b={[250, 220]} label={c1} labelSide={-1} /><C a={[380, 60]} b={[380, 220]} label={c2} labelSide={-1} />
        <Dot at={[250, 60]} /><Dot at={[250, 220]} />
      </> : <>
        <W p={[[80, 60], [300, 60]]} /><W p={[[80, 220], [300, 220]]} /><C a={[300, 60]} b={[300, 220]} label={c1} labelSide={-1} />
      </>}
      <Quest fig={fig} />
    </Frame>
  );
}

function PotFig({ fig }: { fig: Fg<"pot"> }) {
  return (
    <Frame w={480} h={262} label="Schéma de la question">
      <W p={[[90, 105], [90, 40], [230, 40]]} /><W p={[[90, 175], [90, 230], [230, 230]]} />
      <Bat a={[90, 175]} b={[90, 105]} label={fig.u} labelSide={1} />
      <R a={[230, 40]} b={[230, 230]} label={fig.nom} labelSide={1} />
      <path d="M320 135 H244 M244 135 l10 -6 M244 135 l10 6" stroke={ACC} strokeWidth={2.4} fill="none" />
      <Borne at={[324, 135]} />
      <Vs x={360} y1={230} y2={141} label={fig.vs ?? "Vs"} />
      <Quest fig={fig} />
    </Frame>
  );
}

function Blocs({ fig }: { fig: Fg<"blocs"> }) {
  const n = fig.blocs.length, bw = 110, gap = 50, x0 = 240 - (n * bw + (n - 1) * gap) / 2;
  const fleche = (x1: number, x2: number, k: number) => <path key={`f${k}`} d={`M${x1} 120 H${x2} M${x2} 120 l-9 -6 M${x2} 120 l-9 6`} stroke={INK} strokeWidth={2.4} fill="none" />;
  return (
    <Frame w={480} h={240} label="Schéma de la question">
      {fleche(x0 - 46, x0, -1)}
      {fig.entree && <T at={[x0 - 30, 106]} c={INK} bold>{fig.entree}</T>}
      {fig.blocs.map((b, k) => {
        const x = x0 + k * (bw + gap);
        return <g key={k}><rect x={x} y={88} width={bw} height={64} rx={8} fill={BG} stroke={INK} strokeWidth={2.4} /><T at={[x + bw / 2, 126]} c={ACC} bold size={17}>{b}</T>{fleche(x + bw, x + bw + (k < n - 1 ? gap : 46), k)}</g>;
      })}
      {fig.sortie && <T at={[x0 + n * bw + (n - 1) * gap + 30, 106]} c={INK} bold>{fig.sortie}</T>}
      {fig.q && <T at={[240, 200]} c={ACC} bold size={16}>{fig.q}</T>}
    </Frame>
  );
}

function Contacts({ fig }: { fig: Fg<"contacts"> }) {
  return (
    <Frame w={480} h={262} label="Schéma de la question">
      <W p={[[80, 110], [80, 70], [120, 70]]} /><W p={[[80, 180], [80, 220], [410, 220], [410, 180]]} />
      <Bat a={[80, 180]} b={[80, 110]} label="9 V" labelSide={1} />
      {fig.mode === "serie" ? <>
        <Sw a={[120, 70]} b={[220, 70]} label="A" /><Sw a={[220, 70]} b={[330, 70]} label="B" /><W p={[[330, 70], [410, 70], [410, 110]]} />
      </> : <>
        <W p={[[120, 70], [150, 70]]} /><W p={[[150, 110], [150, 40]]} /><W p={[[310, 110], [310, 40]]} /><Dot at={[150, 70]} /><Dot at={[310, 70]} />
        <Sw a={[150, 40]} b={[310, 40]} label="A" /><Sw a={[150, 110]} b={[310, 110]} label="B" labelSide={1} />
        <W p={[[310, 70], [410, 70], [410, 110]]} />
      </>}
      <Lamp a={[410, 110]} b={[410, 180]} labelSide={-1} />
    </Frame>
  );
}

const FIGS: { [K in DefiFig["t"]]: (p: { fig: Fg<K> }) => React.ReactNode } = {
  boucle: Boucle, serie: Serie, parallele: Parallele, diviseur: Diviseur, mixte: Mixte,
  led: Led, cellule: Cellule, ecran: Ecran, onde: Onde, lc: Lc, redresseur: Redresseur, transfo: Transfo, relais: Relais, condos: Condos, pot: PotFig, blocs: Blocs, contacts: Contacts,
};

const Dessin = ({ fig }: { fig: DefiFig }) => { const F = FIGS[fig.t] as (p: { fig: DefiFig }) => React.ReactNode; return <F fig={fig} />; };

/** La figure d'une question de défi. */
export function Fig({ fig }: { fig: DefiFig }) {
  return (
    <figure className="schema td-fig">
      <Dessin fig={fig} />
      {fig.legende && <figcaption style={{ color: MUT }}>{fig.legende}</figcaption>}
    </figure>
  );
}
