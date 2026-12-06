import type { Fiche } from "../cours";
import { att, chk, ex, f, li, p, sch, tip } from "./kit";

/** Chapitre 11 · Inductances et transformateurs. */
export const CH11: Fiche[] = [
  {
    chapitre: 11, title: "La bobine", minutes: 6,
    goal: "Comprendre comment une bobine s'oppose aux variations du courant.",
    blocs: [
      p("Une bobine (ou inductance) est un fil enroulé, souvent autour d'un noyau de fer ou de ferrite. Quand un courant la traverse, elle crée un **champ magnétique** et y stocke de l'énergie. Sa grandeur caractéristique est l'**inductance L**, en henrys (H), le plus souvent en mH ou µH."),
      p("Sa propriété clé est le miroir de celle du condensateur. Le condensateur s'oppose aux variations de **tension** ; la bobine s'oppose aux variations de **courant**. Elle est comme un volant d'inertie : difficile à mettre en mouvement, difficile à arrêter."),
      f("u = L × di/dt", "la tension aux bornes d'une bobine est proportionnelle à la vitesse de variation du courant"),
      sch("bobine", "Mise sous tension à travers R : le courant ne s'établit pas d'un coup, il monte avec la constante de temps L / R."),
      chk("Que fait une bobine face à un courant qui essaie de changer brusquement ?", ["Elle l'accélère", "Elle s'y oppose en créant une tension", "Rien du tout", "Elle se met en court-circuit"], 1, "Elle s'oppose aux variations du courant, comme une inertie."),
      li(
        "En **continu établi**, une bobine idéale est un simple **fil** : son courant ne varie plus, la tension à ses bornes est nulle (il ne reste que la résistance du fil).",
        "Elle **lisse** le courant : on l'utilise dans les alimentations à découpage et les filtres.",
        "Constante de temps d'un circuit RL : **τ = L / R**.",
      ),
      ex("Bobine de 100 mH et résistance de 10 Ω", "τ = 0,1 / 10 = **10 ms**", "Le courant atteint 63 % de sa valeur finale en 10 ms, et pratiquement 100 % en 50 ms"),
      chk("En continu, une fois le courant établi, une bobine idéale se comporte comme…", ["Un circuit ouvert", "Un fil", "Un condensateur", "Une pile"], 1, "Le courant ne varie plus : aucune tension à ses bornes, c'est un fil."),
    ],
    retenir: ["La bobine s'oppose aux variations du courant.", "u = L × di/dt ; τ = L / R.", "En continu établi : un fil."],
  },
  {
    chapitre: 11, title: "La surtension de coupure", minutes: 5,
    goal: "Protéger un montage quand on coupe le courant d'une bobine, de relais ou de moteur.",
    blocs: [
      p("Que se passe-t-il si l'on **coupe brutalement** le courant dans une bobine ? Le courant voudrait chuter à zéro en un instant, donc di/dt est énorme, donc la tension u = L × di/dt l'est aussi. La bobine crée une **surtension** de plusieurs centaines de volts, qui cherche un chemin pour faire continuer le courant."),
      p("C'est ce qui fait l'étincelle d'un interrupteur qui coupe un moteur, et c'est aussi ce qui détruit le transistor qui commande un relais, si l'on n'a rien prévu."),
      sch("roue-libre", "La diode, montée en inverse aux bornes de la bobine, ne conduit pas en marche normale. À la coupure, elle offre un chemin au courant."),
      li(
        "La **diode de roue libre** se monte **en inverse** aux bornes de la bobine : cathode côté +.",
        "En fonctionnement normal, elle est bloquée et ne fait rien.",
        "À la coupure, le courant de la bobine tourne dans la boucle bobine-diode et s'éteint doucement, sans surtension.",
      ),
      chk("Comment monte-t-on la diode de roue libre d'un relais ?", ["En série avec la bobine", "En parallèle, en inverse (cathode côté +)", "En parallèle, dans le sens passant", "Sur l'alimentation"], 1, "En inverse aux bornes de la bobine : bloquée en marche, passante à la coupure."),
      att("Oublier la diode de roue libre sur un relais commandé par un transistor ou un microcontrôleur est une des pannes les plus classiques : le composant de commande meurt au bout de quelques manœuvres, ou d'un coup."),
      tip("La même physique sert à quelque chose : l'allumage d'un moteur à essence et les alimentations à découpage utilisent volontairement cette surtension pour produire de hautes tensions."),
    ],
    retenir: ["Couper le courant d'une bobine = surtension.", "Diode de roue libre en inverse aux bornes de toute bobine commandée."],
  },
  {
    chapitre: 11, title: "Le transformateur", minutes: 6,
    goal: "Comprendre comment un transformateur change la tension d'un courant alternatif.",
    blocs: [
      p("Un transformateur, ce sont **deux bobines enroulées sur le même noyau de fer**. Le courant alternatif du **primaire** crée un champ magnétique variable dans le noyau ; ce champ traverse le **secondaire** et y fait naître une tension alternative. Il n'y a aucun contact électrique entre les deux : c'est une **isolation galvanique**."),
      sch("transfo"),
      f("U2 / U1 = N2 / N1", "le rapport des tensions est le rapport des nombres de spires"),
      ex("Transformateur 230 V → 12 V", "Rapport : 12 / 230 ≈ 1 / 19", "S'il y a 1 900 spires au primaire, il en faut environ 100 au secondaire"),
      chk("Primaire 230 V, 1 000 spires ; secondaire 50 spires. Tension au secondaire ?", ["11,5 V", "23 V", "4 600 V", "50 V"], 0, "230 × 50 / 1 000 = 11,5 V."),
      li(
        "La puissance se conserve (aux pertes près) : si la tension est divisée par 19, le courant disponible est **multiplié** par 19.",
        "Un transformateur ne fonctionne **qu'en alternatif** : en continu, le champ ne varie pas, rien n'est transmis, et le primaire n'est plus qu'un fil qui chauffe.",
        "Il est dimensionné en **VA** (voltampères) : un transformateur de 12 V, 24 VA peut fournir 2 A.",
      ),
      chk("Pourquoi un transformateur ne marche-t-il pas sur une pile ?", ["La pile est trop faible", "Il faut un champ magnétique variable, donc de l'alternatif", "Il faut l'inverser", "Il marche très bien"], 1, "En continu, le champ est fixe : il n'induit rien au secondaire."),
      att("L'isolation galvanique du transformateur est une **sécurité** : le secondaire n'est pas relié au secteur. C'est elle qui rend une alimentation 12 V sans danger au toucher."),
    ],
    retenir: ["U2 / U1 = N2 / N1.", "Uniquement en alternatif.", "Isolation entre primaire et secondaire."],
  },
];
