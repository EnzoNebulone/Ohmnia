/**
 * Le fil rouge du niveau 4 : le studio de la radio. À côté de la radio nomade, on monte le petit studio
 * qui lui fournit ses émissions, module par module, à amplificateurs opérationnels. Chaque épreuve sert un module.
 * `radio` dit à quoi elle sert pour le studio : c'est le sens de l'épreuve, affiché avec la consigne.
 */
import type { FilRouge } from "../niveau-1/fil-rouge";

/** Fil rouge des missions de schéma du niveau 4 déjà existantes (les nouvelles portent le leur). */
export const MISSIONS_STUDIO: Record<string, FilRouge> = {
  // 1 · L'AOP et le voyant « À l'antenne »
  "a-suiveur": { title: "Le tampon de la sonde de niveau", client: "Ton studio · démarrer", radio: "La sonde de niveau du studio ne fournit presque rien : un AOP en suiveur recopie sa tension et alimente le module, sans la faire plier." },
  "a-comparateur": { title: "Le voyant « À l'antenne »", client: "Ton studio · voyant", radio: "Quand le micro est ouvert, le voyant rouge de la porte s'allume : un AOP sans contre-réaction compare la commande à un seuil." },
  // 2 · Le préampli micro
  "a-inverseur": { title: "Le préampli du micro", client: "Ton studio · préampli micro", radio: "Le micro donne quelques centaines de millivolts : un inverseur le porte au niveau de la console, sans le charger sous 10 kΩ." },
  "a-noninv": { title: "Le préampli en phase", client: "Ton studio · préampli micro", radio: "Le micro de la cabine ne supporte aucune charge : il attaque l'entrée + d'un non-inverseur, et la voix ressort en phase." },
  // 3 · Le mélangeur
  "a-cna": { title: "Les faders à crans", client: "Ton studio · mélangeur", radio: "Deux interrupteurs, deux voies de poids 1 et 2 : le sommateur donne quatre niveaux réguliers, comme les crans d'un fader de console." },
  // 4 · La ligne symétrique
  "a-difference": { title: "La jauge du pied de micro", client: "Ton studio · ligne symétrique", radio: "Le pied de micro motorisé pèse sa charge avec un pont de jauge : l'ampli de différence ne garde que le déséquilibre, comme il ne garde que la voix sur une ligne symétrique." },
  // 5 · Le studio sur batterie
  "a-unique": { title: "Le préampli sur batterie", client: "Épreuve du module · Studio sur batterie", radio: "Le studio passe sur la batterie 12 V de la radio : plus de −12 V. Le préampli travaille autour de la mi-tension, avec des condensateurs de liaison." },
  "a-rail": { title: "La référence jusqu'au rail", client: "Ton studio · alimentation", radio: "Sur une seule batterie, chaque volt compte : seul un AOP rail à rail recopie une référence collée au +." },
  "a-alim-labo": { title: "L'alimentation stabilisée du studio", client: "Ton studio · alimentation", radio: "La batterie baisse en se vidant ; les modules du studio veulent une tension fixe. Un AOP, une zener et un transistor ballast la tiennent." },
  // 6 · L'ampli casque
  "a-sature": { title: "Le casque au plus fort", client: "Ton studio · ampli casque", radio: "Le casque de l'animateur doit sonner fort, mais jamais écrêté : le gain s'arrête juste avant les rails." },
  "a-source-courant": { title: "Le témoin de casque à courant constant", client: "Ton studio · ampli casque", radio: "Le témoin de la prise casque garde la même lumière quelle que soit la tension : l'AOP impose le courant, VBE compris." },
  "a-slew": { title: "Les aigus du casque", client: "Ton studio · ampli casque", radio: "Un signal ample et aigu demande une sortie rapide : la vitesse de balayage de l'AOP décide si le casque reçoit une sinusoïde ou un triangle." },
  "a-booster": { title: "Le casque qui demande du courant", client: "Épreuve du module · Ampli casque", radio: "Un casque basse impédance veut plus de courant que l'AOP n'en donne : un transistor le pousse, et la boucle corrige son VBE." },
  // 7 · Le correcteur de tonalité
  "a-filtre": { title: "Le bouton d'aigus", client: "Ton studio · correcteur de tonalité", radio: "Un condensateur en parallèle sur Rf fait tomber le gain dans l'aigu : c'est la moitié aiguë du correcteur de tonalité." },
  // 8 · Le VU-mètre et le limiteur
  "a-redresseur": { title: "Le redresseur du VU-mètre", client: "Épreuve du module · VU-mètre", radio: "Le VU-mètre doit lire des signaux de quelques dixièmes de volt : une diode seule mangerait tout. La super-diode redresse sans seuil." },
  // 9 · L'oscillateur de test
  "a-integrateur": { title: "La rampe du générateur de test", client: "Ton studio · oscillateur de test", radio: "L'intégrateur transforme le créneau en rampe : c'est la moitié du générateur qui envoie la tonalité de test." },
  "a-schmitt": { title: "Le déclencheur qui ne tremble pas", client: "Ton studio · oscillateur de test", radio: "Deux seuils écartés : le trigger de Schmitt bascule franchement, même sur un signal bruité. C'est l'autre moitié du générateur de test." },
  "a-oscillateur": { title: "La tonalité de test", client: "Épreuve du module · Oscillateur de test", radio: "Avant chaque émission, le studio envoie une tonalité de référence : un seul AOP, un condensateur et trois résistances la produisent." },
  // 10 · Stabilité et dépannage
  "a-bande": { title: "Le gain 100 jusque dans l'aigu", client: "Épreuve du module · Stabilité et dépannage", radio: "Le produit gain-bande limite un seul étage : pour garder 100 de gain loin dans l'aigu, on le partage entre deux AOP." },
};

/** Fil rouge des montages de l'établi 3D du niveau 4. */
export const MONTAGES_STUDIO: Record<string, FilRouge> = {
  "o-m-suiveur": { title: "Premier AOP sur la plaque", client: "Ton studio · démarrer", radio: "Le premier AOP du studio : alimenté par ses deux broches, il recopie le pont au voltmètre près." },
  "o-m-comparateur": { title: "Le voyant « À l'antenne » sur la plaque", client: "Épreuve du module · Le voyant", radio: "Le voyant de la porte du studio, sur la plaque : sans contre-réaction, la sortie part au rail et la LED s'allume franchement." },
  "o-m-noninv": { title: "Le préampli micro sur la plaque", client: "Ton studio · préampli micro", radio: "Gain 3 sur la pile, et le bon AOP dans le tiroir : un MCP6002 claquerait sur 9 V." },
  "o-m-inverseur": { title: "Le préampli autour de la mi-tension", client: "Ton studio · studio sur batterie", radio: "Sur la pile, tout tourne autour de 4,5 V : l'écart à la mi-tension est amplifié et inversé." },
  "o-m-alim": { title: "L'alimentation du studio", client: "Ton studio · alimentation", radio: "Le studio veut 5,5 V fixes : référence, AOP et transistor ballast, la boucle prise après le transistor." },
  "o-m-source": { title: "Le témoin à courant exact", client: "Ton studio · ampli casque", radio: "Le témoin de la prise casque, à courant fixé par l'AOP et une seule résistance." },
  "o-m-dynamique": { title: "Le casque sans écrêtage", client: "Ton studio · ampli casque", radio: "Le plus de gain possible pour le casque, sans toucher le plafond du LM358 : saturé, l'AOP ne suit plus les règles d'or." },
  "o-m-oscillateur": { title: "Le clignotant « Enregistrement »", client: "Ton studio · oscillateur de test", radio: "Le voyant d'enregistrement clignote tout seul : un oscillateur à relaxation, sans autre puce que l'AOP." },
  "o-m-triangle": { title: "Le générateur de test", client: "Ton studio · oscillateur de test", radio: "Intégrateur et trigger bouclés : le studio a son générateur de triangles pour régler toute la chaîne." },
  "st-m-mixage": { title: "Le bus de mixage", client: "Ton studio · mélangeur", radio: "Le bus de la console, sur la pile : les voies se rejoignent sur une masse virtuelle à 4,5 V, chacune avec son poids, sans se gêner." },
  "st-m-ligne": { title: "Le récepteur de ligne", client: "Ton studio · ligne symétrique", radio: "Le micro de la cabine arrive sur deux fils décalés pareil : l'ampli de différence ne garde que leur écart, si ses rapports sont appariés." },
  "st-m-tonalite": { title: "Le filtre anti-souffle", client: "Ton studio · correcteur de tonalité", radio: "Le micro souffle dans l'aigu : un passe-bas actif garde la voix et divise le souffle, le suiveur l'isole du reste de la chaîne." },
  "st-m-vumetre": { title: "Le VU-mètre à deux LED", client: "Ton studio · VU-mètre", radio: "Deux comparateurs et une échelle de seuils : vert, le niveau est bon ; rouge, il faut baisser le fader avant que ça sature." },
  "o-m-tl071": { title: "Le brochage qui change", client: "Ton studio · dépannage", radio: "Le tiroir n'a plus que des TL071 : même suiveur, autre brochage. Un dépannage commence par la fiche technique." },
};
