/** Schémas du niveau 3 · Transistors à effet de champ. */
import { ACC, Axes, C, D, Dot, F, Frame, Gnd, I, INK, Lamp, M, MUT, OK, Plot, R, RED, Sw, T, W } from "./parts";

export const S4 = {
  "fet-familles": () => (
    <Frame w={600} h={240} label="Les quatre FET du niveau : la flèche indique le canal (N vers l'intérieur)">
      <F at={[90, 120]} type="nmos" /><T at={[100, 200]} c={INK} bold>MOSFET N</T>
      <F at={[230, 120]} type="pmos" /><T at={[240, 200]} c={INK} bold>MOSFET P</T>
      <F at={[370, 120]} type="njfet" /><T at={[380, 200]} c={INK} bold>JFET N</T>
      <F at={[510, 120]} type="pjfet" /><T at={[520, 200]} c={INK} bold>JFET P</T>
      <T at={[300, 228]} c={MUT} size={12}>G = grille · D = drain (en haut) · S = source (en bas)</T>
    </Frame>
  ),
  "mosfet-symbole": () => (
    <Frame w={520} h={240} label="Le MOSFET à canal N : grille, drain, source">
      <F at={[230, 120]} type="nmos" />
      <T at={[185, 124]} c={ACC} bold>G</T><T at={[120, 150]} c={MUT} size={12}>grille : la commande</T>
      <T at={[258, 76]} c={ACC} bold>D</T><T at={[300, 76]} c={MUT} size={12}>drain</T>
      <T at={[258, 172]} c={ACC} bold>S</T><T at={[304, 172]} c={MUT} size={12}>source</T>
      <T at={[400, 124]} c={INK} size={12}>le courant va de D vers S</T>
    </Frame>
  ),
  "mosfet-seuil": () => (
    <Frame w={560} h={250} label="Le courant d'un MOSFET selon sa tension de grille : rien sous le seuil">
      <Axes x={60} y={20} w={440} h={190} xl="VGS" yl="courant" />
      <Plot x={60} y={20} w={440} h={190} from={0} to={6} min={0} max={10} f={(v) => (v < 2 ? 0 : 0.6 * (v - 2) ** 2)} c={ACC} />
      <W p={[[207, 40], [207, 210]]} c={MUT} dash />
      <T at={[207, 34]} c={INK} size={12}>seuil ≈ 2 V</T>
      <T at={[120, 190]} c={MUT} size={12}>bloqué</T><T at={[400, 60]} c={ACC} bold>grand ouvert</T>
    </Frame>
  ),
  "fet-courbe": () => (
    <Frame w={560} h={265} label="Le courant selon VGS : le MOSFET s'ouvre au-dessus de son seuil, le JFET conduit déjà à 0 V">
      <Axes x={60} y={20} w={440} h={190} xl="VGS" yl="ID" />
      <Plot x={60} y={20} w={440} h={190} from={-3} to={6} min={0} max={10} f={(v) => (v < 2 ? 0 : 0.5 * (v - 2) ** 2)} c={ACC} />
      <Plot x={60} y={20} w={440 / 3} h={190} from={-3} to={0} min={0} max={10} f={(v) => (v < -1.5 ? 0 : 4 * (1 - v / -1.5) ** 2)} c={MUT} />
      <T at={[430, 60]} c={ACC} bold>MOSFET N</T><T at={[150, 100]} c={MUT} bold>JFET N</T>
      <T at={[280, 252]} c={MUT} size={12}>MOSFET : bloqué sous Vth (≈ 2 V) · JFET : conduit à VGS = 0, bloqué à Vp</T>
    </Frame>
  ),
  "fet-regions": () => (
    <Frame w={560} h={250} label="Caractéristiques de sortie : zone ohmique, puis zone de saturation (source de courant)">
      <Axes x={60} y={20} w={440} h={190} xl="VDS" yl="ID" />
      {[3, 4, 5].map((vgs, i) => {
        const ov = vgs - 2;
        return <Plot key={vgs} x={60} y={20} w={440} h={190} from={0} to={10} min={0} max={5} f={(v) => (v < ov ? 0.5 * (2 * ov * v - v * v) / 2 : 0.25 * ov * ov)} c={[MUT, OK, ACC][i]} />;
      })}
      <W p={[[105, 40], [105, 205]]} c={MUT} dash />
      <T at={[84, 228]} c={INK} size={12}>ohmique</T><T at={[330, 35]} c={INK} size={12}>saturation : le courant ne dépend presque plus de VDS</T>
    </Frame>
  ),
  "fet-inter": () => (
    <Frame w={560} h={260} label="MOSFET en interrupteur côté bas : la grille ne consomme rien">
      <W p={[[320, 30], [320, 50]]} /><T at={[320, 22]} c={INK}>+12 V</T>
      <Lamp a={[320, 50]} b={[320, 110]} label="charge" labelSide={1} on />
      <F at={[308, 150]} />
      <W p={[[320, 190], [320, 220]]} /><Gnd at={[320, 220]} />
      <R a={[140, 162]} b={[260, 162]} label="RG" sub="100 Ω" />
      <W p={[[260, 162], [278, 162]]} /><W p={[[100, 162], [140, 162]]} /><T at={[78, 166]} c={INK}>5 V</T>
      <Dot at={[220, 162]} /><R a={[220, 162]} b={[220, 222]} label="100 kΩ" labelSide={1} /><Gnd at={[220, 222]} />
      <T at={[470, 120]} c={ACC} bold>passant :</T>
      <T at={[470, 145]} c={INK} size={13}>VDS = ID × RDS(on)</T>
      <T at={[470, 170]} c={MUT} size={12}>la 100 kΩ tient la grille à 0</T>
    </Frame>
  ),
  "fet-high-side": () => (
    <Frame w={560} h={260} label="MOSFET P côté haut : grille au +, il est bloqué ; grille tirée vers 0, il conduit">
      <W p={[[300, 30], [300, 70]]} /><T at={[300, 22]} c={INK}>+12 V</T>
      <F at={[288, 110]} type="pmos" flip />
      <W p={[[300, 150], [300, 160]]} />
      <Lamp a={[300, 160]} b={[300, 220]} label="charge" labelSide={1} on />
      <Gnd at={[300, 220]} />
      <W p={[[150, 98], [258, 98]]} /><Dot at={[200, 98]} />
      <R a={[200, 98]} b={[200, 40]} label="10 kΩ" labelSide={1} /><W p={[[200, 40], [200, 30], [300, 30]]} />
      <Sw a={[150, 98]} b={[150, 190]} label="commande" labelSide={1} closed /><Gnd at={[150, 190]} />
      <T at={[460, 110]} c={ACC} bold>VGS = −12 V</T><T at={[460, 135]} c={INK} size={13}>→ passant</T>
    </Frame>
  ),
  "fet-suiveur": () => (
    <Frame w={540} h={250} label="Suiveur de source : VS ≈ VG − VGS, impédance d'entrée quasi infinie">
      <W p={[[300, 30], [300, 70]]} /><T at={[300, 22]} c={INK}>+VDD</T>
      <F at={[288, 110]} />
      <R a={[300, 150]} b={[300, 220]} label="RS" labelSide={1} /><Gnd at={[300, 220]} />
      <W p={[[150, 122], [258, 122]]} /><T at={[130, 126]} c={INK}>VG</T>
      <Dot at={[300, 160]} /><W p={[[300, 160], [420, 160]]} /><T at={[445, 164]} c={ACC} bold>VS</T>
      <T at={[200, 230]} c={MUT} size={12}>VGS dépend du courant : moins précis que VBE</T>
    </Frame>
  ),
  "fet-source-courant": () => (
    <Frame w={560} h={250} label="JFET autopolarisé : deux composants, une source de courant">
      <W p={[[300, 30], [300, 50]]} /><T at={[300, 22]} c={INK}>+VDD</T>
      <D a={[300, 50]} b={[300, 90]} led={RED} label="charge" labelSide={1} />
      <W p={[[300, 90], [300, 100]]} />
      <F at={[288, 140]} type="njfet" />
      <R a={[300, 180]} b={[300, 230]} label="RS" labelSide={1} />
      <W p={[[258, 150], [230, 150], [230, 230], [300, 230]]} /><Dot at={[300, 230]} />
      <T at={[450, 120]} c={ACC} bold>ID × RS = −VGS</T>
      <T at={[450, 150]} c={INK} size={13}>RS = 0 → ID = IDSS</T>
    </Frame>
  ),
  "fet-ampli": () => (
    <Frame w={560} h={260} label="Amplificateur source commune : G ≈ −gm × RD (≈ −RD / RS avec RS non découplée)">
      <W p={[[300, 30], [300, 50]]} /><T at={[300, 22]} c={INK}>+VDD</T>
      <R a={[300, 50]} b={[300, 100]} label="RD" labelSide={1} />
      <F at={[288, 140]} type="njfet" />
      <R a={[300, 180]} b={[300, 230]} label="RS" labelSide={1} /><Gnd at={[300, 230]} />
      <C a={[140, 150]} b={[220, 150]} label="liaison" />
      <W p={[[220, 150], [258, 150]]} /><Dot at={[240, 150]} />
      <R a={[240, 150]} b={[240, 230]} label="1 MΩ" labelSide={1} /><Gnd at={[240, 230]} />
      <Dot at={[300, 100]} /><W p={[[300, 100], [420, 100]]} /><T at={[440, 104]} c={ACC} bold>sortie</T>
      <W p={[[100, 150], [140, 150]]} /><T at={[80, 154]} c={INK}>entrée</T>
    </Frame>
  ),
  "fet-analog": () => (
    <Frame w={560} h={220} label="Interrupteur analogique : le FET laisse passer le signal dans les deux sens">
      <W p={[[80, 110], [150, 110]]} /><T at={[60, 114]} c={INK}>signal</T>
      <W p={[[150, 110], [150, 90], [258, 90]]} />
      <F at={[288, 102]} />
      <W p={[[300, 62], [300, 50], [400, 50], [400, 110], [470, 110]]} /><T at={[495, 114]} c={ACC} bold>sortie</T>
      <W p={[[300, 142], [300, 170], [150, 170], [150, 110]]} c={MUT} dash />
      <T at={[300, 205]} c={MUT} size={12}>grille au-dessus du signal + Vth : fermé · grille au plus bas : ouvert</T>
    </Frame>
  ),
  "fet-cmos": () => (
    <Frame w={560} h={260} label="Inverseur CMOS : un MOSFET P en haut, un N en bas, un seul conduit à la fois">
      <W p={[[300, 25], [300, 40]]} /><T at={[300, 18]} c={INK}>+VDD</T>
      <F at={[288, 80]} type="pmos" flip />
      <F at={[288, 180]} type="nmos" />
      <W p={[[300, 120], [300, 140]]} /><Dot at={[300, 130]} />
      <W p={[[300, 130], [420, 130]]} /><T at={[445, 134]} c={ACC} bold>sortie</T>
      <W p={[[300, 220], [300, 235]]} /><Gnd at={[300, 235]} />
      <W p={[[258, 68], [200, 68], [200, 192], [258, 192]]} /><Dot at={[200, 130]} />
      <W p={[[120, 130], [200, 130]]} /><T at={[100, 134]} c={INK}>entrée</T>
      <T at={[480, 200]} c={MUT} size={12}>consommation au repos : nulle</T>
    </Frame>
  ),
  "fet-pont-h": () => (
    <Frame w={560} h={270} label="Pont en H à MOSFET : deux P en haut, deux N en bas">
      <W p={[[120, 30], [440, 30]]} /><T at={[280, 22]} c={INK}>+12 V</T>
      <W p={[[132, 30], [132, 50]]} /><F at={[120, 90]} type="pmos" flip />
      <W p={[[452, 30], [452, 50]]} /><F at={[440, 90]} type="pmos" flip />
      <F at={[120, 190]} /><F at={[440, 190]} />
      <W p={[[132, 130], [132, 150]]} /><W p={[[452, 130], [452, 150]]} />
      <Dot at={[132, 140]} /><Dot at={[452, 140]} />
      <W p={[[132, 140], [250, 140]]} /><W p={[[310, 140], [452, 140]]} />
      <M a={[250, 140]} b={[310, 140]} letter="M" />
      <W p={[[132, 230], [132, 245], [452, 245], [452, 230]]} /><Gnd at={[290, 245]} />
      <T at={[280, 110]} c={OK} size={12}>haut gauche + bas droite : un sens</T>
      <T at={[280, 175]} c={RED} size={12}>jamais haut et bas du même côté</T>
    </Frame>
  ),
  "fet-rdson": () => (
    <Frame w={560} h={230} label="Puissance perdue dans un MOSFET passant : P = I² × RDS(on)">
      <Axes x={60} y={20} w={440} h={170} xl="courant (A)" yl="P (W)" />
      <Plot x={60} y={20} w={440} h={170} from={0} to={10} min={0} max={10} f={(i) => i * i * 0.05} c={OK} />
      <Plot x={60} y={20} w={440} h={170} from={0} to={10} min={0} max={10} f={(i) => i * i * 0.5} c={RED} />
      <T at={[250, 50]} c={RED} bold>0,5 Ω</T><T at={[450, 110]} c={OK} bold>0,05 Ω</T>
      <T at={[280, 218]} c={MUT} size={12}>à 5 A : 1,25 W avec 0,05 Ω, 12,5 W avec 0,5 Ω</T>
    </Frame>
  ),
  "fet-grille": () => (
    <Frame w={560} h={230} label="La grille est un condensateur : il faut la charger et la décharger vite">
      <Axes x={60} y={20} w={440} h={170} xl="temps" yl="VGS" />
      <Plot x={60} y={20} w={440} h={170} from={0} to={1} min={0} max={12} f={(t) => 10 * (1 - Math.exp(-t / 0.05))} c={OK} />
      <Plot x={60} y={20} w={440} h={170} from={0} to={1} min={0} max={12} f={(t) => 10 * (1 - Math.exp(-t / 0.3))} c={RED} />
      <T at={[160, 50]} c={OK} bold>commande forte</T><T at={[380, 110]} c={RED} bold>commande faible : lente, ça chauffe</T>
    </Frame>
  ),
  "fet-protection": () => (
    <Frame w={560} h={230} label="Protection contre l'inversion de polarité : un MOSFET P au lieu d'une diode">
      <W p={[[80, 60], [150, 60]]} /><T at={[60, 64]} c={INK}>+ pile</T>
      <W p={[[150, 60], [150, 82], [258, 82]]} c={MUT} />
      <F at={[288, 70]} type="pmos" flip />
      <W p={[[150, 60], [300, 60], [300, 30]]} c={MUT} dash />
      <W p={[[300, 110], [300, 130], [430, 130]]} /><T at={[460, 134]} c={ACC} bold>circuit</T>
      <W p={[[258, 58], [230, 58], [230, 190]]} /><Gnd at={[230, 190]} />
      <T at={[300, 215]} c={MUT} size={12}>pile à l'envers : VGS = 0, le MOSFET reste bloqué · chute ≈ I × RDS(on), bien moins que 0,6 V</T>
    </Frame>
  ),
  "fet-vcr": () => (
    <Frame w={560} h={230} label="Le FET comme résistance commandée en tension (zone ohmique, petits VDS)">
      <Axes x={60} y={20} w={440} h={170} xl="VDS (±0,2 V)" yl="ID" zero={105} />
      {[0.3, 0.6, 1].map((g, i) => <Plot key={g} x={60} y={20} w={440} h={170} from={-1} to={1} min={-1.2} max={1.2} f={(v) => g * v} c={[MUT, OK, ACC][i]} />)}
      <T at={[460, 40]} c={ACC} bold>VGS fort</T><T at={[460, 120]} c={MUT} bold>VGS faible</T>
      <T at={[280, 218]} c={MUT} size={12}>pente = 1 / RDS : un atténuateur réglé par une tension</T>
    </Frame>
  ),
  "fet-pwm": () => (
    <Frame w={560} h={230} label="Variation de vitesse par MLI : le MOSFET hache la tension, le moteur moyenne">
      <Axes x={60} y={20} w={440} h={170} xl="temps" yl="tension" />
      <Plot x={60} y={20} w={440} h={170} from={0} to={3} min={-1} max={13} f={(t) => ((t % 1) < 0.3 ? 12 : 0)} c={ACC} n={300} />
      <Plot x={60} y={20} w={440} h={170} from={0} to={3} min={-1} max={13} f={() => 3.6} c={OK} dash />
      <T at={[460, 110]} c={OK} bold>moyenne 3,6 V</T>
      <T at={[280, 218]} c={MUT} size={12}>rapport cyclique 30 % : le MOSFET est soit bloqué, soit passant, il chauffe peu</T>
    </Frame>
  ),
  "fet-cmp-bjt": () => (
    <Frame w={560} h={250} label="FET ou bipolaire ?">
      {[["", "bipolaire", "MOSFET"], ["commande", "courant de base", "tension de grille"], ["entrée", "≈ β × RE", "quasi infinie"], ["passant", "VCE(sat) ≈ 0,1–0,3 V", "I × RDS(on)"], ["précision", "VBE ≈ 0,6 V stable", "VGS(th) 1 à 4 V, dispersé"], ["sensible à", "emballement thermique", "électricité statique"]].map((row, r) => (
        <g key={r}>{row.map((cell, k) => <T key={k} at={[k === 0 ? 90 : k === 1 ? 260 : 440, 40 + r * 36]} c={r === 0 ? ACC : k === 0 ? MUT : INK} size={13} bold={r === 0}>{cell}</T>)}</g>
      ))}
      <I at={[540, 40]} dir="down" c={MUT} />
    </Frame>
  ),
};
