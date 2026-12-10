/** Schémas des chapitres 7 à 15 du niveau 1 : composants réels, signaux, oscilloscope, condensateur, bobine, diode, filtres, radio. */
import { AC, ACC, Axes, BG, BLUE, Bat, C, D, Dot, Frame, Gnd, I, INK, L, Lamp, M, MUT, OK, type P, Plot, R, RED, Sw, T, U, W } from "./parts";

const TAU = Math.PI * 2;
const loop = (x0: number, y0: number, x1: number, y1: number): P[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]];
const BANDS = ["#000", "#7a3b12", "#d22", "#f80", "#fd0", "#2a2", "#24f", "#a3c", "#888", "#fff"];

export const S2 = {
  "code-couleur": () => (
    <Frame w={600} h={230} label="Le code couleur : deux chiffres, un multiplicateur, la tolérance">
      <W p={[[40, 80], [140, 80]]} /><W p={[[460, 80], [560, 80]]} />
      <rect x={140} y={50} width={320} height={60} rx={28} fill="#d8c3a0" />
      {([["#fd0", 190, "4"], ["#a3c", 240, "7"], ["#7a3b12", 290, "× 10"], ["#c9a23a", 400, "± 5 %"]] as [string, number, string][]).map(([c, x, t]) => (
        <g key={x}><rect x={x} y={50} width={22} height={60} fill={c} /><T at={[x + 11, 140]} c={INK} bold>{t}</T></g>
      ))}
      <T at={[300, 30]} c={MUT} size={12}>on lit depuis l'anneau le plus près d'un bout</T>
      <T at={[300, 180]} c={ACC} bold>47 × 10 = 470 Ω, à 5 % près</T>
      <g>{BANDS.map((c, k) => <g key={k}><rect x={80 + k * 46} y={198} width={30} height={14} fill={c} stroke="#555" /><T at={[95 + k * 46, 228]} size={12}>{k}</T></g>)}</g>
    </Frame>
  ),
  cms: () => (
    <Frame w={520} h={200} label="Résistances CMS : un code à trois chiffres">
      <rect x={60} y={60} width={140} height={70} rx={4} fill="#1d1d1d" stroke="#bbb" strokeWidth={6} />
      <T at={[130, 105]} c="#eee" size={26} bold>472</T>
      <T at={[130, 160]} c={INK}>47 × 10² = 4,7 kΩ</T>
      <rect x={300} y={60} width={140} height={70} rx={4} fill="#1d1d1d" stroke="#bbb" strokeWidth={6} />
      <T at={[370, 105]} c="#eee" size={26} bold>4R7</T>
      <T at={[370, 160]} c={INK}>R = virgule : 4,7 Ω</T>
      <T at={[260, 30]} size={12}>2 premiers chiffres, puis le nombre de zéros</T>
    </Frame>
  ),
  "signal-temps": () => {
    const g = (t: number) => 1.5 * Math.sin((TAU * (t - 0.6)) / 4.2) + 0.5 * Math.sin((TAU * t) / 1.5);
    const f = (t: number) => g(t) - g(2) + 3;
    return (
      <Frame w={560} h={250} label="La courbe d'un signal : la tension au fil du temps">
        <Axes x={60} y={20} w={470} h={180} xl="temps" yl="tension" />
        {[1, 2, 3, 4, 5].map((k) => <g key={k}>{k < 5 && <><path d={`M${60 + 90 * k} 200 v6`} stroke={MUT} strokeWidth={1.4} /><T at={[60 + 90 * k, 222]} size={13}>{k} ms</T></>}<path d={`M54 ${200 - 30 * k} h6`} stroke={MUT} strokeWidth={1.4} /><T at={[48, 204 - 30 * k]} size={12} anchor="end">{k} V</T></g>)}
        <Plot x={60} y={20} w={450} h={180} from={0} to={5} min={0} max={6} f={f} />
        <path d="M240 200 V110 H60" stroke={INK} strokeWidth={1.6} strokeDasharray="5 4" fill="none" />
        <circle cx={240} cy={110} r={5} fill={INK} />
        <T at={[250, 102]} c={INK} bold anchor="start">à 2 ms : 3 V</T>
        <T at={[300, 245]} size={12}>à chaque instant, une tension différente</T>
      </Frame>
    );
  },
  periode: () => {
    const f = (t: number) => 0.8 * Math.sin(TAU * t) + 0.35 * Math.sin(2 * TAU * t + 0.6);
    return (
      <Frame w={560} h={250} label="La période : la durée d'un motif">
        <Axes x={40} y={20} w={500} h={190} xl="temps" yl="tension" zero={115} />
        <Plot x={40} y={20} w={480} h={190} from={0} to={3} min={-1.3} max={1.3} f={f} n={300} />
        {[0, 1, 2].map((k) => <rect key={k} x={40 + 160 * k} y={24} width={160} height={182} fill={k === 1 ? ACC : "none"} opacity={0.08} />)}
        <path d="M200 222 H360 M200 216 v12 M360 216 v12" stroke={INK} strokeWidth={1.8} />
        <T at={[280, 242]} c={INK} bold>période T : un motif</T>
        <T at={[120, 242]} size={12}>motif</T><T at={[440, 242]} size={12}>motif</T>
      </Frame>
    );
  },
  decibels: () => {
    const cols: [string, string][] = [["÷ 10", "−20 dB"], ["÷ 2", "−6 dB"], ["× 1", "0 dB"], ["× 2", "+6 dB"], ["× 10", "+20 dB"]];
    return (
      <Frame w={440} h={190} label="Gain en tension et décibels : les repères à connaître">
        <T at={[220, 24]} size={14}>la tension est multipliée par…</T>
        {cols.map(([a, d], k) => (
          <g key={k}>
            <rect x={12 + k * 84} y={38} width={80} height={104} rx={8} fill={BG} stroke={k >= 3 ? ACC : "#2e2e33"} strokeWidth={k >= 3 ? 2 : 1} />
            <T at={[52 + k * 84, 78]} c={INK} bold size={21}>{a}</T>
            <T at={[52 + k * 84, 122]} c={ACC} bold size={19}>{d}</T>
          </g>
        ))}
        <T at={[220, 172]} size={14}>multiplier les gains = additionner les décibels</T>
      </Frame>
    );
  },
  sinus: () => (
    <Frame w={560} h={250} label="Une tension sinusoïdale : amplitude, période">
      <Axes x={40} y={20} w={500} h={200} xl="temps" yl="u" zero={120} />
      <Plot x={40} y={20} w={480} h={200} from={0} to={2} min={-1.2} max={1.2} f={(t) => Math.sin(TAU * t)} />
      <path d="M100 37 V120" stroke={INK} strokeWidth={1.8} strokeDasharray="4 4" />
      <T at={[130, 75]} c={INK} bold>Û</T>
      <path d="M40 232 H280 M40 226 v12 M280 226 v12" stroke={OK} strokeWidth={1.8} />
      <T at={[160, 248]} c={OK} bold>période T</T>
      <T at={[430, 40]} c={INK} size={13}>f = 1 / T</T>
    </Frame>
  ),
  valeurs: () => (
    <Frame w={560} h={250} label="Valeur crête, crête à crête et efficace d'une sinusoïde">
      <Axes x={40} y={20} w={500} h={200} xl="temps" zero={120} />
      <Plot x={40} y={20} w={480} h={200} from={0} to={2} min={-1.2} max={1.2} f={(t) => Math.sin(TAU * t)} />
      <path d={`M40 ${120 - 100 / 1.2 / Math.SQRT2 * 1.2} H520`} stroke={OK} strokeWidth={1.8} strokeDasharray="6 5" />
      <T at={[470, 120 - 70 - 6]} c={OK} bold>Ueff = Û / √2</T>
      <path d="M90 37 V203" stroke={INK} strokeWidth={1.8} />
      <T at={[100, 214]} c={INK} size={12} anchor="start">crête à crête = 2 Û</T>
      <T at={[300, 245]} size={12}>Secteur : 230 V efficaces, soit 325 V crête</T>
    </Frame>
  ),
  formes: () => (
    <Frame w={600} h={200} label="Autres formes de signaux : carré, triangle, impulsions">
      {[0, 1, 2].map((k) => <rect key={k} x={20 + k * 195} y={30} width={180} height={120} rx={8} fill={BG} stroke="#2e2e33" />)}
      <Plot x={30} y={45} w={160} h={90} from={0} to={2} min={-1.2} max={1.2} f={(t) => (t % 1 < 0.5 ? 1 : -1)} n={400} />
      <Plot x={225} y={45} w={160} h={90} from={0} to={2} min={-1.2} max={1.2} f={(t) => 1 - 4 * Math.abs((t % 1) - 0.5)} />
      <Plot x={420} y={45} w={160} h={90} from={0} to={2} min={-0.2} max={1.2} f={(t) => (t % 1 < 0.12 ? 1 : 0)} n={400} />
      <T at={[110, 175]} c={INK}>carré</T><T at={[305, 175]} c={INK}>triangle</T><T at={[500, 175]} c={INK}>impulsions</T>
    </Frame>
  ),
  "oscillo-ecran": () => (
    <Frame w={520} h={330} label="L'écran de l'oscilloscope : 10 divisions en largeur, 8 en hauteur">
      <rect x={40} y={20} width={440} height={280} rx={10} fill="#0b1a12" />
      {Array.from({ length: 11 }, (_, k) => <line key={`v${k}`} x1={40 + k * 44} y1={20} x2={40 + k * 44} y2={300} stroke="#1e4030" strokeWidth={k === 5 ? 1.8 : 1} />)}
      {Array.from({ length: 9 }, (_, k) => <line key={`h${k}`} x1={40} y1={20 + k * 35} x2={480} y2={20 + k * 35} stroke="#1e4030" strokeWidth={k === 4 ? 1.8 : 1} />)}
      <Plot x={40} y={20} w={440} h={280} from={0} to={2.5} min={-4} max={4} f={(t) => 3 * Math.sin(TAU * t)} c="#7dff9a" />
      <T at={[60, 322]} c={INK} anchor="start" size={13}>2 V/div · 1 ms/div</T>
      <T at={[480, 322]} c={ACC} anchor="end" size={13}>Û = 3 div × 2 V = 6 V · T = 4 div = 4 ms</T>
    </Frame>
  ),
  declenchement: () => (
    <Frame w={520} h={220} label="Le déclenchement : chaque balayage repart au même point du signal">
      <Axes x={30} y={20} w={470} h={170} xl="temps" zero={105} />
      <Plot x={30} y={20} w={450} h={170} from={-0.15} to={1.6} min={-1.2} max={1.2} f={(t) => Math.sin(TAU * t)} />
      <path d="M20 75 H500" stroke={ACC} strokeWidth={1.6} strokeDasharray="6 5" />
      <T at={[505, 70]} c={ACC} anchor="end" size={12}>niveau de déclenchement</T>
      <circle cx={30 + 450 * (0.15 + Math.asin(0.4) / TAU) / 1.75} cy={75} r={6} fill="none" stroke={ACC} strokeWidth={2.4} />
      <T at={[260, 214]} size={12}>front montant qui croise le niveau → départ du balayage</T>
    </Frame>
  ),
  "sonde-masse": () => (
    <Frame w={580} h={220} label="La pince de masse de la sonde est reliée à la terre : la poser seulement sur la masse du montage">
      <W p={loop(60, 50, 300, 190)} />
      <Bat a={[60, 150]} b={[60, 90]} label="9 V" labelSide={1} />
      <R a={[300, 80]} b={[300, 160]} label="R" labelSide={1} />
      <Gnd at={[180, 190]} />
      <W p={[[300, 50], [420, 50]]} c={ACC} />
      <T at={[440, 55]} c={ACC} anchor="start" bold>pointe</T>
      <W p={[[180, 190], [180, 200], [420, 200]]} c={MUT} />
      <T at={[440, 205]} c={MUT} anchor="start" bold>pince de masse</T>
      <T at={[260, 20]} c={RED} size={12}>La pince ailleurs que sur la masse = court-circuit par la terre</T>
    </Frame>
  ),
  condensateur: () => (
    <Frame w={480} h={240} label="Le condensateur : deux armatures séparées par un isolant, qui stockent des charges">
      <rect x={180} y={40} width={16} height={150} fill={RED} />
      <rect x={284} y={40} width={16} height={150} fill={INK} />
      <rect x={196} y={40} width={88} height={150} fill="#24242a" />
      <T at={[240, 120]} c={MUT} size={12}>isolant</T>
      {[60, 90, 120, 150, 175].map((y) => <T key={y} at={[170, y]} c={RED} bold>+</T>)}
      {[60, 90, 120, 150, 175].map((y) => <T key={y} at={[312, y]} c={INK} bold>−</T>)}
      <W p={[[188, 40], [188, 20], [60, 20]]} /><W p={[[292, 40], [292, 20], [420, 20]]} />
      <T at={[240, 225]} c={ACC} bold>deux plaques face à face, un isolant entre les deux</T>
    </Frame>
  ),
  "tau-table": () => {
    const cols: [string, string, string][] = [["0,7 τ", "50 %", "50 %"], ["1 τ", "63 %", "37 %"], ["1,1 τ", "67 %", "33 %"], ["2 τ", "86 %", "14 %"], ["2,3 τ", "90 %", "10 %"], ["3 τ", "95 %", "5 %"], ["5 τ", "99 %", "1 %"]];
    return (
      <Frame w={520} h={210} label="Le tableau des constantes de temps : charge atteinte et reste en décharge">
        <T at={[76, 52]} c={MUT} size={13} anchor="end">temps</T>
        <T at={[76, 108]} c={ACC} size={13} anchor="end" bold>charge</T>
        <T at={[76, 160]} c={INK} size={13} anchor="end">décharge</T>
        {cols.map(([t, a, b], k) => (
          <g key={k}>
            <rect x={86 + k * 61} y={24} width={57} height={160} rx={8} fill={BG} stroke={k === 1 || k === 6 ? ACC : "#2e2e33"} strokeWidth={k === 1 || k === 6 ? 2 : 1} />
            <T at={[114 + k * 61, 53]} c={INK} bold size={15}>{t}</T>
            <T at={[114 + k * 61, 109]} c={ACC} bold size={17}>{a}</T>
            <T at={[114 + k * 61, 161]} c={INK} size={15}>{b}</T>
          </g>
        ))}
        <T at={[300, 203]} size={12}>charge : part du chemin parcourue · décharge : ce qu'il reste</T>
      </Frame>
    );
  },
  "rc-charge": () => (
    <Frame w={600} h={260} label="Charge d'un condensateur à travers une résistance : 63 % après τ, presque tout après 5 τ">
      <W p={loop(30, 50, 200, 190)} />
      <Bat a={[30, 150]} b={[30, 90]} label="E" labelSide={1} />
      <R a={[80, 50]} b={[160, 50]} label="R" />
      <C a={[200, 90]} b={[200, 150]} label="C" labelSide={-1} />
      <Axes x={260} y={20} w={320} h={190} xl="t" yl="uC" />
      <Plot x={260} y={20} w={300} h={190} from={0} to={5} min={0} max={1.08} f={(t) => 1 - Math.exp(-t)} />
      <path d={`M260 ${20 + 190 - 0.632 / 1.08 * 190} H320 V210`} stroke={OK} strokeWidth={1.6} strokeDasharray="5 4" fill="none" />
      <T at={[320, 228]} c={OK} bold>τ</T><T at={[560, 228]} c={MUT}>5 τ</T>
      <T at={[300, 100]} c={OK} size={12}>63 %</T>
      <T at={[420, 252]} c={ACC} bold>τ = R × C</T>
    </Frame>
  ),
  "c-assoc": () => (
    <Frame w={560} h={200} label="Condensateurs : en parallèle les capacités s'additionnent, en série c'est l'inverse des résistances">
      <T at={[140, 30]} c={INK} bold>En parallèle</T>
      <W p={[[60, 70], [60, 140]]} /><W p={[[220, 70], [220, 140]]} />
      <C a={[60, 70]} b={[220, 70]} /><C a={[60, 140]} b={[220, 140]} />
      <T at={[140, 180]} c={ACC} bold>C = C1 + C2</T>
      <T at={[420, 30]} c={INK} bold>En série</T>
      <C a={[320, 105]} b={[420, 105]} /><C a={[420, 105]} b={[520, 105]} />
      <T at={[420, 180]} c={ACC} bold>C = C1 × C2 / (C1 + C2)</T>
    </Frame>
  ),
  bobine: () => (
    <Frame w={600} h={250} label="La bobine s'oppose aux variations du courant : il monte progressivement">
      <W p={loop(30, 50, 200, 190)} />
      <Bat a={[30, 150]} b={[30, 90]} label="E" labelSide={1} />
      <R a={[80, 50]} b={[160, 50]} label="R" />
      <L a={[200, 80]} b={[200, 160]} label="L" labelSide={-1} />
      <Axes x={260} y={20} w={320} h={190} xl="t" yl="i" />
      <Plot x={260} y={20} w={300} h={190} from={0} to={5} min={0} max={1.08} f={(t) => 1 - Math.exp(-t)} c={INK} />
      <T at={[420, 245]} c={ACC} bold>τ = L / R</T>
    </Frame>
  ),
  "roue-libre": () => (
    <Frame w={500} h={240} label="Diode de roue libre aux bornes d'une bobine de relais">
      <W p={[[80, 40], [300, 40]]} /><W p={[[80, 200], [300, 200]]} />
      <Bat a={[80, 160]} b={[80, 80]} label="12 V" labelSide={1} />
      <W p={[[80, 40], [80, 80]]} /><W p={[[80, 160], [80, 200]]} />
      <Sw a={[150, 40]} b={[230, 40]} label="commande" />
      <L a={[300, 40]} b={[300, 200]} label="bobine" labelSide={1} />
      <W p={[[300, 40], [400, 40]]} /><W p={[[300, 200], [400, 200]]} />
      <D a={[400, 200]} b={[400, 40]} label="diode" labelSide={-1} c={OK} />
      <T at={[250, 232]} c={OK} size={12}>À l'ouverture, le courant de la bobine tourne dans la diode au lieu de faire une étincelle</T>
    </Frame>
  ),
  transfo: () => (
    <Frame w={520} h={240} label="Le transformateur : deux enroulements sur le même noyau">
      <AC a={[60, 170]} b={[60, 70]} /><T at={[100, 28]} c={INK} bold>230 V</T>
      <W p={[[60, 40], [190, 40], [190, 70]]} /><W p={[[60, 200], [190, 200], [190, 170]]} />
      <W p={[[60, 40], [60, 70]]} /><W p={[[60, 170], [60, 200]]} />
      <L a={[190, 70]} b={[190, 170]} />
      <path d="M232 50 V190 M244 50 V190" stroke={INK} strokeWidth={3} />
      <L a={[290, 170]} b={[290, 70]} />
      <W p={[[290, 70], [290, 40], [420, 40]]} /><W p={[[290, 170], [290, 200], [420, 200]]} />
      <T at={[440, 125]} c={ACC} anchor="start" bold>12 V</T>
      <T at={[150, 230]} size={13}>primaire · Np spires</T><T at={[340, 230]} size={13}>secondaire · Ns spires</T>
      <T at={[400, 20]} c={ACC} bold>Us = Up × Ns / Np</T>
    </Frame>
  ),
  "diode-sens": () => (
    <Frame w={480} h={230} label="La diode : le courant passe de l'anode vers la cathode, repérée par un anneau">
      <W p={[[60, 70], [190, 70]]} /><W p={[[290, 70], [420, 70]]} />
      <D a={[190, 70]} b={[290, 70]} />
      <T at={[110, 55]} c={INK} bold>anode</T><T at={[370, 55]} c={INK} bold>cathode</T>
      <path d="M150 100 H330 M318 93 L330 100 L318 107" stroke={ACC} strokeWidth={2} fill="none" />
      <T at={[240, 124]} c={ACC} bold>sens permis</T>
      <path d="M90 180 H170 M310 180 H390" stroke={INK} strokeWidth={3} />
      <rect x={170} y={164} width={140} height={32} rx={8} fill="#1d1d1d" stroke="#bbb" strokeWidth={2} />
      <rect x={278} y={164} width={14} height={32} fill="#ddd" />
      <T at={[285, 216]} size={13}>anneau = cathode</T>
      <T at={[130, 216]} size={13}>anode</T>
    </Frame>
  ),
  "diode-carac": () => (
    <Frame w={480} h={260} label="Caractéristique de la diode : rien en inverse, puis le courant monte d'un coup vers 0,6 V">
      <Axes x={200} y={20} w={260} h={190} xl="U (V)" yl="I" zero={180} />
      <path d="M40 180 H200" stroke={MUT} strokeWidth={1.6} />
      <Plot x={200} y={20} w={240} h={160} from={0} to={1} min={0} max={1} f={(u) => Math.min(1, Math.max(0, (Math.exp((u - 0.55) * 18) - Math.exp(-0.55 * 18)) / 20))} />
      <path d="M40 182 H200" stroke={ACC} strokeWidth={2.4} />
      <path d="M332 20 V180" stroke={OK} strokeDasharray="5 4" strokeWidth={1.6} />
      <T at={[332, 200]} c={OK} bold>≈ 0,6 V</T>
      <T at={[110, 170]} size={12}>bloquée</T>
      <T at={[400, 60]} c={INK} size={12}>passante</T>
    </Frame>
  ),
  redresseur: () => (
    <Frame w={600} h={240} label="Redressement simple alternance : seules les alternances positives passent">
      <AC a={[50, 160]} b={[50, 80]} labelSide={1} />
      <W p={[[50, 40], [50, 80]]} /><W p={[[50, 160], [50, 200], [200, 200], [200, 160]]} />
      <W p={[[50, 40], [90, 40]]} />
      <D a={[90, 40]} b={[160, 40]} />
      <W p={[[160, 40], [200, 40], [200, 80]]} />
      <R a={[200, 80]} b={[200, 160]} label="charge" labelSide={-1} />
      <Axes x={290} y={30} w={290} h={150} xl="t" zero={105} />
      <Plot x={290} y={30} w={270} h={150} from={0} to={2} min={-1.2} max={1.2} f={(t) => Math.sin(TAU * t)} c={MUT} dash />
      <Plot x={290} y={30} w={270} h={150} from={0} to={2} min={-1.2} max={1.2} f={(t) => Math.max(0, Math.sin(TAU * t))} />
      <T at={[430, 220]} c={ACC} size={12}>tension sur la charge (en jaune)</T>
    </Frame>
  ),
  pont: () => (
    <Frame w={600} h={240} label="Pont de diodes : double alternance, les deux alternances passent dans le même sens">
      <AC a={[40, 160]} b={[40, 70]} labelSide={1} />
      <W p={[[40, 70], [40, 40], [100, 40], [100, 110], [130, 110]]} />
      <W p={[[40, 160], [40, 200], [280, 200], [280, 110], [250, 110]]} />
      <D a={[130, 110]} b={[190, 50]} />
      <D a={[250, 110]} b={[190, 50]} />
      <D a={[190, 170]} b={[130, 110]} />
      <D a={[190, 170]} b={[250, 110]} />
      <W p={[[190, 50], [190, 25], [310, 25]]} c={RED} />
      <W p={[[190, 170], [190, 225], [310, 225]]} c={MUT} />
      <T at={[320, 30]} c={RED} anchor="start" bold>+</T><T at={[320, 230]} c={MUT} anchor="start" bold>−</T>
      <Axes x={350} y={40} w={230} h={150} xl="t" zero={190} />
      <Plot x={350} y={40} w={210} h={150} from={0} to={2} min={0} max={1.1} f={(t) => Math.abs(Math.sin(TAU * t))} />
      <T at={[465, 225]} c={ACC} size={12}>toutes les alternances deviennent positives</T>
    </Frame>
  ),
  lissage: () => (
    <Frame w={560} h={240} label="Lissage par un condensateur : il se recharge à chaque crête et se décharge un peu entre deux">
      <Axes x={40} y={20} w={500} h={190} xl="t" />
      <Plot x={40} y={20} w={480} h={190} from={0} to={3} min={0} max={1.1} f={(t) => Math.abs(Math.sin(Math.PI * t))} c={MUT} dash />
      <Plot x={40} y={20} w={480} h={190} from={0} to={3} min={0} max={1.1} n={600} f={(t) => { const s = Math.abs(Math.sin(Math.PI * t)); if (t < 0.5) return s; const tp = Math.floor(t - 0.5) + 0.5; return Math.max(s, Math.exp(-(t - tp) * 0.35)); }} />
      <path d="M520 40 V75" stroke={OK} strokeWidth={2} />
      <T at={[515, 100]} c={OK} anchor="end" size={12}>ondulation</T>
      <T at={[290, 232]} size={12}>Plus C est grand, plus l'ondulation est faible</T>
    </Frame>
  ),
  zener: () => (
    <Frame w={460} h={240} label="La diode zener tient une tension fixe à ses bornes, montée en inverse avec une résistance">
      <W p={loop(70, 50, 300, 200)} />
      <Bat a={[70, 160]} b={[70, 90]} label="12 V" labelSide={1} />
      <R a={[130, 50]} b={[240, 50]} label="R" />
      <D a={[300, 160]} b={[300, 90]} zener label="zener" labelSide={-1} />
      <W p={[[300, 50], [400, 50]]} /><W p={[[300, 200], [400, 200]]} />
      <U from={[410, 200]} to={[410, 50]} label="5,1 V" />
      <Dot at={[300, 50]} /><Dot at={[300, 200]} />
    </Frame>
  ),
  reactance: () => (
    <Frame w={520} h={250} label="Réactance en fonction de la fréquence : celle du condensateur baisse, celle de la bobine monte">
      <Axes x={50} y={20} w={450} h={190} xl="fréquence" yl="réactance (Ω)" />
      <Plot x={50} y={20} w={430} h={190} from={0.08} to={1} min={0} max={10} f={(f) => 0.8 / f} c={INK} />
      <Plot x={50} y={20} w={430} h={190} from={0.08} to={1} min={0} max={10} f={(f) => 9 * f} c={ACC} />
      <T at={[150, 60]} c={INK} bold>condensateur : Xc</T>
      <T at={[440, 120]} c={ACC} bold>bobine : XL</T>
      <T at={[280, 240]} size={12}>Le condensateur laisse passer l'aigu, la bobine le grave</T>
    </Frame>
  ),
  "passe-bas": () => (
    <Frame w={620} h={250} label="Filtre passe-bas : ce qu'il laisse passer selon la fréquence">
      <W p={[[30, 60], [60, 60]]} />
      <R a={[60, 60]} b={[160, 60]} label="R" />
      <W p={[[160, 60], [230, 60]]} />
      <C a={[200, 60]} b={[200, 170]} label="C" labelSide={-1} />
      <W p={[[30, 170], [230, 170]]} />
      <T at={[30, 45]} c={INK} anchor="start">entrée</T><T at={[230, 45]} c={ACC} anchor="end">sortie</T>
      <Axes x={290} y={20} w={310} h={180} xl="fréquence" yl="sortie / entrée" />
      <Plot x={290} y={20} w={300} h={180} from={-2} to={2} min={0} max={1.1} f={(x) => 1 / Math.sqrt(1 + Math.pow(10, 2 * x))} />
      <path d="M440 20 V200" stroke={OK} strokeDasharray="5 4" strokeWidth={1.6} />
      <T at={[440, 218]} c={OK} bold>coupure fc</T>
      <T at={[360, 75]} size={12}>graves : passent</T><T at={[540, 170]} size={12}>aigus : atténués</T>
    </Frame>
  ),
  "passe-haut": () => (
    <Frame w={620} h={250} label="Filtre passe-haut : ce qu'il laisse passer selon la fréquence">
      <W p={[[30, 60], [60, 60]]} />
      <C a={[60, 60]} b={[140, 60]} label="C" />
      <W p={[[140, 60], [230, 60]]} />
      <R a={[200, 60]} b={[200, 170]} label="R" labelSide={-1} />
      <W p={[[30, 170], [230, 170]]} />
      <Axes x={290} y={20} w={310} h={180} xl="fréquence" yl="sortie / entrée" />
      <Plot x={290} y={20} w={300} h={180} from={-2} to={2} min={0} max={1.1} f={(x) => Math.pow(10, x) / Math.sqrt(1 + Math.pow(10, 2 * x))} />
      <path d="M440 20 V200" stroke={OK} strokeDasharray="5 4" strokeWidth={1.6} />
      <T at={[440, 218]} c={OK} bold>coupure fc</T>
    </Frame>
  ),
  "lc-resonance": () => (
    <Frame w={600} h={250} label="Bobine et condensateur en parallèle : une forte réponse à la fréquence de résonance seulement">
      <W p={[[60, 50], [220, 50]]} /><W p={[[60, 200], [220, 200]]} />
      <L a={[100, 50]} b={[100, 200]} label="L" labelSide={1} />
      <C a={[200, 80]} b={[200, 170]} label="C" labelSide={-1} />
      <W p={[[200, 50], [200, 80]]} /><W p={[[200, 170], [200, 200]]} />
      <Axes x={290} y={20} w={290} h={190} xl="fréquence" yl="réponse" />
      <Plot x={290} y={20} w={270} h={190} from={0} to={2} min={0} max={1.1} f={(f) => 1 / Math.sqrt(1 + Math.pow(12 * (f - 1 / Math.max(f, 0.01)) , 2) * 0.05)} />
      <T at={[425, 238]} c={ACC} bold>pic à la résonance f0</T>
    </Frame>
  ),
  "am-signal": () => (
    <Frame w={600} h={240} label="Modulation d'amplitude : la hauteur de la porteuse suit le son">
      <Axes x={30} y={20} w={550} h={200} xl="t" zero={120} />
      <Plot x={30} y={20} w={530} h={200} from={0} to={1} min={-2} max={2} n={1400} f={(t) => (1 + 0.6 * Math.sin(TAU * 2 * t)) * Math.sin(TAU * 40 * t)} c={BLUE} />
      <Plot x={30} y={20} w={530} h={200} from={0} to={1} min={-2} max={2} f={(t) => 1 + 0.6 * Math.sin(TAU * 2 * t)} />
      <T at={[480, 40]} c={ACC} bold>enveloppe = le son</T>
      <T at={[120, 232]} c={BLUE} size={12}>porteuse haute fréquence</T>
    </Frame>
  ),
  "am-recepteur": () => (
    <Frame w={640} h={260} label="Récepteur AM à diode : antenne, circuit accordé, détection, écouteur">
      <path d="M50 20 V80 M30 20 L50 40 L70 20" stroke={INK} strokeWidth={2.2} fill="none" />
      <W p={[[50, 80], [50, 100], [180, 100]]} />
      <L a={[110, 100]} b={[110, 210]} label="L" labelSide={1} />
      <C a={[180, 130]} b={[180, 190]} label="C réglable" labelSide={-1} />
      <W p={[[180, 100], [180, 130]]} /><W p={[[180, 190], [180, 210]]} />
      <W p={[[110, 210], [520, 210]]} />
      <Gnd at={[110, 210]} />
      <W p={[[180, 100], [260, 100]]} />
      <D a={[260, 100]} b={[340, 100]} label="diode" />
      <W p={[[340, 100], [520, 100]]} />
      <C a={[400, 100]} b={[400, 210]} />
      <R a={[460, 100]} b={[460, 210]} />
      <rect x={510} y={120} width={40} height={70} rx={10} fill={BG} stroke={ACC} strokeWidth={2.2} />
      <W p={[[520, 100], [530, 100], [530, 120]]} /><W p={[[520, 210], [530, 210], [530, 190]]} />
      <T at={[580, 160]} c={ACC} anchor="start" bold>écouteur</T>
      <T at={[145, 245]} size={12}>1. choisir la station</T><T at={[300, 245]} size={12}>2. redresser</T><T at={[440, 245]} size={12}>3. garder l'enveloppe</T>
    </Frame>
  ),
  "ouvert-court": () => (
    <Frame w={620} h={240} label="Circuit ouvert et court-circuit : ce que mesure le voltmètre">
      <T at={[150, 24]} c={INK} bold>Fil coupé</T>
      <W p={[[40, 50], [110, 50]]} /><W p={[[150, 50], [260, 50], [260, 200], [40, 200], [40, 50]]} />
      <path d="M112 50 l8 -8 M148 50 l-8 8" stroke={RED} strokeWidth={2.4} />
      <Bat a={[40, 160]} b={[40, 90]} labelSide={1} />
      <Lamp a={[260, 90]} b={[260, 160]} />
      <T at={[130, 80]} c={RED} bold>9 V aux bornes de la coupure</T>
      <T at={[150, 230]} size={12}>courant nul, lampe éteinte</T>
      <T at={[460, 24]} c={INK} bold>Court-circuit</T>
      <W p={loop(350, 50, 570, 200)} />
      <Bat a={[350, 160]} b={[350, 90]} labelSide={1} />
      <Lamp a={[570, 90]} b={[570, 160]} />
      <W p={[[500, 50], [500, 200]]} c={RED} />
      <T at={[460, 120]} c={RED} bold>0 V</T>
      <T at={[460, 230]} size={12}>courant énorme, tout passe par le fil</T>
    </Frame>
  ),
  methode: () => (
    <Frame w={620} h={180} label="La méthode de dépannage en cinq étapes">
      {["Observer", "Alimentation ?", "Mesurer nœud par nœud", "Isoler le fautif", "Réparer et revérifier"].map((t, k) => (
        <g key={t}>
          <rect x={10 + k * 122} y={60} width={110} height={60} rx={12} fill={BG} stroke={k === 2 ? ACC : "#2e2e33"} strokeWidth={2} />
          <T at={[65 + k * 122, 88]} c={INK} size={12} bold>{k + 1}</T>
          <T at={[65 + k * 122, 106]} c={INK} size={11}>{t}</T>
          {k < 4 && <path d={`M${120 + k * 122} 90 h10 m-6 -5 l6 5 l-6 5`} stroke={ACC} strokeWidth={2} fill="none" />}
        </g>
      ))}
      <T at={[310, 160]} size={12}>On ne change une pièce qu'une fois la mesure qui l'accuse obtenue</T>
    </Frame>
  ),
} as const;

void I; void M; void Gnd; void U;
