/** Section 1.1 du livre : introduction. Textes originaux, plan et idées du livre. */
import { type Lecon, bilan, exemple, notion, piege, qcm, radio } from "../types";

export const S11: Lecon[] = [
  {
    ref: "1.1",
    section: 1,
    title: "L'art de l'électronique",
    minutes: 8,
    goal: "Savoir d'où vient l'électronique, comment ce cours va t'apprendre à penser comme un concepteur, et quelle radio tu vas construire.",
    ecrans: [
      notion("Un siècle de miracles", [
        "L'électronique est l'une des grandes réussites du XXe siècle. Au début, des **émetteurs à étincelles** et des détecteurs à **pointe de galène**. Puis cinquante ans de **tubes à vide**, de plus en plus raffinés : radio, navigation, mesure, premiers calculateurs.",
        "La seconde moitié du siècle est celle du **« tout solide »** : d'abord des transistors isolés, puis des milliers, puis des milliards de transistors gravés sur une seule puce, le **circuit intégré**.",
        "Un objet courant contient aujourd'hui des millions de transistors. Et le prix d'une puce chute à mesure que sa fabrication s'améliore : souvent, le boîtier et les boutons d'un appareil coûtent plus cher que l'électronique dedans.",
      ]),
      qcm("Dans quel ordre l'électronique a-t-elle évolué ?", [
        "Transistors, puis tubes, puis circuits intégrés",
        "Détecteurs à galène, tubes à vide, transistors, circuits intégrés",
        "Circuits intégrés, puis transistors isolés",
        "Tubes à vide, puis galène, puis transistors",
      ], 1, "D'abord les détecteurs rudimentaires, puis l'ère des tubes, puis le transistor isolé et enfin des transistors par milliards sur une puce."),
      notion("Ce que tu vas apprendre ici", [
        "L'idée de départ : avec les bons composants, tu peux construire de petits montages puissants et bon marché pour presque n'importe quelle tâche. Il suffit de savoir comment ils marchent.",
        "Ce cours suit le plan de **The Art of Electronics** : des **lois**, des **règles empiriques** et des **astuces** de concepteur. Pas de démonstrations sans fin : on cherche une **intuition** solide de ce que fait un circuit.",
        "On commence au tout début : tension, courant, puissance, et les composants de base. Tu ne peux ni voir, ni toucher, ni entendre l'électricité : il faudra un peu d'abstraction, et des instruments qui la rendent visible, comme l'**oscilloscope** et le **voltmètre**.",
      ]),
      piege("Le réflexe à perdre : la calculatrice à dix chiffres", [
        "Les débutants veulent calculer chaque valeur avec une précision folle. C'est inutile : une résistance courante est précise à **5 %** ou **1 %**, un condensateur à **10 %**, et certains paramètres d'un transistor ne sont connus qu'**à un facteur 2 près**.",
        "Pire, un bon circuit est justement un circuit **peu sensible** aux valeurs exactes de ses composants.",
        "Ici, tu vas apprendre à **calculer de tête**, à l'ordre de grandeur. C'est ce qui forge l'intuition, bien plus qu'une suite de chiffres qui s'affichent.",
      ]),
      qcm("Tu calcules une résistance de 4 683,27 Ω. Que retiens-tu ?", [
        "Il faut trouver exactement 4 683,27 Ω",
        "Environ 4,7 kΩ : la valeur normalisée la plus proche suffit",
        "Il faut mettre trois résistances en série pour être exact",
        "Le calcul est faux, il faut le refaire",
      ], 1, "La résistance elle-même est à ±5 % ou ±1 %. Un calcul au dixième d'ohm n'a pas de sens : 4,7 kΩ fait l'affaire."),
      radio("Le fil rouge du niveau 1 : ta radio AM", [
        "Au fil des dix sections, tu vas construire, pièce par pièce, un **récepteur radio AM** : c'est le projet que le livre assemble à la section 1.8, « tout mettre ensemble ».",
        "Chaque section t'apporte un morceau : les **résistances et diviseurs** pour le réglage du volume et le voyant, les **signaux** pour comprendre ce qui arrive dans l'antenne, les **condensateurs** pour filtrer, les **bobines** pour accorder, les **diodes** pour détecter le son et faire l'alimentation.",
        "À la fin de la section 1.8, tu sauras expliquer chaque composant du poste, et pourquoi il a cette valeur.",
      ], { schema: "radio-plan", legende: "Le poste que tu vas construire : de l'antenne au haut-parleur." }),
      exemple("Comment lire la suite", "Chaque leçon suit une sous-section du livre. Voici les types d'écrans que tu vas croiser.", [
        "**Notion** : une idée, avec son schéma. Lis-la, regarde le schéma, puis continue.",
        "**À toi** et **Calcul** : tu dois répondre juste pour avancer. Chaque erreur te coûte une étoile à la fin.",
        "**Exemple guidé** : un problème du livre résolu étape par étape. Essaie de deviner l'étape suivante avant de cliquer.",
        "**Labo** : un circuit vivant. Tourne les réglages et atteins le but pour continuer.",
        "**Fil rouge** : le morceau de radio que tu viens de gagner.",
      ]),
      bilan(
        "L'électronique est passée des tubes au transistor, puis au **circuit intégré** : des performances qui montent, des prix qui baissent.",
        "Le but du cours : des **règles de concepteur** et une **intuition**, pas des formules apprises par cœur.",
        "Calcule à l'**ordre de grandeur** : les composants sont à 1 %, 5 % ou 10 % près.",
        "Fil rouge : une **radio AM**, construite section après section.",
      ),
    ],
  },
  {
    ref: "1.1 B",
    section: 1,
    title: "Lire un schéma comme un concepteur",
    minutes: 10,
    goal: "Connaître les conventions tacites d'un schéma : entrée à gauche, masse, fils équipotentiels, et ce qu'un schéma ne dit pas.",
    ecrans: [
      notion("Un schéma n'est pas un plan de câblage", [
        "Dans un vrai circuit, on relie les composants par des **fils** conducteurs. Un fil a **la même tension partout** sur toute sa longueur : c'est un seul point électrique, quelle que soit sa forme.",
        "Conséquence : un circuit réel n'a pas à **ressembler** à son schéma. On peut tordre, allonger ou réarranger les fils : tant que les mêmes points sont reliés, c'est le même circuit.",
        "Un **point** sur un croisement veut dire « reliés ». Deux fils qui se croisent sans point ne se touchent pas.",
      ], { schema: "schema-regles" }),
      notion("Les conventions que personne ne t'explique", [
        "Quand un concepteur dessine un circuit, le signal **entre à gauche** et **sort à droite**. Ce qui est noté **Vin** (entrée) est une tension que **tu appliques** ; **Vout** (sortie) est celle que le circuit produit et que tu **mesures**.",
        "On parle souvent de « la tension en un point ». Cela sous-entend toujours : **entre ce point et la masse**, un point commun du circuit que tout le monde connaît, dessiné avec le symbole en râteau.",
        "Ces conventions semblent floues au début. Avec l'habitude, elles deviennent évidentes.",
      ], { schema: "symboles" }),
      qcm("Sur un schéma, une tension Vin est dessinée à gauche et Vout à droite. Que faut-il comprendre ?", [
        "Vout est appliquée et Vin est mesurée",
        "Vin est la tension que l'on applique, Vout celle que le circuit produit",
        "Les deux sont mesurées",
        "Le sens de lecture n'a aucune importance",
      ], 1, "Convention du concepteur : le signal entre à gauche (on l'applique) et sort à droite (on l'observe)."),
      qcm("On dit « le point A est à 5 V ». Cela veut dire :", [
        "5 V entre A et la masse",
        "5 V à travers A",
        "5 V entre A et le fil le plus proche",
        "Un courant de 5 V passe en A",
      ], 0, "La tension « en un point » est toujours mesurée par rapport à la masse, le point commun du circuit."),
      notion("De la feuille à la plaque d'essai", [
        "Pour essayer un circuit sans soudure, on utilise une **plaque d'essai** (breadboard). Les trous d'une même rangée de cinq sont reliés entre eux ; les longues lignes du bord servent aux **rails d'alimentation**.",
        "Pour passer du schéma à la plaque : un **nœud** du schéma (un point électrique) = **une rangée** de la plaque. Chaque patte qui touche ce nœud va dans cette rangée.",
        "C'est exactement l'idée du fil équipotentiel : peu importe où, dans la rangée, tu piques la patte.",
      ], { schema: "breadboard" }),
      qcm("Trois composants partagent un même nœud du schéma. Sur la plaque d'essai :", [
        "Chacun dans une rangée différente, reliées par des fils",
        "Leurs pattes vont dans la même rangée de cinq trous",
        "On les met sur le rail +",
        "On les soude ensemble",
      ], 1, "Un nœud du schéma = une rangée de la plaque. Les trous d'une rangée sont déjà reliés."),
      bilan(
        "Un **fil** a la même tension sur toute sa longueur : un circuit n'a pas à ressembler à son schéma.",
        "Le signal **entre à gauche** (Vin, appliqué) et **sort à droite** (Vout, mesuré).",
        "« La tension en un point » = entre ce point et la **masse**.",
        "Sur la plaque d'essai : **un nœud = une rangée**.",
      ),
    ],
  },
];
