/** Quiz du niveau 3 · la radio nomade, à FET (chapitre = section 1 à 10 du niveau). */
import type { QuizQuestion } from "../niveau-1/cours";

const q = (chapitre: number, question: string, options: string[], answer: number, explain: string): QuizQuestion => ({ chapitre, question, options, answer, explain });

export const QUIZ_3: QuizQuestion[] = [
  // 1 · Démarrer
  q(1, "Ce qui commande le courant d'un FET :", ["La tension entre grille et source", "Le courant de grille", "La tension drain-masse seule", "La température"], 0, "C'est un composant commandé en tension, VGS."),
  q(1, "Batterie de 2 000 mAh, radio à 100 mA. Autonomie ?", ["20 h", "2 h", "200 h", "0,05 h"], 0, "2 000 / 100 = 20 h."),
  q(1, "Un MOSFET N à enrichissement, VGS = 0 V :", ["Bloqué", "Passant à IDSS", "En région ohmique", "En avalanche"], 0, "Il faut dépasser le seuil pour créer le canal."),
  q(1, "Un JFET N, grille reliée à la source :", ["Il conduit IDSS", "Il est bloqué", "Sa grille conduit", "Il est détruit"], 0, "Le canal du JFET existe dès VGS = 0."),
  q(1, "Saturation, K = 0,2 A/V², VGS − Vth = 1 V. ID ?", ["0,2 A", "0,4 A", "0,1 A", "1 A"], 0, "ID = K (VGS − Vth)² = 0,2 × 1."),
  q(1, "Un FET « saturé » se comporte comme…", ["Une source de courant", "Un interrupteur fermé", "Un circuit ouvert", "Une diode"], 0, "Attention : c'est le contraire du bipolaire saturé."),
  q(1, "Pourquoi une résistance de 100 kΩ entre grille et source ?", ["Pour que le MOSFET reste bloqué quand rien ne le commande", "Pour limiter le courant de drain", "Pour augmenter le gain", "Pour protéger la batterie à l'envers"], 0, "Une grille en l'air garde n'importe quelle charge."),
  // 2 · Antenne active
  q(2, "Un fouet de 8 pF à 1 MHz présente environ…", ["20 kΩ", "8 Ω", "2 MΩ", "200 Ω"], 0, "Xc = 1 / (2π f C) ≈ 20 kΩ."),
  q(2, "Pourquoi un JFET plutôt qu'un bipolaire derrière le fouet ?", ["Son entrée ne prend presque aucun courant", "Il a plus de gain", "Il supporte plus de tension", "Il est moins dispersé"], 0, "Le fouet ne doit pas être chargé."),
  q(2, "JFET IDSS = 4 mA, VP = −2 V, VGS = −1 V. ID ?", ["1 mA", "2 mA", "4 mA", "0,5 mA"], 0, "4 × (1 − 0,5)² = 1 mA."),
  q(2, "Dans un suiveur à JFET N, la source est…", ["Un peu au-dessus de la grille", "0,65 V sous la grille", "Au potentiel du drain", "Toujours à 0 V"], 0, "VS = VG − VGS, avec VGS négatif."),
  q(2, "gm = 4 mS, RS = 1 kΩ. Gain du suiveur ?", ["0,8", "4", "1", "0,25"], 0, "gm RS / (1 + gm RS) = 4 / 5."),
  q(2, "Remplacer RS par un JFET apparié, grille à sa source, donne…", ["Un gain très proche de 1 et VS = VG", "Un gain de 10", "Une sortie inversée", "Un JFET bloqué"], 0, "Charge à courant constant, et même IDSS : VGS = 0."),
  q(2, "Le rôle de la 10 MΩ entre grille et masse :", ["Donner un chemin continu à la grille sans charger le fouet", "Limiter le courant de drain", "Fixer le gain", "Protéger contre la batterie inversée"], 0, "Sans elle, la grille dérive au gré des charges."),
  // 3 · Voyant de marche
  q(3, "LED sur résistance, la batterie passe de 9 à 14 V : le courant…", ["Augmente nettement", "Reste fixe", "Baisse", "S'annule"], 0, "La résistance porte la batterie moins la LED."),
  q(3, "Un JFET grille à la source, en série avec une LED, donne…", ["Un courant constant, IDSS", "Une tension constante", "Un clignotement", "Une protection contre l'inversion"], 0, "C'est une source de courant à deux pattes."),
  q(3, "Autopolarisation : VGS vaut…", ["−ID × RS", "+ID × RS", "VP", "0,65 V"], 0, "La grille est au bas de RS, la source au-dessus."),
  q(3, "IDSS = 5 mA, VP = −1,5 V, on veut 1,25 mA. VGS ?", ["−0,75 V", "−1,5 V", "−0,375 V", "0 V"], 0, "√(1,25 / 5) = 0,5 : VGS = −1,5 × 0,5."),
  q(3, "Pour mesurer VP au multimètre, on met dans la source…", ["Une très grande résistance, 1 MΩ", "Rien", "Une LED", "10 Ω"], 0, "Le JFET est presque pincé : la tension sur RS ≈ |VP|."),
  q(3, "La source à JFET cesse de tenir son courant quand…", ["VDS descend sous |VP| environ", "La batterie dépasse 12 V", "RS est trop petite", "La LED chauffe"], 0, "Sous la compliance, le JFET entre en région ohmique."),
  q(3, "Le courant de fuite d'une grille de JFET…", ["Double environ tous les 10 °C", "Est constant", "Baisse avec la chaleur", "Vaut IDSS"], 0, "Comme toute jonction en inverse."),
  // 4 · Préampli
  q(4, "À 1 mA, la transconductance d'un bipolaire vaut…", ["40 mS", "4 mS", "400 mS", "0,4 mS"], 0, "gm = IC / 25 mV."),
  q(4, "Ampli source commune : la sortie est…", ["Inversée", "En phase", "Décalée de 0,65 V", "Nulle"], 0, "Grille qui monte, ID qui monte, drain qui descend."),
  q(4, "gm = 2 mS, RD = 10 kΩ, RS découplée. |G| ?", ["20", "5", "0,2", "2"], 0, "gm × RD."),
  q(4, "Avec 500 Ω de RS non découplée et 1/gm = 500 Ω, RD = 10 kΩ. |G| ?", ["10", "20", "5", "1"], 0, "RD / (RS + 1/gm) = 10 k / 1 k."),
  q(4, "Garder une part de RS non découplée sert à…", ["Rendre le gain moins dépendant du JFET", "Augmenter le gain", "Supprimer l'inversion", "Augmenter la consommation"], 0, "Contre-réaction locale."),
  q(4, "Cgd = 2 pF, gain de 9. Capacité vue par la grille ?", ["20 pF", "2 pF", "18 pF", "11 pF"], 0, "Effet Miller : Cgd × (1 + G)."),
  q(4, "Pourquoi le suiveur avant l'étage de gain ?", ["Le fouet ne voit pas l'effet Miller de l'ampli", "Pour inverser le signal", "Pour économiser la batterie", "Pour supprimer la 10 MΩ"], 0, "Le suiveur n'a pas de Miller ; il attaque l'ampli à basse impédance."),
  // 5 · Sélecteur et CAG
  q(5, "Un MOSFET en interrupteur analogique laisse passer le signal…", ["Dans les deux sens", "Seulement de drain à source", "Seulement les alternances positives", "Jamais en continu"], 0, "En région ohmique, le canal est une simple résistance."),
  q(5, "Grille à 10 V, seuil 2 V, 2 V de marge. Signal max correct ?", ["6 V", "10 V", "8 V", "2 V"], 0, "10 − 2 − 2."),
  q(5, "La porte de transmission CMOS associe…", ["Un N et un P en parallèle", "Deux N en série", "Un JFET et un relais", "Un P et une diode"], 0, "Le N conduit bien en bas, le P en haut."),
  q(5, "Injection de 4 pC dans 1 nF : saut de tension ?", ["4 mV", "4 V", "0,4 mV", "40 mV"], 0, "ΔV = Q / C."),
  q(5, "Pour commuter la source sans clic, on…", ["Ralentit la montée de la grille", "Ferme les deux interrupteurs ensemble", "Retire le condensateur de liaison", "Augmente RON"], 0, "La charge injectée s'étale : plus de saut audible."),
  q(5, "Fuite de 1 nA sur 100 nF : dérive ?", ["10 mV/s", "10 V/s", "0,1 mV/s", "1 V/s"], 0, "I / C."),
  q(5, "IDSS = 4 mA, VP = −2 V : RDS0 (à VGS = 0) vaut…", ["250 Ω", "500 Ω", "8 kΩ", "2 Ω"], 0, "|VP| / (2 IDSS) = 2 / 8 mA."),
  // 6 · Cadran
  q(6, "Le VGS(th) d'une fiche technique est mesuré…", ["À un très petit courant, quelques centaines de µA", "Au courant maximal", "À RDS(on) minimal", "À 10 V"], 0, "C'est le début de la conduction, pas la pleine ouverture."),
  q(6, "MOSFET passant, 0,5 A, RDS(on) = 0,1 Ω. Pertes ?", ["25 mW", "50 mW", "5 mW", "0,5 W"], 0, "I² × R = 0,25 × 0,1."),
  q(6, "Un MOSFET « niveau logique » est…", ["Garanti bien ouvert à 4,5 V de grille ou moins", "Réservé aux signaux logiques", "Limité à 5 V de drain", "Toujours un canal P"], 0, "Son RDS(on) est spécifié à basse tension de grille."),
  q(6, "MLI 12 V, rapport cyclique 25 %. Tension moyenne ?", ["3 V", "9 V", "6 V", "12 V"], 0, "D × V."),
  q(6, "Sous quelle fréquence une MLI de LED risque-t-elle de scintiller ?", ["Une centaine de Hz", "10 kHz", "1 MHz", "Jamais"], 0, "L'œil voit le clignotement sous 100 à 200 Hz."),
  q(6, "Qg = 10 nC, Ig = 5 mA. Temps de commutation ?", ["2 µs", "50 µs", "0,5 µs", "20 ns"], 0, "t = Qg / Ig."),
  q(6, "Les pertes de commutation augmentent avec…", ["La fréquence de MLI", "La résistance de rappel", "Le rapport cyclique seul", "La couleur des LED"], 0, "P ≈ V I t f."),
  // 7 · Interrupteur général
  q(7, "Pour couper le + d'une charge à la masse, on prend…", ["Un MOSFET P, source au +", "Un MOSFET N, source à la masse", "Un JFET N", "Une diode"], 0, "Côté haut, le canal P."),
  q(7, "P côté haut sur 12 V, grille à 0 V. VGS ?", ["−12 V", "+12 V", "0 V", "−0,65 V"], 0, "VGS = VG − VS = 0 − 12."),
  q(7, "Grille d'un P de 12 V commandée directement par une sortie 3,3 V :", ["Il reste toujours passant", "Il fonctionne bien", "Il reste toujours bloqué", "Il oscille"], 0, "Sa grille reste 8,7 V sous sa source."),
  q(7, "Protection à MOSFET P contre la batterie inversée : la chute vaut…", ["I × RDS(on), quelques mV", "0,7 V", "0,3 V", "La moitié de la batterie"], 0, "Le canal court-circuite la diode interne."),
  q(7, "Diode série à 0,7 V, 0,3 A. Pertes ?", ["0,21 W", "2,1 W", "0,07 W", "21 mW"], 0, "P = U × I."),
  q(7, "La zener de 12 V entre grille et source du P sert à…", ["Garder VGS dans ses limites quand l'alimentation monte", "Régler le courant de la radio", "Protéger la LED", "Faire osciller le P"], 0, "VGS max est souvent ±20 V."),
  q(7, "Courant d'appel pour charger 1 000 µF de 0 à 10 V en 20 ms :", ["0,5 A", "5 A", "50 mA", "2 A"], 0, "C × dV/dt = 1 mF × 500 V/s."),
  // 8 · Marche/veille
  q(8, "Dans un inverseur CMOS au repos…", ["Un des deux MOSFET est toujours bloqué", "Les deux conduisent", "Un courant de grille circule", "Le N est remplacé par une résistance"], 0, "Pas de chemin entre le + et la masse : consommation quasi nulle."),
  q(8, "Porte NON-ET, A = 0, B = 0. Sortie ?", ["1", "0", "Indéfinie", "Haute impédance"], 0, "Les deux P conduisent."),
  q(8, "Dans une NON-ET CMOS, les N sont…", ["En série", "En parallèle", "Absents", "Remplacés par des JFET"], 0, "La sortie ne descend que si A et B conduisent."),
  q(8, "Consommation CMOS : C = 100 pF, 3,3 V, 1 kHz. P ?", ["≈ 1,1 µW", "≈ 1,1 mW", "≈ 0,33 µW", "≈ 11 W"], 0, "C V² f = 100 p × 10,9 × 1 000."),
  q(8, "Une entrée CMOS laissée en l'air…", ["Fait consommer la porte et rend sa sortie incertaine", "Est vue comme un 0", "Est vue comme un 1", "Ne change rien"], 0, "Les deux MOSFET restent entrouverts."),
  q(8, "Anti-rebond : 100 kΩ et 100 nF donnent τ =", ["10 ms", "1 ms", "100 ms", "10 µs"], 0, "R × C."),
  q(8, "Sans anti-rebond, la bascule marche/veille…", ["Peut compter plusieurs appuis pour un seul", "Ne réagit jamais", "Consomme beaucoup", "Inverse la batterie"], 0, "Les contacts rebondissent quelques ms."),
  // 9 · Accord motorisé
  q(9, "Couper 0,2 A d'une bobine de 5 mH en 1 µs produit…", ["1 000 V", "1 V", "10 V", "0,2 V"], 0, "L di/dt = 5 mH × 0,2 / 1 µs."),
  q(9, "La diode de roue libre d'un moteur se place…", ["En parallèle, cathode au +", "En série", "Entre grille et source", "Anode au +"], 0, "Elle ne conduit qu'à la coupure."),
  q(9, "Pont en H : P1 et N2 conduisent. Le moteur…", ["Tourne dans un sens", "Freine", "Court-circuite la batterie", "S'arrête en roue libre"], 0, "Le courant traverse le moteur de gauche à droite."),
  q(9, "Interdit absolu dans un pont en H :", ["Le haut et le bas d'une même branche ensemble", "Les deux N ensemble", "Les quatre bloqués", "Les deux P ensemble"], 0, "C'est un court-circuit de la batterie."),
  q(9, "Le temps mort sert à…", ["Éviter la conduction croisée pendant les commutations", "Freiner le moteur", "Économiser la batterie", "Charger la grille"], 0, "Un MOSFET se bloque plus lentement qu'il ne s'ouvre."),
  q(9, "Driver de 10 V, résistance de grille de 5 Ω. Pointe de courant ?", ["2 A", "0,5 A", "50 A", "20 mA"], 0, "V / R."),
  q(9, "Les deux N du bas ouverts ensemble, moteur lancé :", ["Il freine", "Il accélère", "La batterie est en court-circuit", "Rien"], 0, "Le moteur est court-circuité sur sa propre tension."),
  // 10 · Chargeur
  q(10, "Charge lente d'une batterie de 3 000 mAh à C/10 :", ["300 mA", "30 mA", "3 A", "100 mA"], 0, "Un dixième de la capacité."),
  q(10, "Chargeur MOSFET + NPN de mesure : RS = 2,2 Ω. Courant ?", ["≈ 0,3 A", "≈ 3 A", "≈ 30 mA", "≈ 0,65 A"], 0, "0,65 / 2,2."),
  q(10, "MOSFET linéaire : VDS = 5 V, ID = 0,4 A. Puissance ?", ["2 W", "0,8 W", "12,5 W", "0,2 W"], 0, "VDS × ID."),
  q(10, "2 W, Rth = 30 °C/W, air à 25 °C. Tj ?", ["85 °C", "55 °C", "60 °C", "115 °C"], 0, "25 + 2 × 30."),
  q(10, "En régime linéaire continu, la limite qui compte dans la SOA est…", ["La ligne DC", "L'impulsion de 10 µs", "RDS(on)", "Qg"], 0, "En continu, c'est la puissance évacuée qui limite."),
  q(10, "Pire cas thermique du chargeur :", ["Batterie vide", "Batterie pleine", "Chargeur débranché", "Batterie à 25 °C"], 0, "VDS est le plus grand quand la batterie est basse."),
  q(10, "Pour une source de courant précise de 1 mA, on préfère…", ["Un JFET ou un bipolaire avec résistance", "Un gros MOSFET de puissance seul", "Un pont en H", "Une porte CMOS"], 0, "Le seuil d'un MOSFET de puissance est trop dispersé."),
];
