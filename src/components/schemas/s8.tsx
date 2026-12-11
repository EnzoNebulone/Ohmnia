/** Schémas des leçons du niveau 3 : la radio nomade, à transistors à effet de champ. */
import { ACC, Axes, BG, C, D, Dot, F, Frame, Gnd, INK, Lamp, M, MUT, OK, Plot, Q, R, RED, Sw, T, W } from "./parts";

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

export const S8 = {
  "nomade-plan": () => (
    <Frame w={700} h={280} label="Plan de la radio nomade : un module à FET par section">
      <Box x={10} y={30} w={96} h={56} title="Antenne active" sub="sections 2 et 4" c={ACC} />
      <Arrow a={[106, 58]} b={[126, 58]} />
      <Box x={128} y={30} w={100} h={56} title="Sélecteur" sub="section 5" />
      <Arrow a={[228, 58]} b={[248, 58]} />
      <Box x={250} y={30} w={110} h={56} title="Radio + ampli" sub="niveaux 1 et 2" c={MUT} />
      <Arrow a={[360, 58]} b={[380, 58]} />
      <path d="M384 44 h12 l14 -14 v56 l-14 -14 h-12 Z" fill={BG} stroke={MUT} strokeWidth={2.2} />
      <Box x={450} y={30} w={110} h={56} title="Voyant de marche" sub="section 3" />
      <Box x={580} y={30} w={110} h={56} title="Accord motorisé" sub="section 9" />
      <Box x={10} y={150} w={130} h={56} title="Chargeur" sub="section 10" c={RED} />
      <Arrow a={[140, 178]} b={[166, 178]} />
      <Box x={168} y={150} w={120} h={56} title="Batterie 12 V" sub="NiMH, 10 éléments" c={ACC} />
      <Arrow a={[288, 178]} b={[314, 178]} />
      <Box x={316} y={150} w={130} h={56} title="Interrupteur général" sub="section 7" />
      <Arrow a={[446, 178]} b={[472, 178]} />
      <Box x={474} y={150} w={100} h={56} title="Marche/veille" sub="section 8" />
      <Box x={590} y={150} w={100} h={56} title="Cadran éclairé" sub="section 6" />
      <T at={[350, 250]} size={12}>Section 1 : le plan et le FET · section 10 : le chargeur et le contrôle final.</T>
    </Frame>
  ),
  "jfet-suiveur": () => (
    <Frame w={560} h={270} label="Suiveur de source à JFET : la grille à 0 V, la source un peu au-dessus">
      <W p={[[300, 30], [300, 62]]} /><T at={[300, 22]} c={INK}>+12 V</T>
      <F at={[288, 102]} type="njfet" />
      <W p={[[300, 142], [300, 160]]} /><Dot at={[300, 150]} />
      <R a={[300, 160]} b={[300, 230]} label="RS" labelSide={1} /><Gnd at={[300, 230]} />
      <W p={[[120, 112], [258, 112]]} /><T at={[85, 116]} c={INK}>entrée</T><Dot at={[180, 112]} />
      <R a={[180, 112]} b={[180, 230]} label="10 MΩ" labelSide={-1} /><Gnd at={[180, 230]} />
      <W p={[[300, 150], [420, 150]]} /><T at={[455, 154]} c={ACC} bold>sortie</T>
      <T at={[455, 200]} c={MUT} size={12}>VS = ID × RS</T>
    </Frame>
  ),
  "jfet-antenne": () => (
    <Frame w={600} h={280} label="Antenne active : un suiveur à JFET dont la charge est une source de courant">
      <W p={[[60, 30], [60, 120]]} c={ACC} /><path d="M50 30 L60 14 L70 30" fill="none" stroke={ACC} strokeWidth={2.2} />
      <T at={[60, 140]} c={ACC} bold>fouet 50 cm</T>
      <W p={[[60, 120], [150, 120], [150, 132], [218, 132]]} /><Dot at={[150, 132]} />
      <R a={[150, 132]} b={[150, 240]} label="10 MΩ" labelSide={-1} /><Gnd at={[150, 240]} />
      <W p={[[260, 20], [260, 82]]} /><T at={[260, 14]} c={INK}>+12 V</T>
      <F at={[248, 122]} type="njfet" label="J1" />
      <Dot at={[260, 170]} /><W p={[[260, 162], [260, 180]]} />
      <F at={[248, 220]} type="njfet" label="J2" />
      <W p={[[218, 230], [200, 230], [200, 262], [260, 262], [260, 260]]} /><Gnd at={[260, 262]} />
      <W p={[[260, 170], [420, 170]]} /><T at={[470, 174]} c={ACC} bold>vers le sélecteur</T>
      <T at={[470, 70]} c={INK} size={13}>J2, grille à sa source :</T>
      <T at={[470, 92]} c={INK} size={13}>il impose IDSS dans J1</T>
      <T at={[470, 120]} c={OK} size={13}>J1 et J2 appariés : VGS1 = 0</T>
    </Frame>
  ),
  "jfet-voyant-simple": () => (
    <Frame w={560} h={250} label="Le JFET, grille reliée à la source : une source de courant à deux pattes">
      <W p={[[300, 20], [300, 40]]} /><T at={[300, 14]} c={INK}>batterie 9 à 14 V</T>
      <D a={[300, 40]} b={[300, 100]} led={ACC} label="voyant" labelSide={1} />
      <W p={[[300, 100], [300, 110]]} />
      <F at={[288, 150]} type="njfet" />
      <W p={[[300, 190], [300, 222]]} /><Dot at={[300, 210]} />
      <W p={[[258, 160], [230, 160], [230, 210], [300, 210]]} />
      <Gnd at={[300, 222]} />
      <T at={[450, 120]} c={ACC} bold>courant = IDSS</T>
      <T at={[450, 146]} c={INK} size={13}>de 9 V à 14 V</T>
    </Frame>
  ),
  "jfet-diode-courant": () => (
    <Frame w={560} h={260} label="Source de courant à JFET : RS sous la source règle le courant">
      <W p={[[300, 20], [300, 40]]} /><T at={[300, 14]} c={INK}>batterie 9 à 14 V</T>
      <D a={[300, 40]} b={[300, 100]} led={ACC} label="voyant" labelSide={1} />
      <W p={[[300, 100], [300, 110]]} />
      <F at={[288, 150]} type="njfet" />
      <R a={[300, 190]} b={[300, 240]} label="RS" labelSide={1} />
      <W p={[[258, 160], [230, 160], [230, 240], [300, 240]]} /><Dot at={[300, 240]} />
      <W p={[[300, 240], [300, 248]]} /><Gnd at={[300, 248]} />
      <T at={[450, 110]} c={ACC} bold>le courant ne suit pas la batterie</T>
      <T at={[450, 140]} c={INK} size={13}>RS = 0 : ID = IDSS</T>
      <T at={[450, 165]} c={INK} size={13}>RS &gt; 0 : ID &lt; IDSS</T>
    </Frame>
  ),
  "fet-selecteur": () => (
    <Frame w={600} h={260} label="Sélecteur de source : deux interrupteurs analogiques, un seul fermé à la fois">
      <T at={[60, 64]} c={INK}>antenne</T><W p={[[100, 60], [200, 60]]} />
      <Sw a={[200, 60]} b={[300, 60]} closed c={ACC} />
      <T at={[60, 164]} c={INK}>entrée aux</T><W p={[[110, 160], [200, 160]]} />
      <Sw a={[200, 160]} b={[300, 160]} />
      <W p={[[300, 60], [360, 60], [360, 160], [300, 160]]} /><Dot at={[360, 110]} />
      <W p={[[360, 110], [440, 110]]} /><T at={[480, 114]} c={ACC} bold>vers l'ampli</T>
      <R a={[400, 110]} b={[400, 220]} label="charge" labelSide={1} /><Gnd at={[400, 220]} />
      <T at={[250, 110]} c={MUT} size={12}>RON de chaque FET</T>
      <T at={[250, 230]} c={MUT} size={12}>commandes en opposition : NON entre les deux grilles</T>
    </Frame>
  ),
  "fet-echantillon": () => (
    <Frame w={600} h={240} label="Échantillonneur-bloqueur : l'interrupteur charge C, puis C garde la tension">
      <W p={[[60, 110], [150, 110]]} /><T at={[40, 114]} c={INK}>signal</T>
      <Sw a={[150, 110]} b={[250, 110]} c={ACC} label="FET" />
      <W p={[[250, 110], [330, 110]]} /><Dot at={[300, 110]} />
      <C a={[300, 110]} b={[300, 200]} label="C" labelSide={-1} /><Gnd at={[300, 200]} />
      <Box x={330} y={84} w={110} h={52} title="suiveur" sub="entrée à FET" />
      <W p={[[440, 110], [520, 110]]} /><T at={[555, 114]} c={ACC} bold>tenue</T>
      <T at={[300, 230]} c={MUT} size={12}>fuite I : la tension dérive de I / C volts par seconde</T>
    </Frame>
  ),
  "fet-p-commande": () => (
    <Frame w={600} h={290} label="Interrupteur général : un MOSFET P côté haut, piloté par un petit MOSFET N">
      <W p={[[100, 30], [500, 30]]} /><T at={[70, 34]} c={INK}>+12 V</T>
      <F at={[408, 80]} type="pmos" flip label="P" />
      <W p={[[420, 30], [420, 40]]} />
      <W p={[[420, 120], [420, 160]]} />
      <Lamp a={[420, 160]} b={[420, 230]} label="radio" labelSide={1} on />
      <Gnd at={[420, 230]} />
      <R a={[300, 30]} b={[300, 92]} label="100 kΩ" labelSide={-1} />
      <W p={[[300, 92], [378, 92]]} /><Dot at={[300, 92]} />
      <R a={[300, 92]} b={[300, 150]} label="10 kΩ" labelSide={-1} />
      <F at={[288, 190]} type="nmos" label="2N7000" />
      <W p={[[300, 230], [300, 245]]} /><Gnd at={[300, 245]} />
      <W p={[[120, 202], [258, 202]]} /><T at={[100, 206]} c={INK}>3,3 V</T>
      <Dot at={[200, 202]} /><R a={[200, 202]} b={[200, 262]} label="100 kΩ" labelSide={-1} /><Gnd at={[200, 262]} />
      <T at={[530, 110]} c={ACC} bold>3,3 V → N passant</T>
      <T at={[530, 135]} c={INK} size={12}>→ grille du P tirée bas</T>
      <T at={[530, 160]} c={OK} size={12}>→ radio alimentée</T>
    </Frame>
  ),
  "cmos-nand": () => (
    <Frame w={560} h={330} label="Porte NON-ET : deux P en parallèle en haut, deux N en série en bas">
      <W p={[[180, 24], [420, 24]]} /><T at={[300, 16]} c={INK}>+VDD</T>
      <W p={[[212, 24], [212, 34]]} /><W p={[[392, 24], [392, 34]]} />
      <F at={[200, 74]} type="pmos" flip label="A" />
      <F at={[380, 74]} type="pmos" flip label="B" />
      <W p={[[212, 114], [212, 130], [392, 130], [392, 114]]} /><Dot at={[300, 130]} />
      <W p={[[300, 130], [300, 135]]} />
      <W p={[[300, 130], [470, 130]]} /><T at={[500, 134]} c={ACC} bold>S</T>
      <F at={[288, 175]} label="A" />
      <F at={[288, 255]} label="B" />
      <Gnd at={[300, 295]} />
      <T at={[120, 200]} c={MUT} size={12}>S = 0 seulement</T>
      <T at={[120, 220]} c={MUT} size={12}>si A = 1 et B = 1</T>
    </Frame>
  ),
  "bascule-veille": () => (
    <Frame w={640} h={240} label="Marche/veille : un seul bouton, une bascule CMOS qui retient l'état">
      <Sw a={[40, 110]} b={[110, 110]} label="bouton" />
      <Box x={130} y={80} w={110} h={60} title="anti-rebond" sub="RC + hystérésis" />
      <Arrow a={[240, 110]} b={[268, 110]} />
      <Box x={270} y={80} w={120} h={60} title="bascule" sub="change à chaque appui" c={ACC} />
      <Arrow a={[390, 110]} b={[418, 110]} />
      <Box x={420} y={80} w={100} h={60} title="P côté haut" sub="section 7" />
      <Arrow a={[520, 110]} b={[548, 110]} />
      <Box x={550} y={80} w={80} h={60} title="radio" c={OK} />
      <T at={[330, 190]} c={INK} size={13}>en veille, seuls l'anti-rebond et la bascule restent alimentés</T>
      <T at={[330, 212]} c={MUT} size={12}>CMOS au repos : quelques microampères</T>
    </Frame>
  ),
  "chargeur-cc": () => (
    <Frame w={620} h={290} label="Chargeur à courant constant : le NPN surveille RS et retient la grille">
      <W p={[[80, 30], [420, 30]]} /><T at={[60, 34]} c={INK}>18 V</T>
      <W p={[[420, 30], [420, 50]]} />
      <Box x={370} y={50} w={100} h={46} title="batterie" sub="12 V NiMH" c={ACC} />
      <W p={[[420, 96], [420, 112]]} />
      <F at={[408, 152]} label="MOSFET" />
      <W p={[[420, 192], [420, 200]]} /><Dot at={[420, 200]} />
      <R a={[420, 200]} b={[420, 262]} label="RS" labelSide={1} /><Gnd at={[420, 262]} />
      <R a={[200, 30]} b={[200, 110]} label="10 kΩ" labelSide={-1} />
      <W p={[[200, 110], [200, 164], [378, 164]]} /><Dot at={[200, 164]} />
      <Q at={[188, 210]} />
      <W p={[[200, 170], [200, 164]]} />
      <W p={[[200, 250], [200, 262]]} /><Gnd at={[200, 262]} />
      <W p={[[158, 210], [130, 210], [130, 200]]} /><W p={[[130, 200], [130, 186], [300, 186], [300, 200], [420, 200]]} />
      <T at={[540, 210]} c={ACC} bold>I ≈ 0,65 V / RS</T>
      <T at={[540, 235]} c={MUT} size={12}>le NPN conduit dès que</T>
      <T at={[540, 252]} c={MUT} size={12}>RS porte 0,65 V</T>
    </Frame>
  ),
  "fet-soa": () => (
    <Frame w={560} h={250} label="Aire de sécurité (échelles log) : en continu, la puissance limite tout">
      <Axes x={60} y={20} w={440} h={190} xl="VDS" yl="ID" />
      <Plot x={60} y={20} w={440} h={190} from={0} to={1} min={0} max={1} f={(t) => (t < 0.25 ? 0.92 : 0.92 - (t - 0.25) * 1.05)} c={ACC} />
      <Plot x={60} y={20} w={440} h={190} from={0} to={1} min={0} max={1} f={(t) => (t < 0.25 ? 0.92 : t < 0.7 ? 0.92 - (t - 0.25) * 0.4 : 0.74 - (t - 0.7) * 2)} c={OK} dash />
      <T at={[200, 60]} c={ACC} bold>continu (DC)</T>
      <T at={[420, 80]} c={OK} bold>impulsion 1 ms</T>
      <T at={[280, 236]} c={MUT} size={12}>en linéaire, rester sous la ligne DC, et la redresser avec la température</T>
    </Frame>
  ),
  "pont-h-moteur": () => (
    <Frame w={600} h={280} label="Accord motorisé : le pont en H fait tourner le moteur du condensateur variable dans les deux sens">
      <W p={[[120, 30], [480, 30]]} /><T at={[300, 22]} c={INK}>+12 V</T>
      <W p={[[152, 30], [152, 50]]} /><F at={[140, 90]} type="pmos" flip label="P1" />
      <W p={[[452, 30], [452, 50]]} /><F at={[440, 90]} type="pmos" flip label="P2" />
      <F at={[140, 190]} label="N1" /><F at={[440, 190]} label="N2" />
      <W p={[[152, 130], [152, 150]]} /><W p={[[452, 130], [452, 150]]} />
      <Dot at={[152, 140]} /><Dot at={[452, 140]} />
      <W p={[[152, 140], [270, 140]]} /><W p={[[330, 140], [452, 140]]} />
      <M a={[270, 140]} b={[330, 140]} letter="M" />
      <W p={[[152, 230], [152, 250], [452, 250], [452, 230]]} /><Gnd at={[300, 250]} />
      <T at={[300, 100]} c={OK} size={12}>P1 + N2 : vers les aigus</T>
      <T at={[300, 180]} c={ACC} size={12}>P2 + N1 : vers les graves</T>
      <T at={[300, 274]} c={RED} size={12}>P1 + N1 ensemble : court-circuit</T>
    </Frame>
  ),
  "fet-niveau-logique": () => (
    <Frame w={560} h={250} label="Seuil et pleine conduction : un MOSFET « niveau logique » s'ouvre en grand dès 4,5 V">
      <Axes x={60} y={20} w={440} h={190} xl="VGS (0 à 10 V)" yl="ID" />
      <Plot x={60} y={20} w={440} h={190} from={0} to={10} min={0} max={10} f={(v) => (v < 1.5 ? 0 : Math.min(9.5, 2.2 * (v - 1.5) ** 2))} c={ACC} />
      <Plot x={60} y={20} w={440} h={190} from={0} to={10} min={0} max={10} f={(v) => (v < 3.5 ? 0 : Math.min(9.5, 0.6 * (v - 3.5) ** 2))} c={RED} />
      <T at={[200, 60]} c={ACC} bold>niveau logique</T>
      <T at={[420, 110]} c={RED} bold>standard</T>
      <W p={[[192, 30], [192, 210]]} c={MUT} dash /><T at={[192, 228]} c={MUT} size={12}>3,3 V</T>
    </Frame>
  ),
  "fet-roue-libre": () => (
    <Frame w={560} h={250} label="Couper une bobine : sans chemin, la tension s'envole ; la diode lui en offre un">
      <W p={[[300, 20], [300, 40]]} /><T at={[300, 14]} c={INK}>+12 V</T>
      <R a={[300, 40]} b={[300, 110]} label="moteur" labelSide={1} c={ACC} />
      <D a={[390, 110]} b={[390, 40]} label="roue libre" labelSide={-1} />
      <W p={[[300, 40], [390, 40]]} /><W p={[[300, 110], [390, 110]]} /><Dot at={[300, 110]} />
      <W p={[[300, 110], [300, 120]]} />
      <F at={[288, 160]} />
      <W p={[[300, 200], [300, 214]]} /><Gnd at={[300, 214]} />
      <T at={[140, 120]} c={RED} bold>sans diode :</T>
      <T at={[140, 145]} c={INK} size={13}>V = L × di/dt</T>
      <T at={[140, 170]} c={MUT} size={12}>des centaines de volts</T>
    </Frame>
  ),
  "fet-sc-pont": () => (
    <Frame w={600} h={270} label="Préampli d'antenne : JFET source commune, RS en partie découplée">
      <W p={[[320, 20], [320, 40]]} /><T at={[320, 14]} c={INK}>+12 V</T>
      <R a={[320, 40]} b={[320, 100]} label="RD" labelSide={1} />
      <Dot at={[320, 100]} /><W p={[[320, 100], [460, 100]]} /><T at={[500, 104]} c={ACC} bold>sortie</T>
      <W p={[[320, 100], [320, 110]]} />
      <F at={[308, 150]} type="njfet" />
      <Dot at={[320, 200]} /><W p={[[320, 190], [320, 200]]} />
      <R a={[320, 200]} b={[320, 250]} label="RS1" labelSide={1} />
      <W p={[[320, 200], [400, 200]]} />
      <R a={[400, 200]} b={[400, 236]} label="RS2" labelSide={1} />
      <C a={[400, 236]} b={[400, 262]} label="découplage" labelSide={1} />
      <W p={[[320, 250], [320, 262], [400, 262]]} /><Gnd at={[360, 262]} />
      <C a={[120, 160]} b={[200, 160]} label="liaison" />
      <W p={[[200, 160], [278, 160]]} /><Dot at={[240, 160]} />
      <R a={[240, 160]} b={[240, 250]} label="1 MΩ" labelSide={-1} /><Gnd at={[240, 250]} />
      <W p={[[80, 160], [120, 160]]} /><T at={[60, 164]} c={INK}>antenne</T>
    </Frame>
  ),
};
