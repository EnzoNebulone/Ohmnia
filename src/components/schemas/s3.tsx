/** Schémas du niveau 2 · Transistors bipolaires. */
import { ACC, AC, Axes, C, D, Dot, Frame, Gnd, I, INK, Lamp, MUT, OK, Plot, Q, R, RED, T, U, W } from "./parts";

const TAU = Math.PI * 2;

export const S3 = {
  "bjt-symbole": () => (
    <Frame w={560} h={240} label="NPN et PNP : la flèche est sur l'émetteur, elle indique le sens du courant">
      <Q at={[150, 120]} label="NPN" />
      <T at={[95, 112]} c={MUT} size={12}>B</T><T at={[175, 70]} c={MUT} size={12}>C</T><T at={[175, 178]} c={MUT} size={12}>E</T>
      <Q at={[390, 120]} pnp label="PNP" />
      <T at={[335, 112]} c={MUT} size={12}>B</T><T at={[415, 70]} c={MUT} size={12}>C</T><T at={[415, 178]} c={MUT} size={12}>E</T>
      <T at={[280, 225]} c={ACC} bold>B : base   ·   C : collecteur   ·   E : émetteur</T>
    </Frame>
  ),
  "bjt-regles": () => (
    <Frame w={580} h={250} label="Les règles du NPN : collecteur plus positif, jonction BE passante, IC = β IB">
      <W p={[[300, 30], [300, 60]]} /><T at={[300, 22]} c={INK}>+VCC</T>
      <R a={[300, 60]} b={[300, 100]} label="RC" labelSide={1} />
      <Q at={[288, 140]} />
      <W p={[[300, 180], [300, 210]]} /><Gnd at={[300, 210]} />
      <W p={[[150, 140], [258, 140]]} /><R a={[150, 140]} b={[250, 140]} label="RB" />
      <I at={[215, 140]} label="IB" c={OK} />
      <I at={[300, 80]} dir="down" label="IC" />
      <T at={[470, 80]} c={INK} size={13}>{"1. VC > VE"}</T>
      <T at={[470, 110]} c={INK} size={13}>2. VBE ≈ 0,6 V</T>
      <T at={[470, 140]} c={INK} size={13}>3. IC ≈ β × IB</T>
      <T at={[470, 170]} c={MUT} size={12}>(β ≈ 100 à 300, très variable)</T>
    </Frame>
  ),
  "bjt-inter": () => (
    <Frame w={560} h={260} label="Transistor en interrupteur : un petit courant de base commande une charge">
      <W p={[[320, 30], [320, 50]]} /><T at={[320, 22]} c={INK}>+12 V</T>
      <Lamp a={[320, 50]} b={[320, 110]} label="charge" labelSide={1} on />
      <Q at={[308, 150]} />
      <W p={[[320, 190], [320, 220]]} /><Gnd at={[320, 220]} />
      <W p={[[110, 150], [140, 150]]} /><T at={[90, 154]} c={INK}>5 V</T>
      <R a={[140, 150]} b={[278, 150]} label="RB" />
      <T at={[470, 110]} c={ACC} bold>saturé :</T>
      <T at={[470, 135]} c={INK} size={13}>VCE ≈ 0,1 V</T>
      <T at={[470, 160]} c={INK} size={13}>IB = IC / 10</T>
    </Frame>
  ),
  "bjt-suiveur-pont": () => (
    <Frame w={600} h={290} label="Le tampon de la radio : suiveur, pont de base et condensateurs de liaison">
      <W p={[[200, 30], [340, 30]]} /><T at={[270, 22]} c={INK}>+12 V</T>
      <R a={[200, 30]} b={[200, 130]} label="R1 100 kΩ" labelSide={1} />
      <W p={[[200, 130], [200, 150]]} /><Dot at={[200, 150]} />
      <R a={[200, 150]} b={[200, 250]} label="R2 130 kΩ" labelSide={1} />
      <Gnd at={[200, 250]} />
      <W p={[[340, 30], [340, 110]]} />
      <Q at={[328, 150]} />
      <W p={[[200, 150], [298, 150]]} />
      <W p={[[340, 190], [340, 200]]} /><Dot at={[340, 200]} />
      <R a={[340, 200]} b={[340, 250]} label="RE 6,2 kΩ" labelSide={-1} />
      <Gnd at={[340, 250]} />
      <C a={[60, 150]} b={[200, 150]} label="100 nF" />
      <T at={[40, 154]} c={INK}>radio</T>
      <C a={[340, 200]} b={[520, 200]} label="1 µF" />
      <T at={[556, 204]} c={ACC} bold>volume</T>
      <T at={[250, 140]} c={ACC} size={12}>6,85 V</T>
      <T at={[380, 190]} c={ACC} size={12}>6,2 V</T>
    </Frame>
  ),
  "bjt-suiveur": () => (
    <Frame w={560} h={280} label="Suiveur d'émetteur : la sortie recopie l'entrée, 0,65 V plus bas">
      <W p={[[300, 30], [300, 110]]} /><T at={[300, 22]} c={INK}>+12 V</T>
      <Q at={[288, 150]} />
      <W p={[[300, 190], [300, 200]]} /><Dot at={[300, 200]} />
      <R a={[300, 200]} b={[300, 250]} label="RE" labelSide={1} /><Gnd at={[300, 250]} />
      <W p={[[300, 200], [400, 200]]} /><T at={[450, 204]} c={ACC} bold>VE = VB − 0,65</T>
      <W p={[[150, 150], [258, 150]]} /><T at={[110, 154]} c={INK}>entrée VB</T>
      <Plot x={40} y={40} w={140} h={60} from={0} to={2} min={-1.4} max={1.4} f={(t) => Math.sin(TAU * t)} c={INK} />
      <Plot x={400} y={60} w={140} h={60} from={0} to={2} min={-1.4} max={1.4} f={(t) => Math.sin(TAU * t) - 0.4} c={ACC} />
    </Frame>
  ),
  "bjt-source": () => (
    <Frame w={560} h={270} label="Source de courant : la charge reçoit (VB − 0,65) / RE, quelle que soit sa valeur">
      <W p={[[300, 30], [300, 50]]} /><T at={[300, 22]} c={INK}>+12 V</T>
      <R a={[300, 50]} b={[300, 110]} label="charge" labelSide={1} />
      <Q at={[288, 150]} />
      <R a={[300, 190]} b={[300, 240]} label="RE" labelSide={1} />
      <Gnd at={[300, 240]} />
      <W p={[[180, 150], [258, 150]]} /><Dot at={[180, 150]} />
      <D a={[180, 230]} b={[180, 150]} zener label="VB fixe" labelSide={-1} />
      <Gnd at={[180, 230]} />
      <I at={[300, 125]} dir="down" label="I constant" />
      <T at={[460, 160]} c={ACC} bold>I = (VB − 0,65) / RE</T>
    </Frame>
  ),
  "bjt-preampli": () => (
    <Frame w={600} h={300} label="Le préampli de l'ampli : gain 19, RE en deux morceaux">
      <W p={[[110, 30], [500, 30]]} /><T at={[60, 34]} c={INK}>+12 V</T>
      <R a={[150, 30]} b={[150, 110]} label="100 kΩ" labelSide={1} />
      <R a={[150, 150]} b={[150, 260]} label="18 kΩ" labelSide={1} />
      <W p={[[150, 110], [150, 150]]} /><Dot at={[150, 130]} />
      <W p={[[150, 130], [278, 130]]} />
      <C a={[70, 130]} b={[150, 130]} label="220 nF" />
      <T at={[36, 134]} c={INK}>entrée</T>
      <R a={[290, 30]} b={[290, 90]} label="RC 5,6 kΩ" labelSide={-1} />
      <Q at={[278, 130]} />
      <R a={[290, 170]} b={[290, 205]} label="RE1 270 Ω" labelSide={-1} />
      <Dot at={[290, 210]} /><W p={[[290, 205], [290, 215]]} />
      <R a={[290, 215]} b={[290, 260]} label="RE2 1 kΩ" labelSide={-1} />
      <W p={[[290, 210], [430, 210]]} />
      <C a={[430, 210]} b={[430, 260]} label="CE 22 µF" labelSide={-1} />
      <W p={[[150, 260], [430, 260]]} /><Gnd at={[220, 260]} />
      <Dot at={[290, 90]} /><W p={[[290, 90], [420, 90]]} /><T at={[456, 94]} c={ACC} bold>sortie</T>
      <T at={[510, 140]} c={ACC} bold>G = RC / (RE1 + re)</T>
    </Frame>
  ),
  "bjt-ec": () => (
    <Frame w={600} h={280} label="Amplificateur à émetteur commun : gain ≈ RC / RE, sortie inversée">
      <W p={[[110, 30], [500, 30]]} /><T at={[60, 34]} c={INK}>+12 V</T>
      <R a={[150, 30]} b={[150, 110]} label="R1" labelSide={-1} />
      <R a={[150, 150]} b={[150, 240]} label="R2" labelSide={-1} />
      <W p={[[150, 110], [150, 150]]} /><Dot at={[150, 130]} />
      <W p={[[150, 130], [278, 130]]} />
      <C a={[70, 130]} b={[150, 130]} label="C" />
      <T at={[36, 134]} c={INK}>entrée</T>
      <R a={[290, 30]} b={[290, 90]} label="RC" labelSide={1} />
      <Q at={[278, 130]} />
      <R a={[290, 170]} b={[290, 240]} label="RE" labelSide={1} />
      <W p={[[150, 240], [290, 240]]} /><Gnd at={[220, 240]} />
      <Dot at={[290, 90]} /><W p={[[290, 90], [420, 90]]} /><T at={[456, 94]} c={ACC} bold>sortie</T>
      <T at={[480, 170]} c={ACC} bold>G = RC / RE</T>
      <T at={[480, 195]} c={MUT} size={12}>R1, R2 : pont de base</T>
    </Frame>
  ),
  "bjt-ebers": () => (
    <Frame w={560} h={260} label="Le courant de collecteur grimpe très vite avec VBE">
      <Axes x={60} y={20} w={460} h={200} xl="VBE" yl="IC" />
      <Plot x={60} y={20} w={440} h={200} from={0.5} to={0.72} min={0} max={1} f={(v) => Math.min(1, Math.exp((v - 0.72) / 0.026) * 1)} />
      <T at={[300, 110]} c={INK} size={13}>+18 mV : le courant double</T>
      <T at={[300, 135]} c={INK} size={13}>+60 mV : le courant est multiplié par 10</T>
    </Frame>
  ),
  "bjt-pushpull-simple": () => (
    <Frame w={560} h={280} label="Push-pull aux bases reliées : un NPN pousse, un PNP tire">
      <W p={[[300, 30], [300, 60]]} /><T at={[300, 22]} c={INK}>+12 V</T>
      <Q at={[288, 100]} /><T at={[345, 104]} c={MUT} size={12}>NPN</T>
      <W p={[[300, 140], [300, 160]]} /><Dot at={[300, 150]} />
      <Q at={[288, 200]} pnp flip /><T at={[345, 204]} c={MUT} size={12}>PNP</T>
      <W p={[[300, 240], [300, 250]]} /><Gnd at={[300, 250]} />
      <W p={[[300, 150], [430, 150]]} /><T at={[440, 154]} c={ACC} anchor="start" bold>sortie</T>
      <T at={[440, 172]} c={MUT} size={11} anchor="start">vers le haut-parleur</T>
      <W p={[[200, 100], [258, 100]]} /><W p={[[200, 200], [258, 200]]} /><W p={[[200, 100], [200, 200]]} /><Dot at={[200, 150]} />
      <W p={[[120, 150], [200, 150]]} /><T at={[85, 154]} c={INK}>entrée</T>
    </Frame>
  ),
  "bjt-pushpull": () => (
    <Frame w={560} h={280} label="Deux diodes écartent les bases de 1,3 V : la zone morte disparaît">
      <W p={[[300, 30], [300, 60]]} /><T at={[300, 22]} c={INK}>+12 V</T>
      <W p={[[200, 40], [300, 40]]} /><Dot at={[300, 40]} /><R a={[200, 40]} b={[200, 100]} />
      <Q at={[288, 100]} />
      <W p={[[300, 140], [300, 160]]} /><Dot at={[300, 150]} />
      <Q at={[288, 200]} pnp flip />
      <W p={[[300, 240], [300, 250]]} /><Gnd at={[300, 250]} />
      <W p={[[300, 150], [430, 150]]} /><T at={[440, 154]} c={ACC} anchor="start" bold>sortie</T>
      <D a={[200, 100]} b={[200, 150]} /><D a={[200, 150]} b={[200, 200]} />
      <Dot at={[200, 100]} /><Dot at={[200, 200]} />
      <W p={[[200, 100], [258, 100]]} /><W p={[[200, 200], [258, 200]]} />
      <W p={[[120, 200], [200, 200]]} /><T at={[85, 204]} c={INK}>entrée</T>
      <T at={[150, 154]} c={ACC} size={12} bold>1,3 V</T>
      <Plot x={430} y={30} w={110} h={60} from={0} to={2} min={-1.3} max={1.3} f={(t) => { const v = Math.sin(TAU * t); return Math.abs(v) < 0.3 ? 0 : v - Math.sign(v) * 0.3; }} c={RED} />
      <T at={[485, 105]} c={RED} size={11}>sans diodes</T>
    </Frame>
  ),
  "bjt-sortie": () => (
    <Frame w={580} h={350} label="L'étage de sortie : point milieu à 6 V, haut-parleur derrière 1 000 µF">
      <W p={[[300, 30], [300, 40]]} /><T at={[300, 22]} c={INK}>+12 V</T>
      <Q at={[288, 80]} /><T at={[350, 74]} c={MUT} size={12}>BD139</T>
      <R a={[300, 120]} b={[300, 170]} label="0,47 Ω" labelSide={-1} /><R a={[300, 170]} b={[300, 220]} label="0,47 Ω" labelSide={-1} />
      <Dot at={[300, 170]} />
      <Q at={[288, 260]} pnp flip /><T at={[350, 272]} c={MUT} size={12}>BD140</T>
      <W p={[[300, 300], [300, 306]]} /><Gnd at={[300, 306]} />
      <W p={[[300, 170], [390, 170]]} /><T at={[350, 190]} c={ACC} size={12} bold>6 V</T>
      <C a={[390, 170]} b={[450, 170]} label="1 000 µF" />
      <W p={[[450, 170], [500, 170]]} /><R a={[500, 170]} b={[500, 250]} label="HP 8 Ω" labelSide={1} /><Gnd at={[500, 250]} />
      <rect x={130} y={130} width={80} height={80} rx={8} fill="none" stroke={ACC} strokeWidth={2} />
      <T at={[170, 166]} c={ACC} size={11} bold>réglage</T><T at={[170, 182]} c={ACC} size={11} bold>de l'écart</T>
      <W p={[[170, 130], [170, 80], [258, 80]]} /><W p={[[170, 210], [170, 260], [258, 260]]} />
      <W p={[[90, 260], [170, 260]]} /><Dot at={[170, 260]} /><T at={[55, 264]} c={INK}>entrée</T>
    </Frame>
  ),
  "bjt-darlington": () => (
    <Frame w={520} h={250} label="Darlington : deux transistors, les gains se multiplient">
      <W p={[[260, 30], [360, 30]]} /><T at={[400, 34]} c={INK}>C</T>
      <Q at={[188, 110]} />
      <W p={[[200, 70], [200, 30]]} /><W p={[[200, 30], [260, 30]]} />
      <W p={[[200, 150], [200, 170]]} /><W p={[[200, 170], [298, 170]]} />
      <W p={[[310, 30], [310, 130]]} />
      <Q at={[298, 170]} />
      <W p={[[310, 210], [310, 230]]} /><T at={[330, 235]} c={INK}>E</T>
      <W p={[[100, 110], [158, 110]]} /><T at={[85, 114]} c={INK}>B</T>
      <T at={[430, 120]} c={ACC} bold>β ≈ β1 × β2</T>
      <T at={[430, 145]} c={MUT} size={12}>1,3 V entre B et E</T>
    </Frame>
  ),
  "bjt-diff-miroir": () => (
    <Frame w={580} h={330} label="Paire à charge active : un miroir de PNP remplace les résistances de collecteur">
      <W p={[[150, 30], [430, 30]]} /><T at={[100, 34]} c={INK}>+12 V</T>
      <W p={[[200, 30], [200, 40]]} /><W p={[[380, 30], [380, 40]]} />
      <g transform="translate(580 0) scale(-1 1)"><Q at={[368, 80]} pnp flip /></g>
      <Q at={[368, 80]} pnp flip />
      <W p={[[242, 80], [338, 80]]} /><Dot at={[290, 80]} />
      <W p={[[290, 80], [290, 135], [200, 135]]} /><Dot at={[200, 135]} />
      <W p={[[200, 120], [200, 150]]} /><W p={[[380, 120], [380, 150]]} />
      <T at={[290, 60]} c={ACC} size={12}>miroir</T>
      <Q at={[188, 190]} />
      <g transform="translate(580 0) scale(-1 1)"><Q at={[188, 190]} /></g>
      <W p={[[200, 230], [200, 250], [380, 250], [380, 230]]} /><Dot at={[290, 250]} />
      <W p={[[290, 250], [290, 300]]} /><I at={[290, 277]} dir="down" label="courant de queue" /><Gnd at={[290, 300]} />
      <W p={[[110, 190], [158, 190]]} /><T at={[80, 194]} c={INK}>entrée 1</T>
      <W p={[[422, 190], [470, 190]]} /><T at={[500, 194]} c={INK}>entrée 2</T>
      <Dot at={[380, 135]} /><W p={[[380, 135], [470, 135]]} /><T at={[506, 139]} c={ACC} bold>sortie</T>
    </Frame>
  ),
  "bjt-diff": () => (
    <Frame w={580} h={280} label="Paire différentielle : elle amplifie la différence entre ses deux entrées">
      <W p={[[150, 30], [430, 30]]} /><T at={[100, 34]} c={INK}>+12 V</T>
      <R a={[200, 30]} b={[200, 90]} label="RC" labelSide={-1} />
      <R a={[380, 30]} b={[380, 90]} label="RC" labelSide={1} />
      <Q at={[188, 130]} />
      <g transform="translate(580 0) scale(-1 1)"><Q at={[188, 130]} /></g>
      <W p={[[200, 170], [200, 190], [380, 190], [380, 170]]} /><Dot at={[290, 190]} />
      <W p={[[290, 190], [290, 250]]} /><I at={[290, 222]} dir="down" label="courant de queue" /><Gnd at={[290, 250]} />
      <W p={[[110, 130], [158, 130]]} /><T at={[80, 134]} c={INK}>entrée 1</T>
      <W p={[[422, 130], [470, 130]]} /><T at={[500, 134]} c={INK}>entrée 2</T>
      <Dot at={[380, 90]} /><W p={[[380, 90], [470, 90]]} /><T at={[506, 94]} c={ACC} bold>sortie</T>
    </Frame>
  ),
  "bjt-voyant": () => (
    <Frame w={560} h={290} label="Le voyant à courant constant : deux diodes tiennent la base, RE fixe le courant">
      <W p={[[160, 30], [340, 30]]} /><T at={[250, 22]} c={INK}>+ pile (9 V à 6 V)</T>
      <R a={[160, 30]} b={[160, 110]} label="6,8 kΩ" labelSide={1} />
      <W p={[[160, 110], [160, 130]]} /><Dot at={[160, 130]} />
      <D a={[160, 140]} b={[160, 190]} />
      <D a={[160, 195]} b={[160, 245]} />
      <W p={[[160, 130], [160, 140]]} /><W p={[[160, 245], [160, 255]]} />
      <Gnd at={[160, 255]} />
      <T at={[100, 195]} c={INK} size={12}>2 diodes</T>
      <D a={[340, 30]} b={[340, 90]} led={ACC} label="LED" labelSide={-1} />
      <Q at={[328, 130]} />
      <W p={[[160, 130], [298, 130]]} />
      <T at={[230, 120]} c={ACC} size={12}>1,3 V</T>
      <R a={[340, 170]} b={[340, 255]} label="RE 68 Ω" labelSide={-1} />
      <Gnd at={[340, 255]} />
      <T at={[470, 130]} c={ACC} bold>I ≈ 9,6 mA</T>
      <T at={[470, 152]} c={INK} size={12}>pile neuve ou usée</T>
    </Frame>
  ),
  "bjt-miroir": () => (
    <Frame w={540} h={260} label="Miroir de courant : le second transistor recopie le courant du premier">
      <W p={[[120, 30], [420, 30]]} /><T at={[80, 34]} c={INK}>+12 V</T>
      <R a={[180, 30]} b={[180, 110]} label="Rprog" labelSide={-1} />
      <R a={[380, 30]} b={[380, 110]} label="charge" labelSide={1} />
      <g transform="translate(360 0) scale(-1 1)"><Q at={[168, 150]} /></g>
      <Q at={[368, 150]} />
      <W p={[[180, 110], [180, 130]]} />
      <W p={[[180, 120], [230, 120], [230, 150], [338, 150]]} /><Dot at={[180, 120]} />
      <W p={[[192, 150], [210, 150]]} />
      <W p={[[180, 190], [180, 220], [380, 220], [380, 190]]} /><Gnd at={[280, 220]} />
      <T at={[110, 80]} c={ACC} size={12}>Iprog</T><T at={[450, 80]} c={ACC} size={12}>Icopie</T>
    </Frame>
  ),
  "bjt-cr": () => (
    <Frame w={560} h={220} label="Contre-réaction : on compare la sortie à l'entrée et on corrige">
      <rect x={220} y={60} width={120} height={70} rx={8} fill="#1a1a1c" stroke={ACC} strokeWidth={2.2} />
      <T at={[280, 92]} c={ACC} bold>A</T><T at={[280, 112]} c={MUT} size={11}>gain propre</T>
      <circle cx={140} cy={95} r={16} fill="#1a1a1c" stroke={INK} strokeWidth={2.2} /><T at={[140, 100]} c={INK}>−</T>
      <W p={[[60, 95], [124, 95]]} /><T at={[40, 99]} c={INK}>entrée</T>
      <W p={[[156, 95], [220, 95]]} /><W p={[[340, 95], [470, 95]]} /><T at={[500, 99]} c={INK}>sortie</T>
      <rect x={240} y={150} width={80} height={44} rx={6} fill="#1a1a1c" stroke={OK} strokeWidth={2} />
      <T at={[280, 170]} c={OK} bold>B</T><T at={[280, 186]} c={MUT} size={10}>fraction</T>
      <W p={[[420, 95], [420, 172], [320, 172]]} /><W p={[[240, 172], [140, 172], [140, 111]]} />
      <T at={[188, 86]} c={MUT} size={11}>écart</T>
    </Frame>
  ),
  "bjt-regul": () => (
    <Frame w={560} h={250} label="Régulateur à zener et transistor ballast">
      <W p={[[60, 50], [270, 50]]} /><T at={[35, 54]} c={INK}>entrée</T>
      <W p={[[310, 50], [470, 50]]} />
      <g transform="rotate(-90 290 70)"><Q at={[290, 70]} /></g>
      <R a={[150, 50]} b={[150, 130]} label="R" labelSide={-1} />
      <W p={[[150, 130], [290, 130], [290, 100]]} /><Dot at={[150, 130]} />
      <D a={[150, 210]} b={[150, 130]} zener label="zener" labelSide={-1} />
      <W p={[[60, 210], [470, 210]]} /><Gnd at={[260, 210]} />
      <R a={[470, 50]} b={[470, 210]} label="charge" labelSide={1} />
      <T at={[290, 28]} c={MUT} size={12}>ballast</T><T at={[430, 30]} c={ACC} bold>Us = Ubase − 0,65</T>
    </Frame>
  ),
  "bjt-relais": () => (
    <Frame w={540} h={250} label="Commande d'un relais : diode de roue libre indispensable">
      <W p={[[300, 30], [420, 30]]} /><T at={[300, 22]} c={INK}>+12 V</T>
      <W p={[[300, 30], [300, 50]]} />
      <R a={[300, 50]} b={[300, 110]} label="bobine" labelSide={1} />
      <D a={[400, 110]} b={[400, 30]} label="roue libre" labelSide={-1} />
      <W p={[[300, 110], [400, 110]]} /><Dot at={[300, 110]} />
      <Q at={[288, 150]} />
      <W p={[[300, 190], [300, 215]]} /><Gnd at={[300, 215]} />
      <R a={[140, 150]} b={[258, 150]} label="RB" />
      <W p={[[100, 150], [140, 150]]} /><T at={[80, 154]} c={INK}>5 V</T>
    </Frame>
  ),
  "bjt-phase": () => (
    <Frame w={560} h={260} label="Déphaseur : deux sorties égales et opposées">
      <W p={[[300, 30], [300, 50]]} /><T at={[300, 22]} c={INK}>+VCC</T>
      <R a={[300, 50]} b={[300, 100]} label="RC" labelSide={1} />
      <Q at={[288, 140]} />
      <R a={[300, 180]} b={[300, 230]} label="RE = RC" labelSide={1} />
      <Gnd at={[300, 230]} />
      <W p={[[180, 140], [258, 140]]} /><T at={[160, 144]} c={INK}>Ve</T>
      <Dot at={[300, 100]} /><W p={[[300, 100], [420, 100]]} />
      <Dot at={[300, 180]} /><W p={[[300, 180], [420, 180]]} />
      <Plot x={430} y={70} w={100} h={60} from={0} to={2} min={-1.3} max={1.3} f={(t) => -Math.sin(TAU * t)} c={ACC} />
      <Plot x={430} y={150} w={100} h={60} from={0} to={2} min={-1.3} max={1.3} f={(t) => Math.sin(TAU * t)} c={OK} />
    </Frame>
  ),
  "bjt-ampli-ac": () => (
    <Frame w={560} h={220} label="Signal à l'entrée et à la sortie d'un émetteur commun de gain 10">
      <Axes x={40} y={20} w={480} h={180} xl="temps" zero={110} />
      <Plot x={40} y={20} w={460} h={180} from={0} to={2} min={-11} max={11} f={(t) => Math.sin(TAU * t)} c={OK} />
      <Plot x={40} y={20} w={460} h={180} from={0} to={2} min={-11} max={11} f={(t) => -8 * Math.sin(TAU * t)} c={ACC} />
      <T at={[450, 50]} c={ACC} bold>sortie</T><T at={[450, 125]} c={OK} bold>entrée</T>
      <T at={[280, 215]} c={MUT} size={12}>inversée et 10 fois plus grande</T>
    </Frame>
  ),
  "bjt-temp": () => (
    <Frame w={540} h={220} label="Emballement thermique : la chaleur fait monter le courant, qui chauffe encore plus">
      {[["chauffe", 80], ["VBE baisse", 200], ["le courant monte", 330], ["chauffe plus", 450]].map(([t, x]) => (
        <g key={t as string}><rect x={(x as number) - 58} y={70} width={116} height={50} rx={8} fill="#1a1a1c" stroke={RED} strokeWidth={2} /><T at={[x as number, 100]} c={INK} size={12}>{t}</T></g>
      ))}
      <W p={[[138, 95], [142, 95]]} /><W p={[[258, 95], [272, 95]]} /><W p={[[388, 95], [392, 95]]} />
      <W p={[[450, 120], [450, 160], [80, 160], [80, 120]]} c={RED} dash />
      <T at={[270, 200]} c={ACC} bold>Remède : une petite résistance sous chaque émetteur</T>
    </Frame>
  ),
  "bjt-ac": () => (
    <Frame w={420} h={200} label="Source alternative d'entrée">
      <AC a={[100, 160]} b={[100, 60]} label="signal" labelSide={1} />
      <W p={[[100, 60], [300, 60]]} /><W p={[[100, 160], [300, 160]]} />
      <U from={[300, 160]} to={[300, 60]} off={-30} label="Ve" />
    </Frame>
  ),
};
