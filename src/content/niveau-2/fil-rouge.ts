/**
 * Le fil rouge du niveau 2 : tu construis, module par module, l'ampli à transistors qui fait sonner
 * la radio du niveau 1 dans un haut-parleur de 8 Ω. Chaque épreuve sert un module de l'ampli.
 * `radio` dit à quoi elle sert pour l'ampli : c'est le sens de l'épreuve, affiché avec la consigne.
 */
import type { FilRouge } from "../niveau-1/fil-rouge";

/** Fil rouge des missions de schéma du niveau 2, avec la référence des transistors fournis. */
export const MISSIONS_AMPLI: Record<string, FilRouge & { npnRef?: string; pnpRef?: string }> = {
  // 1 · Démarrer
  "b-commande": { title: "Le voyant « ampli en marche »", client: "Ton ampli · démarrer", radio: "Ton premier transistor : un bouton minuscule commande, à travers la base, le courant d'une LED bien plus gros.", npnRef: "BC547" },
  // 2 · L'interrupteur
  "b-lampe": { title: "La lampe de l'établi d'écoute", client: "Radio-club · établi", radio: "Un transistor saturé commute une charge de puissance sans chauffer : le même principe coupera le son de l'ampli.", npnRef: "BD139" },
  "b-relais": { title: "Le relais du haut-parleur", client: "Ton ampli · sourdine", radio: "Le relais qui branche le haut-parleur, commandé par un transistor. Sans diode de roue libre, il claque à la première coupure.", npnRef: "BC547" },
  // 3 · Le suiveur
  "b-suiveur": { title: "Le pont qui ne s'écroule pas", client: "Ton ampli · tampon", radio: "Le suiveur fournit le courant que le pont ne sait pas donner : le même tampon protégera la sortie de ta radio.", npnRef: "BC547" },
  // 4 · Sources et miroirs
  "b-source": { title: "Le voyant qui ignore la pile", client: "Ton ampli · sources de courant", radio: "Une source de courant garde le même courant que la pile soit neuve ou usée : elle polarisera les étages de l'ampli.", npnRef: "BC547" },
  "b-miroir": { title: "Recopier le courant de queue", client: "Épreuve du module · Sources et miroirs", radio: "Un miroir recopie un courant de référence : c'est lui qui nourrira la paire d'entrée de l'ampli.", npnRef: "BC547" },
  // 5 · L'étage de gain
  "b-ec": { title: "Le préampli de la radio", client: "Ton ampli · préampli", radio: "Le signal du détecteur est trop faible : un émetteur commun le multiplie avant l'étage de sortie.", npnRef: "BC547" },
  "b-ec-stable": { title: "Un gain qui ne dépend pas du transistor", client: "Épreuve du module · Préampli", radio: "Le préampli doit donner le même gain avec n'importe quel BC547 du sachet : RE garde la main.", npnRef: "BC547" },
  // 7 · Le push-pull
  "b-darlington": { title: "Le moteur du cadran motorisé", client: "Ton ampli · étage de sortie", radio: "Deux transistors en Darlington multiplient leurs gains : le même montage pilote un moteur ou un haut-parleur à partir d'un courant minuscule.", npnRef: "BC547 + BD139" },
  "b-pushpull": { title: "L'étage de sortie de l'ampli", client: "Ton ampli · étage de sortie", radio: "Un NPN pousse, un PNP tire : le push-pull donne au haut-parleur le courant qui manque au préampli.", npnRef: "BD139", pnpRef: "BD140" },
  // 9 · L'alimentation régulée
  "b-regul": { title: "L'alimentation régulée de l'ampli", client: "Ton ampli · alimentation", radio: "Une zener et un ballast : l'ampli garde la même tension même quand la pile s'use, sans ronflement.", npnRef: "BD139" },
  // Certification
  "ampli-complet": { title: "Assemble ton ampli", client: "Certification · L'ampli de la radio", radio: "Tous les modules réunis : préampli, étage de sortie, haut-parleur. La radio doit enfin sonner dans la pièce : c'est ta certification.", npnRef: "BC547 / BD139", pnpRef: "BD140" },
};

/** Fil rouge des montages de l'établi 3D du niveau 2. */
export const MONTAGES_AMPLI: Record<string, FilRouge> = {
  "b-m-inter": { title: "Premier transistor sur la plaque", client: "Ton ampli · interrupteur", radio: "Un transistor qui sature allume la LED : c'est la sourdine de l'ampli, en miniature." },
  "b-m-beta": { title: "Mesurer le gain β", client: "Ton ampli · démarrer", radio: "Avant de construire l'ampli, tu mesures ce que vaut vraiment le transistor : IC / IB." },
  "b-m-suiveur": { title: "Le suiveur sur la plaque", client: "Ton ampli · tampon", radio: "L'émetteur suit la base, 0,65 V plus bas : le principe du tampon d'entrée, prouvé au voltmètre." },
  "b-m-source": { title: "Une source de courant pour LED", client: "Ton ampli · sources de courant", radio: "Le courant est fixé par la base et RE, pas par la LED : la source qui polarisera l'ampli." },
  "b-m-darlington": { title: "Le Darlington", client: "Ton ampli · étage de sortie", radio: "Un courant de base minuscule commande un courant de LED franc : le Darlington de l'étage de sortie." },
  "b-m-miroir": { title: "Le miroir de courant", client: "Ton ampli · sources de courant", radio: "Deux transistors identiques, le même courant : le miroir qui nourrit la paire d'entrée." },
};
