/** Schémas du niveau 4 · Amplificateurs opérationnels. */
import { ACC, Axes, C, D, Dot, Frame, Gnd, I, INK, MUT, OK, Op, Plot, Q, R, RED, T, W } from "./parts";

const log10 = (x: number) => Math.log(x) / Math.LN10;
/** Gain en boucle ouverte d'un AOP à un pôle (A0 = 2·10⁵, produit gain-bande 3 MHz), en dB. */
const openLoopDb = (f: number) => 20 * log10(2e5 / Math.sqrt(1 + (f / 15) ** 2));

export const S5 = {
  "aop-symbole": () => (
    <Frame w={600} h={260} label="Le symbole de l'AOP : deux entrées, une sortie, deux broches d'alimentation">
      <Op at={[300, 130]} supply={["+V (broche 7)", "−V (broche 4)"]} />
      <W p={[[200, 115], [255, 115]]} /><T at={[190, 110]} c={INK} anchor="end">entrée inverseuse (−)</T><T at={[190, 129]} c={MUT} size={12} anchor="end">broche 2</T>
      <W p={[[200, 145], [255, 145]]} /><T at={[190, 150]} c={INK} anchor="end">entrée non inverseuse (+)</T><T at={[190, 169]} c={MUT} size={12} anchor="end">broche 3</T>
      <W p={[[345, 130], [440, 130]]} /><T at={[450, 125]} c={INK} anchor="start">sortie</T><T at={[450, 144]} c={MUT} size={12} anchor="start">broche 6</T>
      <T at={[300, 250]} c={ACC} size={13} bold>Vs = A × (V+ − V−), avec A ≈ 100 000 à 1 000 000</T>
    </Frame>
  ),
  "aop-saturation": () => (
    <Frame w={560} h={260} label="Sans contre-réaction : la moindre différence d'entrée envoie la sortie contre un rail">
      <Axes x={60} y={20} w={440} h={200} xl="V+ − V−" yl="Vs" zero={120} />
      <W p={[[280, 20], [280, 220]]} c={MUT} />
      <Plot x={60} y={20} w={440} h={200} from={-1} to={1} min={-14} max={14} f={(v) => Math.max(-10.5, Math.min(10.5, 2e2 * v))} c={ACC} n={400} />
      <W p={[[60, 32], [500, 32]]} c={RED} dash /><T at={[490, 26]} c={RED} size={12} anchor="end">+12 V (rail)</T>
      <W p={[[60, 208], [500, 208]]} c={RED} dash /><T at={[490, 202]} c={RED} size={12} anchor="end">−12 V (rail)</T>
      <T at={[150, 62]} c={INK} size={12}>saturation : +10,5 V</T><T at={[400, 186]} c={INK} size={12}>saturation : −10,5 V</T>
      <T at={[280, 248]} c={MUT} size={12}>entre les deux butées : une centaine de µV seulement</T>
    </Frame>
  ),
  "aop-regles": () => (
    <Frame w={600} h={260} label="Les deux règles d'or d'un AOP en contre-réaction">
      <Op at={[260, 110]} flip />
      <W p={[[80, 95], [215, 95]]} /><T at={[70, 99]} c={INK} anchor="end">Ve</T>
      <W p={[[305, 110], [400, 110]]} /><Dot at={[360, 110]} /><T at={[412, 114]} c={INK} anchor="start">Vs</T>
      <W p={[[360, 110], [360, 170], [200, 170], [200, 125], [215, 125]]} c={OK} />
      <T at={[280, 190]} c={OK} size={12}>contre-réaction : la sortie revient sur l'entrée −</T>
      <T at={[480, 60]} c={ACC} bold>1. V+ = V−</T><T at={[480, 80]} c={MUT} size={12}>la sortie fait tout pour</T>
      <T at={[480, 130]} c={ACC} bold>2. I+ = I− = 0</T><T at={[480, 150]} c={MUT} size={12}>les entrées ne consomment rien</T>
      <T at={[300, 240]} c={MUT} size={12}>Ici : V− = Vs et V+ = Ve, donc Vs = Ve (suiveur)</T>
    </Frame>
  ),
  "aop-inverseur": () => (
    <Frame w={560} h={250} label="Amplificateur inverseur : gain −Rf / R1, entrée + à la masse">
      <T at={[60, 119]} c={INK} anchor="end">Ve</T><W p={[[70, 115], [130, 115]]} />
      <R a={[130, 115]} b={[230, 115]} label="R1" />
      <W p={[[230, 115], [285, 115]]} /><Dot at={[250, 115]} />
      <W p={[[250, 115], [250, 60]]} /><R a={[250, 60]} b={[400, 60]} label="Rf" /><W p={[[400, 60], [400, 130]]} />
      <Op at={[330, 130]} />
      <W p={[[375, 130], [470, 130]]} /><Dot at={[400, 130]} /><T at={[480, 134]} c={ACC} anchor="start" bold>Vs</T>
      <W p={[[285, 145], [265, 145], [265, 175]]} /><Gnd at={[265, 175]} />
      <T at={[200, 140]} c={MUT} size={11}>masse virtuelle</T>
      <I at={[180, 115]} label="I" />
      <T at={[290, 235]} c={ACC} bold>Vs = −(Rf / R1) × Ve · résistance d'entrée = R1</T>
    </Frame>
  ),
  "aop-noninv": () => (
    <Frame w={560} h={260} label="Amplificateur non inverseur : gain 1 + Rf / R1, entrée sur le +">
      <T at={[60, 119]} c={INK} anchor="end">Ve</T><W p={[[70, 115], [285, 115]]} />
      <Op at={[330, 130]} flip />
      <W p={[[375, 130], [470, 130]]} /><Dot at={[410, 130]} /><T at={[480, 134]} c={ACC} anchor="start" bold>Vs</T>
      <W p={[[285, 145], [260, 145], [260, 175]]} /><Dot at={[260, 175]} />
      <R a={[260, 175]} b={[410, 175]} label="Rf" labelSide={1} /><W p={[[410, 175], [410, 130]]} />
      <R a={[260, 175]} b={[260, 235]} label="R1" /><Gnd at={[260, 235]} />
      <T at={[150, 165]} c={ACC} bold>Vs = (1 + Rf / R1) × Ve</T>
      <T at={[150, 188]} c={MUT} size={12}>la source ne fournit rien</T>
    </Frame>
  ),
  "aop-suiveur": () => (
    <Frame w={560} h={220} label="Suiveur : gain 1, entrée infinie, sortie de faible impédance">
      <T at={[60, 109]} c={INK} anchor="end">Ve</T><W p={[[70, 105], [255, 105]]} />
      <Op at={[300, 120]} flip />
      <W p={[[345, 120], [470, 120]]} /><Dot at={[380, 120]} /><T at={[480, 124]} c={ACC} anchor="start" bold>Vs = Ve</T>
      <W p={[[380, 120], [380, 175], [235, 175], [235, 135], [255, 135]]} />
      <T at={[300, 205]} c={MUT} size={12}>la source ne fournit rien, la charge reçoit tout le courant dont elle a besoin</T>
    </Frame>
  ),
  "aop-sommateur": () => (
    <Frame w={560} h={250} label="Sommateur inverseur : chaque entrée injecte son courant dans la masse virtuelle">
      {[60, 95, 125].map((y, k) => (
        <g key={y}>
          <T at={[70, y + 4]} c={INK} anchor="end">V{k + 1}</T><W p={[[80, y], [130, y]]} />
          <R a={[130, y]} b={[230, y]} label={`R${k + 1}`} />
        </g>
      ))}
      <W p={[[230, 60], [280, 60], [280, 125]]} /><W p={[[230, 95], [280, 95]]} /><Dot at={[280, 95]} />
      <W p={[[230, 125], [335, 125]]} /><Dot at={[280, 125]} /><Dot at={[305, 125]} />
      <W p={[[305, 125], [305, 35]]} /><R a={[305, 35]} b={[440, 35]} label="Rf" /><W p={[[440, 35], [440, 140]]} />
      <Op at={[380, 140]} />
      <W p={[[425, 140], [500, 140]]} /><Dot at={[440, 140]} /><T at={[510, 144]} c={ACC} anchor="start" bold>Vs</T>
      <W p={[[335, 155], [315, 155], [315, 185]]} /><Gnd at={[315, 185]} />
      <T at={[280, 238]} c={ACC} bold>Vs = −Rf × (V1/R1 + V2/R2 + V3/R3)</T>
    </Frame>
  ),
  "aop-difference": () => (
    <Frame w={560} h={260} label="Amplificateur de différence : seule la différence V2 − V1 est amplifiée">
      <T at={[60, 119]} c={INK} anchor="end">V1</T><W p={[[70, 115], [120, 115]]} /><R a={[120, 115]} b={[220, 115]} label="R1" /><W p={[[220, 115], [335, 115]]} /><Dot at={[270, 115]} />
      <W p={[[270, 115], [270, 60]]} /><R a={[270, 60]} b={[440, 60]} label="Rf" /><W p={[[440, 60], [440, 130]]} />
      <T at={[60, 149]} c={INK} anchor="end">V2</T><W p={[[70, 145], [120, 145]]} /><R a={[120, 145]} b={[220, 145]} label="R1" labelSide={1} /><W p={[[220, 145], [335, 145]]} /><Dot at={[300, 145]} />
      <R a={[300, 145]} b={[300, 215]} label="Rf" labelSide={1} /><Gnd at={[300, 215]} />
      <Op at={[380, 130]} />
      <W p={[[425, 130], [490, 130]]} /><Dot at={[440, 130]} /><T at={[500, 134]} c={ACC} anchor="start" bold>Vs</T>
      <T at={[420, 230]} c={ACC} bold>Vs = (Rf / R1) × (V2 − V1)</T>
      <T at={[420, 250]} c={MUT} size={12}>les quatre résistances doivent être appariées</T>
    </Frame>
  ),
  "aop-integrateur": () => (
    <Frame w={600} h={260} label="Intégrateur : le condensateur dans la contre-réaction, la sortie est une rampe">
      <T at={[60, 119]} c={INK} anchor="end">Ve</T><W p={[[70, 115], [130, 115]]} />
      <R a={[130, 115]} b={[230, 115]} label="R" />
      <W p={[[230, 115], [285, 115]]} /><Dot at={[250, 115]} />
      <W p={[[250, 115], [250, 60]]} /><C a={[250, 60]} b={[400, 60]} label="C" /><W p={[[400, 60], [400, 130]]} />
      <W p={[[250, 60], [250, 25], [400, 25], [400, 60]]} c={MUT} dash /><T at={[325, 18]} c={MUT} size={11}>grande R de fuite (optionnelle)</T>
      <Op at={[330, 130]} />
      <W p={[[375, 130], [430, 130]]} /><Dot at={[400, 130]} /><T at={[438, 134]} c={ACC} anchor="start" bold>Vs</T>
      <W p={[[285, 145], [265, 145], [265, 175]]} /><Gnd at={[265, 175]} />
      <Axes x={470} y={150} w={110} h={80} />
      <Plot x={470} y={160} w={110} h={60} from={0} to={2} min={-1.2} max={1.2} f={(t) => ((t % 1) < 0.5 ? 1 : -1)} c={MUT} n={200} />
      <Plot x={470} y={160} w={110} h={60} from={0} to={2} min={-1.2} max={1.2} f={(t) => { const ph = t % 1; return ph < 0.5 ? 1 - 4 * ph : -1 + 4 * (ph - 0.5); }} c={ACC} />
      <T at={[290, 235]} c={ACC} bold>pente = Ve / (R × C), vers le bas</T>
      <T at={[525, 250]} c={MUT} size={11}>carré → triangle</T>
    </Frame>
  ),
  "aop-schmitt": () => (
    <Frame w={600} h={270} label="Trigger de Schmitt : une réaction positive crée deux seuils">
      <T at={[60, 109]} c={INK} anchor="end">Ve</T><W p={[[70, 105], [235, 105]]} />
      <Op at={[280, 120]} />
      <W p={[[325, 120], [370, 120]]} /><Dot at={[350, 120]} /><T at={[378, 124]} c={ACC} anchor="start" bold>Vs</T>
      <W p={[[350, 120], [350, 175]]} /><R a={[350, 175]} b={[220, 175]} label="R2" labelSide={1} />
      <W p={[[220, 175], [220, 135], [235, 135]]} c={RED} /><Dot at={[220, 175]} />
      <R a={[220, 175]} b={[220, 235]} label="R1" /><Gnd at={[220, 235]} />
      <T at={[140, 160]} c={RED} size={12}>réaction</T><T at={[140, 176]} c={RED} size={12}>positive</T>
      <Axes x={420} y={30} w={160} h={180} xl="Ve" yl="Vs" zero={120} />
      <W p={[[500, 30], [500, 210]]} c={MUT} />
      <path d="M425 50 H520 V190 H575 M575 190 H480 V50" stroke={ACC} strokeWidth={2.4} fill="none" />
      <T at={[472, 230]} c={INK} size={12}>seuil bas</T><T at={[532, 230]} c={INK} size={12}>seuil haut</T>
      <T at={[400, 258]} c={ACC} bold>seuil = ± course × R1 / (R1 + R2)</T>
    </Frame>
  ),
  "aop-bode": () => (
    <Frame w={600} h={285} label="Gain propre et produit gain-bande : gain × bande passante = fT">
      <Axes x={60} y={20} w={500} h={210} yl="gain (dB)" />
      <T at={[310, 272]} c={MUT} size={12}>fréquence (Hz) : × 10 à chaque graduation</T>
      <Plot x={60} y={20} w={500} h={210} from={0} to={7} min={0} max={120} f={(t) => openLoopDb(10 ** t)} c={ACC} n={200} />
      <Plot x={60} y={20} w={500} h={210} from={0} to={7} min={0} max={120} f={(t) => Math.min(40, openLoopDb(10 ** t))} c={MUT} n={200} dash />
      <Plot x={60} y={20} w={500} h={210} from={0} to={7} min={0} max={120} f={(t) => Math.min(20, openLoopDb(10 ** t))} c={OK} n={200} dash />
      <T at={[270, 38]} c={ACC} size={12}>gain propre : 200 000 (106 dB)</T>
      <T at={[200, 150]} c={MUT} size={12}>gain 100 (40 dB) : jusqu'à 30 kHz</T>
      <T at={[200, 185]} c={OK} size={12}>gain 10 (20 dB) : jusqu'à 300 kHz</T>
      <T at={[520, 220]} c={INK} size={12}>3 MHz</T>
      {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <T key={k} at={[60 + (500 * k) / 7, 248]} c={MUT} size={10}>{["1", "10", "100", "1k", "10k", "100k", "1M", "10M"][k]}</T>)}
    </Frame>
  ),
  "aop-slew": () => (
    <Frame w={560} h={240} label="Vitesse de balayage : une sinusoïde trop rapide devient un triangle">
      <Axes x={50} y={20} w={480} h={180} xl="t" zero={110} />
      <Plot x={50} y={30} w={480} h={160} from={0} to={2} min={-1.1} max={1.1} f={(t) => Math.sin(2 * Math.PI * t)} c={MUT} dash />
      <Plot x={50} y={30} w={480} h={160} from={0} to={2} min={-1.1} max={1.1} f={(t) => { const ph = (t + 0.25) % 1; return ph < 0.5 ? 0.62 - 2.48 * ph : -0.62 + 2.48 * (ph - 0.5); }} c={ACC} />
      <T at={[230, 40]} c={MUT} size={12}>sortie attendue</T><T at={[150, 176]} c={ACC} size={12}>sortie réelle : pente maximale</T>
      <T at={[290, 228]} c={ACC} bold>sans déformation : 6,28 × f × crête &lt; vitesse de balayage</T>
    </Frame>
  ),
  "aop-unique": () => (
    <Frame w={600} h={290} label="Alimentation unique : l'entrée + est polarisée à mi-tension, des condensateurs isolent le continu">
      <T at={[50, 129]} c={INK} anchor="end">Ve</T><W p={[[58, 125], [70, 125]]} />
      <C a={[70, 125]} b={[130, 125]} label="C1" pol />
      <R a={[130, 125]} b={[230, 125]} label="R1" />
      <W p={[[230, 125], [285, 125]]} /><Dot at={[250, 125]} />
      <W p={[[250, 125], [250, 70]]} /><R a={[250, 70]} b={[400, 70]} label="Rf" /><W p={[[400, 70], [400, 140]]} />
      <Op at={[330, 140]} supply={["+V", "0 V"]} />
      <W p={[[375, 140], [420, 140]]} /><Dot at={[400, 140]} />
      <C a={[420, 140]} b={[490, 140]} label="C2" pol /><W p={[[490, 140], [520, 140]]} /><T at={[530, 144]} c={ACC} anchor="start" bold>Vs</T>
      <W p={[[285, 155], [270, 155], [270, 200]]} /><Dot at={[270, 200]} />
      <T at={[110, 204]} c={INK} anchor="end">+V</T><W p={[[118, 200], [140, 200]]} /><R a={[140, 200]} b={[230, 200]} label="R" /><W p={[[230, 200], [270, 200]]} />
      <R a={[270, 200]} b={[270, 255]} label="R" /><Gnd at={[270, 255]} />
      <T at={[330, 215]} c={ACC} anchor="start" size={13} bold>V+ = V / 2</T>
      <T at={[330, 235]} c={MUT} anchor="start" size={12}>la sortie oscille autour de V / 2</T>
    </Frame>
  ),
  "aop-redresseur": () => (
    <Frame w={560} h={250} label="Détecteur de crête : la diode est dans la boucle, le condensateur garde la crête">
      <T at={[60, 109]} c={INK} anchor="end">redressé</T><W p={[[70, 105], [205, 105]]} />
      <Op at={[250, 120]} flip />
      <D a={[295, 120]} b={[375, 120]} label="D" />
      <W p={[[375, 120], [480, 120]]} /><Dot at={[385, 120]} /><Dot at={[420, 120]} /><Dot at={[460, 120]} /><T at={[490, 124]} c={ACC} anchor="start" bold>niveau</T>
      <W p={[[385, 120], [385, 185], [190, 185], [190, 135], [205, 135]]} c={OK} />
      <C a={[420, 120]} b={[420, 200]} label="10 µF" labelSide={1} /><Gnd at={[420, 200]} />
      <R a={[460, 120]} b={[460, 200]} label="100 kΩ" /><Gnd at={[460, 200]} />
      <T at={[285, 205]} c={OK} size={12}>retour pris sur le condensateur</T>
      <T at={[280, 240]} c={MUT} size={12}>la diode charge aux crêtes, la 100 kΩ décharge en 1 s</T>
    </Frame>
  ),
  "aop-booster": () => (
    <Frame w={560} h={290} label="Booster : l'AOP commande un transistor qui fournit le courant, la boucle corrige le VBE">
      <T at={[60, 119]} c={INK} anchor="end">Vc</T><W p={[[70, 115], [185, 115]]} />
      <Op at={[230, 130]} flip />
      <W p={[[275, 130], [310, 130]]} />
      <Q at={[340, 130]} />
      <W p={[[352, 90], [352, 40]]} /><T at={[352, 30]} c={INK}>+V</T>
      <W p={[[352, 170], [352, 190]]} /><Dot at={[352, 190]} />
      <R a={[352, 190]} b={[352, 255]} label="charge" labelSide={1} /><Gnd at={[352, 255]} />
      <W p={[[352, 190], [170, 190], [170, 145], [185, 145]]} c={OK} />
      <I at={[352, 215]} dir="down" label="jusqu'à 1 A" />
      <T at={[470, 120]} c={ACC} bold>Vcharge = Vc</T><T at={[470, 142]} c={MUT} size={12}>le VBE disparaît</T>
    </Frame>
  ),
  "aop-alim": () => (
    <Frame w={560} h={300} label="Alimentation stabilisée : référence zener, AOP non inverseur et transistor ballast">
      <W p={[[60, 30], [382, 30]]} /><T at={[50, 34]} c={INK} anchor="end">+Ve</T>
      <R a={[90, 30]} b={[90, 100]} label="RZ" /><Dot at={[90, 30]} />
      <D a={[90, 170]} b={[90, 100]} zener label="DZ" /><Gnd at={[90, 170]} /><Dot at={[90, 100]} />
      <W p={[[90, 100], [150, 100], [150, 125], [215, 125]]} />
      <Op at={[260, 140]} flip />
      <W p={[[305, 140], [340, 140]]} />
      <Q at={[370, 140]} />
      <W p={[[382, 100], [382, 30]]} />
      <W p={[[382, 180], [382, 195], [490, 195]]} /><Dot at={[382, 195]} /><T at={[500, 199]} c={ACC} anchor="start" bold>Vs</T>
      <W p={[[382, 195], [330, 195]]} /><R a={[330, 195]} b={[230, 195]} label="R2" /><W p={[[230, 195], [200, 195]]} />
      <Dot at={[200, 195]} /><W p={[[200, 195], [200, 155], [215, 155]]} />
      <R a={[200, 195]} b={[200, 260]} label="R1" /><Gnd at={[200, 260]} />
      <R a={[450, 195]} b={[450, 260]} label="charge" labelSide={1} /><Dot at={[450, 195]} /><Gnd at={[450, 260]} />
      <T at={[330, 285]} c={ACC} bold>Vs = Uz × (1 + R2 / R1)</T>
    </Frame>
  ),
  "aop-oscillateur": () => (
    <Frame w={600} h={290} label="Oscillateur à relaxation : un trigger de Schmitt qui charge et décharge un condensateur">
      <W p={[[200, 115], [255, 115]]} /><Dot at={[200, 115]} />
      <Op at={[300, 130]} />
      <W p={[[345, 130], [400, 130]]} /><Dot at={[370, 130]} /><Dot at={[390, 130]} /><T at={[410, 134]} c={ACC} anchor="start" bold>Vs</T>
      <W p={[[370, 130], [370, 60]]} /><R a={[370, 60]} b={[200, 60]} label="R" /><W p={[[200, 60], [200, 115]]} />
      <C a={[200, 115]} b={[200, 190]} label="C" /><Gnd at={[200, 190]} />
      <W p={[[255, 145], [240, 145], [240, 210]]} /><Dot at={[240, 210]} />
      <W p={[[390, 130], [390, 210]]} /><R a={[390, 210]} b={[240, 210]} label="R2" labelSide={1} />
      <R a={[240, 210]} b={[240, 265]} label="R1" /><Gnd at={[240, 265]} />
      <Axes x={440} y={160} w={145} h={100} />
      <Plot x={440} y={165} w={145} h={90} from={0} to={2} min={-1.2} max={1.2} f={(t) => ((t % 1) < 0.5 ? 1 : -1)} c={ACC} n={200} />
      <Plot x={440} y={165} w={145} h={90} from={0} to={2} min={-1.2} max={1.2} f={(t) => { const ph = t % 1; return ph < 0.5 ? -0.5 + 1.5 * (1 - Math.exp(-ph * 2.2)) / (1 - Math.exp(-1.1)) * 0.667 : 0.5 - 1.5 * (1 - Math.exp(-(ph - 0.5) * 2.2)) / (1 - Math.exp(-1.1)) * 0.667; }} c={MUT} />
      <T at={[512, 280]} c={MUT} size={11}>sortie et tension de C</T>
      <T at={[120, 280]} c={ACC} size={13} bold>R1 = R2 : T ≈ 2,2 RC</T>
    </Frame>
  ),
  "aop-transimp": () => (
    <Frame w={560} h={250} label="Amplificateur à transimpédance : un courant de photodiode devient une tension">
      <D a={[180, 190]} b={[180, 115]} label="photodiode" />
      <Gnd at={[180, 190]} />
      <W p={[[180, 115], [285, 115]]} /><Dot at={[230, 115]} />
      <W p={[[230, 115], [230, 60]]} /><R a={[230, 60]} b={[400, 60]} label="Rf" /><W p={[[400, 60], [400, 130]]} />
      <Op at={[330, 130]} />
      <W p={[[375, 130], [470, 130]]} /><Dot at={[400, 130]} /><T at={[480, 134]} c={ACC} anchor="start" bold>Vs</T>
      <W p={[[285, 145], [265, 145], [265, 175]]} /><Gnd at={[265, 175]} />
      <I at={[255, 115]} label="Iph" />
      <T at={[300, 235]} c={ACC} bold>Vs = −Iph × Rf · la photodiode reste à 0 V</T>
    </Frame>
  ),
  "aop-sallen": () => (
    <Frame w={560} h={250} label="Filtre passe-bas de Sallen et Key : deuxième ordre, un AOP en suiveur">
      <T at={[50, 119]} c={INK} anchor="end">Ve</T><W p={[[58, 115], [70, 115]]} />
      <R a={[70, 115]} b={[160, 115]} label="R" /><Dot at={[170, 115]} /><W p={[[160, 115], [180, 115]]} />
      <R a={[180, 115]} b={[270, 115]} label="R" /><W p={[[270, 115], [335, 115]]} /><Dot at={[290, 115]} />
      <C a={[290, 115]} b={[290, 190]} label="C2" labelSide={1} /><Gnd at={[290, 190]} />
      <C a={[170, 115]} b={[170, 50]} label="C1" labelSide={1} /><W p={[[170, 50], [440, 50], [440, 130]]} />
      <Op at={[380, 130]} flip />
      <W p={[[425, 130], [500, 130]]} /><Dot at={[440, 130]} /><T at={[510, 134]} c={ACC} anchor="start" bold>Vs</T>
      <W p={[[440, 130], [440, 175], [320, 175], [320, 145], [335, 145]]} />
      <T at={[280, 235]} c={ACC} bold>fc = 1 / (6,28 × R × √(C1 × C2)) · −40 dB par décade</T>
    </Frame>
  ),
  "aop-source-courant": () => (
    <Frame w={560} h={290} label="Source de courant de précision : l'AOP recopie Vréf aux bornes de RE">
      <T at={[60, 119]} c={INK} anchor="end">Vréf</T><W p={[[70, 115], [175, 115]]} />
      <Op at={[220, 130]} flip />
      <W p={[[265, 130], [300, 130]]} />
      <Q at={[330, 130]} />
      <W p={[[342, 30], [342, 40]]} /><T at={[342, 22]} c={INK}>+V</T>
      <D a={[342, 40]} b={[342, 90]} led={RED} label="charge" labelSide={1} />
      <W p={[[342, 170], [342, 190]]} /><Dot at={[342, 190]} />
      <R a={[342, 190]} b={[342, 255]} label="RE" labelSide={1} /><Gnd at={[342, 255]} />
      <W p={[[342, 190], [160, 190], [160, 145], [175, 145]]} c={OK} />
      <T at={[470, 130]} c={ACC} bold>I = Vréf / RE</T><T at={[470, 152]} c={MUT} size={12}>quelle que soit la charge</T>
    </Frame>
  ),
  "aop-compensation": () => (
    <Frame w={600} h={280} label="Stabilité : à la fréquence où le gain de boucle vaut 1, il faut garder de la marge de phase">
      <Axes x={60} y={20} w={500} h={110} zero={100} /><T at={[120, 62]} c={ACC} size={12}>gain de boucle</T>
      <Plot x={60} y={20} w={500} h={110} from={0} to={7} min={-40} max={110} f={(t) => openLoopDb(10 ** t) - 20 * log10(Math.sqrt(1 + (10 ** t / 5e6) ** 2))} c={ACC} n={200} />
      <W p={[[60, 100], [560, 100]]} c={MUT} dash /><T at={[555, 95]} c={MUT} size={11} anchor="end">gain de 1</T>
      <Axes x={60} y={150} w={500} h={110} zero={150} /><T at={[470, 195]} c={MUT} size={12}>retard</T>
      <Plot x={60} y={150} w={500} h={110} from={0} to={7} min={-200} max={0} f={(t) => -(Math.atan(10 ** t / 15) + Math.atan(10 ** t / 5e6)) * 180 / Math.PI} c={MUT} n={200} />
      <W p={[[60, 260], [560, 260]]} c={RED} dash /><T at={[555, 254]} c={RED} size={11} anchor="end">−180° : oscillation</T>
      <T at={[300, 238]} c={OK} size={12}>marge de phase ≈ 60° : stable</T>
    </Frame>
  ),
};
