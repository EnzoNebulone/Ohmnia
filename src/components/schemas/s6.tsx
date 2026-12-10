/** Schémas des leçons interactives du niveau 1 (v4.2). */
import { ACC, Axes, BG, BLUE, C, D, Dot, Frame, Gnd, INK, L, MUT, OK, Op, Plot, Pot, R, RED, T, W } from "./parts";

const Box = ({ x, y, w, h, title, sub, c = INK }: { x: number; y: number; w: number; h: number; title: string; sub?: string; c?: string }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={10} fill={BG} stroke={c} strokeWidth={2.2} />
    <text x={x + w / 2} y={y + h / 2 + (sub ? -4 : 5)} fill={c} fontSize={14} fontWeight={700} textAnchor="middle">{title}</text>
    {sub && <text x={x + w / 2} y={y + h / 2 + 14} fill={MUT} fontSize={11} textAnchor="middle">{sub}</text>}
  </g>
);
const Arrow = ({ a, b, c = MUT }: { a: [number, number]; b: [number, number]; c?: string }) => {
  const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  return (
    <g>
      <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={c} strokeWidth={2} />
      <path d="M-9 -5 L0 0 L-9 5" fill="none" stroke={c} strokeWidth={2} transform={`translate(${b[0]} ${b[1]}) rotate(${ang})`} />
    </g>
  );
};

export const S6 = {
  "radio-plan": () => (
    <Frame w={680} h={250} label="Plan de la radio AM : antenne, accord LC, détection, filtre, volume, amplificateur, haut-parleur, alimentation">
      <path d="M30 30 V90 M14 30 L30 48 L46 30" stroke={INK} strokeWidth={2.2} fill="none" />
      <T at={[30, 112]} size={11}>antenne</T>
      <Arrow a={[46, 70]} b={[66, 70]} />
      <Box x={68} y={40} w={96} h={60} title="Accord LC" sub="1.5 · 1.7" c={BLUE} />
      <Arrow a={[164, 70]} b={[184, 70]} />
      <Box x={186} y={40} w={96} h={60} title="Détecteur" sub="diode · 1.6" c={ACC} />
      <Arrow a={[282, 70]} b={[302, 70]} />
      <Box x={304} y={40} w={96} h={60} title="Filtre RC" sub="1.4" c={OK} />
      <Arrow a={[400, 70]} b={[420, 70]} />
      <Box x={422} y={40} w={80} h={60} title="Volume" sub="1.2" />
      <Arrow a={[502, 70]} b={[522, 70]} />
      <Box x={524} y={40} w={80} h={60} title="Ampli" sub="ch. 2" />
      <Arrow a={[604, 70]} b={[622, 70]} />
      <path d="M624 56 h12 l14 -14 v56 l-14 -14 h-12 Z" fill={BG} stroke={ACC} strokeWidth={2.2} />
      <Box x={186} y={160} w={214} h={56} title="Alimentation 9 V" sub="régulation zener 1.2 · redressement 1.6" c={RED} />
      <Arrow a={[400, 188]} b={[560, 188]} c={RED} /><Arrow a={[560, 188]} b={[560, 104]} c={RED} />
      <Box x={430} y={160} w={110} h={56} title="Voyants" sub="LED · 1.2 · 1.9" />
      <T at={[340, 242]} size={12}>Chaque section du niveau ajoute un module au poste.</T>
    </Frame>
  ),
  "source-courant": () => (
    <Frame w={560} h={230} label="Symboles de source de courant et caractéristiques idéales">
      <circle cx={90} cy={110} r={30} fill={BG} stroke={INK} strokeWidth={2.2} />
      <path d="M90 130 V88 M82 98 L90 86 L98 98" stroke={ACC} strokeWidth={2.4} fill="none" />
      <W p={[[90, 30], [90, 80]]} /><W p={[[90, 140], [90, 190]]} />
      <T at={[140, 115]} c={ACC} bold anchor="start">1 mA</T>
      <T at={[90, 218]} size={12}>source de courant</T>
      <Axes x={300} y={30} w={230} h={150} xl="R charge" yl="I" />
      <Plot x={300} y={30} w={210} h={150} from={0} to={1} min={0} max={1} f={(t) => (t < 0.7 ? 0.6 : 0.6 * 0.7 / t)} c={ACC} />
      <line x1={447} y1={35} x2={447} y2={180} stroke={RED} strokeDasharray="5 4" />
      <T at={[447, 200]} c={RED} size={12}>limite de compliance</T>
      <T at={[370, 66]} c={ACC} size={12}>courant constant</T>
    </Frame>
  ),
  "charge-courbe": () => (
    <Frame w={560} h={260} label="Effet de charge : Vout sur Vvide en fonction du rapport Rcharge sur Rsortie">
      <Axes x={60} y={20} w={460} h={190} xl="Rcharge / Rsortie (0,1 à 100, échelle log)" yl="Vout / Vvide" />
      <Plot x={60} y={20} w={440} h={190} from={-1} to={2} min={0} max={1} f={(e) => { const k = 10 ** e; return k / (1 + k); }} c={ACC} />
      {[[-1, "0,1"], [0, "1"], [1, "10"], [2, "100"]].map(([e, t]) => (
        <g key={String(t)}>
          <line x1={60 + ((Number(e) + 1) / 3) * 440} x2={60 + ((Number(e) + 1) / 3) * 440} y1={205} y2={215} stroke={MUT} />
          <T at={[60 + ((Number(e) + 1) / 3) * 440, 230]} size={12}>{t}</T>
        </g>
      ))}
      <T at={[50, 30]} anchor="end" size={12}>1</T><T at={[50, 120]} anchor="end" size={12}>0,5</T>
      <circle cx={60 + (1 / 3) * 440} cy={20 + 190 * 0.5} r={5} fill={RED} />
      <T at={[220, 110]} c={RED} anchor="start" size={12}>égales : la moitié</T>
      <circle cx={60 + (2 / 3) * 440} cy={20 + 190 * (1 - 10 / 11)} r={5} fill={OK} />
      <T at={[360, 60]} c={OK} anchor="start" size={12}>×10 : 91 %</T>
    </Frame>
  ),
  "pile-faible": () => (
    <Frame w={540} h={260} label="Alarme « pile faible » : un diviseur sur la pile, une référence, un comparateur, une LED">
      <W p={[[60, 20], [430, 20]]} /><T at={[50, 24]} c={ACC} anchor="end" bold>pile</T>
      <W p={[[110, 240], [430, 240]]} /><Gnd at={[270, 240]} />
      <Pot a={[110, 20]} b={[110, 128]} label="R1" sub="réglage" labelSide={1} />
      <R a={[110, 128]} b={[110, 240]} label="R2 10k" labelSide={1} />
      <R a={[430, 20]} b={[430, 128]} label="R3" />
      <D a={[430, 240]} b={[430, 128]} zener label="réf. 2,5 V" />
      <W p={[[110, 128], [180, 128], [180, 113], [215, 113]]} /><Dot at={[110, 128]} /><T at={[150, 120]} c={ACC} bold>X</T>
      <W p={[[430, 128], [385, 128], [385, 195], [200, 195], [200, 143], [215, 143]]} /><Dot at={[430, 128]} /><T at={[400, 120]} c={ACC} bold>Y</T>
      <Op at={[260, 128]} flip label="comp." />
      <W p={[[305, 128], [340, 128]]} />
      <W p={[[340, 20], [340, 40]]} />
      <D a={[340, 40]} b={[340, 80]} led={RED} />
      <R a={[340, 80]} b={[340, 128]} label="R5" />
      <T at={[270, 226]} size={12}>X &lt; Y (pile trop basse) : sortie à la masse, la LED s'allume</T>
    </Frame>
  ),
  "lc-accord": () => (
    <Frame w={420} h={240} label="Circuit accordé LC parallèle entre l'antenne et la masse">
      <path d="M60 20 V70 M44 20 L60 38 L76 20" stroke={INK} strokeWidth={2.2} fill="none" />
      <W p={[[60, 70], [60, 90], [300, 90]]} />
      <L a={[130, 90]} b={[130, 200]} label="L" labelSide={1} />
      <C a={[220, 120]} b={[220, 170]} label="C" labelSide={-1} />
      <W p={[[220, 90], [220, 120]]} /><W p={[[220, 170], [220, 200]]} />
      <W p={[[130, 200], [300, 200]]} /><Gnd at={[130, 200]} />
      <Dot at={[130, 90]} /><Dot at={[220, 90]} />
      <circle cx={304} cy={90} r={4} fill="none" stroke={INK} strokeWidth={2} />
      <T at={[330, 94]} c={ACC} anchor="start" bold>vers le détecteur</T>
    </Frame>
  ),
};
