/** Schémas des leçons du niveau 4 : le studio de la radio, à amplificateurs opérationnels. */
import { ACC, Axes, BG, C, D, Dot, Frame, Gnd, INK, MUT, OK, Op, Plot, Pot, Q, R, RED, T, W } from "./parts";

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

export const S9 = {
  "studio-plan": () => (
    <Frame w={700} h={290} label="Plan du studio de la radio : un module à AOP par section">
      <Box x={10} y={30} w={110} h={56} title="Micro" sub="ligne symétrique · 4" />
      <Arrow a={[120, 58]} b={[140, 58]} />
      <Box x={142} y={30} w={110} h={56} title="Préampli" sub="section 2" c={ACC} />
      <Arrow a={[252, 58]} b={[272, 58]} />
      <Box x={274} y={30} w={110} h={56} title="Mélangeur" sub="section 3" c={ACC} />
      <Arrow a={[384, 58]} b={[404, 58]} />
      <Box x={406} y={30} w={110} h={56} title="Tonalité" sub="section 7" />
      <Arrow a={[516, 58]} b={[536, 58]} />
      <Box x={538} y={30} w={150} h={56} title="Vers l'émetteur" sub="la radio du niveau 1" c={MUT} />
      <Box x={274} y={120} w={110} h={46} title="Musique" sub="lecteur" c={MUT} />
      <Arrow a={[329, 120]} b={[329, 88]} />
      <Box x={406} y={130} w={110} h={56} title="VU-mètre" sub="section 8" />
      <Arrow a={[461, 86]} b={[461, 128]} />
      <Box x={538} y={130} w={150} h={56} title="Ampli casque" sub="section 6" />
      <Arrow a={[580, 86]} b={[580, 128]} />
      <Box x={10} y={130} w={120} h={56} title="Voyant À l'antenne" sub="section 1" c={RED} />
      <Box x={142} y={130} w={120} h={56} title="Oscillateur de test" sub="1 kHz · section 9" />
      <Box x={10} y={214} w={250} h={46} title="Batterie 12 V et masse virtuelle" sub="section 5" c={ACC} />
      <T at={[480, 240]} size={12}>Section 10 : stabilité et dépannage de tout le studio.</T>
    </Frame>
  ),
  "aop-fenetre": () => (
    <Frame w={600} h={280} label="Comparateur à fenêtre : la LED, entre les deux sorties, ne s'allume qu'entre les deux seuils">
      <T at={[50, 139]} c={INK} anchor="end">niveau</T><W p={[[58, 135], [120, 135]]} /><Dot at={[120, 135]} />
      <W p={[[120, 135], [120, 65], [215, 65]]} /><W p={[[120, 135], [120, 185], [215, 185]]} />
      <Op at={[260, 80]} flip label="A1" />
      <Op at={[260, 200]} flip label="A2" />
      <T at={[160, 99]} c={OK} anchor="end" size={12}>seuil 1 V</T><W p={[[170, 95], [215, 95]]} />
      <T at={[160, 219]} c={RED} anchor="end" size={12}>seuil 4 V</T><W p={[[170, 215], [215, 215]]} />
      <W p={[[305, 80], [420, 80]]} /><W p={[[305, 200], [420, 200]]} />
      <R a={[420, 80]} b={[420, 140]} label="1,8 kΩ" labelSide={1} />
      <D a={[420, 140]} b={[420, 200]} label="LED" labelSide={1} led={OK} />
      <T at={[530, 100]} c={MUT} size={12}>sous 1 V : éteinte</T>
      <T at={[530, 140]} c={ACC} size={12} bold>de 1 à 4 V : allumée</T>
      <T at={[530, 180]} c={MUT} size={12}>au-dessus de 4 V : éteinte</T>
      <T at={[300, 268]} c={MUT} size={12}>A1 haute et A2 basse : 21 V entre les deux sorties</T>
    </Frame>
  ),
  "aop-voyant": () => (
    <Frame w={600} h={280} label="Voyant « À l'antenne » : comparateur à hystérésis, seuil sur l'entrée +, niveau sur l'entrée −">
      <T at={[150, 22]} c={INK}>+12 V</T>
      <R a={[150, 30]} b={[150, 115]} label="10 kΩ" labelSide={1} /><Dot at={[150, 115]} />
      <R a={[150, 115]} b={[150, 195]} label="2,2 kΩ" labelSide={1} /><Gnd at={[150, 195]} />
      <W p={[[150, 115], [255, 115]]} /><Dot at={[210, 115]} />
      <Op at={[300, 130]} flip />
      <T at={[60, 254]} c={INK} anchor="end">niveau</T><W p={[[68, 250], [235, 250], [235, 145], [255, 145]]} />
      <W p={[[345, 130], [400, 130]]} /><Dot at={[370, 130]} />
      <W p={[[370, 130], [370, 55], [340, 55]]} /><R a={[340, 55]} b={[240, 55]} label="100 kΩ" /><W p={[[240, 55], [210, 55], [210, 115]]} />
      <R a={[400, 130]} b={[480, 130]} label="820 Ω" /><W p={[[480, 130], [540, 130]]} /><Dot at={[480, 130]} />
      <D a={[480, 205]} b={[480, 130]} label="LED" labelSide={1} led={RED} /><Gnd at={[480, 205]} />
      <D a={[540, 130]} b={[540, 205]} /><W p={[[480, 205], [540, 205]]} />
      <T at={[400, 250]} c={ACC} size={12} bold>voix forte : sortie basse, la LED s'allume</T>
      <T at={[330, 268]} c={MUT} size={12}>la 100 kΩ déplace le seuil : 2,31 V pour allumer, 1,93 V pour éteindre</T>
    </Frame>
  ),
  "aop-micro": () => (
    <Frame w={600} h={270} label="Préampli micro : non inverseur de gain 48, liaisons par condensateurs">
      <T at={[50, 109]} c={INK} anchor="end">micro</T><W p={[[58, 105], [70, 105]]} />
      <C a={[70, 105]} b={[140, 105]} label="1 µF" />
      <W p={[[140, 105], [255, 105]]} /><Dot at={[170, 105]} />
      <R a={[170, 105]} b={[170, 185]} label="100 kΩ" labelSide={1} /><Gnd at={[170, 187]} />
      <Op at={[300, 120]} flip supply={["+12 V", "−12 V"]} />
      <W p={[[255, 135], [240, 135], [240, 200]]} /><Dot at={[240, 200]} />
      <R a={[240, 200]} b={[380, 200]} label="47 kΩ" labelSide={1} /><W p={[[380, 200], [380, 120]]} />
      <R a={[240, 200]} b={[240, 250]} label="1 kΩ" /><C a={[240, 250]} b={[300, 250]} label="100 µF" />
      <Gnd at={[300, 252]} />
      <W p={[[345, 120], [450, 120]]} /><Dot at={[380, 120]} /><T at={[460, 124]} c={ACC} anchor="start" bold>vers le mélangeur</T>
      <T at={[480, 200]} c={MUT} size={12}>G = 1 + 47 k / 1 k = 48</T>
      <T at={[480, 220]} c={MUT} size={12}>en continu : G = 1</T>
    </Frame>
  ),
  "aop-mixage": () => (
    <Frame w={600} h={270} label="Mélangeur : un sommateur inverseur, un potentiomètre de niveau par voie, puis un inverseur pour remettre le signe">
      {[["voix", 60, "22 kΩ"], ["musique", 120, "10 kΩ"], ["test 1 kHz", 180, "22 kΩ"]].map(([n, y, r]) => (
        <g key={n as string}>
          <T at={[70, (y as number) + 4]} c={INK} anchor="end">{n}</T>
          <Pot a={[80, y as number]} b={[150, y as number]} />
          <R a={[150, y as number]} b={[230, y as number]} label={r as string} />
        </g>
      ))}
      <W p={[[230, 60], [270, 60], [270, 180], [230, 180]]} /><W p={[[230, 120], [270, 120]]} /><Dot at={[270, 120]} />
      <W p={[[270, 120], [335, 120]]} /><Dot at={[300, 120]} />
      <W p={[[300, 120], [300, 30]]} /><R a={[300, 30]} b={[440, 30]} label="22 kΩ" labelSide={1} /><W p={[[440, 30], [440, 135]]} />
      <Op at={[380, 135]} />
      <W p={[[335, 150], [320, 150], [320, 175]]} /><Gnd at={[320, 177]} />
      <W p={[[425, 135], [480, 135]]} /><Dot at={[440, 135]} />
      <Box x={480} y={112} w={100} h={46} title="inverseur" sub="gain −1" />
      <T at={[420, 240]} c={ACC} bold>gain de chaque voie : 22 kΩ / sa résistance</T>
    </Frame>
  ),
  "aop-ligne": () => (
    <Frame w={620} h={280} label="Ligne symétrique : le même ronflement sur les deux fils, la voix en opposition ; l'ampli de différence ne garde que la voix">
      <Box x={10} y={95} w={80} h={70} title="Micro" sub="+v / −v" />
      <W p={[[90, 110], [250, 110]]} c={ACC} /><W p={[[90, 150], [250, 150]]} c={ACC} />
      <T at={[170, 98]} c={MUT} size={11}>+v + ronflement</T><T at={[170, 172]} c={MUT} size={11}>−v + ronflement</T>
      <T at={[170, 205]} c={RED} size={12}>15 m de câble près du secteur</T>
      <R a={[250, 110]} b={[330, 110]} label="10 kΩ" />
      <R a={[250, 150]} b={[330, 150]} label="10 kΩ" labelSide={1} />
      <W p={[[330, 110], [405, 110]]} /><Dot at={[360, 110]} />
      <W p={[[360, 110], [360, 50]]} /><R a={[360, 50]} b={[500, 50]} label="10 kΩ" /><W p={[[500, 50], [500, 125]]} />
      <Op at={[450, 125]} />
      <W p={[[330, 150], [405, 140]]} /><Dot at={[380, 147]} />
      <R a={[380, 147]} b={[380, 240]} label="10 kΩ" labelSide={-1} /><Gnd at={[380, 242]} />
      <W p={[[495, 125], [560, 125]]} /><Dot at={[500, 125]} /><T at={[570, 129]} c={ACC} anchor="start" bold>2v</T>
      <T at={[480, 230]} c={OK} size={12}>ronflement soustrait à lui-même</T>
    </Frame>
  ),
  "aop-instru": () => (
    <Frame w={620} h={280} label="Amplificateur d'instrumentation : deux non inverseurs reliés par RG, puis un amplificateur de différence de gain 1">
      <T at={[50, 49]} c={INK} anchor="end">fil A</T><W p={[[58, 45], [185, 45]]} />
      <T at={[50, 239]} c={INK} anchor="end">fil B</T><W p={[[58, 235], [185, 235]]} />
      <Op at={[230, 60]} flip />
      <Op at={[230, 220]} />
      <W p={[[185, 75], [120, 75], [120, 105]]} /><W p={[[185, 205], [120, 205], [120, 175]]} />
      <Dot at={[120, 105]} /><Dot at={[120, 175]} />
      <R a={[120, 105]} b={[120, 175]} label="RG" labelSide={1} />
      <R a={[120, 105]} b={[300, 105]} label="R" labelSide={1} /><W p={[[300, 105], [300, 60]]} /><Dot at={[300, 60]} />
      <R a={[120, 175]} b={[300, 175]} label="R" /><W p={[[300, 175], [300, 220]]} /><Dot at={[300, 220]} />
      <W p={[[275, 60], [400, 60], [400, 118]]} /><W p={[[275, 220], [400, 220], [400, 162]]} />
      <Box x={340} y={118} w={120} h={44} title="différence" sub="gain 1" c={ACC} />
      <W p={[[460, 140], [530, 140]]} /><T at={[540, 144]} c={ACC} anchor="start" bold>sortie</T>
      <T at={[520, 50]} c={ACC} bold>G = 1 + 2 × R / RG</T>
      <T at={[520, 230]} c={MUT} size={12}>mode commun : gain 1</T>
    </Frame>
  ),
  "aop-masse": () => (
    <Frame w={600} h={270} label="Masse du signal : un pont de 10 kΩ divise la batterie, un AOP suiveur tient le point milieu">
      <W p={[[120, 20], [120, 40]]} /><T at={[120, 14]} c={INK}>+12 V (batterie)</T>
      <R a={[120, 40]} b={[120, 110]} label="10 kΩ" labelSide={1} />
      <W p={[[120, 110], [120, 130]]} /><Dot at={[120, 120]} />
      <R a={[120, 130]} b={[120, 200]} label="10 kΩ" labelSide={1} />
      <C a={[160, 120]} b={[160, 200]} label="10 µF" /><Dot at={[160, 120]} />
      <W p={[[120, 120], [255, 120]]} /><W p={[[120, 200], [120, 230]]} /><W p={[[160, 200], [160, 230], [120, 230]]} /><Gnd at={[120, 232]} />
      <Op at={[300, 135]} flip supply={["+12 V", "0 V"]} />
      <W p={[[255, 150], [240, 150], [240, 210], [370, 210], [370, 135]]} />
      <W p={[[345, 135], [460, 135]]} /><Dot at={[370, 135]} />
      <T at={[470, 128]} c={ACC} anchor="start" bold>masse du signal</T>
      <T at={[470, 148]} c={ACC} anchor="start" bold>6 V</T>
      <T at={[460, 210]} c={MUT} size={12}>tient 6 V même quand on lui</T>
      <T at={[460, 228]} c={MUT} size={12}>demande ou rend 20 mA</T>
    </Frame>
  ),
  "aop-casque": () => (
    <Frame w={600} h={290} label="Ampli casque : un push-pull dans la boucle, la contre-réaction efface le croisement">
      <T at={[50, 119]} c={INK} anchor="end">signal</T><W p={[[58, 115], [185, 115]]} />
      <T at={[100, 135]} c={MUT} size={11}>autour de 6 V</T>
      <Op at={[230, 130]} flip />
      <W p={[[275, 130], [300, 130]]} /><Dot at={[300, 130]} />
      <W p={[[300, 130], [300, 90], [318, 90]]} /><W p={[[300, 130], [300, 170], [318, 170]]} />
      <Q at={[348, 90]} />
      <Q at={[348, 170]} pnp flip />
      <W p={[[360, 50], [360, 30]]} /><T at={[360, 22]} c={INK}>+12 V</T>
      <W p={[[360, 210], [360, 232]]} /><Gnd at={[360, 232]} />
      <W p={[[360, 130], [415, 130]]} /><Dot at={[360, 130]} /><Dot at={[395, 130]} />
      <W p={[[360, 110], [360, 150]]} />
      <C a={[415, 130]} b={[480, 130]} label="470 µF" pol />
      <R a={[480, 130]} b={[480, 230]} label="casque 32 Ω" labelSide={-1} /><Gnd at={[480, 232]} />
      <W p={[[395, 130], [395, 265], [170, 265], [170, 145], [185, 145]]} c={OK} />
      <T at={[280, 280]} c={OK} size={12}>le retour part de la sortie du push-pull</T>
    </Frame>
  ),
  "aop-baxandall": () => (
    <Frame w={620} h={280} label="Correcteur de tonalité : un potentiomètre de graves et un d'aigus dans la boucle d'un inverseur">
      <T at={[50, 79]} c={INK} anchor="end">entrée</T><W p={[[58, 75], [100, 75]]} /><Dot at={[100, 75]} />
      <R a={[100, 75]} b={[170, 75]} label="3,3 kΩ" />
      <Pot a={[170, 75]} b={[300, 75]} /><T at={[282, 100]} c={ACC} size={12} bold>graves</T>
      <R a={[300, 75]} b={[370, 75]} label="3,3 kΩ" />
      <C a={[170, 45]} b={[300, 45]} label="47 nF" /><W p={[[170, 45], [170, 75]]} /><W p={[[300, 45], [300, 75]]} />
      <W p={[[235, 75], [235, 130], [380, 130]]} /><Dot at={[235, 130]} />
      <W p={[[100, 75], [100, 190]]} /><C a={[100, 190]} b={[170, 190]} label="4,7 nF" labelSide={1} />
      <Pot a={[170, 190]} b={[300, 190]} /><T at={[235, 218]} c={ACC} size={12} bold>aigus</T>
      <C a={[300, 190]} b={[370, 190]} label="4,7 nF" labelSide={1} />
      <W p={[[235, 190], [235, 130]]} />
      <Op at={[425, 145]} />
      <W p={[[380, 160], [370, 160], [370, 225]]} /><T at={[370, 240]} c={MUT} size={11}>masse du signal (6 V)</T>
      <W p={[[370, 75], [480, 75], [480, 145]]} /><W p={[[370, 190], [480, 190], [480, 145]]} />
      <W p={[[470, 145], [540, 145]]} /><Dot at={[480, 145]} /><T at={[550, 149]} c={ACC} anchor="start" bold>sortie</T>
      <T at={[310, 262]} c={MUT} size={12}>curseurs au milieu : réponse plate, gain de 1 (inversé)</T>
    </Frame>
  ),
  "aop-vumetre": () => (
    <Frame w={620} h={250} label="VU-mètre : redresser, garder la crête, comparer à quatre seuils">
      <T at={[40, 74]} c={INK} anchor="end">son</T><W p={[[48, 70], [70, 70]]} />
      <Box x={70} y={35} w={150} h={70} title="redresseur" sub="différence, × 2,7" />
      <W p={[[220, 70], [245, 70]]} />
      <Box x={245} y={35} w={150} h={70} title="crête" sub="10 µF, 100 kΩ : 1 s" />
      <W p={[[395, 70], [430, 70]]} /><Dot at={[412, 70]} />
      <Box x={430} y={35} w={170} h={70} title="4 comparateurs" sub="0,5 / 1 / 2 / 4 V" />
      {[0, 1, 2, 3].map((k) => <circle key={k} cx={460 + k * 36} cy={145} r={11} fill={k < 2 ? OK : k === 2 ? ACC : RED} stroke={INK} />)}
      <T at={[515, 185]} c={MUT} size={12}>vert, vert, jaune, rouge</T>
      <W p={[[412, 70], [412, 145], [330, 145]]} />
      <T at={[322, 149]} c={INK} anchor="end">voyant et fenêtre</T>
      <T at={[310, 225]} c={ACC} size={12} bold>niveau = 2,7 × crête du son · une LED de plus = +6 dB</T>
    </Frame>
  ),
  "aop-limiteur": () => (
    <Frame w={560} h={260} label="Limiteur : deux zeners tête-bêche en parallèle sur la résistance de retour">
      <T at={[50, 139]} c={INK} anchor="end">son</T><W p={[[58, 135], [90, 135]]} />
      <R a={[90, 135]} b={[200, 135]} label="R1 10 kΩ" />
      <W p={[[200, 135], [285, 135]]} /><Dot at={[240, 135]} />
      <W p={[[240, 135], [240, 32]]} /><Dot at={[240, 98]} />
      <R a={[240, 98]} b={[400, 98]} label="Rf 10 kΩ" />
      <D a={[240, 32]} b={[320, 32]} zener /><D a={[400, 32]} b={[320, 32]} zener />
      <T at={[320, 14]} c={ACC} size={12} bold>2 × 2,7 V</T>
      <W p={[[400, 32], [400, 150]]} /><Dot at={[400, 98]} />
      <Op at={[330, 150]} />
      <W p={[[375, 150], [480, 150]]} /><Dot at={[400, 150]} /><T at={[490, 154]} c={ACC} anchor="start" bold>émetteur</T>
      <W p={[[285, 165], [270, 165], [270, 205]]} /><T at={[270, 220]} c={MUT} size={11}>masse du signal (6 V)</T>
      <T at={[280, 248]} c={ACC} size={12} bold>plafond = Uz + 0,7 V de part et d'autre du repos</T>
    </Frame>
  ),
  "aop-isolement": () => (
    <Frame w={600} h={260} label="Long câble vers le casque de régie : une résistance hors de la boucle isole la capacité">
      <T at={[50, 109]} c={INK} anchor="end">signal</T><W p={[[58, 105], [205, 105]]} />
      <Op at={[250, 120]} flip />
      <W p={[[295, 120], [330, 120]]} /><Dot at={[310, 120]} />
      <R a={[330, 120]} b={[410, 120]} label="Riso 47 Ω" c={ACC} />
      <W p={[[410, 120], [520, 120]]} /><Dot at={[450, 120]} />
      <C a={[450, 120]} b={[450, 200]} label="câble 10 nF" /><Gnd at={[450, 202]} />
      <W p={[[205, 135], [190, 135], [190, 175], [310, 175], [310, 120]]} c={OK} />
      <T at={[300, 240]} c={MUT} size={12}>l'AOP ne voit plus directement le condensateur : il ne sonne plus</T>
      <Axes x={470} y={20} w={120} h={70} />
      <Plot x={470} y={25} w={120} h={60} from={0} to={4} min={0} max={1.6} f={(t) => 1 - Math.exp(-0.5 * 3 * t) * Math.cos(3 * t)} c={RED} />
      <Plot x={470} y={25} w={120} h={60} from={0} to={4} min={0} max={1.6} f={(t) => 1 - Math.exp(-2 * t) * (1 + 2 * t)} c={ACC} />
    </Frame>
  ),
};
