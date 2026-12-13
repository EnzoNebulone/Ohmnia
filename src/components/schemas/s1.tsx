/** Schémas des chapitres 1 à 6 du niveau 1. */
import type { ReactElement } from "react";
import { ACC, Axes, BLUE, Bat, BG, C, D, Dot, Frame, Gnd, I, INK, Lamp, M, MUT, type P, Plot, R, RED, Sw, T, U, W } from "./parts";

/** Une boucle rectangulaire : source à gauche, deux dipôles en haut et à droite. */
const loop = (x0: number, y0: number, x1: number, y1: number): P[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]];

export const S1 = {
  "circuit-ferme": () => (
    <Frame w={560} h={240} label="Boucle ouverte à gauche, boucle fermée à droite : l'ampoule ne brille que si le chemin est complet">
      <T at={[155, 28]} c={INK} bold size={18}>Boucle ouverte</T>
      <W p={[[70, 110], [70, 70], [115, 70]]} /><W p={[[195, 70], [240, 70], [240, 110]]} />
      <W p={[[70, 180], [70, 220], [240, 220], [240, 180]]} />
      <Bat a={[70, 180]} b={[70, 110]} label="pile" labelSide={1} />
      <Sw a={[115, 70]} b={[195, 70]} />
      <Lamp a={[240, 110]} b={[240, 180]} />
      <T at={[155, 150]} c={MUT} size={15}>ampoule éteinte</T>
      <T at={[415, 28]} c={ACC} bold size={18}>Boucle fermée</T>
      <W p={[[330, 110], [330, 70], [375, 70]]} /><W p={[[455, 70], [500, 70], [500, 110]]} />
      <W p={[[330, 180], [330, 220], [500, 220], [500, 180]]} />
      <Bat a={[330, 180]} b={[330, 110]} label="pile" labelSide={1} />
      <Sw a={[375, 70]} b={[455, 70]} closed />
      <Lamp a={[500, 110]} b={[500, 180]} on />
      <T at={[415, 150]} c={ACC} size={15}>ampoule allumée</T>
      <I at={[415, 220]} dir="left" />
    </Frame>
  ),
  prefixes: () => (
    <Frame w={560} h={250} label="L'échelle des préfixes : chaque marche vaut mille fois la précédente">
      <T at={[280, 26]} c={ACC} size={16} bold>× 1 000 à chaque marche vers la droite</T>
      {([["µ", "micro", "millionième"], ["m", "milli", "millième"], ["", "unité", "1"], ["k", "kilo", "mille"], ["M", "méga", "million"]] as const).map(([s, nom, sens], k) => (
        <g key={nom}>
          <rect x={14 + k * 108} y={176 - k * 26} width={100} height={34 + k * 26} fill={BG} stroke={k === 2 ? ACC : INK} strokeWidth={2.4} />
          <T at={[64 + k * 108, 166 - k * 26]} c={k === 2 ? ACC : INK} bold size={26}>{s || "1"}</T>
          <T at={[64 + k * 108, 200 - k * 26]} c={INK} size={17} bold>{nom}</T>
          <T at={[64 + k * 108, 234]} size={15}>{sens}</T>
        </g>
      ))}
    </Frame>
  ),
  eau: () => (
    <Frame w={640} h={240} label="Analogie hydraulique : pompe, tuyau étroit, débit">
      <T at={[150, 26]} c={INK} bold>Circuit d'eau</T>
      <rect x={40} y={50} width={220} height={150} rx={18} fill="none" stroke={BLUE} strokeWidth={14} />
      <circle cx={40} cy={125} r={26} fill={BG} stroke={ACC} strokeWidth={3} />
      <path d="M30 140 L40 108 L50 140" fill="none" stroke={ACC} strokeWidth={3} />
      <T at={[92, 130]} c={ACC} size={12}>pompe</T>
      <rect x={135} y={40} width={50} height={20} fill={BG} stroke={INK} strokeWidth={2} />
      <T at={[160, 82]} c={INK} size={12}>tuyau étroit</T>
      <I at={[260, 125]} dir="down" label="débit" />
      <T at={[480, 26]} c={INK} bold>Circuit électrique</T>
      <W p={loop(380, 60, 580, 200)} />
      <Bat a={[380, 160]} b={[380, 100]} label="U" sub="pousse" labelSide={1} />
      <R a={[440, 60]} b={[520, 60]} label="R" sub="freine" labelSide={1} />
      <I at={[580, 130]} dir="down" label="I circule" />
    </Frame>
  ),
  "circuit-simple": () => (
    <Frame w={420} h={240} label="Pile et résistance : la tension U pousse le courant I à travers R">
      <W p={loop(80, 50, 320, 200)} />
      <Bat a={[80, 160]} b={[80, 90]} label="9 V" labelSide={1} />
      <R a={[320, 90]} b={[320, 160]} label="R = 1 kΩ" labelSide={-1} />
      <I at={[200, 50]} dir="right" label="I" />
      <U from={[320, 165]} to={[320, 85]} off={-48} label="U" />
    </Frame>
  ),
  "ohm-graphe": () => (
    <Frame w={420} h={260} label="Courant en fonction de la tension pour deux résistances : des droites">
      <Axes x={50} y={20} w={330} h={200} xl="U (V)" yl="I (mA)" />
      <Plot x={50} y={20} w={300} h={200} from={0} to={10} min={0} max={20} f={(u) => u / 0.5} c={ACC} />
      <Plot x={50} y={20} w={300} h={200} from={0} to={10} min={0} max={20} f={(u) => u / 1} c={BLUE} />
      <T at={[200, 40]} c={ACC} bold>500 Ω</T>
      <T at={[330, 110]} c={BLUE} bold>1 kΩ</T>
      <T at={[210, 250]} size={12}>Plus la droite est raide, plus la résistance est faible.</T>
    </Frame>
  ),
  puissance: () => (
    <Frame w={420} h={240} label="Une résistance traversée par un courant chauffe : P = R × I²">
      <W p={loop(80, 50, 320, 200)} />
      <Bat a={[80, 160]} b={[80, 90]} label="U" labelSide={1} />
      <R a={[320, 90]} b={[320, 160]} label="R" hot />
      <I at={[200, 50]} label="I" />
      <path d="M352 120 q8 -10 0 -20 q-8 -10 0 -20 M372 120 q8 -10 0 -20 q-8 -10 0 -20" stroke={RED} strokeWidth={2.4} fill="none" />
      <T at={[365, 60]} c={RED} bold>chaleur</T>
      <T at={[200, 232]} c={ACC} bold>P = U × I = R × I²</T>
    </Frame>
  ),
  "led-serie": () => (
    <Frame w={460} h={250} label="LED protégée par une résistance en série">
      <W p={loop(80, 50, 360, 200)} />
      <Bat a={[80, 160]} b={[80, 90]} label="9 V" labelSide={1} />
      <R a={[160, 50]} b={[280, 50]} label="R" />
      <U from={[282, 50]} to={[158, 50]} off={-30} label="9 − 2 = 7 V" />
      <D a={[360, 90]} b={[360, 160]} led="#ff4a3a" label="LED" sub="Uf = 2 V" labelSide={-1} />
      <I at={[360, 190]} dir="down" />
      <T at={[220, 240]} size={13}>La résistance prend la tension en trop : R = (U − Uf) / I</T>
    </Frame>
  ),
  symboles: () => (
    <Frame w={640} h={280} label="Les symboles de base">
      {([
        [40, 60, "Résistance", (a: P, b: P) => <R a={a} b={b} />],
        [250, 60, "Pile, alimentation", (a: P, b: P) => <Bat a={a} b={b} />],
        [460, 60, "Interrupteur", (a: P, b: P) => <Sw a={a} b={b} />],
        [40, 150, "Lampe", (a: P, b: P) => <Lamp a={a} b={b} />],
        [250, 150, "Diode / LED", (a: P, b: P) => <D a={a} b={b} led="#ff4a3a" />],
        [460, 150, "Condensateur", (a: P, b: P) => <C a={a} b={b} />],
      ] as [number, number, string, (a: P, b: P) => ReactElement][]).map(([x, y, name, draw]) => (
        <g key={name}>
          {draw([x, y], [x + 140, y])}
          <T at={[x + 70, y + 46]} c={MUT}>{name}</T>
        </g>
      ))}
      <W p={[[560, 222], [600, 222]]} />
      <Dot at={[580, 222]} />
      <W p={[[580, 205], [580, 240]]} />
      <T at={[480, 228]} size={12}>jonction</T>
      <Gnd at={[300, 215]} />
      <T at={[360, 232]} size={12}>masse (0 V)</T>
      <W p={[[60, 225], [140, 225]]} />
      <path d="M100 205 v12 a8 8 0 0 0 0 16 v12" stroke={INK} strokeWidth={2.2} fill="none" />
      <T at={[100, 262]} size={12}>croisement sans contact</T>
    </Frame>
  ),
  "schema-regles": () => (
    <Frame w={520} h={260} label="Un schéma bien dessiné : le plus en haut, la masse en bas, le signal de gauche à droite">
      <W p={[[60, 40], [460, 40]]} c={RED} />
      <T at={[30, 45]} c={RED} bold>+9 V</T>
      <W p={[[60, 220], [460, 220]]} c={MUT} />
      <Gnd at={[260, 220]} />
      <R a={[160, 40]} b={[160, 130]} label="R1" />
      <R a={[160, 130]} b={[160, 220]} label="R2" />
      <Dot at={[160, 130]} />
      <W p={[[160, 130], [300, 130]]} />
      <T at={[330, 135]} c={ACC} bold>sortie →</T>
      <Dot at={[160, 40]} />
      <Dot at={[160, 220]} />
      <T at={[380, 100]} size={12}>courants vers le bas</T>
      <T at={[380, 180]} size={12}>signal de gauche à droite</T>
    </Frame>
  ),
  breadboard: () => {
    // Étiquettes sur fond noir, hors de la plaque, reliées par un trait : lisibles au premier plan.
    const pill = (x: number, y: number, w: number, txt: string) => (
      <g>
        <rect x={x - w / 2} y={y - 15} width={w} height={28} rx={8} fill="#0f0f10" stroke={ACC} strokeWidth={1.6} />
        <T at={[x, y + 4]} c={INK} size={14} bold>{txt}</T>
      </g>
    );
    return (
      <Frame w={560} h={310} label="La plaque d'essai : rails sur la longueur, rangées de 5 trous reliées">
        <rect x={10} y={46} width={540} height={210} rx={10} fill="#e8e8ea" />
        <rect x={40} y={58} width={490} height={6} rx={3} fill={RED} />
        <rect x={40} y={72} width={490} height={6} rx={3} fill="#2a2a2e" />
        <T at={[26, 66]} c={RED} size={15} bold>+</T>
        <T at={[26, 81]} c="#2a2a2e" size={15} bold>−</T>
        {Array.from({ length: 20 }, (_, k) => (
          <g key={k}>
            <rect x={36 + k * 25} y={98} width={10} height={64} rx={4} fill={k === 3 ? ACC : "#c8c8cc"} />
            <rect x={36 + k * 25} y={174} width={10} height={64} rx={4} fill="#c8c8cc" />
            {[0, 1, 2, 3, 4].map((h) => <rect key={h} x={38 + k * 25} y={102 + h * 12} width={6} height={6} fill="#333" />)}
            {[0, 1, 2, 3, 4].map((h) => <rect key={`b${h}`} x={38 + k * 25} y={178 + h * 12} width={6} height={6} fill="#333" />)}
          </g>
        ))}
        <rect x={30} y={166} width={500} height={4} fill="#9a9aa0" />
        <W p={[[200, 30], [200, 56]]} c={ACC} />
        {pill(200, 20, 300, "Rails + et − : toute la longueur")}
        <W p={[[116, 162], [116, 168], [128, 168], [128, 276]]} c={ACC} />
        {pill(140, 290, 260, "Bande jaune : 5 trous = 1 nœud")}
        <W p={[[429, 168], [429, 276]]} c={ACC} />
        {pill(429, 290, 230, "Rainure : coupe en deux")}
      </Frame>
    );
  },
  "schema-plaque": () => (
    <Frame w={560} h={230} label="Numéroter les nœuds du schéma, puis donner une bande de la breadboard à chaque nœud">
      <W p={loop(60, 40, 240, 190)} />
      <Bat a={[60, 150]} b={[60, 80]} label="9 V" labelSide={1} />
      <R a={[110, 40]} b={[190, 40]} label="470 Ω" />
      <D a={[240, 80]} b={[240, 150]} led="#ff4a3a" />
      {([[60, 40, "1"], [240, 40, "2"], [240, 190, "3"]] as [number, number, string][]).map(([x, y, n]) => (
        <g key={n}><circle cx={x} cy={y} r={12} fill={ACC} /><T at={[x, y + 5]} c="#0f0f10" bold>{n}</T></g>
      ))}
      <T at={[420, 60]} c={INK} bold>Nœud 1 → rail +</T>
      <T at={[420, 110]} c={INK} bold>Nœud 2 → colonne 8</T>
      <T at={[420, 160]} c={INK} bold>Nœud 3 → rail −</T>
      <T at={[420, 200]} size={12}>Un composant relie deux nœuds différents.</T>
    </Frame>
  ),
  voltmetre: () => (
    <Frame w={440} h={250} label="Le voltmètre se branche en parallèle, aux bornes du composant">
      <W p={loop(60, 50, 260, 200)} />
      <Bat a={[60, 160]} b={[60, 90]} label="9 V" labelSide={1} />
      <R a={[260, 90]} b={[260, 160]} label="R" labelSide={1} />
      <Dot at={[260, 70]} /><Dot at={[260, 180]} />
      <W p={[[260, 70], [370, 70], [370, 100]]} c={ACC} />
      <W p={[[260, 180], [370, 180], [370, 150]]} c={ACC} />
      <M a={[370, 100]} b={[370, 150]} letter="V" />
      <T at={[220, 240]} c={ACC} size={13}>Le circuit n'est pas ouvert : on mesure entre deux points.</T>
    </Frame>
  ),
  amperemetre: () => (
    <Frame w={440} h={250} label="L'ampèremètre se branche en série : on ouvre le circuit et on l'insère">
      <W p={[[60, 50], [150, 50]]} />
      <M a={[150, 50]} b={[230, 50]} letter="A" />
      <W p={[[230, 50], [320, 50], [320, 200], [60, 200], [60, 50]]} />
      <Bat a={[60, 160]} b={[60, 90]} label="9 V" labelSide={1} />
      <R a={[320, 90]} b={[320, 160]} label="R" labelSide={-1} />
      <I at={[120, 50]} label="I" />
      <T at={[220, 240]} c={ACC} size={13}>Tout le courant traverse l'appareil.</T>
    </Frame>
  ),
  ohmmetre: () => (
    <Frame w={440} h={220} label="L'ohmmètre mesure une résistance hors tension, sortie du circuit">
      <R a={[110, 90]} b={[330, 90]} label="R ?" />
      <W p={[[110, 90], [110, 160], [180, 160]]} c={ACC} />
      <W p={[[330, 90], [330, 160], [260, 160]]} c={ACC} />
      <M a={[180, 160]} b={[260, 160]} letter="Ω" />
      <T at={[220, 210]} c={ACC} size={13}>L'appareil envoie son propre petit courant : pas d'autre source.</T>
    </Frame>
  ),
  serie: () => (
    <Frame w={460} h={250} label="Circuit série : un seul chemin, les tensions s'additionnent">
      <W p={loop(70, 50, 360, 200)} />
      <Bat a={[70, 160]} b={[70, 90]} label="9 V" labelSide={1} />
      <R a={[150, 50]} b={[280, 50]} label="R1" />
      <R a={[360, 90]} b={[360, 160]} label="R2" labelSide={1} />
      <U from={[282, 50]} to={[148, 50]} off={-30} label="U1" />
      <U from={[360, 165]} to={[360, 85]} off={34} label="U2" />
      <I at={[220, 200]} dir="left" label="même I partout" />
      <T at={[230, 244]} c={ACC} bold>U = U1 + U2   ·   Req = R1 + R2</T>
    </Frame>
  ),
  parallele: () => (
    <Frame w={460} h={250} label="Circuit parallèle : même tension, les courants s'additionnent">
      <W p={[[70, 50], [380, 50], [380, 200], [70, 200], [70, 50]]} />
      <W p={[[250, 50], [250, 200]]} />
      <Dot at={[250, 50]} /><Dot at={[250, 200]} />
      <Bat a={[70, 160]} b={[70, 90]} label="9 V" labelSide={1} />
      <R a={[250, 90]} b={[250, 160]} label="R1" labelSide={1} />
      <R a={[380, 90]} b={[380, 160]} label="R2" labelSide={-1} />
      <I at={[160, 50]} label="I" />
      <I at={[250, 75]} dir="down" label="I1" />
      <I at={[380, 75]} dir="down" label="I2" />
      <T at={[230, 240]} c={ACC} bold>I = I1 + I2   ·   1/Req = 1/R1 + 1/R2</T>
    </Frame>
  ),
  noeud: () => (
    <Frame w={420} h={220} label="Loi des nœuds : ce qui entre ressort">
      <W p={[[40, 70], [200, 110]]} />
      <W p={[[40, 160], [200, 110]]} />
      <W p={[[200, 110], [380, 110]]} />
      <Dot at={[200, 110]} />
      <I at={[120, 90]} label="12 mA" />
      <I at={[120, 135]} label="8 mA" />
      <I at={[300, 110]} label="20 mA" />
      <T at={[210, 205]} c={ACC} bold>Σ entrants = Σ sortants</T>
    </Frame>
  ),
  maille: () => (
    <Frame w={460} h={250} label="Loi des mailles : sur une boucle, les tensions s'équilibrent">
      <W p={loop(70, 50, 360, 200)} />
      <Bat a={[70, 160]} b={[70, 90]} label="9 V" labelSide={1} />
      <R a={[150, 50]} b={[280, 50]} label="R" />
      <D a={[360, 90]} b={[360, 160]} led="#ff4a3a" labelSide={1} label="LED" />
      <U from={[282, 50]} to={[148, 50]} off={-30} label="7 V" />
      <U from={[360, 165]} to={[360, 85]} off={34} label="2 V" />
      <path d="M200 110 a30 30 0 1 1 0.1 0" stroke={MUT} strokeWidth={1.6} fill="none" strokeDasharray="4 4" />
      <T at={[230, 244]} c={ACC} bold>9 V = 7 V + 2 V</T>
    </Frame>
  ),
  reseau: () => (
    <Frame w={560} h={220} label="Simplifier pas à pas : d'abord le parallèle, puis la série">
      <R a={[30, 80]} b={[130, 80]} label="1 kΩ" />
      <W p={[[130, 80], [150, 80]]} />
      <W p={[[150, 50], [150, 110]]} />
      <W p={[[250, 50], [250, 110]]} />
      <R a={[150, 50]} b={[250, 50]} label="2 kΩ" />
      <R a={[150, 110]} b={[250, 110]} label="2 kΩ" labelSide={1} />
      <W p={[[250, 80], [270, 80]]} />
      <T at={[300, 86]} c={ACC} bold>→</T>
      <R a={[320, 80]} b={[420, 80]} label="1 kΩ" />
      <R a={[420, 80]} b={[520, 80]} label="1 kΩ" sub="(2 k ∥ 2 k)" />
      <T at={[280, 170]} c={ACC} bold>→  Req = 2 kΩ</T>
    </Frame>
  ),
  diviseur: () => (
    <Frame w={420} h={260} label="Pont diviseur : Vs = Ve × R2 / (R1 + R2)">
      <W p={[[90, 40], [220, 40]]} />
      <W p={[[90, 230], [220, 230]]} />
      <Bat a={[90, 170]} b={[90, 100]} label="Ve" labelSide={1} />
      <W p={[[90, 40], [90, 100]]} /><W p={[[90, 170], [90, 230]]} />
      <R a={[220, 40]} b={[220, 135]} label="R1" />
      <R a={[220, 135]} b={[220, 230]} label="R2" />
      <Dot at={[220, 135]} />
      <W p={[[220, 135], [320, 135]]} />
      <circle cx={324} cy={135} r={4} fill="none" stroke={INK} strokeWidth={2} />
      <U from={[330, 230]} to={[330, 141]} off={-10} label="Vs" />
      <Gnd at={[160, 230]} />
    </Frame>
  ),
  "diviseur-charge": () => (
    <Frame w={460} h={260} label="Brancher une charge sur le point milieu fait chuter la sortie">
      <W p={[[90, 40], [220, 40]]} />
      <W p={[[90, 230], [360, 230]]} />
      <Bat a={[90, 170]} b={[90, 100]} label="Ve" labelSide={1} />
      <W p={[[90, 40], [90, 100]]} /><W p={[[90, 170], [90, 230]]} />
      <R a={[220, 40]} b={[220, 135]} label="R1" />
      <R a={[220, 135]} b={[220, 230]} label="R2" />
      <Dot at={[220, 135]} /><Dot at={[220, 230]} />
      <W p={[[220, 135], [360, 135]]} />
      <R a={[360, 135]} b={[360, 230]} label="charge" labelSide={-1} c={RED} />
      <T at={[300, 255]} c={RED} size={12}>R2 et la charge sont en parallèle : moins que R2</T>
    </Frame>
  ),
  potentiometre: () => (
    <Frame w={420} h={250} label="Le potentiomètre : un pont diviseur réglable par le curseur">
      <W p={[[90, 40], [220, 40]]} /><W p={[[90, 220], [220, 220]]} />
      <Bat a={[90, 160]} b={[90, 100]} label="Ve" labelSide={1} />
      <W p={[[90, 40], [90, 100]]} /><W p={[[90, 160], [90, 220]]} />
      <R a={[220, 40]} b={[220, 220]} label="" />
      <rect x={212} y={60} width={16} height={140} fill={BG} stroke={INK} strokeWidth={2.2} />
      <path d="M270 130 H232 M240 122 L230 130 L240 138" stroke={ACC} strokeWidth={2.4} fill="none" />
      <W p={[[270, 130], [330, 130]]} />
      <T at={[350, 135]} c={ACC} bold>Vs</T>
      <T at={[340, 70]} size={12} anchor="start">tourner = déplacer</T>
    </Frame>
  ),
  thevenin: () => (
    <Frame w={640} h={220} label="Thévenin : tout montage vu de deux bornes = une source et une résistance en série">
      <rect x={30} y={40} width={200} height={130} rx={12} fill={BG} stroke={MUT} strokeDasharray="6 5" />
      <T at={[130, 100]} c={INK}>montage compliqué</T>
      <T at={[130, 122]} size={12}>sources, résistances…</T>
      <W p={[[230, 70], [260, 70]]} /><W p={[[230, 140], [260, 140]]} />
      <T at={[275, 110]} c={ACC} bold>=</T>
      <W p={[[370, 70], [370, 80]]} /><W p={[[370, 130], [370, 140], [600, 140]]} />
      <Bat a={[370, 130]} b={[370, 80]} label="Eth" labelSide={1} />
      <W p={[[370, 70], [420, 70]]} />
      <R a={[420, 70]} b={[520, 70]} label="Rth" />
      <W p={[[520, 70], [600, 70]]} />
      <circle cx={600} cy={70} r={4} fill="none" stroke={INK} strokeWidth={2} /><circle cx={600} cy={140} r={4} fill="none" stroke={INK} strokeWidth={2} />
      <T at={[460, 200]} size={12}>Eth = tension à vide · Rth = Eth / courant de court-circuit</T>
    </Frame>
  ),
  "resistance-interne": () => (
    <Frame w={460} h={250} label="Une vraie pile : une source parfaite E et une petite résistance interne r">
      <rect x={30} y={40} width={150} height={170} rx={12} fill="none" stroke={MUT} strokeDasharray="6 5" />
      <T at={[105, 30]} size={12}>la pile</T>
      <W p={[[80, 50], [80, 70]]} /><W p={[[80, 200], [380, 200], [380, 160]]} />
      <Bat a={[80, 200]} b={[80, 140]} label="E" labelSide={1} />
      <R a={[80, 140]} b={[80, 70]} label="r" labelSide={1} />
      <W p={[[80, 50], [380, 50], [380, 90]]} />
      <R a={[380, 90]} b={[380, 160]} label="charge" labelSide={-1} />
      <I at={[280, 50]} label="I" />
      <T at={[260, 240]} c={ACC} bold>U = E − r × I : la tension baisse quand on tire du courant</T>
    </Frame>
  ),
  "piles-assoc": () => (
    <Frame w={560} h={220} label="Piles en série : les tensions s'additionnent. En parallèle : la capacité s'additionne">
      <T at={[130, 30]} c={INK} bold>En série</T>
      <Bat a={[40, 100]} b={[110, 100]} /><Bat a={[110, 100]} b={[180, 100]} /><Bat a={[180, 100]} b={[250, 100]} />
      <T at={[145, 150]} c={ACC} bold>3 × 1,5 V = 4,5 V</T>
      <T at={[420, 30]} c={INK} bold>En parallèle</T>
      <W p={[[340, 70], [340, 150]]} /><W p={[[500, 70], [500, 150]]} />
      <Bat a={[340, 70]} b={[500, 70]} /><Bat a={[340, 150]} b={[500, 150]} />
      <T at={[420, 200]} c={ACC} bold>1,5 V, deux fois plus d'autonomie</T>
    </Frame>
  ),
} as const;
