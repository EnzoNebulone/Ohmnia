/** Schémas des leçons du niveau 2 : l'ampli à transistors. */
import { ACC, BG, C, D, Dot, Frame, Gnd, INK, MUT, OK, Q, R, RED, T, W } from "./parts";

const Box = ({ x, y, w, h, title, sub, c = INK }: { x: number; y: number; w: number; h: number; title: string; sub?: string; c?: string }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={10} fill={BG} stroke={c} strokeWidth={2.2} />
    <text x={x + w / 2} y={y + h / 2 + (sub ? -4 : 5)} fill={c} fontSize={13} fontWeight={700} textAnchor="middle">{title}</text>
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

export const S7 = {
  "ampli-plan": () => (
    <Frame w={700} h={260} label="Plan de l'ampli : de la radio au haut-parleur, un module par section">
      <Box x={10} y={40} w={70} h={56} title="Radio" sub="niveau 1" c={MUT} />
      <Arrow a={[80, 68]} b={[96, 68]} />
      <Box x={98} y={40} w={84} h={56} title="Tampon" sub="section 3" />
      <Arrow a={[182, 68]} b={[198, 68]} />
      <Box x={200} y={40} w={92} h={56} title="Entrée diff." sub="section 6" />
      <Arrow a={[292, 68]} b={[308, 68]} />
      <Box x={310} y={40} w={92} h={56} title="Gain ×20" sub="section 5" c={ACC} />
      <Arrow a={[402, 68]} b={[418, 68]} />
      <Box x={420} y={40} w={96} h={56} title="Push-pull" sub="section 7" c={ACC} />
      <Arrow a={[516, 68]} b={[532, 68]} />
      <Box x={534} y={40} w={84} h={56} title="Anti-ploc" sub="section 2" />
      <Arrow a={[618, 68]} b={[634, 68]} />
      <path d="M636 54 h12 l14 -14 v56 l-14 -14 h-12 Z" fill={BG} stroke={ACC} strokeWidth={2.2} />
      <path d="M468 96 V130 H246 V96" fill="none" stroke={OK} strokeWidth={2} strokeDasharray="6 4" />
      <T at={[357, 148]} c={OK} size={12}>contre-réaction · section 8</T>
      <Box x={140} y={180} w={200} h={52} title="Alimentation 12 V" sub="zener + ballast · section 9" c={RED} />
      <Box x={370} y={180} w={170} h={52} title="Voyant, sources" sub="section 4" />
      <T at={[350, 252]} size={12}>Section 1 : le plan · section 10 : le contrôle final.</T>
    </Frame>
  ),
  "bjt-diodes": () => (
    <Frame w={520} h={220} label="Au test de diode, un NPN montre deux jonctions qui partent de la base">
      <T at={[90, 110]} c={INK} bold>B</T>
      <W p={[[110, 106], [200, 106]]} /><Dot at={[200, 106]} />
      <D a={[200, 106]} b={[320, 50]} label="B → C" labelSide={-1} />
      <D a={[200, 106]} b={[320, 170]} label="B → E" labelSide={1} />
      <T at={[350, 46]} c={INK} bold>C</T><T at={[350, 176]} c={INK} bold>E</T>
      <T at={[440, 100]} c={ACC} bold>0,6 à 0,7 V</T>
      <T at={[440, 124]} c={MUT} size={12}>dans chaque jonction</T>
      <T at={[440, 148]} c={RED} size={12}>rien entre C et E</T>
    </Frame>
  ),
  "bjt-pnp-seul": () => (
    <Frame w={560} h={270} label="Couper le fil du + : un PNP, émetteur au +, base tirée vers la masse">
      <W p={[[120, 30], [420, 30]]} /><T at={[90, 34]} c={INK}>+12 V</T>
      <Q at={[388, 80]} pnp flip label="PNP" />
      <W p={[[400, 30], [400, 40]]} />
      <W p={[[400, 120], [400, 150]]} />
      <R a={[400, 150]} b={[400, 220]} label="charge" labelSide={1} c={ACC} />
      <Gnd at={[400, 220]} />
      <R a={[300, 30]} b={[300, 80]} label="rappel" labelSide={-1} />
      <W p={[[300, 80], [358, 80]]} /><Dot at={[300, 80]} />
      <R a={[300, 80]} b={[300, 160]} label="RB" labelSide={-1} />
      <W p={[[300, 160], [300, 220]]} /><Gnd at={[300, 220]} />
      <T at={[190, 200]} c={INK} size={13}>le courant de base</T>
      <T at={[190, 218]} c={INK} size={13}>descend vers la masse</T>
    </Frame>
  ),
  "bjt-pnp-haut": () => (
    <Frame w={560} h={270} label="Commuter le + : un PNP côté haut, piloté par un petit NPN">
      <W p={[[120, 30], [420, 30]]} /><T at={[90, 34]} c={INK}>+12 V</T>
      <Q at={[388, 80]} pnp flip label="PNP" />
      <W p={[[400, 30], [400, 40]]} />
      <W p={[[400, 120], [400, 150]]} />
      <R a={[400, 150]} b={[400, 220]} label="charge" labelSide={1} c={ACC} />
      <Gnd at={[400, 220]} />
      <R a={[300, 30]} b={[300, 80]} label="rappel" labelSide={-1} />
      <W p={[[300, 80], [358, 80]]} /><Dot at={[300, 80]} />
      <R a={[300, 80]} b={[300, 140]} label="R" labelSide={-1} />
      <Q at={[288, 180]} label="NPN" />
      <W p={[[300, 220], [300, 235]]} /><Gnd at={[300, 235]} />
      <W p={[[120, 180], [150, 180]]} /><T at={[100, 184]} c={INK}>3,3 V</T>
      <R a={[150, 180]} b={[258, 180]} label="RB" />
    </Frame>
  ),
  "bjt-antiploc": () => (
    <Frame w={600} h={280} label="Relais anti-ploc : il colle environ une seconde après la mise sous tension">
      <W p={[[60, 30], [500, 30]]} /><T at={[40, 34]} c={INK}>+12 V</T>
      <R a={[120, 30]} b={[120, 110]} label="R 33 kΩ" labelSide={-1} />
      <Dot at={[120, 130]} /><W p={[[120, 110], [120, 150]]} />
      <C a={[120, 150]} b={[120, 230]} label="C 47 µF" labelSide={-1} />
      <W p={[[120, 130], [60, 130]]} /><D a={[60, 130]} b={[60, 50]} /><W p={[[60, 50], [60, 30]]} /><T at={[62, 150]} c={INK} size={12}>décharge</T>
      <W p={[[120, 130], [190, 130]]} />
      <D a={[190, 130]} b={[270, 130]} zener label="5,6 V" />
      <R a={[270, 130]} b={[358, 130]} label="10 kΩ" />
      <R a={[400, 30]} b={[400, 90]} label="relais 1,2 kΩ" labelSide={1} c={ACC} />
      <D a={[470, 90]} b={[470, 30]} label="roue libre" labelSide={-1} />
      <W p={[[400, 90], [470, 90]]} /><Dot at={[400, 90]} />
      <Q at={[388, 130]} />
      <W p={[[400, 170], [400, 230]]} />
      <W p={[[60, 230], [500, 230]]} /><Gnd at={[300, 230]} />
      <T at={[300, 265]} c={ACC} bold>retard ≈ 0,7 × R × C</T>
    </Frame>
  ),
  "bjt-vbe-mult": () => (
    <Frame w={520} h={260} label="Multiplicateur de VBE : V = VBE × (1 + R1 / R2), entre les bases du push-pull">
      <W p={[[260, 30], [260, 90]]} /><Dot at={[260, 40]} /><T at={[300, 34]} c={INK}>vers la base du NPN</T>
      <W p={[[160, 40], [260, 40]]} />
      <R a={[160, 40]} b={[160, 120]} label="R1" labelSide={-1} />
      <Dot at={[160, 130]} /><W p={[[160, 120], [160, 140]]} />
      <W p={[[160, 130], [218, 130]]} />
      <R a={[160, 140]} b={[160, 220]} label="R2" labelSide={-1} />
      <Q at={[248, 130]} />
      <W p={[[260, 170], [260, 220]]} /><W p={[[160, 220], [260, 220]]} /><Dot at={[260, 220]} />
      <T at={[300, 240]} c={INK}>vers la base du PNP</T>
      <T at={[420, 130]} c={ACC} bold>collé au radiateur</T>
    </Frame>
  ),
  "ampli-boucle": () => (
    <Frame w={620} h={270} label="L'ampli bouclé : la sortie revient sur la base 2 de la paire, par Rf et Rg">
      <rect x={180} y={60} width={250} height={80} rx={10} fill={BG} stroke={ACC} strokeWidth={2.2} />
      <T at={[305, 95]} c={ACC} bold>paire → gain → push-pull</T>
      <T at={[305, 118]} c={MUT} size={12}>gain propre de plusieurs milliers</T>
      <W p={[[70, 80], [180, 80]]} /><T at={[50, 84]} c={INK}>radio</T><T at={[195, 74]} c={MUT} size={11}>B1</T>
      <W p={[[430, 100], [540, 100]]} /><T at={[565, 104]} c={INK}>HP</T><Dot at={[500, 100]} />
      <W p={[[500, 100], [500, 200]]} />
      <R a={[500, 200]} b={[380, 200]} label="Rf 27 kΩ" />
      <Dot at={[350, 200]} /><W p={[[380, 200], [150, 200], [150, 120], [180, 120]]} /><T at={[195, 126]} c={MUT} size={11}>B2</T>
      <R a={[350, 200]} b={[350, 245]} label="Rg 1 kΩ" labelSide={1} />
      <C a={[350, 245]} b={[350, 262]} />
      <T at={[540, 240]} c={OK} bold>G = 1 + Rf / Rg</T>
    </Frame>
  ),
  "bjt-limite": () => (
    <Frame w={600} h={260} label="Limitation de courant : au-delà de 0,65 V sur Rs, le petit NPN vole la base du ballast">
      <W p={[[40, 50], [240, 50]]} /><T at={[30, 40]} c={INK} anchor="start">entrée</T>
      <g transform="rotate(-90 260 70)"><Q at={[260, 70]} /></g>
      <W p={[[280, 50], [330, 50]]} />
      <R a={[330, 50]} b={[430, 50]} label="Rs" c={ACC} />
      <W p={[[430, 50], [540, 50]]} /><T at={[565, 54]} c={INK}>sortie</T>
      <R a={[120, 50]} b={[120, 130]} label="R" labelSide={-1} />
      <W p={[[120, 130], [260, 130], [260, 100]]} /><Dot at={[120, 130]} />
      <D a={[120, 220]} b={[120, 130]} zener label="référence" labelSide={-1} />
      <W p={[[40, 220], [540, 220]]} /><Gnd at={[300, 220]} />
      <Q at={[388, 140]} label="protection" />
      <W p={[[400, 100], [400, 80], [260, 80], [260, 100]]} c={RED} />
      <W p={[[358, 140], [330, 140], [330, 50]]} /><Dot at={[330, 50]} />
      <W p={[[400, 180], [400, 195], [450, 195], [450, 50]]} /><Dot at={[450, 50]} />
      <T at={[300, 250]} c={ACC} bold>Ilimite ≈ 0,65 V / Rs</T>
    </Frame>
  ),
};
