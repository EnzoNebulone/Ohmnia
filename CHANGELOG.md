# Journal des versions

## 4.150.4 (2026-12-18)

Niveau 1, section 1, retours de Michel :

- « Le plan faux du club » montrait encore une résistance, jamais vue en cours à ce stade. Elle venait d'un vieux brouillon gardé par le navigateur (le plan d'avant la v4.92 avait une résistance de 47 Ω et une LED). Un brouillon pris sur un ancien schéma de départ, ou qui emploie des pièces que la mission ne fournit plus, est désormais oublié : la mission repart du plan d'aujourd'hui.
- « La tension de l'ampoule » passe en facile : elle vient maintenant avant « Contrôler la pile de la radio » dans le fil rouge et sur la page Missions.
- Certification « Assemble ta radio AM » : la pile du voyant manquait dans les outils (la mission l'exigeait mais l'antenne la masquait). Elle est de retour.

## 4.150.3 (2026-12-18)

Lexique des leçons : un champ de recherche en haut filtre en direct sur le mot et sa définition, sans casse ni accents (« noeud » trouve « nœud »). Le mot exact passe en premier ; compteur de mots trouvés, message si rien ne correspond, bouton pour effacer. Échap ferme le lexique sans quitter la leçon. La recherche porte toujours sur les mots déjà vus.

## 4.150.2 (2026-12-18)

Révision du jour et carnet d'erreurs : les questions à schéma affichent enfin leur schéma (Michel : « on a question de schéma mais celui-ci n'est pas affiché »).

- Questions de défi : le schéma de la question (circuit, oscilloscope, signal…) s'affiche à droite, comme pendant le défi. Avant, il était oublié à chaque question rejouée : 276 modèles du niveau 1 en avaient un.
- Questions de leçon : quand le schéma est sur l'écran juste avant la question dans le cours, il est repris à côté de la question.
- Une erreur de leçon déjà au carnet se rejoue avec le contenu à jour de la leçon, schéma compris.

## 4.150.1 (2026-12-18)

Établi, « Mon tableau » : le curseur était blanc sur le tableau blanc. Feutre (rond de la couleur et de la taille choisies), gomme (carré) et texte (barre en I) ont maintenant un curseur dessiné, contour noir et liseré blanc, visible sur fond clair comme foncé.

## 4.150.0 (2026-12-18)

Fin d'une mission de schéma, retours de Michel (« je peux spammer mise sous tension », « en plein écran on ne voit pas la pop up de fin ») :

- Une fois le cahier des charges rempli, la mise sous tension se verrouille (« ✓ Mission réussie ») jusqu'à « Rejouer, autres valeurs ». On ne peut plus enchaîner les essais sur le même schéma.
- Une fenêtre de réussite s'ouvre, dans le style de l'écran de fête : étoiles, XP gagnée, nouveau titre éventuel, puis Mission suivante, Rejouer avec d'autres valeurs (seulement sans les 3 étoiles) et Retour à l'endroit d'où l'on vient (fil rouge, page Missions…).
- Quand la mission valide une étape du fil rouge, cette fenêtre remplace l'écran « Étape validée » : une seule fenêtre au lieu de deux superposées. La certification garde son écran, la fenêtre de réussite vient ensuite.
- Fermée, la fenêtre se rouvre par « Voir le bilan et la suite » dans le cahier des charges.
- Plein écran (schéma et établi 3D) : l'écran de fête et les messages s'affichent maintenant par-dessus la scène agrandie, plus besoin de quitter le plein écran.

## 4.149.1 (2026-12-13)

Défis : plus aucun défilement pendant une partie (Michel : « il n'en faut pas »). Avant, 55 défis sur 56 dépassaient de l'écran en 1440×900 dès qu'un schéma ou une correction s'affichait (jusqu'à 290 px).

- L'arène du défi prend toute la largeur de la page et exactement la hauteur de l'écran.
- Avec un schéma (ou les bagues d'une résistance), le schéma passe à gauche et la question, les réponses et la correction à droite. Le schéma se met à l'échelle de la place qui reste.
- Le compteur (question, temps, score) remonte dans la barre du haut, à côté du titre.
- Sur mobile, le schéma reste au-dessus de la question et rétrécit pour laisser la place à la correction.

## 4.149.0 (2026-12-13)

Éditeur de schéma des missions, retours de Michel :

- Outil « Sélection » : on clique un élément déjà posé pour le régler, on le glisse pour le déplacer. Les fils accrochés suivent (ils s'étirent ou se coudent en L), une borne qui touchait autre chose laisse un fil de liaison : le schéma reste juste.
- Cadre de sélection : tirer un cadre dans le vide prend plusieurs éléments (Maj pour ajouter ou retirer), qu'on déplace ensemble.
- Pivoter d'un quart de tour (bouton ou touche R), un élément seul ou toute la sélection.
- Gestes usuels : Suppr pour effacer la sélection, Ctrl+Z annuler, Ctrl+Y (ou Ctrl+Maj+Z) rétablir, Ctrl+A tout prendre, flèches pour décaler d'un carreau, Échap pour lâcher.
- Contrôle en direct en bas du cahier des charges : chaque critère passe au vert ou au rouge pendant qu'on dessine. La mise sous tension donne les étoiles dans le cahier des charges, la fenêtre de correction par-dessus le schéma disparaît. Au boss, le contrôle reste caché jusqu'à la mise sous tension (sinon plus aucune vie en jeu).
- « Leçons utiles » : la croix de la leçon ramène au schéma en cours, avec les mêmes valeurs, sans rien perdre.
- La feuille ne passe plus sous le cahier des charges ouvert.
- Lampe frontale (1re mission) : le sujet précise que l'ampoule est faite pour la tension de la pile, rien à limiter.

## 4.148.0 (2026-12-13)

Carnet d'erreurs simplifié, retours de Michel :

- Plus de filtres (Tout, Leçons, Défis…) : une seule liste.
- En haut, restent « À revoir » et « XP par correction » (« Corrigées » et « Refaites le plus » retirés).
- Plus de bouton « Voir la correction » sur les éléments.
- Une erreur corrigée disparaît : une question rejouée juste montre « Juste » un instant, puis sort de la liste.
- Une leçon, une mission, un défi, un montage ou un boss ouvert depuis le carnet : sa flèche retour ramène au carnet.
- Le carnet n'est plus jamais verrouillé : sans erreur, il est ouvert et affiche « Rien à revoir » (il était grisé quand il était vide depuis la 4.142.0). Le bandeau « Aujourd'hui » de l'accueil apparaît avec la révision, après la première leçon.

## 4.147.0 (2026-12-13)

**La montée de niveau est refaite**, plus belle et plus vivante (demande de Michel). Le même écran sert aux étapes validées et aux certifications.

- Éclair jaune à l'ouverture, rayons qui tournent lentement derrière la carte, paillettes jaunes et blanches (plus de bleu, de vert ni de rouge).
- Emblème hexagonal qui « frappe » en place, ondes de choc, étincelles qui jaillissent, couronne pointillée qui tourne, reflet qui passe ; le motif se dessine (chevrons qui montent pour un titre, coche pour une étape, étoile pour une certification).
- Nouveau titre : l'ancien titre s'efface vers le haut, le nouveau monte à sa place avec un éclat de lumière, puis la devise apparaît.
- Compteurs : l'XP gagnée et l'XP totale défilent jusqu'à leur valeur ; la barre se remplit jusqu'au bout, flashe, puis repart vers le titre suivant (« Prochain titre : … à … XP »).
- Étape validée qui apporte un titre : un bandeau jaune « Nouveau titre » s'ajoute.
- Fluidité : animations en CSS sur transform et opacité seulement, compteurs écrits sans rendu React à chaque image ; tout est coupé si le système demande moins d'animations.

## 4.146.1 (2026-12-13)

Cours 1.1 (Démarrer), retours de Michel :

- 1C, labo « Donne 6 V à l'ampoule » : avec 6 piles, la dernière ne recouvre plus l'ampoule (piles resserrées, ampoule décalée).
- 1D, labo « Déplace l'ampèremètre » : « un seul chemin : un seul courant » ne chevauche plus le mot « ampoule » ; la phrase se place du côté opposé à l'ampèremètre.
- 1F, schéma de la plaque d'essai : les légendes passent au premier plan, en blanc sur fond noir cerclé de jaune, hors de la plaque et reliées par un trait. Le rail − n'est plus bleu.
- Quiz de la section 1 : 14 anciennes questions qui parlaient de notions pas encore vues (résistance, série et parallèle, LED, multimètre, coordonnées « b7 ») rejoignent la section qui les enseigne (2, 3 ou 4). 19 nouvelles questions reprennent seulement les leçons 1A à 1F (boucle, isolant, tension, courant, préfixes, schéma, plaque d'essai).

## 4.146.0 (2026-12-12)

**Le mode versus est retiré**, côté bot comme côté joueur : la page /versus, la recherche d'adversaire, les cinq épreuves (câblage, dépannage, mesure, optimisation, sabotage), le rang classé et ses paliers, la tablette de l'adversaire sur l'établi et son poste en face.

- Accueil : la catégorie « Versus » disparaît ; « Au quotidien » et « Personnalisation » se partagent la ligne. Le rang ne s'affiche plus sous le titre.
- Barre latérale, profil (bloc « Rang ») et mur des trophées 3D : plus de rang.
- Badges : les sept badges du versus sont retirés (aussi des sauvegardes) ; ceux de la boutique restent, rangés dans « Boutique ».
- Sauvegardes : le palmarès et le rang du versus sont effacés au chargement ; l'XP déjà gagnée en versus reste comptée (« Ancien versus »).
- Moteur : les gabarits, la correction des cahiers des charges (challenge.ts) et la correction dans le temps (dynamique.ts), qui ne servaient qu'au versus, sont supprimés.
- Restent : l'établi 3D, ses cartes en panne (« Changer cette pièce »), les missions, les boss et le simulateur.
- La boutique et les crédits restent, mais les crédits ne se gagnent plus nulle part pour l'instant.

## 4.143.1 (2026-12-12)

Établi 3D : **Mon tableau devient un objet de la table**. Un tableau blanc sur pied est posé derrière la plaque, penché vers toi : tes notes et tes dessins s'y affichent pendant que tu câbles, et un clic dessus ouvre l'éditeur en grand (« Retour au câblage » pour revenir). L'aperçu flottant en haut à gauche et sa pastille disparaissent ; la caméra recule juste assez pour voir le haut du tableau.

Versus : **l'adversaire passe sur une tablette posée sur la table**, devant à droite, sous le multimètre, au lieu de l'incrustation en haut à droite de l'écran. Il y est en direct ; un clic sur la tablette le montre en grand (« Ma plaque » pour revenir). L'oscilloscope reste derrière la plaque, à droite, comme hors versus.

Versus : **30 secondes pour lire le sujet**. Le bouton « Prêt · lancer le match » affiche le compte à rebours, avec une barre qui se vide ; à zéro, le match part tout seul. « Prêt » (ou Entrée) le lance avant.

Versus, écran du sujet : le bandeau jaune entre « Épreuve · … » et le titre (« Câble le montage sur la plaque vide. »…) est retiré.

Versus, écran du sujet : les portraits des deux joueurs reviennent sur les écrans de moins de 960 px de haut (ils y étaient masqués pour gagner de la place). Ils sont plus petits, à côté du nom et du rang.

Portraits des personnages (versus, profil, boutique, en-tête) : le cadrage suit la tête. Un personnage grand, petit, au long cou ou à la grande tête n'a plus la tête coupée ou hors du cadre. Les vignettes en cache sont refaites (nouvelle version).

Ton mur des certificats et des badges, derrière toi (vue « Mon poste » et versus), est reculé un peu (z 92 au lieu de 78). Et la caméra ne traverse plus jamais un mur du décor : en dézoomant ou en tournant, elle s'arrête juste devant.

Établi 3D : à l'ouverture d'un montage, la caméra est centrée sur la table. L'image n'est plus décalée vers la droite pour laisser la place à « Mon tableau » (ce décalage montrait la table de biais et coupait son bord droit) : la table reste au milieu, et la caméra recule juste assez pour que le tableau ne cache ni la pile ni la fiche. Tableau replié, la table remplit l'image comme avant.

Objets de la table qui se chevauchaient, revus sur tous les montages :
- le générateur à part (Radio, Micro, Signal, Préampli, Détecteur) était posé sur la fiche : il passe derrière la pile, à sa gauche, et son câble jaune enjambe la pile. ;
- les sondes du multimètre mordaient sur le bord du bac : elles sont posées un peu plus à droite ;
- la pince coupante touchait la fiche : redressée, elle tient entre la fiche et le bac ;
- le transformateur de l'alimentation est écarté du boîtier.

Étiquettes des objets : « OSCILLOSCOPE » est écrit en jaune sur le dessus de l'oscilloscope (il était posé sur la table, devant). Chaque étiquette posée sur un objet (tampon VALIDER, boutons du multimètre, AOP, relais, transformateur, pile, écran du générateur) tient maintenant dans la surface qui la porte : elle rapetisse sans s'écraser au lieu de déborder. Le « 9V » de la pile passe en jaune (en noir sur le dessus noir, il ne se voyait pas) ; « 230 V → 12 V » est écrit sur le transformateur et non plus sur la table.

Vignettes de l'établi régénérées : le plan vise maintenant le centre exact de la table, avec les objets à leur nouvelle place.

## 4.143.0 (2026-12-12)

Les grandes parties grisées (Missions, Défis, Établi 3D, Boss, Versus, Révision, Carnet) ne s'ouvrent plus en tapant leur adresse : tant que rien n'y est disponible, `/missions`, `/versus`, `/carnet`… affichent l'écran « Verrouillé » avec le bouton « Retour au fil rouge ». Même règle que pour un cours, une mission, un défi, un montage ou un boss verrouillé.

Page **Introuvable** (404) sur le même modèle : un grand point d'interrogation jaune, « Introuvable », et « Retour au fil rouge ». Elle s'affiche pour toute adresse inconnue, et aussi pour une mission, un défi, un montage, une fiche ou un boss qui n'existe pas (au lieu de renvoyer vers une liste).

## 4.142.0 (2026-12-12)

Pages Cours, Missions, Défis, Établi 3D et Boss : sur le fil de gauche, les niveaux pas encore écrits (5 à 15) redeviennent de petits points, comme sur le fil rouge.

Révision : pendant les questions, la flèche « ← Accueil » est remplacée par la flèche ronde jaune des missions et des défis, et elle ramène à la page Révision.

Cartes verrouillées des pages Cours, Missions, Défis, Établi 3D et Boss : plus de libellé « Verrouillé » ni de mention « Après… » ; un petit cadenas au centre de l'image. Ce qu'il faut finir avant reste dans la fenêtre qui s'ouvre au clic.

Profil : le bouton « Jouer un match », sous l'échelle des rangs, est retiré.

Écran d'un contenu verrouillé (atteint en forçant l'adresse d'un cours, d'une mission, d'un défi, d'un montage ou d'un boss) refait : un grand cadenas, « Verrouillé », le nom de l'élément, ce qui l'ouvre, et un seul bouton qui ramène là où l'on en est sur le fil rouge.

Carnet : la liste « Corrigées récemment » est retirée. Une erreur corrigée disparaît du carnet (elle reste affichée « Corrigée ✓ » le temps de la visite, puis n'y est plus).

Aperçu de la place sur le fil rouge (carte verrouillée) : le bloc « Par où commencer » et les boutons « Reprendre » et « Voir sur le fil rouge » sont retirés.

## 4.141.0 (2026-12-12)

**Verrouillage selon le fil rouge.** Une seule règle, partout : un élément reste verrouillé tant que tout ce qui est exigé avant lui sur le fil rouge n'est pas terminé.

- Dans une section, on avance par paliers : la leçon, puis tous ses défis, puis toutes les épreuves faciles, puis toutes les moyennes, puis les difficiles, puis le boss. Avant, deux réussites du palier d'avant suffisaient, et les épreuves faciles s'ouvraient dès le premier défi.
- Le **boss** d'une section ouvre la section suivante : la leçon 1.2 attend le boss de la 1.1 (avant, on pouvait lire toutes les leçons d'un niveau à la suite). L'épreuve finale attend toujours les dix boss, et la certification ouvre le niveau suivant.
- Plus d'exception pour ce qui a été réussi hors de l'ordre : l'élément reste acquis (étoiles, XP, records gardés) mais fermé jusqu'à ce que le fil l'atteigne. Un boss déjà battu reste battu, un niveau certifié reste ouvert en entier. Le mode test ouvre toujours tout.
- La « prochaine étape » propose le boss dès que sa section est finie, avant les sommets facultatifs.

**Fil rouge** : une bulle verrouillée (étape, boss, certification) n'est plus un lien. Aucun clic, aucune redirection ; l'info-bulle dit ce qui l'ouvre.

**Pages Cours, Missions, Défis, Établi 3D et Boss** : cliquer une carte verrouillée ouvre un aperçu de **sa place sur le fil rouge**, sans changer de page : les dix sections du niveau, les paliers de sa section avec l'étape marquée « ici », ce qu'il faut finir avant, par où commencer (avec un lien direct vers ce qui est ouvert) et un bouton pour la voir sur le fil rouge. Une section où rien n'est disponible a son titre éteint et un cadenas.

**Accueil et barre latérale** : une partie où rien n'est encore disponible (Missions, Défis, Établi 3D, Boss, Versus, Révision, Carnet) est grisée, sans lien, et dit ce qui l'ouvre.

**Flèche de retour** d'une mission, d'un défi, d'un montage de l'établi 3D et d'un boss : la même partout, un rond jaune avec la flèche seule, dessinée pour être exactement au centre. Le libellé (« Fil rouge », « Missions »…) est retiré ; la destination reste dans l'info-bulle.
## 4.140.0 (2026-12-12)

Accueil : l'éclair des titres de catégorie laisse place à une petite image propre à chacune, toujours noire sur le carré jaune : un chemin de jalons vers un drapeau (Parcours), une page de calendrier cochée (Au quotidien), deux adversaires et un éclair (Versus), un buste et une étincelle (Personnalisation).

Pages **Missions**, **Défis** et **Établi 3D** : le sens de lecture va de gauche à droite. Les sections se suivent de haut en bas (1.1, puis 1.2…) et, dans chacune, les cartes s'alignent de gauche à droite dans l'ordre de difficulté, avec les mêmes grandes vignettes. Cours et Boss, qui n'ont qu'une carte par section, se lisaient déjà ainsi.

Cartes de **cours** et de **défi** pas encore déverrouillées : leur schéma est flouté et grisé, comme la vignette d'une mission pas encore faite.

Les **actions du jour** se voient d'un coup d'œil. Dans la barre latérale, une bulle jaune porte le nombre d'éléments qui attendent : les questions de la révision du jour (tant qu'elle n'est pas faite) et les erreurs ouvertes du carnet. Sur l'accueil, un bandeau « Aujourd'hui » sous le titre dit combien d'actions t'attendent, avec une pastille par action (elle passe au gris avec une coche une fois faite) et un rappel de la série à prolonger ; les tuiles Révision et Carnet portent la même bulle. Un seul calcul pour tous ces chiffres (`lib/quotidien.ts`).

## 4.139.0 (2026-12-12)

Accueil : le quadrillage du fond devient une **plaque d'essai** dessinée en traits fins : trous, rainures, rails d'alimentation, et par-dessus des résistances, LED, circuits intégrés, condensateurs, transistors, potentiomètres et fils de liaison, en gris très atténué pour rester en arrière-plan (`public/fonds/breadboard.svg`).

Accueil : le fond en fondu jaune et noir (halo en haut de page et fond de plaque d'essai), qu'on ne voyait qu'au moment du clic, est maintenant là en permanence. Au clic sur une tuile, le halo s'éclaircit encore le temps de l'éclatement.

Accueil : les tuiles du parcours disent « Niveau 1/15 », et leurs compteurs (fiches lues, étoiles des missions, défis et établi, boss battus) portent sur le total de tous les niveaux, plus seulement sur le niveau en cours.

Cours en plein écran : la colonne de gauche ne montre que la section ouverte (par exemple 1.1, ses fiches et son quiz, avec son propre compteur) ; le bouton de retour en haut à gauche est retiré. La croix de fermeture, en haut à droite, devient un rond jaune en relief comme la flèche pour remonter (leçons et quiz).

La pastille du profil, en haut à droite, montre la **tête de ton personnage** cerclée de ta couleur (tes initiales le temps qu'elle se dessine). La création du profil se fait en une seule page, celle de « Mon profil » : pseudo, couleur et objectif dans l'onglet Profil, puis visage, corps et style, un seul « C'est moi, on y va ». La récupération d'une sauvegarde reste proposée en bas de l'onglet Profil. L'ancien formulaire de création disparaît.

La barre latérale s'affiche aussi sur l'accueil, et c'est désormais le seul chemin vers les **Réglages** (roue dentée en bas) : le bouton « Réglages » du haut de l'accueil est retiré. Pendant l'éclatement d'une tuile, la barre reste visible au-dessus de l'accueil figé et s'allume déjà sur la page visée.

Icônes redessinées : **Missions** (un schéma propre sur sa feuille : pile, résistance, lampe, plus de fils qui se chevauchent) et **Réglages** (roue dentée régulière à 8 dents, moyeu évidé).

## 4.138.0 (2026-12-12)

Chaque clic se voit, chaque attente se montre, sur toutes les pages.

- **Appui.** Tout bouton, lien ou carte s'enfonce légèrement dès l'appui (souris, doigt ou clavier). Sur téléphone, le toucher laisse un voile jaune.
- **Barre jaune en haut de l'écran.** Elle part à l'instant du clic sur tout changement de page (liens, cartes, barre latérale, tuiles de l'accueil, modules de la radio, leçon suivante, enregistrement du personnage, retour du navigateur) et file au bout quand la page est affichée. Elle reste fluide même quand la page suivante est lourde à préparer.
- **Élément cliqué.** Le lien ou la carte qu'on vient de cliquer bat en jaune tant que sa page n'est pas arrivée, et le curseur passe en attente.
- **Attente d'une page.** L'anneau jaune autour du Ω s'affiche à la place du contenu tant qu'une page n'est pas arrivée ou pas encore éveillée (premier chargement de Cours, Missions, Défis, Établi 3D, Boss, niveaux, personnage : avant, la zone restait vide).
- **Boutons qui travaillent.** « Recevoir un lien » et « Synchroniser maintenant » montrent un anneau qui tourne pendant l'envoi.
- Contrôle : `node scripts/perf/clics.mjs` clique les liens et les boutons de chaque page et signale ceux sans barre, lents ou sans effet visible (339 liens et 128 boutons passés, barre présente à chaque fois).

## 4.137.1 (2026-12-12)

Page **Réglages** (/reglages) : sauvegarde en ligne, export, import et remise à zéro, mode test. Ils quittent le bas du profil. On y va depuis la roue dentée en bas de la barre latérale ou le bouton « Réglages » en haut de l'accueil.

Profil et personnage réunis : la page « Mon personnage » s'ouvre sur un onglet **Profil** (pseudo, couleur de pastille, objectif) avant Visage, Corps et Style, avec un seul « Enregistrer » pour le tout. Sur le profil, un seul bouton « Modifier mon profil » remplace les deux, et le formulaire qui s'ouvrait dans la page disparaît. Un pseudo vide ramène à l'onglet Profil au lieu d'enregistrer. La pastille bleue est remplacée par une violette.

Pages **Missions** et **Établi 3D** : les sections se rangent en colonnes avec une carte par ligne, comme Cours et Défis, et la vignette (schéma corrigé ou photo de l'établi) devient aussi grande que les schémas des leçons et des défis.

Profil : le calendrier d'activité monte dans le haut de page, entre ton nom et l'anneau d'XP (il comble le vide qui s'y trouvait). Le repli « Statistiques détaillées » est retiré.

## 4.137.0 (2026-12-12)

Collection en deux onglets.

- **Cartes** : les cartes de composants, comme avant (compteurs par rareté, une rangée par niveau, la fiche qui se retourne).
- **Éléments** : ce que tu montes au fil rouge. Quatre vignettes (la radio AM, l'ampli, la radio nomade, le studio) avec leurs modules installés, puis l'élément choisi, vivant. S'ouvre sur le dernier élément commencé. Lien direct : /collection?onglet=elements.
- Avant, les quatre éléments étaient empilés au-dessus des cartes : il fallait descendre très bas pour les atteindre.

## 4.136.0 (2026-12-12)

Badges par rareté, et un mur des trophées qui ne déborde plus.

- **Quatre raretés, quatre couleurs.** Commun en bronze (les premières fois), Rare en argent (sections bouclées, paliers), Épique en or (tout un type d'épreuve, une certification), Légendaire en rouge flamme avec un halo (tout un niveau à 3 étoiles, les 30 étoiles de boss, le sommet du versus). La rareté se déduit de l'identifiant du badge : un nouveau badge reçoit la sienne tout seul.
- **Profil.** La liste complète des badges revient, par catégorie, avec la couleur et le nom de la rareté sur chaque badge et un compteur par rareté en tête.
- **Mur des trophées 3D** (établi, versus, boutique). Les médaillons prennent la couleur de leur rareté, avec la légende à droite du titre. Les badges sortaient du panneau par le bas (9 rangées pour la place de 5) : la grille se calcule maintenant sur la place disponible, quel que soit le nombre de badges (testé jusqu'à 2 000). Quand ils sont trop nombreux pour garder leur nom lisible, les noms tombent et les médaillons se serrent.

## 4.135.0 (2026-12-12)

Profil refait : plus visuel, moins chargé. La page passe d'une dizaine de sections à cinq blocs.

- **Identité.** Le portrait de ton personnage, ton titre et un anneau d'XP vers le titre suivant.
- **Quatre chiffres.** Jours de suite, étoiles sur le total possible, badges, certifications sur 15.
- **Titres.** Les quinze titres de l'XP en escalier, de Curieux à Maître de l'électronique : marches franchies en jaune, la tienne remplie selon ton avancement, les suivantes en gris avec l'XP qu'elles demandent.
- **Rang.** Les sept rangs du versus sur une échelle, du Cuivre à la Légende : ceux franchis, le tien en grand avec ses points, ceux qui restent en gris.
- **Parcours.** Un anneau par niveau (coche et « Certifié » une fois le certificat obtenu). Le niveau choisi affiche cinq jauges, avec les illustrations de l'accueil (Cours, Missions, Établi 3D, Défis, Boss).
- **Activité et badges.** Le calendrier des 16 dernières semaines et les six derniers badges gagnés.
- **Replié en bas de page** : statistiques détaillées du niveau, mode test, sauvegarde et données. Retirés : le tableau des missions (il double la page Missions), les barres de compétences et « D'où vient ton XP ».

## 4.134.0 (2026-12-12)

Barre latérale de navigation : à gauche de toutes les pages, sauf l'accueil (les tuiles y sont déjà) et le cours en plein écran. Elle reprend les illustrations des tuiles de l'accueil : Fil rouge, Cours, Missions, Défis, Établi 3D, Boss, puis Versus (avec l'emblème de ton rang), Révision, Carnet, Collection et Boutique. La page en cours est surlignée en jaune, y compris dans une épreuve d'un niveau (une mission du niveau 2 allume « Missions »). Sur téléphone, elle devient une bande qui défile sous l'en-tête.

## 4.133.1 (2026-12-12)

Accueil : les illustrations des tuiles ne bougent plus au survol de la souris (plus d'aiguille qui tourne, plus d'icône qui grossit et avance). La tuile garde son inclinaison, son reflet et son contour jaune.

Accueil : le clic sur une tuile ne fait plus attendre.

- **Passage pile à la fin de l'éclatement.** Avant, la page suivante n'était demandée qu'à la fin de l'éclatement (680 ms), puis se préparait encore 70 à 450 ms devant une tuile disparue. Maintenant, au clic, l'accueil est figé dans une copie (le personnage compris) et la tuile s'éclate par-dessus ; la page suivante se prépare derrière, et la copie s'efface à la fin exacte de l'animation. On ne voit jamais les éclats sur l'autre page, ni de temps mort après.
- **Personnage en pause.** Au clic, le personnage 3D de l'accueil dessine une dernière image pour la copie, puis s'arrête : le processeur va à la page suivante.
- **Animation plus douce.** Secousse adoucie (plus de saccades en escalier), éclats qui partent plus tôt avec une courbe d'accélération puis de freinage, sans flou ni mélange de calques animés.

## 4.133.0 (2026-12-12)

Personnage : plus rien ne se traverse. Chaque pose a été mesurée sur le vrai modèle (5 silhouettes, 12 poses, jupes, gants, tenues complètes) avant et après.

- **Mains et corps.** Le pourtour de la main et de l'avant-bras est comparé à l'enveloppe du corps (vêtements et jupe compris) : la main s'arrête à son contact au lieu d'y entrer. Debout, les mains pendaient jusqu'à 6 unités dans les hanches ; allongé, la main de la hanche et celle de la joue s'enfonçaient. Mesuré à zéro partout.
- **Mains et table.** Les mains se posent vraiment sur le plateau, sur le talon de la paume et le bout des doigts (ils passaient 2 à 3,6 unités sous le bois), à la bonne hauteur selon qu'elles sont sur le bois, le tapis ou la plaque. Un gant ou un bracelet les relève de son épaisseur.
- **Corps et table.** Le corps recule de ce que son ventre, ses hanches ou sa jupe dépassent du bord de la table. Un petit gabarit, dont la poitrine arrivait dans le plateau, monte sur un marchepied.
- **Jupes.** Vers l'ourlet, la jupe suit les cuisses (allongé jambes croisées, les jambes la traversaient de 4 à 8 unités), et elle ne remonte plus avec le buste quand il se penche.

## 4.132.0 (2026-12-12)

Personnage : plus léger, des mouvements plus fluides, et tous les cosmétiques revus ensemble, debout et allongé sur l'accueil. Revue faite sur le vrai modèle, article par article puis par tenues complètes (17 tenues qui couvrent chaque forme d'article, 5 silhouettes).

- **Mouvements.** Buste, tête, mains et jambes suivent des ressorts à amortissement critique calculés sur le temps écoulé : même geste à 30, 60 ou 144 images par seconde (avant, tout allait deux fois plus vite sur un écran 120 Hz et par à-coups quand une image tardait). Le coude, l'orientation de la main et le saut de la victoire passent d'une pose à l'autre sans cassure. Au repos il respire, se balance à peine et son regard flotte un peu.
- **Accueil.** Il apparaît entier et déjà installé (vrai modèle, cheveux, pose prise, shaders compilés), en fondu, en se posant de quelques pixels. Avant, il arrivait en personnage de secours, se couchait sous les yeux du joueur puis changeait de corps. Le regard vers la souris passe par l'animation : la tête et ce qu'elle porte tournent du même angle (lunettes et chapeau glissaient sur le visage). Hors de l'écran ou onglet caché, il ne dessine plus rien.
- **Boutique et éditeur.** À chaque essai ou réglage, le nouveau personnage reprend le geste de l'ancien au lieu de repartir bras tendus.
- **Cheveux et couvre-chefs.** La chevelure en mèches est tassée sous les casquettes, bonnets, casques et chapeaux (elle les traversait), pincée sous les bandeaux, lampes frontales, casques audio et antennes (ils flottaient loin de la tête sur les coupes volumineuses).
- **Poignets.** Gants, montre et bracelets s'accrochent au vrai poignet et tournent avec l'avant-bras (ils glissaient sur le dos de la main dès qu'elle se posait). La mitaine s'arrête net au poignet.
- **Allongé.** La cape se plie au bassin et suit les jambes, l'étui et la sacoche de ceinture passent sur la hanche du dessus, l'anneau de champ au sol s'efface.
- **Silhouettes.** Bras le long du corps, les mains restent à côté des cuisses avec des hanches larges. La coupe rasée colle à la vraie peau du crâne.
- **Poids.** Grande barbe et barbe viking : 250 000 triangles animés ramenés à 95 000, même rendu (seul le contour est affiné).
- La progression n'est pas touchée. Les vignettes de la boutique sont redessinées une fois (leur cache suit la version).

## 4.131.1 (2026-12-12)

- **Boutique : l'aperçu reste fluide pendant que les vignettes arrivent.** Les vignettes 3D sont dessinées dans un worker (un fil séparé, sur un canevas hors écran) : construire chaque personnage, compiler ses shaders, charger ses mèches et relire l'image ne prennent plus rien au fil principal, qui anime l'aperçu. Sur un navigateur sans OffscreenCanvas, elles sont dessinées sur la page comme en 4.131.0.

## 4.131.0 (2026-12-11)

Chargement : fini les pages qui gèlent. Mesures sur le build de production, page par page (`node scripts/perf/mesure.mjs`), avant et après.

- **Boutique.** Les vignettes 3D étaient toutes dessinées d'un bloc à l'ouverture (51 coupes = 5 s de page gelée, 23 Mo téléchargés). Elles passent par une file d'attente : une vignette à la fois, seulement celles qui approchent de l'écran, la page respire entre deux. Chaque image est gardée dans le navigateur (IndexedDB, par version) : à la visite suivante, elles arrivent toutes d'un coup. En attendant, un reflet jaune balaie la case. Au passage, les vignettes de coiffure montrent enfin la vraie coupe (avant : la forme de secours).
- **Aperçu de la boutique et éditeur de personnage.** La scène 3D est chargée à la demande, derrière un écran d'attente (anneau jaune autour du Ω). Essayer un article ne reconstruit plus que le personnage, préparé hors champ puis échangé d'un coup ; l'ancien est libéré de la mémoire vidéo (avant, chaque essai y laissait un personnage entier). Plus de carte de reflets, comme sur l'établi et en versus : son calcul gelait l'ouverture.
- **Versus et établi.** Les shaders sont compilés en tâche de fond avant la première image (ceux de l'écran et ceux de l'incrustation de l'adversaire) : en versus pendant l'animation de recherche, qui dure le temps qu'il faut ; sur l'établi derrière l'écran d'attente. La scène ne se redessine plus sous les écrans de recherche et de présentation.
- **Préchargement.** Une fois l'accueil affiché et au repos, le versus (three.js, l'établi, le modèle) se télécharge en arrière-plan ; au survol d'une tuile 3D aussi. Rien n'est chargé pendant l'affichage de la page.
- **Poids.** three.js n'est plus dans le code des pages (−300 ko de JS sur chaque page sans 3D). Modèles compressés sans perte (meshopt : 32 Mo → 15 Mo) et textures de mèches en WebP (9 Mo → 5 Mo) : `node scripts/perso/compresser.mjs`. Modèles et vignettes gardés un jour par le navigateur.
- La progression n'est pas touchée (aucun changement à son format ni à son enregistrement).

## 4.130.0 (2026-12-11)

- **Cartes de boss illustrées.** Trophée, nom, étoiles, meilleur temps et vies restent ; en dessous, une image coupée en diagonale par un éclair jaune : le schéma du boss d'un côté, son montage sur l'établi 3D de l'autre. Floutée dans l'image tant que le boss n'est pas battu, nette ensuite.
- Images dans `public/boss/vignettes/` (`node scripts/vignettes.cjs boss`, page d'outil `/capture-boss` en développement seulement, d'après les solutions de référence des boss).

## 4.129.0 (2026-12-11)

- **Flou impossible à retirer dans le navigateur.** Avant la réussite, les cartes de mission et d'établi ne reçoivent plus l'image nette avec un filtre CSS par-dessus : elles reçoivent une image déjà floutée, grise et réduite (`public/missions/flou/`, `public/etabli/vignettes/flou/`). Retirer un style dans l'inspecteur ne montre rien de plus. La correction nette n'est dessinée qu'après la réussite.
- Un seul script pour toutes les vignettes : `node scripts/vignettes.cjs` (avec `npm run dev`), ou `etabli [id]` / `missions`. Page d'outil `/capture-missions`, en développement seulement. Test : chaque montage et chaque mission corrigés ont leurs images.

## 4.128.0 (2026-12-11)

- **Vignettes de l'établi : toujours le même plan.** Chaque photo est prise avec la caméra de la vue « plaque » de l'établi : toute la table est visible (pile, plaque, multimètre, fiche, pince, bac de pièces), et seul le montage change d'une carte à l'autre. Images en 640 × 400.

## 4.127.0 (2026-12-11)

Les cartes des pages Cours et Défis ont leur image.

- **Cours** : chaque section montre le premier schéma de ses leçons (le même que dans le cours), en gris tant que la section n'est pas finie (leçons lues et quiz réussi), en couleur ensuite. La section 2.10, sans schéma, montre le plan de l'ampli.
- **Défis** : le schéma façon TD d'une des questions du défi, à la place de la description (gardée en info-bulle sur le titre). Pas de flou : c'est l'énoncé, pas la réponse. Le défi des couleurs montre le code des couleurs du cours.
- Test : chaque section de cours et chaque défi a son image.

## 4.126.0 (2026-12-11)

Les vignettes de l'établi sont des photos de notre établi 3D.

- **La plaque vue dans l'établi 3D** : chaque carte montre le montage réussi tel qu'il apparaît dans la scène 3D (pile, fils, pièces, LED allumées), à la place du dessin vue de dessus. Floutée tant que le montage n'est pas réussi, nette dès la première étoile.
- Les images (133, dans `public/etabli/vignettes/`) sont rendues d'avance par `scripts/vignettes-etabli.cjs` : lancer `npm run dev`, puis `node scripts/vignettes-etabli.cjs` (ou avec l'identifiant d'un montage). À relancer quand un montage ou son corrigé change. La page `/capture-etabli` qui sert au rendu n'existe qu'en développement.

## 4.125.0 (2026-12-11)

Les cartes de l'établi montrent la plaque câblée, comme les missions montrent leur correction.

- **Étoiles, palier, titre, puis la plaque** : la plaque d'essai vue de dessus, avec le montage réussi (fils, résistances à bandes, LED, condensateurs, transistors, AOP…). Floutée tant que le montage n'est pas réussi, nette dès la première étoile.
- Les corrections de référence des montages quittent `montages.test.ts` pour `content/corrections/montages.ts` ; le test les importe de là, aucune n'a changé.

## 4.124.0 (2026-12-11)

La page Cours rejoint le format des autres, une flèche remonte en haut, et les niveaux verrouillés montrent tout.

- **Cours** : plus d'onglets, les quatre niveaux à la suite section par section, avec le fil des niveaux à gauche. Chaque carte mène à la première fiche non lue, sinon au quiz.
- **Flèche jaune en bas à droite** sur toutes les pages qui défilent (posée dans la coque du site) : elle apparaît dès qu'on a défilé et remonte tout en haut. Elle remplace l'ancienne flèche « étape en cours » du fil rouge.
- **Niveaux verrouillés visibles** : leurs sections et toutes leurs cartes s'affichent, verrouillées, avec la condition d'ouverture.
- L'ancien composant `Hub` (onglets par niveau) est retiré.

## 4.123.0 (2026-12-11)

La vignette des missions non réussies est plus floutée (10 px), et la mention « Correction dévoilée une fois réussie » disparaît.

## 4.122.0 (2026-12-11)

La correction en vignette des missions non réussies est floutée : on devine qu'un schéma est là, sans pouvoir lire le montage.

## 4.121.0 (2026-12-11)

Les cartes de mission montrent la correction.

- **Étoiles, palier, titre, puis le schéma** : la correction en vignette à la place de la description. Elle reste grise et sans valeurs tant que la mission n'est pas réussie, et se dévoile en entier dès la première étoile. Les corrections de référence quittent les fichiers de test pour `content/corrections` (les tests les importent de là).
- **130 missions sur 130** ont leur correction, aucune solution n'a changé.

## 4.120.0 (2026-12-11)

Les pages Missions, Défis, Établi 3D et Boss passent sans onglets : tout sur une page, avec le fil des niveaux à gauche.

- **Plus d'onglets par niveau** : chaque page montre les quatre niveaux à la suite, section par section, dans l'ordre du parcours (`SECTIONS_OF` dans `lib/parcours.ts`).
- **Le fil à gauche**, le même que sur le fil rouge : une bulle par niveau, avec sa jauge, puis une bulle grise de même taille par niveau à venir, jusqu'au niveau 15. Un clic fait défiler jusqu'au niveau ; la bulle du niveau à l'écran s'allume.
- **Cartes** : chaque mission et chaque montage porte son palier (facile, moyen, difficile) et l'étiquette « Module » ou « Facultatif ». La certification de chaque niveau a sa place à la fin des missions. Défis et boss se rangent en grille, une case par section.
- **Retour au bon endroit** : la flèche retour d'une épreuve ramène à sa section (`?s=niveau-section`). Les anciens liens `?n=` mènent au niveau demandé ; sans paramètre, la page s'ouvre sur le niveau en cours.
- **Progression et identifiants inchangés.** Un test vérifie que chaque mission, montage et défi a sa section.

## 4.119.0 (2026-12-11)

La page Challenges est retirée.

- **Plus de page Challenges** : la page `/challenges`, ses quatre cahiers des charges du niveau 1, sa carte sur l'accueil, ses trois badges, ses lignes de statistiques et son test disparaissent.
- **Accueil** : la tuile Boss s'élargit pour garder la grille du parcours pleine.
- **Rien d'autre ne bouge** : les défis des niveaux, le versus, les boss et les missions restent tels quels. Le moteur de correction des cahiers des charges (`engine/challenge.ts`) reste, puisque le versus et ses épreuves s'en servent.
- **Progression gardée** : rien n'est effacé du stockage. Les étoiles, l'XP et les badges déjà gagnés en challenge restent enregistrés ; l'XP apparaît sur le profil sous « Anciens challenges » quand il y en a, et le compteur de badges ne compte plus que les badges qui existent encore.

## 4.118.0 (2026-12-11)

Neuf composants n'avaient qu'une mission de schéma : chacun en reçoit une seconde.

- **Niveau 1, sept missions.**
  - « La sonnette du local » (section 3, facile) : un bouton, un buzzer et un voyant sur deux branches.
  - « La luminosité du voyant » (section 3) : un potentiomètre en résistance variable, en série avec la LED.
  - « Le thermomètre du local » (section 4) : une thermistance en pont diviseur, lue au voltmètre à 25 °C et à 60 °C.
  - « La prise casque » (section 4) : une résistance en série ramène le signal au niveau de l'écouteur de 32 Ω.
  - « Redresser un petit signal » (section 6) : sur 1 V crête, seule la Schottky laisse assez de tension.
  - « Du secteur au continu » (section 6) : transformateur, diode, condensateur ; le secondaire et le condensateur se calculent.
  - « Le fusible général » (section 10) : un fusible pour une lampe et un moteur en parallèle.
- **Niveau 2 : « Le bip de mise sous tension »** (section 7, facile). Un BD139 en interrupteur fait sonner le haut-parleur de 8 Ω ; la puissance de la résistance se choisit.
- **Niveau 4 : « Le vieux µA741 du labo »** (section 6). Entre un LM358 et un µA741, seul le second suit 6 V crête à 12 kHz.
- Chaque mission a sa fiche (situation, points à traiter, leçons) et son corrigé joué par les tests, avec un piège vérifié pour sept d'entre elles.

## 4.117.0 (2026-12-11)

Suite des composants peu servis : la photorésistance en mission, cinq pièces que les boss citaient sans les faire poser, trois composants à un seul sujet de versus.

- **Versus : deux gabarits** (57 au total).
  - « Ventilateur thermostaté » (leçons 3.6B, 3.6C, 7E) : une thermistance et 1 kΩ en pont sur la grille d'un IRLZ44N, qui fait tourner le moteur à 60 °C et l'arrête à 25 °C.
  - « Self de filtrage » (7A, 8B, 8C) : une bobine en série devant l'écouteur garde la voix et coupe le sifflement. Seule la bobine de 100 mH coupe dans la bande audible.
- **Mission de schéma : « Le voyant de jour »** (niveau 2, section 2). Une photorésistance commande la base d'un transistor ; une résistance entre base et émetteur le bloque dans le noir.
- **Boss : cinq composants à poser.**
  - Le Commutateur (1.3) : le bouton de marche commande un relais, dont le contact alimente les deux voyants. Le relais de 5 V est un piège.
  - Le Tampon (2.3) : la base du suiveur est tenue par le curseur d'un potentiomètre, à régler ; celui de 10 kΩ ne garde pas 10 kΩ par moitié.
  - Le Tandem (2.7) : l'étage de sortie de l'ampli, BD139 et BD140 en push-pull, haut-parleur de 8 Ω derrière son condensateur, mesuré au repos.
- **Établi** : « Le miroir à deux sorties », qui était le montage du Tandem, devient un montage facultatif de la section 4 du niveau 2.

## 4.116.0 (2026-12-11)

Les composants peu servis : MCP6002, diode Schottky, photorésistance, transformateur, et huit pièces que les boss ignoraient.

- **Versus : trois gabarits** (55 au total).
  - « Voyant sur 4,7 V » (leçons 4.1E, 4.5F, 6I) : le premier sujet où le MCP6002 est la bonne pièce. Une zener lui fabrique un rail de 4,7 V ; sur la pile il claque, et la zener de 6,2 V est un piège.
  - « Éclairage qui suit le jour » (3.1D, 3.1E) : une photorésistance et 10 kΩ en pont sur la grille d'un 2N7000. Rangs hauts : un second MOSFET inverse, et les LED s'allument la nuit (3.8A).
  - « Alimentation stabilisée » (6E, 6G, 6I) : transformateur, diode, condensateur, zener. La fiche mesure le voyant avec le secteur normal puis faible. Variante avec la carte Schottky (6D) : un petit transformateur de 7 V crête.
- **Établi : quatre montages.**
  - Niveau 1, section 6 : « Ce que coûte une diode » (facile : mesurer une diode ordinaire puis la Schottky) et « L'alimentation stabilisée » (facultatif : transformateur, lissage, zener, preuve à l'oscilloscope).
  - Niveau 3, section 1 : « Le voyant de plein jour » (photorésistance sur la grille d'un 2N7000).
  - Niveau 4, section 5 : « Le rail à rail à sa place » (MCP6002 en suiveur sur un rail de 5,1 V fait par une zener).
- **Boss : huit composants entrent dans les combats.**
  - Le Clapet (1.6) : le doubleur doit atteindre 6,9 V, ce que seules deux Schottky donnent.
  - La Porteuse (1.9) : la charge du détecteur est l'écouteur de 2 kΩ, celui de 32 Ω est un piège.
  - Le Faussaire (1.10) : un fusible de 0,1 A en tête, et une thermistance à démasquer à l'ohmmètre, à froid puis à chaud.
  - Le Commutateur (2.2) : le PNP côté + alimente une LED et un buzzer, commandé par une photorésistance ; dans le noir tout s'éteint.
  - Le Pivot (4.5) et L'Instrumentiste (4.4) : le MCP6002 et le µA741 sont au bac comme pièges, annoncés dans la consigne.

## 4.115.0 (2026-12-11)

- **Versus : l'ampli casque** (leçons 4.6B à 4.6D), 52 gabarits. Un AOP donne le gain, un push-pull BD139 / BD140 dans sa boucle donne le courant pour un casque de 32 Ω ; l'AOP seul, limité à 25 mA, ne passe pas la fiche. Le sujet avait été écarté parce que sa notation prenait 16 secondes : le calcul du point de repos ne se posait jamais (la sortie frémissait d'un millivolt dans la zone morte du push-pull). Il s'arrête maintenant quand la sortie ne fait plus que frémir : 0,2 seconde.
- **Établi : les rebonds de contact.** Un interrupteur peut rebondir : quatre fermetures en 2,6 ms à chaque appui. Devant lui, le banc calcule tous les dixièmes de milliseconde, l'oscilloscope repart d'un écran vide à chaque appui, se fige une fois l'écran plein (40 ms) et affiche le nombre de fronts comptés.
  - Niveau 3, section 8 : « Un appui, quatre fronts ». Le vieil interrupteur du club donne quatre fronts ; 47 kΩ et 220 nF n'en laissent qu'un, 10 nF les laisse passer (leçon 3.8H). La porte à hystérésis de la leçon n'est pas dans le bac : le montage s'arrête au filtre.

## 4.114.0 (2026-12-11)

- **Établi : le radiateur.** Un transistor de puissance (IRLZ44N, BD139, BD140) se clique, mains libres, pour lui pincer un radiateur à ailettes : 20 °C/W au lieu de 62 pour l'IRLZ44N, 40 au lieu de 100 pour les BD139 et BD140, et trois fois plus de watts permis. Le montage « Le pire est à mi-course » se termine maintenant par sa pose.
- **Simulateur : l'emballement thermique.** La puce chaude d'un BD139 ou d'un BD140 conduit davantage (VBE perd 2 mV par degré). Le calcul reprend jusqu'à l'équilibre ; si la température ne cesse de monter, le transistor claque à 150 °C. En régime établi seulement : le banc pas à pas garde le modèle froid.
- **Établi : deux montages.**
  - Niveau 2, section 7, facultatif : « Le transistor qui s'emballe ». Un BD139 dont l'écart base-émetteur est fixé par une diode : un fil à l'émetteur le détruit, une résistance d'émetteur le sauve (leçon 2.7F).
  - Niveau 3, section 5, facultatif : « Figer une tension ». L'échantillonneur-bloqueur de la leçon 3.5G : un 2N7000 en interrupteur, 1 µF, un J113 en suiveur.
- **Versus : deux gabarits, 51 au total.**
  - « Hacheur » (leçons 3.6E et 3.6F) : un carré à rapport cyclique donné ouvre un 2N7000, la fiche mesure le courant moyen de la LED et son courant le plus fort. Le générateur a désormais un rapport cyclique.
  - « Résistance d'isolement » (leçons 4.10D à 4.10F) : un TL071 en suiveur sur un câble de 22 nF ; sans la résistance, le dépassement fait échouer la fiche. La notation sait calculer un front de près.
- **Versus : les leçons de méthode sont citées** quand le joueur les a faites : la méthode du dépanneur (10D), le transistor suspect (2.10C, 2.10E) et le contrôle du studio (4.10H) par l'épreuve de dépannage, les tensions de repos (2.10A) par l'épreuve de mesure, le brochage (2.1C, 2.1G) par le sujet « Transistor en interrupteur ».

## 4.113.0 (2026-12-11)

- **Le simulateur connaît les défauts réels des AOP et l'échauffement des transistors.**
  - Tension de décalage : 3 mV sur chaque AOP de l'établi (2 mV pour le µA741), comme dans la leçon 4.10A. Elle était de 0,3 mV.
  - Courant d'entrée : 45 nA pour le LM358, 80 nA pour le µA741, 0,05 nA pour le TL071 (leçon 4.10B). Il était nul.
  - Dépassement : le banc peut calculer un front de près (1 000 points par période au lieu de 50). Un suiveur chargé par 10 nF dépasse et oscille à chaque front ; 47 Ω d'isolement le calment (leçons 4.10D à 4.10F). Ce n'est pas un sifflement entretenu : le modèle d'AOP n'a qu'un pôle, il sonne sans osciller pour de bon.
  - Température : chaque transistor a une température de puce, Tpuce = 30 °C + P × Rth (62 °C/W pour l'IRLZ44N, 100 pour les BD139 et BD140, 200 pour les petits boîtiers). L'établi l'annonce quand elle passe 80 °C. Pas encore de radiateur à poser.
  - Ohmmètre : hors tension, un AOP ne pilote plus rien. La lecture d'une résistance de contre-réaction redevient celle du réseau passif (elle pouvait afficher 0,1 Ω et prendre 20 secondes de calcul).
- **Établi : quatre montages qui s'en servent.**
  - Niveau 4, section 10 : « Trois millivolts qui deviennent trois volts » (décalage, puis le condensateur qui ramène le gain à 1 en continu).
  - Niveau 4, section 10 : « Le câble qui fait sonner le suiveur » (signal carré, oscilloscope, résistance d'isolement).
  - Niveau 4, section 10, facultatif : « Dix mégohms à l'entrée » (LM358 et TL071 côte à côte).
  - Niveau 3, section 10 : « Le pire est à mi-course » (IRLZ44N qui dose le moteur : la puce est la plus chaude à mi-tension).
- **Versus : gabarit « Amplificateur d'instrumentation »** (deux LM358, gain 1 + 2 × R / RG), dans les quatre épreuves. La section 4 du niveau 4 a maintenant son sujet : 49 gabarits.

## 4.112.0 (2026-12-11)

- **Établi : quatre montages de plus pour des notions sans pratique.**
  - Niveau 2, section 1 : « Trier un transistor de récupération ». Un BC547 seul, contrôlé à l'ohmmètre : une valeur de la base vers l'émetteur et vers le collecteur, rien en sens inverse, rien entre collecteur et émetteur (leçon 2.1D).
  - Niveau 2, section 6 : « Ce que la paire a en commun ». Sur une paire déjà câblée, les deux bases suivent un potentiomètre : un collecteur bouge, l'écart entre les deux reste nul (leçons 2.6C et 2.6E).
  - Niveau 3, section 5, facultatif : « Une résistance réglée par une tension ». Le canal d'un J113 passe de 150 Ω environ au pincement quand la grille descend sous la source (leçon 3.5H).
  - Niveau 4, section 4, facultatif : « Trois AOP pour un écart ». L'amplificateur d'instrumentation sur deux LM358 : gain 1 + 2 × R / RG réglé par une seule résistance (leçon 4.4E).
- Le carnet de l'établi retient maintenant un relevé « OL » de l'ohmmètre : « rien dans ce sens » compte comme une mesure.

## 4.111.0 (2026-12-11)

- **Établi : quatre montages pour des notions et des composants qui n'en avaient aucun.**
  - Niveau 1, section 2, facultatif : « La boîte noire ». Deux mesures sur un pont déjà câblé (à vide, puis sur une charge de 2,2 kΩ) donnent Eth et Rth : c'est la leçon 2N, Thévenin.
  - Niveau 3, section 7 : « Une zener sur la grille ». Une zener de 6,2 V et sa résistance de 10 kΩ tiennent la tension grille-source d'un 2N7000 (leçon 3.7F).
  - Niveau 3, section 9 : « Le MOSFET du moteur ». L'IRLZ44N, le MOSFET N niveau logique de la leçon 3.9A, commande le moteur avec sa diode de roue libre. Ce composant n'était dans aucun montage.
  - Niveau 4, section 4, facultatif : « L'ancêtre et le LM358 ». Un µA741 et un LM358 montés en suiveur sur la même tension de 0,8 V : le premier ne recopie pas, le second oui (leçon 4.4G). Le µA741 n'était dans aucun montage.
- Chaque montage a sa fiche (situation, points à traiter, leçons utiles) et son corrigé joué par les tests.

## 4.110.0 (2026-12-11)

- **Versus : onze gabarits de plus, 48 au total**, un par section de cours qui n'avait encore aucun sujet. Niveau 1 : l'atténuateur (section 4, gain et décibels) et le détecteur de la radio (section 9). Niveau 2 : la paire différentielle (section 6) et l'ampli bouclé à deux transistors (section 8). Niveau 3 : le suiveur de source à JFET (section 2), l'interrupteur de signal à MOSFET (section 5), les portes NON-ET et NON-OU (section 8), le pont en H (section 9) et le chargeur à courant limité (section 10). Niveau 4 : le gain réparti sur deux étages (sections 3 et 6) et le limiteur à diodes (section 8).
- **Deux interrupteurs indépendants.** Les portes et le pont en H ont deux commandes : la fiche essaie les quatre positions. A est l'interrupteur le plus à gauche sur la plaque, B le suivant. Dans le pont en H, deux LED tête-bêche remplacent le moteur et montrent le sens du courant (les petits MOSFET du bac ne tiennent pas le courant du moteur).
- Le jugement dans le temps sait fermer ou ouvrir l'interrupteur pendant une mesure : c'est ce qui permet de vérifier que l'interrupteur de signal laisse passer le son, puis le coupe.
- En mesure, un sujet à deux interrupteurs dit « les deux interrupteurs fermés ».
- Restent hors versus : l'ampli casque (push-pull dans la boucle d'un AOP : sa fiche met une dizaine de secondes à se calculer), la ligne symétrique (il faudrait deux sources), la MLI, et les sections de méthode et de défauts des AOP, que le simulateur ne reproduit pas.
- Tests nouveaux : chaque gabarit dans les quatre épreuves avec son corrigé validé, les quatre positions des deux interrupteurs, une porte privée d'un interrupteur refusée, l'interrupteur de signal jugé ouvert et fermé.

## 4.109.0 (2026-12-11)

- **Versus : douze gabarits d'amplification, 37 au total.** Jusqu'ici le versus ne savait que commuter (LED, relais, transistor en interrupteur) et filtrer en passif. Il couvre maintenant ce que les niveaux 2 à 4 enseignent au-delà : au niveau 2 le suiveur d'émetteur, l'ampli à émetteur commun, la source de courant, l'étage push-pull (BD139 et BD140 sur le haut-parleur de 8 Ω) et le régulateur à zener et ballast ; au niveau 3 le préampli à JFET en source commune et l'inverseur CMOS ; au niveau 4 le préampli non inverseur, l'ampli inverseur autour de la mi-tension, le suiveur à AOP, le filtre actif et l'oscillateur à relaxation qui fait clignoter une LED.
- Le TL071 et le µA741 servent enfin dans des sujets (ils n'étaient dans aucun) : les cinq sujets à AOP tirent leur boîtier parmi les cartes du joueur, et l'énoncé donne le brochage du boîtier tiré.
- Dans ces sujets, la pile reste sur les rails et le signal (micro, radio, capteur, antenne) arrive déjà branché sur la colonne 3 de la plaque. La fiche mesure ce que reçoit l'écouteur ou le haut-parleur, avec des seuils tirés du corrigé. Chaque gabarit n'est tiré qu'après ses leçons (2.3B à 2.9D, 3.4B à 3.4D, 3.8B, 4.2B à 4.9C) et avec les cartes qu'il emploie.
- Le jugement dans le temps sait mesurer un courant maximal et une cadence (éclats par seconde), et juger un montage sur pile sans générateur : c'est ce qui permet l'oscillateur.
- Les douze gabarits sortent dans les quatre épreuves. En mesure, l'oscillateur ne demande que des relevés à l'ohmmètre, pile coupée : il n'a ni tension ni courant fixes.
- Tests nouveaux : chaque gabarit dans les quatre épreuves avec son corrigé validé, les trois AOP employés, aucun sujet à signal sans écouteur ni haut-parleur.

## 4.108.0 (2026-12-11)

- **Versus, mesure : les 25 gabarits se mesurent** (les sujets à relais, à générateur et à condensateur en étaient écartés). Les relevés ne portent plus seulement sur la résistance d'une LED : tension d'une LED, de l'ampoule, du moteur, d'une diode, de l'électroaimant du relais, de la pile entre les rails ; courant de l'ampoule ou du relais ; résistance du moteur, de l'écouteur, de la bobine. Quand le montage a un interrupteur, l'énoncé demande de le fermer. Devant un générateur, le multimètre ne lit que le continu : les relevés se font surtout à l'ohmmètre, hors tension (un seul relevé pour l'alimentation redressée).
- **Versus, dépannage : des pannes propres à chaque sujet.** Aux trois pannes d'origine s'ajoutent la diode à l'envers, le condensateur ou la bobine d'une autre valeur, l'ampoule 6 V à la place de la 9 V, et n'importe quel fil de la plaque. Chaque panne est essayée seule : elle n'est gardée que si elle fait vraiment rater la fiche. L'énoncé ne cite que les pièces du montage (plus de « sens des LED » dans un sujet sans LED) et dit quoi corriger.
- Tests nouveaux : chaque gabarit se mesure et chaque relevé se retrouve au multimètre ; chaque gabarit se dépanne et chaque panne suffit à faire rater la fiche.

## 4.107.0 (2026-12-11)

- **Versus : l'épreuve d'optimisation existe pour les 25 gabarits** (elle n'en couvrait que deux). Le montage livré marche, mais il est alourdi : des résistances oubliées entre les deux rails vident la pile, et des résistances (ou des condensateurs) sont doublées en parallèle là où une seule pièce suffit. Il faut retirer l'inutile et remplacer chaque paire par la pièce équivalente, sous un plafond de composants et un budget de courant resserré autour du corrigé. Devant un générateur, seul le nombre de pièces compte.
- L'énoncé dit quoi chercher, étape par étape, avec un exemple chiffré tiré du montage. Cette épreuve n'est tirée qu'après la leçon 2G (résistances en parallèle), et les condensateurs doublés qu'après la leçon 5F. La guirlande et le pupitre gardent leur optimisation par LED en série.
- Tests nouveaux : chaque gabarit donne une plaque livrée trop lourde, un corrigé dans le budget et le plafond, et un bot qui sait la refaire.

## 4.106.0 (2026-12-11)

- **Versus : rien que tu n'aies vu en cours.** Un sujet n'est tiré que si les leçons qui enseignent ses composants et ses notions sont faites (LED en série, pile usée, diode de roue libre, transistor côté +…). Une carte de la collection ne compte en versus qu'une fois sa leçon terminée, et les relevés de l'épreuve de mesure suivent la même règle (voltmètre, ampèremètre, ohmmètre). Le mode test garde tout.
- **Des énoncés qui disent quoi faire.** Chaque sujet des quatre épreuves (câblage, dépannage, mesure, optimisation) porte maintenant « Ce que tu dois faire », étape par étape, à côté de « La fiche de contrôle vérifiera », et rappelle les leçons utiles. Les mêmes étapes restent sur la fiche de l'établi pendant le match.
- **Plus de sujets, surtout au début** : quatre gabarits nouveaux (25 en tout) : l'éclairage (interrupteur, une ou deux ampoules, témoin ou veilleuse), le signal à deux états (inverseur), le relais télécommandé (ampoule ou moteur, avec ou sans diode de roue libre selon les leçons faites) et le transistor en interrupteur. Les variantes plus dures des gabarits existants (PNP, veilleuse de nuit, voyant de veille, pile usée) n'apparaissent qu'après leur leçon.
- La fiche de présentation du match tient sur un écran, en deux colonnes.
- Tests nouveaux : à chaque étape du parcours, les quatre épreuves ne tirent que des pièces et des leçons déjà vues, et chaque sujet a ses étapes.

## 4.105.0 (2026-12-11)

- **Défis des niveaux 2 à 4 : des schémas dans les questions**, comme au niveau 1. Huit nouvelles figures de travaux dirigés : étage à transistor (bipolaire, MOSFET, JFET), paire différentielle, push-pull, ampli bouclé, MOSFET P sur le fil du +, inverseur CMOS, montages à AOP. Un tiers au moins des modèles de chaque défi porte son schéma.
- **Niveau 2** : le défi de la section 1 est réécrit sur les leçons de la section 1 (pattes, 0,65 V, IC = β × IB, trois états, test au multimètre) ; ses anciennes questions sur re rejoignent le défi du préampli (section 5). Les défis disent « gain propre », « gain bouclé », « résistance d'entrée et de sortie », comme les leçons.
- **Niveau 3** : notations du cours (RDS, pente en mA/V, Vp, K, 6,28), « résistance de rappel », « zone de sécurité », « MOSFET à moitié ouvert », portes NON-ET, commande de façade en 5 V.
- **Niveau 4** : chaque question revient dans la section qui l'enseigne. Le mélangeur ne parle plus d'intégrateur ni de trigger de Schmitt (section 9) ; le VU-mètre porte sur le redresseur sans seuil, la crête, l'échelle de LED et le limiteur ; l'oscillateur sur le trigger, la relaxation (T ≈ 2,2 × R × C) et le triangle ; la stabilité sur le décalage, le courant d'entrée, le câble et le découplage. Les décibels se comptent sans logarithme.
- Deux tests nouveaux : aucun défi des niveaux 2 à 4 n'emploie un mot expliqué dans une section suivante, et chaque défi des niveaux 1 à 4 a ses schémas.

## 4.104.0 (2026-12-11)

- **Certifications** : les quatre épreuves finales (« Assemble ta radio AM », « Assemble ton ampli », « Assemble ta radio nomade », « Assemble ton studio ») reçoivent leur fiche de sujet : la situation, cinq points à traiter dans l'ordre, et les leçons à revoir.
- La certification du niveau 4 parle de « masse du signal », comme la leçon 4.5D.
- Le test des sujets couvre maintenant ces quatre épreuves : points à traiter, leçons du niveau ou d'avant, aucun mot d'un niveau suivant.

## 4.103.0 (2026-12-11)

- **Niveau 4 : onze nouveaux montages sur l'établi 3D**, pour que chaque section monte en difficulté et propose un sujet pour aller plus loin.
- **Épreuves faciles** : « Deux voies sur le même fil » (section 3), « L'écart entre deux fils » (section 4), « Ce que la diode garde pour elle » (section 8), « Régler la cadence du clignotant » (section 9, montage déjà câblé).
- **Sujets facultatifs** : un voyant qui ne papillote pas, ne pas amplifier le continu, le mélangeur complet sur la plaque, ce que les deux fils ont en commun, le Sallen et Key sur la plaque, redresser sans seuil, le préampli en panne sans schéma.
- Le test des sujets exige maintenant l'échelle complète (facile, moyen, épreuve du module, sujet facultatif) dans toutes les sections des niveaux 1 à 4.

## 4.102.0 (2026-12-11)

- **Niveau 4 aligné sur ses leçons** : les 24 missions de schéma, les 14 montages et les 20 épreuves de boss reçoivent leur fiche de sujet (situation, points à traiter, leçons utiles), dans le fil rouge du studio de la radio.
- **Difficulté croissante** : le non-inverseur passe avant l'inverseur, le trigger de Schmitt avant l'intégrateur, comme dans les leçons. « Le gain 100 jusque dans l'aigu » rejoint la section 6 (ampli casque), où la bande passante est expliquée, et devient un sujet facultatif. « Le préampli qui crache » devient l'épreuve du module de la section 10.
- **Histoires d'avant retirées** : la station météo, l'alarme de porte, la serre, la balance, l'enceinte, le sonar et le capteur à ultrasons laissent la place au studio.
- **Mots du cours** : « masse du signal » pour la mi-tension, « tension de décalage », « Sallen et Key », « redresser sans seuil », et les formules écrites avec 6,28.
- **Boss du niveau 4** : six questions qui portaient sur des sections suivantes sont remplacées ; le montage du Filtreur devient « Deux filtres à la suite », dans le sujet de sa section.

## 4.101.0 (2026-12-11)

- **Niveau 3 : onze nouveaux montages sur l'établi 3D**, pour que chaque section monte en difficulté et propose un sujet pour aller plus loin.
- **Une épreuve facile aux sections 9 et 10** : « L'appel du moteur au démarrage » (ohmmètre et division, avant de choisir le transistor) et « Contrôler le courant de charge » (le chargeur est câblé, il reste à le mesurer).
- **Un sujet facultatif par section** : trouver le seuil du 2N7000, un second JFET à la place de RS, mesurer la tension de pincement, un suiveur derrière le préampli, laisser passer une tension haute (canal N ou canal P ?), le seuil ne suffit pas, un petit N pour commander le P, une porte NON-ET en quatre MOSFET, le MOSFET dosé par un NPN.
- Le test des sujets exige maintenant l'échelle complète (facile, moyen, épreuve du module, sujet facultatif) dans toutes les sections des niveaux 1 à 3.

## 4.100.0 (2026-12-11)

- **Niveau 3 aligné sur ses leçons** : les 20 missions de schéma, les 12 montages et les 20 épreuves de boss reçoivent leur fiche de sujet (situation, points à traiter, leçons utiles), dans le fil rouge de la radio nomade.
- **Difficulté croissante** : un câblage guidé ouvre les sections 2, 4, 5, 7 et 8 (suiveur, préampli au repos, interrupteur analogique, interrupteur général, porte de veille). Le relais du moteur d'accord devient un sujet facultatif.
- **Histoires d'avant retirées** : la télécommande, la veilleuse, la guitare, le phare du vélo, la montre, le ventilateur, la gâche de porte et le robot laissent la place à la radio nomade.
- **Boss du niveau 3** : deux questions qui employaient des mots d'un niveau suivant sont reprises.
- **Niveau 2, deux sujets facultatifs de plus** sur l'établi 3D : « Un gain de 5, sans la recette » (section 8) et « Le préampli sans indice » (section 10). Toutes les sections du niveau 2 ont maintenant leur sujet pour aller plus loin.
- Les sections 9 et 10 du niveau 3 n'ont pas encore d'épreuve facile.

## 4.99.0 (2026-12-11)

- **Niveau 2 : six nouveaux montages sur l'établi 3D**, pour que chaque section monte en difficulté.
- **Deux câblages faciles** : « La zener, référence de tension » ouvre la section 9, et « Le carnet des tensions de repos » ouvre la section 10 sur un préampli sain à mesurer.
- **Un montage moyen** en section 8 : « Deux résistances fixent le gain », la contre-réaction prouvée à l'oscilloscope avec un seul transistor.
- **Trois sujets facultatifs pour aller plus loin** : « Bloqué, actif, saturé : la preuve » (section 1), « Le préampli ×20 » avec la résistance d'émetteur en deux morceaux (section 5), « Faire pencher la balance » (section 6).
- Chaque section du niveau 2 a maintenant une épreuve facile et une moyenne avant l'épreuve du module. Les sections 8 et 10 n'ont pas encore de sujet facultatif.

## 4.98.0 (2026-12-11)

- **Niveau 2 aligné sur ses leçons** : les 19 missions de schéma, les 17 montages et les 20 épreuves de boss reçoivent leur fiche de sujet (situation, points à traiter, leçons utiles), dans le fil rouge de l'ampli.
- **Difficulté croissante** : un câblage guidé ouvre les sections 4 à 8 (source de courant, préampli, paire équilibrée, deux transistors en cascade, repos qui se corrige). La section 2 suit l'ordre des leçons : la lampe, le relais, puis le PNP qui coupe le fil du +.
- **Pour aller plus loin** : le ventilateur du radiateur, le tampon et le volume, le miroir de courant sur la plaque, le push-pull sur deux piles et l'alimentation qui survit au court-circuit deviennent des sujets facultatifs.
- **Histoires d'avant retirées** : la lampe frontale, le capteur, le micro et le train miniature laissent la place au voyant, au détecteur de la radio et au moteur d'antenne du club.
- **Boss du niveau 2** : six questions hors cours (pente gm, cascode, effet Miller, bande passante) remplacées par des questions sur les leçons de la section ; « côté haut » et « alimentation symétrique », expliqués plus tard, ne sont plus employés.

## 4.97.0 (2026-12-11)

- **Des schémas dans les défis du niveau 1, de la section 2 à la section 10** : une centaine de modèles de questions s'ouvrent maintenant sur leur schéma, comme un sujet de travaux dirigés.
- **Douze nouvelles figures** : LED et sa résistance, contacts en série ou en parallèle, potentiomètre, signal coté (crête, crête à crête, période), écran d'oscilloscope à lire en divisions, cellule RC, CR ou RL, condensateurs associés, transformateur, redresseur, relais et sa diode, circuit d'accord, chaîne de blocs en décibels.
- **L'écran d'oscilloscope se lit pour de vrai** : la trace est dessinée à l'échelle, le calibre ou la base de temps à côté.
- Un test vérifie que chaque défi du niveau 1 porte un schéma sur un tiers de ses modèles au moins (hors conversions d'unités et code couleur).

## 4.96.0 (2026-12-11)

- **Niveau 1, sections 7 à 10 alignées sur leurs leçons** : chaque mission de schéma et chaque montage reçoit sa fiche de sujet (situation, mission, points à traiter, leçons utiles). Tout le niveau 1 suit maintenant la même règle.
- **Section 7** : « Le filtre à bobine » part en section 8, avec la leçon sur le passe-bas. Pour aller plus loin : « La bobine qui lisse ».
- **Section 8** : du sifflement à chasser (facile) au piège à sifflement (épreuve du module). « Adoucir un carré » devient moyen, « Trouver le coude à −3 dB » reste le sujet facultatif.
- **Section 9 en difficulté croissante** : elle n'avait aucune épreuve facile. Le circuit d'accord ouvre la section, puis le détecteur, l'écoute au casque et le cadran à étalonner.
- **Section 10** : « Le filtre du kit muet » ouvre la section. Pour aller plus loin : le relais thermique, l'alarme de surchauffe et le mode « parole ».
- **Boss 7 à 10** : fiches de sujet ajoutées, mots d'un niveau suivant retirés (passe-bande, transistor).

## 4.95.0 (2026-12-11)

- **Niveau 1, sections 5 et 6 alignées sur leurs leçons** : chaque mission de schéma et chaque montage reçoit sa fiche de sujet (situation, mission, points à traiter, leçons utiles).
- **Section 5 en difficulté croissante** : elle n'avait aucune épreuve facile. La mise sous tension en douceur et l'extinction en douceur ouvrent la section, « Voir la charge d'un condensateur » devient moyenne, et « Du carré au triangle » devient le sujet facultatif.
- **Section 6** : les histoires d'avant le fil rouge (jardin, serre, sonnette) laissent la place à l'alimentation secteur de la radio. Pour aller plus loin : recentrer le signal, le doubleur de tension et la protection de l'entrée.
- **Boss 5 et 6** : fiches de sujet ajoutées, mots d'une section suivante retirés (MLI, ondulation, écrêter, filtrer).

## 4.94.0 (2026-12-11)

- **Niveau 1, section 4 alignée sur ses leçons** : 5 missions de schéma et 5 montages, chacun avec sa fiche de sujet (situation, mission, points à traiter, leçons utiles). Du signal de test au carré de contrôle, de l'atténuateur prouvé à l'oscilloscope aux niveaux logiques, puis l'épreuve du module en décibels.
- **L'ohmmètre à sa place** : « Trier les résistances du kit » arrive en section 4, avec la leçon sur le multimètre.
- **Pour aller plus loin** : le capteur de lumière devient un sujet facultatif de l'établi, qui présente lui-même la photorésistance. Son doublon en schéma est retiré.
- **Nouvelle mission « La grosse lampe du banc »** (section 3) : le relais de la leçon 3C a enfin son épreuve, sans diode de roue libre, qui attend la section 7.
- **Boss 4 « L'Oscillateur fou »** : fiches de sujet ajoutées.
- Deux titres identiques séparés : « Diviser un signal, preuve à l'appui » et « L'atténuateur en décibels ».

## 4.93.0 (2026-12-11)

- **Niveau 1, section 3 rééquilibrée** : 7 missions de schéma et 6 montages au lieu de 8 et 8, dans l'ordre des leçons (interrupteurs, logique des contacts, LED, potentiomètre). Chaque épreuve reçoit sa fiche de sujet : situation, mission, points à traiter, leçons utiles.
- **Difficulté croissante** : le voyant à dépanner et le voyant de marche (faciles), le voyant « PRÊT » et le va-et-vient (moyens), les trois postes d'écoute (épreuve du module). Pour aller plus loin : le va-et-vient avec témoin, la barre de niveau, et le va-et-vient câblé pour de vrai.
- **Nouveau montage « Le testeur de pile »** (section 2) : une pile fatiguée sur l'établi 3D, à mesurer à vide puis en charge pour chiffrer sa résistance interne, comme dans les leçons 2K et 2L.
- **Boss 3 « Le Commutateur »** : fiches de sujet ajoutées, vocabulaire aligné sur la section.
- **Retirés** (doublons) : les deux voyants indépendants, le premier voyant sur la plaque et l'indicateur à trois LED de l'établi. La progression acquise est conservée.

## 4.92.0 (2026-12-11)

- **Des sujets d'épreuve façon énoncé de travaux pratiques** : chaque mission de schéma et chaque montage de l'établi 3D repris présente la situation, la mission, les points à traiter dans l'ordre, ce qui est vérifié, et des liens vers les leçons utiles. La fiche de l'établi 3D suit le même plan.
- **Niveau 1, section 1 alignée sur ses leçons** : plus de LED ni de résistance avant leur leçon. La lampe frontale, la tension de l'ampoule (nouveau), le plan faux du club, et trois montages autour d'une ampoule. Les épreuves à LED, à inverseur et à ohmmètre rejoignent les sections 3 et 4.
- **Niveau 1, section 2 en difficulté croissante** : un courant sur commande (nouveau), l'éclairage de l'établi, le bouton de volume, le pont qui s'écroule, puis la référence contrôlée. À l'établi : deux résistances en série, le pont du volume, le partage du courant entre deux branches.
- **Pour aller plus loin** : un sujet facultatif plus avancé par branche (deux ampoules et deux interrupteurs, la valeur qui n'existe pas, le thermomètre de l'émetteur).
- **Défis façon travaux dirigés** : les questions des défis des sections 1 et 2 portent un schéma (boucle, série, parallèle, pont diviseur, montage mixte) avec les valeurs et la grandeur cherchée. Les questions sur les résistances, la puissance et les signaux quittent la section 1 pour leur section.
- **Boss 1 « Le Contrôleur » refait** sur les leçons de la section 1 : 12 questions, un banc de contrôle à deux voltmètres et une fiche de quatre mesures sur une ampoule.
- **Retirés** (repris ailleurs) : le ventilateur, le contrôle de courant à LED et les deux voyants en parallèle de l'établi. La progression acquise est conservée.

## 4.91.0 (2026-12-11)

- **Niveau 4, section 10 réécrite pour un débutant complet** : les 4 leçons de stabilité et de dépannage deviennent 8, une idée neuve chacune. Un son écrêté d'un seul côté, le courant des entrées, un sifflement que personne n'a demandé, la marge de phase, le câble qui retarde, calmer le montage, des alimentations propres et le contrôle du studio complet.
- **Le niveau 4 est entièrement réécrit** : 83 leçons au lieu de 40, toutes avec rappel, problème du studio, exemple résolu avant le premier calcul et bilan.
- **Les règles d'or, à peu de chose près** : le décalage nuance la règle 1, le courant d'entrée nuance la règle 2.
- **Tout le cours est réutilisé** : la boucle qui siffle du niveau 2, la phase et le passe-bas du niveau 1, le produit gain-bande de la section 6, le découplage, le signal de test et le VU-mètre des sections 8 et 9.
- **Moins de mathématiques** : plus de « pôle » ni de 2π ; la marge de phase se calcule par une soustraction.
- **Lexique** : 3 mots de plus (courant d'entrée, marge de phase, résistance d'isolement).

## 4.90.0 (2026-12-11)

- **Niveau 4, section 9 réécrite pour un débutant complet** : les 4 leçons de l'oscillateur de test deviennent 8, une idée neuve chacune. Un signal pour régler le studio, le trigger de Schmitt, l'oscillateur à relaxation, l'intégrateur, triangle et carré, du triangle au signal de test, des fronts nets et une fréquence juste, et le projet.
- **Un ordre plus naturel** : d'abord ce qu'est un oscillateur (une bascule et un temps de remplissage), puis la bascule, puis le premier oscillateur ; l'intégrateur n'arrive que lorsqu'on a besoin de rampes droites.
- **Tout le cours est réutilisé** : le comparateur à hystérésis de la section 1, la rampe à courant constant et les condensateurs en série du niveau 1, le filtre de Sallen et Key de la section 7, la vitesse de balayage de la section 6, le VU-mètre de la section 8 (1 V = trois LED).
- **Moins de mathématiques** : plus de logarithme, d'exponentielle ni d'intégrale ; la fréquence du générateur se calcule avec une pente et une distance.
- **Lexique** : 4 mots de plus (oscillateur, trigger de Schmitt, oscillateur à relaxation, intégrateur).

## 4.89.0 (2026-12-11)

- **Niveau 4, section 8 réécrite pour un débutant complet** : les 4 leçons du VU-mètre et du limiteur deviennent 8, une idée neuve chacune. Voir le niveau, redresser sans seuil, garder la crête, la tension de niveau, une échelle de LED, des seuils en décibels, le limiteur et le projet.
- **Le fil rouge se referme** : la tension de « niveau » que le voyant et la fenêtre de la section 1 comparaient est enfin construite (2,7 fois la crête du son, retour en 1 s).
- **Tout le cours est réutilisé** : la diode, le détecteur et la zener du niveau 1, l'amplificateur de différence de la section 3, le « sous-sol manquant » et la référence de 5,1 V de la section 5, la diode dans la boucle comme le push-pull de la section 6.
- **Un montage qui marche sur la batterie** : le redresseur est un amplificateur de différence dont la sortie s'arrête à 0 V, sans diode ni seuil.
- **Moins de mathématiques** : plus de π ni d'exponentielle ; la chaîne des seuils se calcule à 1 mA (1 kΩ = 1 V).
- **Schémas** : détecteur de crête et VU-mètre redessinés, limiteur créé.
- **Lexique** : 4 mots de plus (VU-mètre, redresseur de précision, détecteur de crête, limiteur).

## 4.88.0 (2026-12-11)

- **Niveau 4, section 7 réécrite pour un débutant complet** : les 4 leçons du correcteur de tonalité deviennent 8, une idée neuve chacune. Un filtre que rien ne dérange, un condensateur dans la boucle, deux filtres à la suite, le filtre de Sallen et Key, régler les graves, graves et aigus ensemble, le filtre de voix et le projet du correcteur.
- **Le problème d'abord** : une voix qui gronde, un souffle dans les aigus, un coude trop mou, un auditeur au téléphone noyé dans le ronflement.
- **Tout le cours est réutilisé** : les filtres RC, la décade et le facteur de qualité du niveau 1, le suiveur et l'inverseur de la section 2, la masse du signal de la section 5.
- **Moins de mathématiques** : plus de 2π ni de puissances de 10 ; +12 dB se compte en deux fois +6 dB ; le réglage des graves se calcule comme un simple inverseur (3,3 kΩ et 10 kΩ, de ÷ 4 à × 4).
- **Schémas** : Sallen et Key avec C1 et C2, correcteur aux valeurs du cours.
- **Lexique** : 5 mots de plus (filtre actif, ordre d'un filtre, filtre de Sallen et Key, Butterworth, passe-bande).

## 4.87.0 (2026-12-11)

- **Niveau 4, section 6 réécrite pour un débutant complet** : les 4 leçons de l'ampli casque deviennent 8, une idée neuve chacune. S'écouter au casque, la limite de courant d'un AOP, des transistors pour le courant, le push-pull dans la boucle, la vitesse de balayage, le gain propre qui baisse avec la fréquence, répartir le gain sur deux étages et le projet de l'ampli casque.
- **Le problème d'abord** : un son qui s'écrase dès qu'on monte le volume, un son haché à faible volume, des aigus qui grincent, un préampli qui perd ses aigus.
- **Tout le cours est réutilisé** : le push-pull et la zone morte du niveau 2, la valeur efficace et la puissance du niveau 1, le ballast dans la boucle et le repos à 6 V de la section 5, la liaison de la section 2.
- **L'ampli casque vit sur la batterie** : repos à 6 V, liaison de 470 µF vers le casque, 3,85 V de crête au plus. Le schéma et le labo suivent (LM358 à 0,3 V/µs, nouveau but à 20 kHz).
- **Moins de mathématiques** : la pente d'une sinusoïde s'écrit 6,28 × f × crête ; le produit gain-bande se résume à « bande passante = fT / G ».
- **Lexique** : 3 mots de plus (vitesse de balayage, bande passante, produit gain-bande).

## 4.86.0 (2026-12-11)

- **Niveau 4, section 5 réécrite pour un débutant complet** : les 4 leçons de l'alimentation deviennent 8, une idée neuve chacune. Le studio part en reportage, vivre autour de 6 V, ne pas amplifier les 6 V, une masse du signal pour tout le studio, un suiveur pour la tenir, des AOP à l'aise sur une seule tension, un 9 V propre pour le préampli et le projet du studio sur batterie.
- **Le problème d'abord** : une voix dont il manque la moitié, un préampli qui file en butée, une ligne de 6 V qui danse avec la musique, un voyant qui ne s'éteint plus.
- **Tout le cours est réutilisé** : le point de repos et le ballast du niveau 2, le pont chargé et les condensateurs de liaison du niveau 1, la batterie du niveau 3, le suiveur, le non inverseur et le condensateur sous R1 de la section 2, le choix de l'AOP de la section 4.
- **Un vocabulaire sans confusion** : la ligne de 6 V s'appelle « masse du signal » ; « masse virtuelle » reste le point à 0 V de l'inverseur.
- **Lexique** : 3 mots de plus (masse du signal, plage d'entrée, référence de tension).

## 4.85.0 (2026-12-11)

- **Niveau 4, section 4 réécrite pour un débutant complet** : les 4 leçons de la ligne symétrique deviennent 8, une idée neuve chacune. Le micro au bout du câble, la ligne symétrique, le taux de réjection, quand la source déséquilibre tout, l'amplificateur d'instrumentation, le gain d'abord et la soustraction ensuite, choisir l'AOP du studio et le projet de la ligne du micro.
- **Le problème d'abord** : un ronflement cinq fois plus fort que la voix, des résistances à 0,1 % qui ne suffisent pas, puis des résistances ordinaires qui suffisent.
- **Tout le cours est réutilisé** : le parasite sur deux fils, le mode commun et le TRMC du niveau 2, l'amplificateur de différence et « la moitié de l'écart » de la section 3, le suiveur et le non inverseur de la section 2.
- **Moins de mathématiques** : les décibels se comptent sans logarithme (× 10 = 20 dB, × 2 = 6 dB) ; le gain de l'amplificateur d'instrumentation se déduit des deux règles d'or.
- **Schéma** : l'amplificateur d'instrumentation a maintenant le sien.
- **Lexique** : 4 mots de plus (ligne symétrique, gain de mode commun, amplificateur d'instrumentation, rail à rail).

## 4.84.0 (2026-12-11)

- **Niveau 4, section 3 réécrite pour un débutant complet** : les 4 leçons du mélangeur deviennent 8, une idée neuve chacune. Deux sorties sur le même fil, additionner des courants, doser chaque voie, remettre le signal à l'endroit, soustraire, quatre résistances vraiment égales, le volume des jingles en deux interrupteurs et le projet du mélangeur.
- **Le problème d'abord** : deux sorties reliées qui se battent, un mélange par résistances qui perd la moitié du niveau, un invité qui entend encore sa voix.
- **Un fil rouge cohérent** : la voix arrive du préampli à 1 V et la musique du lecteur à 0,25 V ; le labo et le schéma du mélangeur suivent (22 kΩ et 10 kΩ).
- **Moins de mathématiques** : plus de logarithme pour les décibels (une tension divisée par 2 perd 6 dB, comme au niveau 1) ; l'appariement se résume à « il passe la moitié de l'écart ».
- **Lexique** : 4 mots de plus (sommateur inverseur, amplificateur de différence, sommateur pondéré, convertisseur numérique-analogique).

## 4.83.0 (2026-12-11)

- **Niveau 4, section 2 réécrite pour un débutant complet** : les 4 leçons du préampli micro deviennent 9, une idée neuve chacune. Un micro trop discret, l'amplificateur non inverseur, quand la voix est trop forte, l'inverseur et la masse virtuelle, ce que chaque montage prend au micro, le suiveur, ne pas amplifier le continu, la liaison d'entrée et le projet du préampli.
- **Le problème d'abord** : un micro de 600 Ω qui perd la moitié de son signal, 0,14 V en sortie sans rien dire, une sortie qui dérive jusqu'au rail.
- **Tout le cours est réutilisé** : la résistance interne et le pont chargé du niveau 1, « deux résistances fixent le gain » et la tension de décalage du niveau 2, le chemin continu de la grille du niveau 3, les deux règles d'or de la section 1.
- **Moins de mathématiques** : les fréquences de coupure s'écrivent 1 / (6,28 × R × C), comme au niveau 1.
- **Lexique** : 3 mots de plus (amplificateur non inverseur, amplificateur inverseur, masse virtuelle).

## 4.82.0 (2026-12-11)

- **Niveau 4, section 1 réécrite pour un débutant complet** : les 4 leçons de démarrage deviennent 10, une idée neuve chacune. Le studio de la radio, l'AOP et ses deux entrées, les rails, brancher un TL071, le comparateur, allumer le voyant, le voyant qui ne papillote pas, la fenêtre, les deux règles d'or et le projet du voyant « À l'antenne ».
- **Un pas à la fois** : l'AOP est présenté comme l'ampli bouclé du niveau 2 dans un boîtier ; l'alimentation symétrique, les rails et le brochage ont chacun leur leçon ; le comparateur vient avant les règles d'or.
- **Tout le cours est réutilisé** : le pont diviseur et la LED du niveau 1, la paire différentielle, le gain propre et la réaction positive du niveau 2, l'hystérésis du niveau 3.
- **Schémas** : le voyant complet (seuil, hystérésis, LED retournée et sa diode) a son schéma ; la fenêtre place la LED entre les deux sorties, sans comparateur spécial.
- **Lexique** : il s'ouvre au niveau 4, avec 8 mots (AOP, entrées inverseuse et non inverseuse, alimentation symétrique, rails, comparateur, comparateur à fenêtre, règles d'or).
- **Progression** : la lecture et les étoiles des anciennes leçons du niveau 4 sont reprises.

## 4.81.0 (2026-12-11)

- **Niveau 3, section 10 réécrite pour un débutant complet** : les 4 leçons du chargeur deviennent 9, une idée neuve chacune. Recharger sans abîmer, une résistance ne suffit pas, le MOSFET dosé par un NPN, où part la chaleur, la température de la puce, la zone de sécurité du MOSFET, FET ou bipolaire, le projet du chargeur et le contrôle final de la radio nomade. Le niveau 3 est maintenant entièrement réécrit (86 leçons).
- **Le problème d'abord** : une résistance seule donne de 233 à 117 mA ; le MOSFET du chargeur est brûlant pour 0,2 A seulement.
- **Tout le cours est réutilisé** : les mAh et la puissance du niveau 1, la limitation de courant, la zone de sécurité et l'emballement thermique du niveau 2, et chaque module de la radio dans le contrôle final.
- **Moins de jargon** : « à moitié ouvert » au lieu de régime linéaire, « zone de sécurité » comme au niveau 2, plus d'échelles logarithmiques ; les schémas suivent.
- **Lexique** : 3 mots de plus (charge lente, résistance thermique, point chaud).

## 4.80.0 (2026-12-11)

- **Niveau 3, section 9 réécrite pour un débutant complet** : les 4 leçons de l'accord motorisé deviennent 8, une idée neuve chacune. Un moteur dans la radio, le pont en H, le court-circuit interdit, quatre diodes déjà là, ralentir le moteur, une grille qui doit aller vite, freiner pile sur la station, puis le projet.
- **Le problème d'abord** : le moteur ne tourne que dans un sens, puis un MOSFET brûlant à chaque inversion, puis l'accord qui dépasse la station.
- **Tout le cours est réutilisé** : la surtension et la diode de roue libre du niveau 1, le push-pull du niveau 2, la diode interne, la MLI et les pertes de commutation de la section 6.
- **Moins de mathématiques** : plus de charge de grille en nanocoulombs ni d'énergie ½ L I² ; le freinage s'explique par « un moteur qui tourne est un générateur ».
- **Lexique** : 4 mots de plus (pont en H, conduction croisée, temps mort, driver de grille).

## 4.79.0 (2026-12-11)

- **Niveau 3, section 8 réécrite pour un débutant complet** : les 4 leçons du bouton marche/veille deviennent 9, une idée neuve chacune. Une veille qui vide la batterie, l'inverseur à deux MOSFET, le courant des transitions, la porte NON-ET, la porte NON-OU, ce que consomme une logique qui travaille, la bascule, les rebonds du bouton, puis le projet.
- **Le problème d'abord** : dix inverseurs à résistance vident la batterie en dix-sept jours de veille ; la section se termine à 15 µA.
- **Un pas à la fois** : la logique part de l'inverseur à résistance déjà vu en section 5 ; la mémoire s'explique par la réaction positive du niveau 2 ; les contacts en série et en parallèle du niveau 1 servent aux portes.
- **Moins de mathématiques** : la règle de consommation s'écrit C × U × U × f, en nanofarads, kilohertz et microwatts.
- **Labo et schémas** : le labo de l'inverseur et les schémas passent en 5 V, comme le reste de la radio.
- **Lexique** : 7 mots de plus (CMOS, porte logique, NON-ET, NON-OU, bascule, rebonds, hystérésis).

## 4.78.0 (2026-12-11)

- **Niveau 3, section 7 réécrite pour un débutant complet** : les 4 leçons de l'interrupteur général deviennent 8, une idée neuve chacune. Couper le fil du +, pourquoi pas un N en haut, un petit N pour commander le P, la batterie à l'envers, un MOSFET à la place de la diode, protéger la grille, allumer en douceur, puis le projet.
- **Le problème d'abord** : une commande de 5 V branchée sur la grille du P, et la radio ne s'éteint plus ; un connecteur retourné ; un « toc » à l'allumage.
- **Tout le cours est réutilisé** : la diode interne (section 6), la règle de l'interrupteur analogique (section 5), l'effet Miller (section 4), la zener et la Schottky du niveau 1.
- **Moins de mathématiques** : le courant d'appel se calcule avec la règle du condensateur du niveau 1 (I = C × montée / t).
- **Schémas** : trois schémas relibellés (commande en 5 V, batterie, radio).
- **Lexique** : 1 mot de plus (côté haut).

## 4.77.0 (2026-12-11)

- **Niveau 3, section 6 réécrite pour un débutant complet** : les 4 leçons de l'éclairage du cadran deviennent 8, une idée neuve chacune. Le cadran vide la batterie, le seuil ne suffit pas, lire la fiche d'un MOSFET, la diode cachée, hacher le courant, assez vite pour l'œil, ce que coûte une commutation, puis le projet.
- **Le problème d'abord** : cadran allumé, l'autonomie tombe de 21,5 h à 8,2 h ; la section se termine sur 14,5 h avec un éclat réduit à 30 %.
- **Moins de mathématiques** : le temps de commutation se calcule avec la règle du condensateur du niveau 1 (t = C × U / I), sans coulombs.
- **Cohérent avec la section 1** : la commande reste en 0 / 5 V et le 2N7000 est gardé ; le MOSFET « niveau logique » arrive par un essai raté avec un gros MOSFET garanti à 10 V.
- **Labo et schémas** : le variateur affiche l'autonomie avec la consommation à jour (93 mA) ; trois schémas relibellés.
- **Lexique** : 5 mots de plus (côté bas, MOSFET niveau logique, diode interne, MLI, temps de commutation).

## 4.76.0 (2026-12-11)

- **Niveau 3, section 5 réécrite pour un débutant complet** : les 4 leçons du sélecteur d'entrée deviennent 10, une idée neuve chacune. Un interrupteur pour le signal, jusqu'où le signal peut monter, un N et un P côte à côte, le sélecteur, le clic de la commutation, commuter en fondu, garder une tension en mémoire, le JFET en résistance réglable, le volume qui se règle tout seul, puis le projet.
- **Le problème d'abord** : deux sources pour une radio, puis le clic entendu à chaque changement, puis les stations trop fortes (580 mV au lieu de 58).
- **Moins de mathématiques** : le saut de tension du clic se calcule avec deux capacités et une tension, sans coulombs ; la dérive d'une tension gardée en mémoire se lit en volts par seconde.
- **Montage cohérent** : un suiveur de source, le même que pour l'antenne, suit le sélecteur ; l'autonomie est recalculée (21,5 h).
- **Labo et schémas** : libellés du labo de l'atténuateur et de trois schémas réécrits avec les mots du cours.
- **Lexique** : 6 mots de plus (interrupteur analogique, porte de transmission, inverseur logique, injection de charge, échantillonneur-bloqueur, commande automatique de gain).

## 4.75.0 (2026-12-11)

- **Niveau 3, section 4 réécrite pour un débutant complet** : les 4 leçons du préampli d'antenne deviennent 8, une idée neuve chacune. FET contre bipolaire, l'ampli source commune, un gain qui ne dépend plus du JFET, placer le point de repos, vérifier avec les JFET extrêmes, l'effet Miller revient, d'abord le suiveur puis le gain, et le projet du préampli.
- **Le problème d'abord** : l'antenne active ne perd plus de signal mais n'en gagne pas ; la section se termine sur 58 mV là où le fouet seul donnait 0,9 mV.
- **Moins de mathématiques** : la pente reste en mA/V (plus de siemens), le gain se calcule en kΩ, et la pente d'un bipolaire se résume à 40 × IC.
- **Labo et schémas** : le labo des deux JFET affiche la pente en mA/V ; le schéma de l'ampli source commune est simplifié pour la leçon qui le présente, et celui du préampli montre la résistance de source en deux morceaux en série, avec ses valeurs.
- **Lexique** : 2 mots de plus (source commune, Cgd).

## 4.74.0 (2026-12-11)

- **Niveau 3, section 3 réécrite pour un débutant complet** : les 4 leçons du voyant de marche deviennent 7, une idée neuve chacune. Un voyant qui pâlit avec la batterie, le JFET seul en source de courant à deux pattes, régler le courant avec RS, régler sur l'établi, mesurer IDSS et Vp, les limites de la source, puis le projet du voyant.
- **Le problème d'abord** : 12 mA batterie pleine, 7 mA batterie vide ; la section se termine sur le coût en autonomie du voyant à JFET (une demi-heure) face à celui de la résistance (trois heures).
- **Pas à pas** : la méthode de calcul de RS est donnée en trois pas, avec un exemple aux nombres ronds avant le calcul du voyant.
- **Schémas** : nouveau schéma du JFET seul, sans résistance, pour la leçon qui le présente.

## 4.73.0 (2026-12-11)

- **Niveau 3, section 2 réécrite pour un débutant complet** : les 4 leçons de l'antenne active deviennent 9, une idée neuve chacune. Un fouet à la place du grand fil, le diviseur caché, tenir la grille par 10 MΩ, la loi du JFET, deux JFET jamais pareils, le suiveur de source, un suiveur qui perd du signal, un second JFET à la place de la résistance, puis le projet de l'antenne active.
- **Le problème d'abord** : le signal du fouet qui fond (9 % seulement sur 2 kΩ) ouvre la section ; chaque leçon améliore le chiffre, jusqu'à 98 % en sortie du module.
- **Moins de mathématiques** : la pente gm se lit sur la fiche et s'exprime en mA/V, sans racine carrée ni siemens ; la loi du JFET est calculée pas à pas.
- **Labo et schémas** : le labo du suiveur sert deux fois (chercher un gain de 0,9 avec une résistance, puis la source de courant) ; nouveau schéma du suiveur de source à JFET.
- **Lexique** : 6 mots de plus (fouet, antenne active, dispersion, suiveur de source, autopolarisation, pente).

## 4.72.0 (2026-12-11)

- **Niveau 3, section 1 réécrite pour un débutant complet** : les 4 leçons d'introduction aux FET deviennent 10, une idée neuve chacune. La radio part en balade, ce que coûte une commande, le MOSFET et ses trois pattes, le seuil, la grille vue comme un petit condensateur, le JFET, canal N et canal P, grand ouvert (une petite résistance), à moitié ouvert (un courant fixé par la grille), puis le projet : un FET pour chaque module.
- **Le problème d'abord** : l'autonomie de la batterie ouvre le niveau, et le courant de base d'un transistor du niveau 2 est chiffré en heures d'écoute perdues avant que le FET n'apparaisse.
- **Sans formule inutile** : la résistance d'un MOSFET ouvert se lit sur sa fiche (RDS), la loi au carré n'arrive qu'en fin de section, avec son piège sur le mot « saturation ».
- **Labo** : le labo du MOSFET sert trois fois (trouver le seuil, ouvrir en grand, régler une source de courant).
- **Lexique** : le niveau 3 y entre, avec 17 mots (FET, bipolaire, MOSFET, grille, drain, source, canal, VGS, enrichissement, tension de seuil, JFET, IDSS, tension de pincement, appauvrissement, RDS, région ohmique, saturation d'un FET).
- **Reprise de la progression** : le niveau 3 a désormais sa table de reprise, comme les niveaux 1 et 2.

## 4.71.0 (2026-12-11)

- **Niveau 2, section 10 réécrite pour un débutant complet** : les 4 leçons du contrôle deviennent 8, une idée neuve chacune. Les tensions de repos, mesurer un courant sans couper le fil, tester un transistor suspect, suivre le signal module par module, cas d'atelier, lire la fiche d'un transistor, la puissance qui fond avec la chaleur, puis le projet de la mise sous tension.
- **Tout le cours est réutilisé** : chaque mesure renvoie à la leçon qui a calculé la valeur attendue (préampli 0,93 mA, queue de la paire, courant de repos de la sortie), et les cinq pannes d'atelier désignent chacune une leçon précise.
- **Lexique** : 3 mots de plus (hFE, Ptot, zone de sécurité).
- **Le niveau 2 est entièrement réécrit** : 84 leçons, toutes avec rappel, problème de l'ampli, exemple résolu avant le premier calcul et bilan. Le test du lexique couvre maintenant les niveaux 1 et 2 en entier.
- **Reprise de la progression** : la lecture et les étoiles des anciennes leçons de la section 10 sont reportées sur les nouvelles.

## 4.70.0 (2026-12-11)

- **Niveau 2, section 9 réécrite pour un débutant complet** : les 4 leçons de l'alimentation régulée deviennent 8, une idée neuve chacune. Une zener pour alimenter l'ampli, la zener qui cuit en silence, le ballast, calculer le régulateur, la chaleur du ballast, chasser le ronflement, survivre au court-circuit, puis le projet de l'alimentation.
- **Le problème d'abord** : la zener qui fume quand on coupe la musique, le ballast brûlant, le ronflement à 100 Hz, le fil qui touche la masse ; chaque leçon répond à une panne.
- **Un régulateur cohérent** : le ballast étant un Darlington, la référence passe à une zener de 12 V et deux diodes (13,3 V) et la résistance série à 470 Ω, dans les leçons comme dans le labo.
- **Labo et schémas** : le labo du régulateur sert deux fois (pire cas de la zener, pire cas du ballast) ; schéma du régulateur relibellé.
- **Lexique** : 2 mots de plus (ballast, limitation de courant).
- **Reprise de la progression** : la lecture et les étoiles des anciennes leçons de la section 9 sont reportées sur les nouvelles.

## 4.69.0 (2026-12-11)

- **Niveau 2, section 8 réécrite pour un débutant complet** : les 4 leçons de la contre-réaction deviennent 8, une idée neuve chacune. Un ampli qui se surveille, le gain de l'ampli bouclé, le gain de boucle, ce que la boucle achète, deux résistances fixent le gain, tenir le point milieu et le bon sens, quand la boucle se met à siffler, puis le projet de l'ampli bouclé.
- **Le problème d'abord** : un gain de 2 000 au lieu de 28, qui change d'un exemplaire à l'autre, ouvre la section ; l'image du conducteur qui surveille son compteur explique la correction avant toute formule.
- **Labo et schémas** : le labo de la boucle arrive après la définition du gain de boucle ; le schéma de principe parle d'entrée, de sortie, d'écart et de fraction.
- **Lexique** : 6 mots de plus (contre-réaction, gain propre, gain bouclé, gain de boucle, réaction positive, effet Miller).
- **Reprise de la progression** : la lecture et les étoiles des anciennes leçons de la section 8 sont reportées sur les nouvelles.

## 4.68.0 (2026-12-11)

- **Niveau 2, section 7 réécrite pour un débutant complet** : les 5 leçons de l'étage de sortie deviennent 9, une idée neuve chacune. Le gaspillage du suiveur seul, un qui pousse et un qui tire, la zone morte, deux diodes entre les bases, un écart réglable, l'ampli qui s'emballe, deux transistors en cascade, combien ça chauffe, puis le projet de l'étage de sortie.
- **Le problème d'abord** : chaque leçon part d'une panne de l'ampli du club (4,2 W perdus en silence, son rauque à faible volume, transistor brûlant sans musique) et y revient avec le remède.
- **Labo et schémas** : le labo du push-pull sert deux fois (voir la zone morte, puis la refermer) et affiche la crête qui reste en sortie ; nouveaux schémas du push-pull aux bases reliées et de l'étage complet sur 12 V avec son condensateur de sortie.
- **Lexique** : 8 mots de plus (rendement, complémentaires, push-pull, zone morte, distorsion de croisement, multiplicateur de VBE, emballement thermique, Darlington).
- **Reprise de la progression** : la lecture et les étoiles des anciennes leçons de la section 7 sont reportées sur les nouvelles.

## 4.67.0 (2026-12-11)

- **Niveau 2, section 6 réécrite pour un débutant complet** : les 4 leçons de la paire différentielle deviennent 8, une idée neuve chacune. Un parasite sur les deux fils, la paire différentielle, différentiel et commun, le gain différentiel, rejeter le mode commun, des jumeaux pas tout à fait jumeaux, un miroir à la place des résistances, puis le projet de l'entrée de l'ampli.
- **Le problème d'abord** : le ronflement du secteur ramassé par le câble de la radio ouvre la section, et la balance à deux plateaux sert d'image jusqu'au bout.
- **Labo et schémas** : le labo de la paire sert trois fois (faire pencher la balance, bouger ensemble, résistance ou source en queue) et affiche ses entrées autour de 6 V, comme dans l'ampli ; nouveau schéma de la paire à charge active.
- **Lexique** : 7 mots de plus (paire différentielle, courant de queue, mode différentiel, mode commun, taux de réjection, tension de décalage, charge active).
- **Reprise de la progression** : la table de reprise de la v4.66 est remise dans l'ordre exact de lecture, et un test vérifie désormais cet ordre pour toutes les tables du niveau 2.

## 4.66.0 (2026-12-10)

- **Niveau 2, section 5 réécrite pour un débutant complet** : les 5 leçons de l'étage de gain deviennent 10, une idée neuve chacune. Transformer un courant en tension, l'émetteur commun, la petite résistance cachée dans l'émetteur, pourquoi on garde RE, centrer le collecteur, tenir le courant de repos, RE en deux morceaux, ce que voit le bouton de volume, puis le projet du préampli ×20.
- **Du simple au précis** : le gain est d'abord RC / RE, construit pas à pas à partir du suiveur. La résistance re n'arrive qu'ensuite, pour expliquer pourquoi un étage sans RE déforme le son.
- **La loi du transistor devient facultative** : la leçon « VBE de très près » (le courant double tous les 18 mV) passe en « Pour aller plus loin », à la fin de la section.
- **Labo et schéma** : le labo de l'émetteur commun sert deux fois (régler un gain de 10, puis gain et distorsion) ; nouveau schéma du préampli complet avec ses valeurs.
- **Lexique** : 6 mots de plus (résistance de collecteur, émetteur commun, re, distorsion, condensateur de découplage, exponentielle).
- **Progression gardée** : lecture, étoiles et section acquise sont reprises sur les nouvelles leçons.

## 4.65.0 (2026-12-10)

- **Niveau 2, section 4 réécrite pour un débutant complet** : les 4 leçons des sources de courant deviennent 8, une idée neuve chacune. Un voyant qui faiblit, une source de courant à un transistor, jusqu'où le courant tient, tenir la base, la chaleur fait dériver le courant, le miroir de courant, une copie fidèle, puis le projet du voyant qui ne faiblit pas.
- **Le problème d'abord** : la section s'ouvre sur le voyant de l'ampli portable qui pâlit quand la pile s'use, et chaque leçon apporte une pièce de la solution. Image du régulateur de vitesse pour la source de courant.
- **Plus d'exponentielle** : l'erreur d'un miroir se retient comme une règle simple (2 mV ou 1 °C d'écart : 8 %).
- **Labo et schéma** : le labo de la source sert deux fois (le courant qui tient, puis la limite) ; nouveau schéma du voyant à courant constant.
- **Lexique** : 6 mots de plus (dérive, effet Early, monté en diode, courant de programmation, miroir de courant, appariés).
- **Progression gardée** : lecture, étoiles et section acquise sont reprises sur les nouvelles leçons.

## 4.64.0 (2026-12-10)

- **Niveau 2, section 3 réécrite pour un débutant complet** : les 4 leçons du suiveur deviennent 9, une idée neuve chacune. Une source trop faible, l'émetteur suit la base, ce que gagne le suiveur (du courant), ce que voit la source, ce que voit la charge, le point de repos, le pont de base, faire entrer et sortir le signal, puis les limites du suiveur.
- **Le fil du module** : la section part du son qui disparaît entre la radio et le bouton de volume (17,5 % du signal), et construit le tampon pièce par pièce jusqu'au schéma complet. Le calcul dit honnêtement ce que coûte le pont de base (54 kΩ d'entrée, 53 % du signal).
- **Plus simple** : formules en β (et non β + 1) et en 6,28, parallèle écrit en toutes lettres, la petite résistance propre au transistor renvoyée à la section 5.
- **Labo et schéma** : le labo du suiveur sert quatre fois (recopier, gagner du courant, centrer le signal, écrêter) ; nouveau schéma du tampon complet.
- **Lexique** : 7 mots de plus (tampon, suiveur, résistance de sortie, point de repos, polariser, pont de base, écrêter).
- **Progression gardée** : lecture, étoiles et section acquise sont reprises sur les nouvelles leçons.

## 4.63.0 (2026-12-10)

- **Niveau 2, section 2 réécrite pour un débutant complet** : les 4 leçons du transistor en interrupteur deviennent 9, une idée neuve chacune. Un interrupteur que l'on commande, saturer franchement, calculer la résistance de base, commander une bobine sans casser le transistor, un relais qui lâche plus vite, la lampe froide et la LED, couper le fil du +, quand la commande est trop basse, puis le projet du relais anti-ploc.
- **Plus d'exponentielle ni de logarithme** : le retard de l'anti-ploc se lit dans le tableau des constantes de temps du niveau 1 (seuil à la moitié de l'alimentation : 0,7 × R × C). Le projet vérifie aussi que le transistor sature avec le gain minimal garanti.
- **Nouveau labo et nouveau schéma** : le PNP commandé en direct ou par un NPN intermédiaire (la charge ne s'éteint qu'avec le NPN), et le schéma du PNP seul. Le labo du relais sert deux fois : trouver la saturation avec le pire transistor, puis choisir la résistance de base avec marge.
- **Lexique** : 8 mots de plus (commuter, tout ou rien, βmin, VCE max, appel de courant, IC max, résistance de rappel, NPN intermédiaire). Le test « aucun mot avant sa leçon » couvre maintenant les sections 1 et 2 du niveau 2.
- **Progression gardée** : lecture, étoiles et section acquise sont reprises sur les nouvelles leçons.

## 4.62.0 (2026-12-10)

- **Niveau 2, section 1 réécrite pour un débutant complet** : la réécriture commencée au niveau 1 continue avec l'ampli de la radio. Les 4 leçons de la section deviennent 7, une idée neuve chacune : le projet (faire parler la radio dans un haut-parleur), amplifier c'est doser, le transistor et ses trois pattes, le tester au multimètre, les 0,65 V entre base et émetteur, le gain en courant, puis bloqué, actif, saturé.
- **Dans le prolongement du niveau 1** : chaque leçon rappelle ce qu'elle réutilise (détecteur, puissance, diode, loi des nœuds) avec le repère de la leçon d'origine. Le robinet sert d'image du début à la fin de la section.
- **Lexique du niveau 2** : 11 premiers mots (haut-parleur, transistor, composant actif, base, collecteur, émetteur, NPN, PNP, fiche technique, VBE, résistance de base, gain en courant, VCE…). Le test « aucun mot avant sa leçon » couvre maintenant le niveau 1 et la section 1 du niveau 2.
- **Progression gardée au niveau 2 aussi** : la reprise de la lecture, des étoiles et des sections acquises fonctionne désormais pour tous les niveaux.

## 4.61.0 (2026-12-10)

- **Niveau 1, section 10 réécrite pour un débutant complet** : les 2 leçons deviennent 6, une idée neuve chacune. Ce que l'oscilloscope ajoute au circuit, la sonde ×10, régler sa sonde (la compensation), la méthode du dépanneur, puis deux leçons de cas d'atelier : les pannes d'alimentation et les pannes de signal.
- **Le niveau 1 est entièrement réécrit** : 94 leçons, toutes sur le même déroulé (rappel, problème de la radio, image, mot exact, exemple résolu, calcul, labo, retour à la radio, bilan et suite). Le test « aucun mot avant sa leçon » couvre maintenant tout le niveau.
- **Un seul fil** : la station qui disparaît quand on pose l'oscilloscope dessus, puis cinq radios en panne à réparer avec la méthode du club, une mesure à la fois.
- **Lexique** : 3 mots de plus (sonde ×10, compensation, dépannage).
- **Labo de la sonde** : libellés en français courant.
- **Progression gardée**, comme pour les sections précédentes.

## 4.60.0 (2026-12-10)

- **Niveau 1, section 9 réécrite pour un débutant complet** : les 3 leçons sur la radio complète deviennent 7, une idée neuve chacune. Ce que l'antenne reçoit (l'onde radio, la porteuse), déposer le son sur la porteuse (la modulation d'amplitude), la place d'une station, accorder la radio sur une station, du détecteur à l'oreille, la main qui dérègle la radio, et un projet final qui suit le signal de l'antenne au haut-parleur.
- **Plus de formule de modulation** : les crêtes d'une porteuse modulée se calculent par « A × (1 + taux) » et « A × (1 − taux) ». Le rapport d'impédances du transformateur, retiré de la section 6, revient pour l'écouteur, expliqué en une ligne.
- **Un seul fil** : recevoir Radio Labo sur 1 MHz, puis comprendre pourquoi on n'entend rien dans un écouteur de téléphone et pourquoi la main fait fuir la station.
- **Lexique** : 10 mots de plus (onde radio, porteuse, modulation d'amplitude, taux de modulation, surmodulation, bandes latérales, sélectivité, prise, haute impédance, blindage). Le test « aucun mot avant sa leçon » couvre les sections 1 à 9.
- **Labos et schéma** de la section sans bleu, libellés en français courant.
- **Boss « La Porteuse »** : explications alignées sur le cours.
- **Progression gardée**, comme pour les sections précédentes.

## 4.59.0 (2026-12-10)

- **Niveau 1, section 8 réécrite pour un débutant complet** : les 8 leçons sur la fréquence deviennent 10, une idée neuve chacune. Le condensateur face à la fréquence (la réactance), la bobine face à la fréquence (et le mot « impédance »), le filtre passe-bas, loin de la coupure, le passe-haut et le condensateur de liaison, ce qui entoure un filtre, la résonance, la finesse du pic, le projet du circuit d'accord, et une leçon facultative sur résistance et réactance ensemble (8J).
- **Ni nombres complexes ni logarithmes** : les formules s'écrivent avec 6,28, la racine carrée est expliquée quand elle arrive, et la pente d'un filtre se résume à « dix fois plus haut, dix fois moins ». Les phaseurs, les pôles et Thévenin en alternatif quittent le parcours obligatoire.
- **Un seul fil** : nettoyer le son derrière le détecteur, réparer une radio sans graves, puis choisir une station avec la self de 240 µH et un condensateur variable de 30 à 365 pF.
- **Lexique** : 14 mots de plus (réactance, impédance, filtre, passe-bas, fréquence de coupure, octave, passe-haut, résonance, racine carrée, circuit bouchon, largeur de bande, facteur de qualité, condensateur variable, facteur de puissance). Le test « aucun mot avant sa leçon » couvre les sections 1 à 8.
- **Schémas et labos** de la section sans bleu, libellés en français courant ; le labo du circuit d'accord gagne un but « bas de la bande ».
- **Boss « La Réactance »** : les questions qui demandaient les phaseurs, les pôles ou le cosinus sont remplacées (facteur de qualité, règle du quart, liaison, plage d'accord), explications alignées sur le cours.
- **Progression gardée**, comme pour les sections précédentes.

## 4.58.0 (2026-12-10)

- **Niveau 1, section 7 réécrite pour un débutant complet** : les 3 leçons sur les bobines deviennent 8, une idée neuve chacune. La bobine et l'inertie du courant, l'inductance et le henry, la constante de temps L / R, la surtension de coupure, la diode de roue libre, ce qui fait l'inductance, le projet de la self d'antenne de 240 µH, et une leçon facultative sur les alimentations à découpage (7H).
- **Le miroir de la section 5** : la bobine s'apprend en échangeant « tension » et « courant ». La règle « montée du courant = U × t / L » remplace la dérivée, et le tableau des constantes de temps de la section 5 ressert tel quel.
- **Un seul fil** : la pièce qui manque pour choisir une station, le relais de la radio qui grille son composant de commande, puis la self d'antenne à bobiner soi-même.
- **Lexique** : 9 mots de plus (bobine, champ magnétique, inductance, henry, surtension, diode de roue libre, ferrite, alimentation à découpage…). Le test « aucun mot avant sa leçon » couvre les sections 1 à 7.
- **Schéma et labo de la bobine** sans bleu.
- **Boss « Le Bobineur »** : trois questions hors section remplacées (carré des spires, protection par résistance, énergie de la bobine), explications alignées sur le cours.
- **Progression gardée**, comme pour les sections précédentes.

## 4.57.0 (2026-12-10)

- **Niveau 1, section 6 réécrite pour un débutant complet** : les 6 leçons sur l'alimentation deviennent 12, une idée neuve chacune. Le transformateur, la diode et son sens, le seuil de 0,7 V, choisir sa diode, redresser avec une diode, le pont de diodes, le condensateur réservoir, le régulateur, la zener, les diodes qui aiguillent et protègent, le détecteur.
- **Un seul fil** : l'alimentation secteur de la radio se construit pièce par pièce, et chaque leçon part du défaut laissé par la précédente. L'ondulation se calcule avec la règle de la rampe de la section 5. La diode promise pour vider le condensateur de l'anti-ploc est là.
- **Plus rien en avance** : la résistance dynamique et le rapport d'impédances du transformateur quittent la section. Le point milieu, l'alimentation à deux tensions et le doubleur deviennent une leçon facultative (6L).
- **Lexique** : 21 mots de plus (transformateur, primaire, diode, anode, cathode, redresser, pont de diodes, ondulation, régulateur, zener, limiteur, enveloppe, détecteur…). Le test « aucun mot avant sa leçon » couvre les sections 1 à 6.
- **Boss « Le Clapet »** : trois questions hors section remplacées (rapport de spires, repérage de la cathode, détecteur), explications alignées sur le cours.
- **Progression gardée**, comme pour les sections précédentes.

## 4.56.0 (2026-12-10)

- **Niveau 1, section 5 réécrite pour un débutant complet** : les 6 leçons sur les condensateurs deviennent 13, une idée neuve chacune. Le réservoir de charges, la capacité et le farad, lire la valeur d'un condensateur, la rampe à courant constant, bloquer le continu (liaison, découplage, réserve), parallèle et série, les familles et le sens, la charge à travers une résistance, le tableau de la charge et de la décharge, le projet anti-ploc, les pointes, le lissage.
- **Ni dérivée ni exponentielle** : la rampe se calcule par « montée = I × t / C », la charge se lit dans un tableau (63 % à 1 τ, 90 % à 2,3 τ, 99 % à 5 τ). Les marquages des condensateurs, retirés de la section 3, ont maintenant leur leçon.
- **Pour aller plus loin** : fuite, résistance série et effet mémoire deviennent une leçon facultative (5M), qui n'est pas exigée pour valider la section.
- **Lexique** : 13 mots de plus (condensateur, capacité, farad, liaison, découplage, polarisé, joule, constante de temps…). Le test « aucun mot avant sa leçon » couvre les sections 1 à 5.
- **Schéma** du tableau des constantes de temps ; labos de la section sans bleu, labo des marquages en mode « résistances et condensateurs ».
- **Boss « La Charge lente »** : les questions se résolvent avec le tableau, sans logarithme ; trois questions hors section sont remplacées (marquage, liaison, fin de charge).
- **Progression gardée**, comme pour les sections précédentes.

## 4.55.0 (2026-12-10)

- **Niveau 1, section 4 réécrite pour un débutant complet** : les 5 leçons sur les signaux deviennent 11, une idée neuve chacune. Le signal et sa courbe, période et fréquence, la sinusoïde et son amplitude, la phase, la valeur efficace, le gain et les décibels, carrés et impulsions, triangles et bruit, les niveaux logiques, le générateur et l'oscilloscope, le multimètre.
- **Les décibels sans logarithme** : deux repères (× 2 = +6 dB, × 10 = +20 dB) et des additions. La sinusoïde n'a plus de formule : une balançoire, une crête, une période. Le multimètre s'explique par le pont chargé, sans Thévenin.
- **Plus rien en avance** : la pulsation, la réponse en fréquence, le temps de montée, les décibels absolus et la modulation attendent leur section.
- **3 nouveaux schémas** (la courbe d'un signal, la période, les repères des décibels) et des labos mis à jour : un but « période de 1 ms », la valeur efficace affichée seulement quand elle est connue, la moyenne des impulsions, et plus aucune trace bleue.
- **Lexique** : 35 mots de plus (signal, période, fréquence, hertz, sinusoïde, amplitude, phase, valeur efficace, gain, décibel, rapport cyclique, bruit, niveau logique, générateur, multimètre…). Le test « aucun mot avant sa leçon » couvre maintenant les sections 1 à 4.
- **Boss « L'Oscillateur fou »** : la question sur le temps de montée est remplacée par une question sur la phase.
- **Progression gardée**, comme pour les sections précédentes.

## 4.54.0 (2026-12-10)

- **Niveau 1, section 3 réécrite pour un débutant complet** : les 3 leçons de la façade deviennent 7, une idée neuve chacune. Les interrupteurs, la logique des contacts, le relais, la LED et sa résistance, potentiomètres et ajustables, les connecteurs, les marquages.
- **Plus rien en avance** : les marquages de condensateurs, les relais statiques, la diode de roue libre et les décibels attendent leur section. Le labo des marquages a un mode « résistances seules ».
- **Lexique** : 18 mots de plus (inverseur, poussoir, table de vérité, relais, LED, tension de seuil, ajustable, connecteur, polarité, CMS…). Le test « aucun mot avant sa leçon » couvre maintenant les sections 1 à 3.
- **Boss « Le Commutateur »** : cinq questions qui portaient sur des notions hors de la section (varicap, variomètre, Variac, relais statique, contacts argentés) sont remplacées par des questions sur la façade.
- **Progression gardée**, comme pour les sections 1 et 2. Les reprises successives sont maintenant décrites dans une seule liste (`REPRISES_1`).

## 4.53.0 (2026-12-10)

- **Le niveau 1 repart de zéro, sections 1 et 2** : les 11 premières leçons deviennent 20, avec une seule idée neuve par leçon et dans l'ordre où elle sert. Section 1 : le projet, la boucle fermée, la tension, le courant, les préfixes d'unités, la lecture d'un schéma. Section 2 : la résistance et la loi d'Ohm, la loi d'Ohm dans les trois sens, les vraies résistances, la puissance, la chaleur, la série, le parallèle, les nœuds et les mailles, le pont diviseur, le volume, la pile fatiguée, le projet de testeur.
- **Un même déroulé pour chaque leçon** : un rappel de ce qu'on sait déjà, un problème posé par la radio, une image de la vie courante, le mot exact, un exemple résolu pas à pas avant le premier calcul, un calcul qui ressemble à l'exemple, un labo, puis le bilan et la question que traite la leçon suivante.
- **Aucun mot avant sa leçon** : un lexique de 48 mots dit dans quelle leçon chacun est expliqué, et un test refuse toute leçon réécrite qui emploie un mot en avance. Le bouton **Lexique**, en haut de chaque leçon, rappelle les mots déjà vus.
- **4 nouveaux labos** : fermer la boucle pour allumer l'ampoule, empiler des piles de 1,5 V, déplacer l'ampèremètre avant et après l'ampoule, choisir le bon préfixe. 2 nouveaux schémas.
- **Pour aller plus loin** : la puissance maximale, la source de courant et Thévenin deviennent deux leçons facultatives en fin de section 2. Elles ne sont plus exigées pour valider la section, et le boss « Le Diviseur » ne les demande plus.
- **Progression gardée** : chaque nouvelle leçon hérite de la lecture et des étoiles de l'ancienne dont elle reprend le sujet, et une section déjà finie le reste.

## 4.52.0 (2026-12-10)

- **Collection du niveau 4** : 4 nouvelles cartes, le double AOP LM358, le TL071 à entrées JFET, le µA741 historique et le double AOP rail à rail MCP6002 (épique). Poser un AOP dans un schéma donne la carte de son modèle (changer de modèle dans la liste aussi), et le poser sur l'établi 3D donne la sienne.
- **Le studio vivant** dans la Collection : chaque module s'allume quand son boss est battu. Une fois le niveau 4 certifié, le pupitre vit : on ouvre le micro (le voyant « À l'antenne » s'allume), on pousse les faders micro et musique, on règle le gain, les graves et les aigus, et le VU-mètre suit le bus, avec un limiteur au-delà de +3 dB. La tonalité de test de 1 kHz s'entend dans le casque, à son volume.
- **Badges du niveau 4** : une nouvelle catégorie « Le studio de la radio » (modules installés, certification, voyant, ligne sans ronflement, dépannage, oscillateur), un badge par section, et les badges de leçons, quiz, schémas, établi, défis, boss et collection du niveau 4.
- **Statistiques** : un onglet Niveau 4 au profil.
- **Versus : 2 nouvelles familles ouvertes par les cartes AOP** : le voyant « À l'antenne » (un comparateur commandé par le bouton du micro ; aux rangs hauts, l'autre moitié du LM358 allume « micro coupé ») et le VU-mètre à deux LED (un potentiomètre de niveau, une échelle de seuils, deux comparateurs). Les AOP de la collection vont au bac, et le MCP6002 y reste comme leurre : il claque sur la pile 9 V.

## 4.51.0 (2026-12-10)

- **Un défi par module du studio** : trois nouvelles familles de questions, le voyant « À l'antenne » (règles d'or, seuil, hystérésis, résistance de LED), la ligne symétrique (mode commun, réjection, appariement, ampli d'instrumentation) et le correcteur de tonalité (coupure, pente, Sallen-Key, accentuation en dB). Les sept défis existants prennent le nom de leur module, et le défi éclair devient « Le studio éclair », avec les dix modules.
- **6 nouvelles missions de schéma** : le préampli à deux gains (un interrupteur change R1), la console à deux voies (sommateur puis inverseur, aucune voie ne gêne l'autre), le récepteur de ligne (ampli de différence qui rejette un décalage continu de plusieurs volts), le filtre anti-grondement (passe-haut actif), le préampli qui crache (dépannage : entrées échangées et Rf faussée) et la certification **« Assemble ton studio »** : sur la batterie, une masse virtuelle tenue par un AOP suiveur, le préampli du micro polarisé dessus, et la liaison vers un casque de 600 Ω, sans continu.
- **4 nouveaux montages sur l'établi 3D** : le bus de mixage autour de 4,5 V, le récepteur de ligne aux rapports appariés, le filtre anti-souffle (le générateur envoie la voix et un souffle aigu ; l'oscilloscope montre ce qui reste) et le VU-mètre à deux LED (deux comparateurs, une échelle de seuils).
- **Fil rouge** : toutes les missions et tous les montages du niveau 4 servent un module du studio, et le disent.
- **Parcours du niveau 4 par module**, comme les niveaux 1 à 3 : défi en tête de section, missions et montages du facile au difficile, une épreuve de module exigée avant le boss. Le studio complet ne s'ouvre qu'avec les dix boss battus, et il vaut certification.

## 4.50.0 (2026-12-10)

- **Niveau 4 refait, fil rouge « le studio de la radio »** : la radio se dote d'un petit studio pour parler à l'antenne, module par module, grâce aux amplificateurs opérationnels. Dix sections : l'AOP et le voyant « À l'antenne » (comparateur, règles d'or, hystérésis), préampli micro (non inverseur, inverseur, suiveur, liaisons), mélangeur (sommateur, dosage, soustracteur, sommateur pondéré), ligne symétrique (ampli de différence, réjection du mode commun, ampli d'instrumentation, choix de l'AOP), studio sur batterie (mi-tension, masse virtuelle, AOP pour une seule tension, alimentation stabilisée), ampli casque (courant de sortie, push-pull dans la boucle, vitesse de balayage, produit gain-bande), correcteur de tonalité (filtres actifs, Sallen-Key, graves et aigus, filtre de voix), VU-mètre et limiteur (redresseur de précision, détecteur de crête, échelle de comparateurs, zeners), oscillateur de test (intégrateur, trigger de Schmitt, relaxation, triangle-carré) et stabilité (décalage, marge de phase, charge capacitive, contrôle du studio).
- **40 leçons** interactives (4.1A à 4.10D) au format des niveaux 1 à 3, avec des exemples et des valeurs originales, 10 nouveaux mini-labos (voyant à hystérésis, gain, mélangeur, ligne symétrique, masse virtuelle, ampli casque, tonalité, VU-mètre, oscillateur, stabilité) et 10 nouveaux schémas.
- **Quiz** : 7 questions par section, et des générateurs de questions chiffrées pour les 10 sections.
- **Un boss par section** : les 9 boss existants sont rangés dans leur nouvelle section, et un nouveau arrive pour l'oscillateur de test (le Métronome : un générateur triangle-carré à deux AOP, et un métronome bicolore sur l'établi).
- Missions, montages et défis du niveau 4 rangés dans leur nouvelle section.
- Progression reprise : quiz réussis et boss battus suivent leur nouvelle section (COURS_V 47). Les anciennes fiches lues du niveau 4 ne comptent plus, puisque le cours est neuf.
- Les schémas des AOP n'utilisent plus de bleu.

## 4.49.0 (2026-12-10)

- **Collection du niveau 3** : 4 nouvelles cartes, le MOSFET 2N7000, le JFET J113, le MOSFET canal P BS250 et le MOSFET de puissance IRLZ44N (épique). Chacune sert dans les schémas (les MOSFET de puissance arrivent quand le schéma commande une lampe, un moteur ou une bobine), sur l'établi 3D et en versus.
- **IRLZ44N sur l'établi** : boîtier TO-220 avec son vrai brochage (grille, drain, source), qui tient des ampères là où un 2N7000 grille au-delà de 200 mA. Le message de pièce détruite dit pourquoi (courant ou puissance).
- **La radio nomade vivante** dans la Collection : chaque module s'allume quand son boss est battu ; on bascule marche et veille, on règle l'éclairage du cadran (MLI), on change de source, on tourne l'accord motorisé, on branche le chargeur, et la jauge donne la consommation et l'autonomie de la batterie de 2 000 mAh.
- **Badges du niveau 3** : une nouvelle catégorie « Radio nomade » (modules installés, veille, dépannage, moteur, certification), un badge par section, et les badges de leçons, quiz, schémas, établi, défis, boss et collection du niveau 3.
- **Statistiques** : un onglet Niveau 3 au profil.
- **Versus : 4 nouvelles familles ouvertes par les cartes FET** : marche / veille (un interrupteur qui n'attaque qu'une grille, puis un second 2N7000 qui inverse le premier aux rangs hauts), interrupteur général côté + (BS250), voyant qui ne faiblit pas (J113 en source de courant, plage trop serrée pour une simple résistance entre 9,6 et 7,5 V) et moteur d'accord (IRLZ44N ; un 2N7000 grille). Les cartes mettent leurs transistors au bac.

## 4.48.0 (2026-12-10)

- **Épreuves du niveau 3 autour de la radio nomade** : chaque section a son défi, ses missions de schéma et ses montages 3D, et une épreuve de module exigée avant le boss.
- **Défis** : un défi par module (10 au lieu de 6), dont 4 familles nouvelles : antenne active, sélecteur de source, interrupteur général, marche et veille. Le défi éclair mélange les dix.
- **6 nouvelles missions de schéma** : le préampli au repos, le sélecteur antenne / entrée auxiliaire (deux MOSFET et un inverseur), l'interrupteur général commandé (MOSFET P piloté par un petit MOSFET N), la veille à deux conditions (porte NAND CMOS), la radio qui ne s'allume plus (dépannage), et la certification « Assemble ta radio nomade » (protection contre la batterie inversée, interrupteur général, voyant à JFET).
- **4 nouveaux montages 3D** : le préampli d'antenne au repos, l'interrupteur analogique, le relais du moteur d'accord, le courant de charge constant.
- **Fil rouge** : les missions et montages existants du niveau 3 sont réécrits autour de la radio nomade.
- **Parcours** : le niveau 3 suit le plan par module. La certification ouvre quand les dix boss sont battus (un boss = un module de la radio nomade installé).

## 4.47.0 (2026-12-10)

- **Niveau 3 refait, fil rouge « la radio nomade »** : la radio quitte la prise et passe sur batterie 12 V, module par module, grâce aux transistors à effet de champ. Dix sections : démarrer avec les FET, antenne active (suiveur JFET), voyant de station (source de courant JFET), préampli d'antenne (source commune), sélecteur de source (interrupteur analogique, FET en résistance variable), éclairage du cadran (côté bas, MLI), interrupteur général (côté haut, protection contre l'inversion), marche/veille (CMOS), accord motorisé (pilotage de grille, pont en H) et chargeur (MOSFET linéaire, aire de sécurité, contrôle).
- **40 leçons** interactives (3.1A à 3.10D) au format des niveaux 1 et 2, avec des exemples et des valeurs originales, 9 nouveaux mini-labos (loi du FET, suiveur JFET, source de courant, source commune, FET en résistance, MLI, CMOS, pont en H, chargeur) et 14 nouveaux schémas.
- **Quiz** : 7 questions par section, plus des générateurs de questions chiffrées pour les 10 sections.
- **Un boss par section** : les 6 boss existants sont rangés dans leur nouvelle section, et 4 nouveaux arrivent (l'Écho, la Pente, le Cadran, le Frein), chacun avec son quiz, son schéma et son montage 3D.
- Missions et montages du niveau 3 rangés dans leur nouvelle section.
- Progression reprise : quiz réussis et boss battus suivent leur nouvelle section (COURS_V 46). Les anciennes fiches lues du niveau 3 ne comptent plus, puisque le cours est neuf.
## 4.46.0 (2026-12-10)

- **Versus : les 6 derniers composants entrent en jeu** (condensateur, bobine, GBF, oscilloscope, écouteur, haut-parleur 8 Ω), avec 5 nouvelles familles de sujets ouvertes par les cartes de la collection : écoute filtrée (filtre RC passe-bas ou passe-haut devant l'écouteur, le GBF joue deux sons à la fois), accord d'une station (bobine et condensateur en parallèle), liaison du haut-parleur (condensateur qui bloque le continu d'un ampli ; à l'envers, il claque), voyant sur transformateur (redresser et lisser pour une LED qui ne scintille pas), minuterie de couloir (la LED reste allumée quelques secondes après l'ouverture de l'interrupteur).
- **Correction dans le temps** : la fiche fait tourner le montage pas à pas et mesure ce qu'une correction à l'arrêt ne voit pas : tension crête à crête aux bornes de l'écouteur, du haut-parleur ou de la bobine à une fréquence donnée, courant continu, courant minimal sur une période, durée d'allumage. Les seuils viennent du corrigé, avec de la marge : toute façon juste de câbler passe.
- Quand la carte Oscilloscope est débloquée, il faut aussi montrer le signal à l'écran (sonde et pince aux bornes de la pièce). En versus, l'oscilloscope est posé devant, à droite du bac, pour ne plus être caché par l'adversaire.
- **Registre de gabarits** : chaque famille de sujets est un objet (nom, prime, poids selon les cartes et le rang, tirage). En ajouter une, c'est écrire son tirage et l'inscrire dans `engine/gabarits/index.ts` ; les tests essaient automatiquement chaque gabarit inscrit, du Cuivre à la Légende.
- Les sujets « signaux » ont leur propre bac (condensateurs de 22 nF à 1000 µF, bobines de 1, 10 et 100 mH, écouteurs 2 kΩ et 32 Ω, haut-parleur 8 Ω). Pas d'épreuve de mesure au multimètre sur ces sujets ; le dépannage marche.
- **Les 29 cartes des niveaux 1 et 2 servent toutes en versus.** Les 3 dernières arrivent : le BD140 (la ventilation commandée côté + par un PNP de puissance), le potentiomètre (variateur de veilleuse : la fiche essaie les deux butées, à fond la LED ne doit pas griller), la diode Schottky (boîtier protégé contre la pile branchée à l'envers : sans elle, l'électrolytique de découplage claque).
- **Bac de l'établi lisible même plein** : au-delà de 10 sortes de pièces, elles se rangent en rangées sur toute la largeur, avec un pas fixe ; plus aucune étiquette ne se chevauche, même avec toutes les cartes débloquées. Le tapis est agrandi vers l'avant pour porter tout le bac.
- Mode test : `/versus?famille=accord` force la famille du sujet.

## 4.45.0 (2026-12-10)

- **Tous les composants des niveaux 1 et 2 sur l'établi 3D** : interrupteur et inverseur à glissière (on les bascule mains libres), ampoule 6 V ou 9 V (elle brille selon la tension et claque 40 % au-delà), petit moteur dont l'hélice tourne dans le sens du courant. Le générateur « Transfo » des redresseurs est maintenant dessiné en vrai transformateur, et sa carte se gagne en le mettant sous tension.
- **4 nouveaux montages 3D** : la lampe frontale (1.1), ventilateur ou lumière avec un inverseur (1.1), le va-et-vient du couloir (1.3), et le ventilateur du radiateur commandé par un BD139 avec sa diode de roue libre (2.2).
- **Versus : 4 nouvelles familles de sujets**, ouvertes par les cartes de la collection. Baie technique (interrupteur ou inverseur, ampoule, moteur), voyants régulés (diode zener), interrupteur crépusculaire (photorésistance avec BC547 ou BC557, veilleuse à deux transistors aux rangs hauts), ventilation commandée (BD139 et moteur ; un BC547 grille). Le bac du versus propose les transistors débloqués.
- La correction des challenges sait observer les ampoules et les moteurs, et essayer chaque situation interrupteur au repos puis basculé.

## 4.44.0 (2026-12-10)

- **Collection du niveau 2** : 5 nouvelles cartes (BC547, BC557, BD139, BD140, haut-parleur 8 Ω) avec leur brochage, leurs limites et leur rôle dans l'ampli. Elles se gagnent en posant la pièce sur l'établi ou dans un schéma (un NPN annoncé BD139 donne aussi la carte BD139). La page range les cartes par niveau.
- **Ampli vivant** dans la Collection : il se monte module par module, un par boss du niveau 2 battu. Une fois certifié, on y branche la radio : le haut-parleur bat au rythme du son et le vumètre bouge. La sourdine coupe sans « ploc », et couper la boucle de contre-réaction fait entendre la distorsion de croisement.
- **28 badges du niveau 2** : fil rouge de l'ampli (premier étage, moitié, tous les étages, certification, « Ça sonne ! », réparation), un badge par section bouclée, et des badges de cours, schémas, établi, défis, boss et collection.
- **Statistiques par niveau** dans le profil (onglets Niveau 1 et Niveau 2).

## 4.43.0 (2026-12-10)

- **Épreuves du niveau 2 autour de l'ampli** : chaque section a ses défis, ses missions de schéma et ses montages 3D, et une épreuve de module exigée avant le boss.
- **Défis** : textes réécrits autour de l'ampli, 4 familles nouvelles (paire différentielle, push-pull, alimentation régulée, dépannage). VBE pris à 0,65 V partout.
- **9 nouvelles missions de schéma** : sourdine PNP, anti-ploc (relais retardé), tampon d'entrée, paire différentielle (repos puis gain), contre-réaction collecteur-base, limitation de courant, dépannage d'un préampli fautif, et la certification « Assemble ton ampli » (préampli BC547 + push-pull BD139/BD140 + haut-parleur 8 Ω).
- **Établi 3D** : vrais boîtiers BC547, BC557, BD139 et BD140 avec leur brochage (le BD en TO-126 avec semelle), haut-parleur 8 Ω, générateur qui se branche sur un trou pendant que la pile alimente le montage.
- **10 nouveaux montages 3D** : brochage, sourdine, relais anti-ploc, tampon avec potentiomètre de volume, préampli, paire différentielle, étage de sortie sur haut-parleur, boucle de contre-réaction, régulateur zener + BD139 sous ondulation, et une plaque en panne à réparer.
- **Parcours** : le niveau 2 suit le plan par module. La certification ouvre quand les dix boss sont battus (un boss = un module de l'ampli installé).

## 4.42.0 (2026-12-10)

- **Niveau 2 refait, fil rouge « l'ampli de la radio »** : construire, module par module, l'ampli à transistors qui fait sonner la radio du niveau 1 dans un haut-parleur de 8 Ω. Dix sections, une par module : démarrer, interrupteur (sourdine et anti-ploc), suiveur (tampon d'entrée), sources et miroirs de courant, étage de gain (préampli), différentiel (entrée), push-pull (sortie), contre-réaction, alimentation régulée, contrôle et dépannage.
- **42 leçons** interactives (2.1A à 2.10D) au format du niveau 1, avec des exemples et des valeurs originales, 9 nouveaux mini-labos (régimes, interrupteur, suiveur, source de courant, émetteur commun, paire différentielle, push-pull, boucle, régulateur) et 7 nouveaux schémas.
- **Quiz** : 7 questions par section, plus des générateurs de questions chiffrées.
- **Un boss par section** : les 6 boss existants sont rangés dans leur nouvelle section, et 4 nouveaux arrivent (le Doseur, le Tampon, la Balance, le Diagnostiqueur), chacun avec son quiz, son schéma et son montage 3D.
- Progression reprise : quiz réussis et boss battus suivent leur nouvelle section (COURS_V 45). Les anciennes fiches lues du niveau 2 ne comptent plus, puisque le cours est neuf.

## 4.41.0 (2026-12-10)

- **Trois nouvelles épreuves en versus**, tirées au hasard avec le câblage. Plus le rang monte, plus elles reviennent souvent :
  - **Dépannage** : la plaque est livrée câblée avec 1 à 3 pannes (LED à l'envers, mauvaise résistance, fil de retour manquant). Il faut les trouver et les réparer sans tout recâbler. À partir du Platine, le nombre de pannes n'est plus annoncé. Mettre sous tension avant d'avoir réparé peut griller une LED.
  - **Mesure** : le montage marche. Il faut faire 2 à 4 relevés au multimètre (tension aux bornes d'une résistance, courant d'une branche à l'ampèremètre, valeur d'une résistance à l'ohmmètre hors tension), puis rendre la plaque en état de marche. Un relevé validé reste acquis.
  - **Optimisation** : le prototype allume tout, mais une résistance par LED vide la pile et dépasse le budget. Il faut le refaire en tenant le cahier des charges avec un nombre maximal de composants.
- Le bot joue chaque épreuve : il cherche puis répare les pannes, fait ses relevés ou démonte puis recâble. Sa barre affiche ses réparations, ses relevés ou ses pièces.
- L'écran « Adversaire trouvé » annonce l'épreuve. En mode test, `/versus?epreuve=depannage` (ou `mesure`, `optimisation`, `cablage`) force l'épreuve.

## 4.40.0 (2026-12-10)

- **Versus refondu, rang classé** : plus de choix de bot ni de page dédiée. La tuile « Contre un bot » de l'accueil ouvre directement une recherche d'adversaire animée (ondes hexagonales, trace d'oscilloscope, adversaires qui défilent), puis l'écran « Adversaire trouvé » : les deux personnages face à face, leurs rangs, le sujet et l'enjeu en points. Entrée lance le match.
- **Bots générés** : nom, surnom, tenue, silhouette et poste tirés au hasard dans le catalogue de la boutique ; plus le rang est haut, plus les articles sont rares. Le bot est classé près de toi.
- **Rang** : 7 paliers (Cuivre, Bronze, Argent, Or, Platine, Diamant, Légende), 3 divisions de 100 pts chacun. Une victoire rapporte de 34 pts (Cuivre) à 22 pts (Légende), une défaite coûte de 8 à 42 pts. Bonus de série à partir de 3 victoires d'affilée. Quitter un match lancé, ou fermer la page, compte comme une défaite. Promotion et rétrogradation affichées en fin de match.
- **Difficulté liée au rang** : le bot va plus vite et se trompe moins ; les sujets grossissent (jusqu'à 8 voyants, guirlandes de 3 LED, alarme à 4 LED rouges), les plages de courant et le budget se resserrent, et une nouvelle famille arrive à partir de l'Argent : le **pupitre de régie** (voyants indépendants avec leur propre plage, et bandeaux en série). Un sujet déjà joué parmi les 40 derniers n'est jamais retiré.
- Le rang s'affiche sur l'accueil (tuile et bandeau), sur le profil et sur le mur des certificats de l'établi 3D (le tien et celui du bot).
- Badges versus : « Médaille d'or » (palier Or) et « Diamant brut » (palier Diamant) remplacent « Plus rapide que Marc » et « Tout l'atelier y est passé » (déjà gagnés : conservés), et trois nouveaux : Argent, Légende, 5 victoires d'affilée.

## 4.39.0 (2026-12-10)

- **Plus aucune coupe ni barbe de fantaisie : tout est en mèches.** 51 coupes (dont 25 nouvelles : courte classique, mèche rebelle, coupe au bol, sauvage, carrés frangé, plongeant, bombé, bouclé, ondulé, asymétrique, à frange épaisse, long frangé, frange droite, ondulée sur le côté, mi-longues volumineuse et ondulée, courte ondulée, longue dégradée, longue à frange, coiffée en arrière, rétro tressée, années 80, crinière, catogan, longue lisse) et 16 barbes, toutes à la couleur choisie.
- Les anciennes coupes de fantaisie deviennent de vraies coiffures du même esprit (chignon, chignon tressé, bouclée, tresses plaquées, en pointes, chignon et nattes, banane rétro, macarons afro, longue effilée) ; les barbes sculptées deviennent des barbes en mèches (bouc, barbe courte, collier, mousquetaire, moustache fine, guidon, barbe hirsute, pointue, taillée), plus « Barbe et guidon » et « Barbe hirsute et moustache ». Les achats déjà faits sont conservés.
- Textures des mèches en 512 px et modèles trop lourds écartés : chaque coiffure reste un petit fichier chargé à la demande.
- Crédits : packs CC0 et CC-BY de la communauté MakeHuman, auteurs cités dans `public/models/CREDITS.md`.

## 4.38.0 (2026-12-10)

- **Toutes les coupes possibles passent en mèches** : 17 coupes sur 26 sont faites de vraies mèches texturées (coiffures MakeHuman et packs communautaires CC0), à la couleur choisie : courte, raie, dégradé, en brosse, longue, longue ondulée (mèches en bataille), queue de cheval, queue haute, afro, carré, frange, mi-longue, hérisson, mulet et tresse (crête tressée et longue natte). Les coupes de fantaisie sans équivalent libre (chignons, couettes, macarons, banane, bouclée, iroquoise, électrisée, dreadlocks) et le crâne rasé gardent leur forme sculptée.
- **Barbes en mèches** : grande barbe et barbe de viking en vraies mèches (pack Viking CC0), moustache en mèches. La moustache sculptée disparaît quand une barbe en mèches la remplace.
- **Chargement à la demande** : chaque coiffure, barbe ou paire de sourcils est un petit fichier (`public/models/meches/`, 20 à 700 Ko) chargé seulement quand on la porte ; le modèle de base revient à 3,3 Mo.
- Crédits : tous les assets MakeHuman utilisés sont sous licence CC0.

## 4.37.0 (2026-12-10)

- **Quiz du chapitre en plein écran** : le quiz de fin de chapitre suit maintenant le format des leçons. Un écran d'accueil rappelle la règle (une réponse par question, sans-faute exigé), puis une question par écran, sans défilement, avec la barre de progression en haut (vert juste, rouge faux), le compteur d'erreurs de l'essai et « Question suivante » en bas. L'écran de fin donne le score en grand, rappelle les questions ratées avec leur bonne réponse, et propose un nouvel essai ou l'étape suivante. Clavier : 1 à 4 (ou A à D) pour répondre, Entrée ou → pour continuer, Échap pour fermer.

## 4.36.0 (2026-12-09)

- **Cheveux en mèches** : les coupes courte, raie, dégradé, en brosse, longue, ondulée, queue de cheval, queue haute et afro sont faites de vraies mèches texturées (coiffures MakeHuman), à la couleur choisie en boutique. Elles se recalent sur la tête réglée dans l'éditeur (largeur, hauteur, forme). Les autres coupes gardent leur forme sculptée.
- **Sourcils poil à poil**, qui suivent les curseurs de hauteur et d'angle.
- **Barbes en brins** : au-dessus de la barbe taillée dans le visage, des couches de brins de plus en plus clairsemées lui donnent du volume et un contour en poils.

## 4.35.0 (2026-12-09)

- **Éditeur de personnage** (`/personnage`) : à la création du profil, on règle son personnage de la tête aux pieds avec des curseurs, sans jamais parler de genre. Visage (largeur, hauteur et forme de la tête, mâchoire, menton, yeux, sourcils, nez, bouche, lèvres, oreilles, cou), corps (silhouette « en sablier » à « en V », corpulence, musculature, taille, carrure, épaules, torse, pectoraux, poitrine, tour de taille, hanches, jambes, pieds) et style (teinte de peau, coupe, couleur des cheveux et des yeux). Chacun féminise ou masculinise son personnage à son gré. Boutons « Au hasard » et « Tout au milieu », double-clic pour remettre un curseur au centre. L'éditeur se rouvre à tout moment depuis le profil ou la boutique.
- **Un seul modèle qui se déforme** : `perso.glb` porte 31 réglages (cibles MakeHuman, domaine public) mélangés en continu. Le squelette, le gabarit, les vêtements taillés dans le corps, les chaussures et les cosmétiques suivent chaque réglage.
- Le choix « Silhouette » masculine/féminine disparaît du profil et de la boutique. Inès et Marc, en versus, ont leurs propres réglages.
- Accueil : le message de bienvenue reste sur une ligne et ne touche plus le personnage 3D ; avec un long pseudo, sa police rétrécit. La main posée sur la hanche du personnage allongé repose sur le haut de la hanche, entière, sans traverser le corps, quelle que soit la silhouette. Allongé, il croise les jambes (la jambe du dessus passe devant, chevilles croisées) ; les chaussures suivent désormais les os des pieds.

## 4.34.0 (2026-12-09)

- **Jupes refaites** : la jupe est taillée sur le bassin du personnage. Elle tombe des hanches et des fesses comme un tissu, suit le corps quand il se penche sur la table et ne se fait plus traverser.
- **Carrure masculine plus nuancée** : épaules et pectoraux moins prononcés, la silhouette reste nettement masculine.
- **Mains sur la table** : les mains se posent à plat, paume vers le plateau, sans jamais passer dessous. La main qui câble pointe vers la pièce, paume tournée vers soi. Les gestes suivent un ressort amorti (accélération puis ralenti, sans à-coup) et le geste de câblage a un rythme lent et irrégulier, plus humain.

## 4.33.0 (2026-12-09)

- Boutique en plein écran : tout tient dans la fenêtre, seule la grille d'articles défile. Cartes plus compactes (6 par ligne), titre posé sur l'aperçu, bourse en bandeau.
- Aperçu plus large : on voit le personnage en entier, sans l'étiquette de nom.
- Personnage plus humain : tête sculptée (mâchoire et menton), yeux en amande avec paupières et cils, sourcils effilés, vrai nez, lèvres, oreilles dessinées ; bras galbés, mains avec doigts et pouce, cuisses et mollets, bassin et chaussures arrondis. Gants, moustaches et grande barbe refaits pour suivre ces formes.
- **Vrai modèle humain** : le personnage est maintenant un maillage réaliste articulé (MakeHuman, domaine public) avec un squelette animé (buste, tête, bras, mâchoire, coins de la bouche, sourcils). Les vêtements de base (haut, col, manches, pantalon, gants, vestes, rayures, tablier) sont taillés dans le corps lui-même et suivent ses mouvements ; chaussures, coiffures, couvre-chefs, lunettes, barbes et accessoires sont recalés sur ses vraies mesures. Les iris prennent la couleur choisie. Le personnage en primitives reste en secours le temps du chargement.
- **Deux silhouettes** : masculine (épaules larges, carrure en V) ou féminine (taille marquée, hanches, poitrine). Elle se choisit à l'inscription et se change à tout moment dans le profil ou dans la boutique (« Silhouette », gratuite). Chaque silhouette a son propre corps et son propre gabarit ; vêtements et cosmétiques se recalent dessus. Sur la silhouette féminine, le tissu tombe de la poitrine au lieu d'en suivre le pli. Inès, en versus, a la silhouette féminine.
- **Barbes refaites** : elles sont taillées dans la peau du visage, comme un vêtement, et suivent la mâchoire, le menton et le dessous de la mâchoire jusqu'au pli du cou. Le contour est net et se fond dans la peau, les lèvres restent dégagées, et la barbe suit la bouche quand elle s'ouvre.
- **Compagnons d'épaule retirés** de la boutique et du personnage.
- 120 nouveaux cosmétiques (477 articles) dans chaque catégorie : coupes hérisson, chignon bas, queue haute, longue ondulée ; expressions rieur, bisou, boudeur ; barbiche et rouflaquettes ; nouvelles couleurs de cheveux et d'yeux, hauts, bas, ceintures, chaussures, gants, couvre-chefs, lunettes, boucles, cou, poitrine, poignet, dos, effets, plaques, tapis et tables.

## 4.32.0

- **Personnage refait** : un buste galbé avec de vraies épaules, un cou, une tête ovale, des yeux avec iris, pupille et reflet. Le modèle est construit sur un gabarit qui sert de repère à chaque cosmétique : tout se pose sur la surface du corps au lieu de le traverser.
- **Plus de cheveux sur les yeux** : la ligne des cheveux reste au-dessus des sourcils pour les 22 coupes, avec ou sans couvre-chef. Les couvre-chefs épousent le crâne et la chevelure, les bandeaux et casques audio passent par-dessus une coupe afro, les branches de lunettes suivent les tempes jusqu'aux oreilles.
- **Accessoires visibles** : écharpe, nœud, médaille, casque autour du cou sont posés sur le col et la poitrine (ils étaient enfouis dans le buste). Les vestes, blouses et gilets sont ouverts sur le devant avec le haut de dessous visible.
- **10 nouvelles catégories** : Yeux (couleur, dont des regards lumineux), Expression, Détail du visage (taches de rousseur, éclair peint, code couleur 1 kΩ…), Gants (isolants classe 0, soudeur, nitrile…), Oreilles (LED et résistances pendantes, crayon, oreillette…), Poitrine (titre d'habilitation B2V, tournevis testeur, porte-badge…), Poignet (bracelet antistatique, montre connectée…), Dos (sac, enrouleur, pile 9 V géante, cape, bobine Tesla qui crépite, ailes de circuit imprimé), Compagnon sur l'épaule (résistance, condensateur, LED, ampoule, transistor, robot, mini-drone) et Effet (lucioles, étincelles, halo, orbite d'électrons, Ω flottant, éclairs, champ magnétique). Les effets et compagnons sont animés.
- **Environ 190 nouveaux articles** (357 au total) : nouvelles coupes (raie, carré, couettes, banane, macarons, tresse, mulet, dreadlocks), barbes (trois jours, viking…), hauts (polo, marinière, col roulé, sweat zippé, carreaux, vestes, doudounes, tablier de soudeur, maillot Ohmnia), jupes, couvre-chefs (bob, béret, lampe frontale, masque de soudeur relevé, antennes, casquette à hélice, haut-de-forme…), lunettes (aviateur, visière, lunettes à LED…).
- **Boutique en 4 rayons** : Visage, Tenue, Accessoires et Poste de travail. Chaque vignette cadre la zone de l'article (tête, buste, dos, épaule, main, poignet, corps entier) et l'aperçu 3D passe dans le dos pour les sacs et capes.
- Les adversaires du versus portent eux aussi quelques nouveautés.
- Un test passe chaque cosmétique en revue : il doit se dessiner, rester visible hors du corps, et aucune coupe ni aucun couvre-chef ne doit passer devant les yeux (chaque coupe essayée avec chaque couvre-chef).

## 4.31.2

- **Plus de tableau 3D sur pied** : le tableau blanc vit dans l'aperçu « Mon tableau » en haut à gauche, visible dans toutes les vues (aussi « Mon poste »). Un clic l'ouvre en grand.

## 4.31.1

- **Tableau blanc à main levée** : plus de symboles de composants, le tableau reste un « Paint » à la main (feutre, texte, gomme). Les symboles déjà posés disparaissent.
- L'aperçu du tableau n'apparaît plus en vue « Mon poste ».

## 4.31.0

- **Tableau blanc dans l'établi 3D** : un tableau sur pied se trouve à côté de toi (visible en vue « Mon poste »). Clique-le pour écrire dessus en grand. Tu peux dessiner au feutre (noir, rouge, vert, orange, 3 épaisseurs), écrire du texte et poser des symboles (résistance, LED, diode, pile, condensateur, interrupteur, transistor NPN, masse ; R pour les pivoter). La gomme efface un trait entier. Tu peux aussi annuler ou rétablir (Ctrl+Z, Ctrl+Y) et tout effacer.
- **Tes notes sous les yeux pendant le câblage** : un aperçu du tableau reste en haut à gauche. La vue de la plaque se décale pour qu'il ne cache rien. L'aperçu a 3 tailles et peut se masquer. Un clic dessus rouvre le tableau.
- Les notes sont gardées pour chaque montage, dans ton navigateur, et réapparaissent quand tu y reviens.
- Le compteur d'images/s (Maj + F) passe en bas à gauche.

## 4.30.0

- **Versus plus fluide** : l'incrustation de l'adversaire (en haut à droite) est redessinée environ 20 fois par seconde au lieu de chaque image, à la même définition que l'écran. Elle reste nette.
- **Objets soudés** : chaque objet du bac, chaque pièce posée sur la plaque et le poste adverse (table, tapis, plaque, mur) ne forment plus qu'un seul bloc à dessiner. Les boîtes de clic invisibles ne sont plus dessinées. En moyenne, environ 180 appels de dessin par image au lieu d'environ 450.
- L'adversaire est animé à 30 images/s quand on le regarde en grand, au rythme de l'incrustation sinon.

## 4.29.0

- **Le maximum d'images par seconde** : l'établi et le versus n'ont plus d'ombres portées ni de reflets. Les matières des composants sont plus simples : elles restent colorées et éclairées, sans calcul de reflets métalliques. La définition reste pleine, et les textes restent nets. Les paliers automatiques de la v4.28 disparaissent : tout est léger d'office.
- **Fin des décors** : les décors de salle quittent la boutique et le jeu. Le mur du fond est sobre, avec un liseré jaune, et ne porte plus que le tableau des certificats, badges et étoiles. La plaque, le tapis et la table restent personnalisables. Le badge « Mon atelier » compte maintenant ces trois-là.
- Le compteur (Maj + F) affiche seulement les images/s.

## 4.28.1

- **Accueil sans gel au chargement** : le personnage 3D se monte quand le navigateur est libre, compile ses shaders en tâche de fond, puis apparaît en fondu. Il n'a plus de carte d'environnement à calculer : la lumière d'ambiance la remplace. La plus longue tâche bloquante du chargement passe d'environ 1,8 s à moins de 0,3 s (mesure en rendu logiciel).

## 4.28.0

- **Les textes d'abord** : l'établi garde toujours la pleine définition de l'écran. Quand l'image rame, il retire des détails, dans cet ordre : les ombres portées, puis les reflets des matières (la lumière d'ambiance compense), puis les objets du décor. Le mur des trophées et tous les textes restent. Il remet chaque détail dès que c'est fluide.
- **Écritures plus nettes** : l'écran du multimètre et la fiche de contrôle passent en double définition, avec un filtrage maximal vu de biais. Les étiquettes des bacs (valeurs des résistances, zeners, CTN…) ont toutes la même hauteur de lettres. Avant, les valeurs longues (« 1,5kΩ ») rapetissaient et se mangeaient entre voisines.
- Le compteur (Maj + F) indique ce qui est allumé : ombres, reflets, décor.

## 4.27.0

- **Établi 3D et versus plus fluides** :
  - Résolution adaptative : chaque seconde, l'établi mesure sa cadence. En dessous de 50 images/s, il baisse la définition du rendu, jusqu'à 50 %. Il la remonte quand tout est fluide. Au plus bas, il coupe aussi les ombres portées.
  - Les ombres sont calculées une seule fois par image, avec un filtrage plus léger. Avant, l'incrustation de l'adversaire les recalculait une deuxième fois.
  - Les LED allumées n'ajoutent plus de vraie lumière : un halo et une tache de lumière sur la plaque la remplacent. Chaque lumière ajoutée ou retirée forçait la recompilation de tous les shaders, d'où un gel à chaque LED allumée ou grillée, surtout en versus. Les éclairs des LED grillées réutilisent deux lumières fixes.
- **Compteur d'images par seconde** : Maj + F l'affiche ou le masque sur l'établi, avec la définition du rendu en cours.

## 4.26.0

- **Correction boutique** : les pantalons, ceintures et chaussures s'équipent enfin. L'équipement les rangeait par erreur dans le poste de travail. Un test vérifie maintenant chaque emplacement.
- **Mur des trophées** (versus, établi, boutique) : un cadre par niveau, de 1 à 15. Le certificat obtenu y est affiché, sinon un cadre vide avec un « ? », comme pour les badges. Les étoiles s'affichent « gagnées / toutes les étoiles de la plateforme ».
- **Accueil** : le personnage est couché sur le bord des cartes, en léger surplomb. Il projette son ombre sur les cartes.

## 4.25.0

- **Plus de tablier ni de badge** : les trois tabliers quittent la boutique, et le badge jaune n'est plus épinglé sur la poitrine. Un tablier déjà équipé est remplacé par « Rien ». Lucas et Marc n'en portent plus non plus.
- **Accueil** : ton personnage est allongé sur le côté, à droite du titre, au-dessus des cartes du Parcours. Il est accoudé au sol, la tête dans la main, l'autre main sur la hanche. Il te regarde et suit la souris des yeux.

## 4.24.0

- **Bas du corps dans la boutique** : 22 pantalons (droit, cargo, short, survêtement, salopette, combinaison), 13 ceintures (cuir, sangle, cloutée, porte-outils, harnais, boucle de champion) et 15 paires de chaussures (baskets, sécurité, montantes, bottes, ville). Les vignettes cadrent les jambes, la taille ou les pieds. Lucas, Inès et Marc ont aussi leur tenue complète.
- **Aperçu de la boutique** : le mur de tes certificats, badges et étoiles est accroché derrière ton personnage. Pour un pantalon, une ceinture ou des chaussures, la table s'efface et l'aperçu montre le personnage en pied.
- **Accueil** : le personnage est affiché entier, de la tête aux pieds, debout sur le coin des cartes.
- **Corrections 3D** : le tablier n'est plus une bande noire posée de profil, il couvre bien le devant. Le badge est plaqué dessus. Les bras ne s'étirent plus pour atteindre le bout de la plaque : le personnage se penche davantage.

## 4.23.0

- **Personnage refait de la tête aux pieds** : il a maintenant des jambes et des chaussures et se tient debout derrière la table. Avant, il était assis sur un tabouret, le buste pris dans la table. Il se penche pour atteindre la plaque. Le changement vaut pour l'établi, le versus, la boutique et l'accueil.
- **Versus, le mur d'en face** : derrière l'adversaire, on voit son décor, avec ses certificats, ses badges et son total d'étoiles. Lucas, Inès et Marc ont chacun leur palmarès. Ton propre mur passe derrière toi, et la vue « Mon poste » le montre.
- **Ton mur affiche tes étoiles** : le total de tes étoiles et ton nom s'ajoutent à tes certificats et tes badges.
- **Décors adaptés au mur des trophées** : étagères, outils, néons, tuyaux, transformateurs et arc électrique sont rangés sur les côtés et au-dessus. Le panneau n'est plus caché, et le décor l'encadre.

## 4.22.0

- **Ton décor en versus** : la salle du match est fermée par ton décor de fond, derrière l'adversaire et face à toi. Avant, il était masqué.
- **Mur des trophées** : sur le décor du fond (établi, vue « Mon poste », versus), un panneau expose tes certificats de niveau obtenus (niveau 1, 2… N, avec la date) et tous les badges : en or ceux que tu as gagnés, en gris ceux qui restent.
- **Mode test gonflé** : il débloque et termine tout. Tu as les cours, les leçons, les missions, les défis, les montages, les boss et les challenges à 3 étoiles, les certificats de tous les niveaux, tous les badges, toute la collection et tous les articles de la boutique. Tu as aussi 1 000 000 de crédits, beaucoup d'XP et des statistiques bien remplies. Rien n'est enregistré : en quittant le mode test, ta vraie progression revient.

## 4.21.0

- **Regard du personnage corrigé** : à l'accueil, il tourne maintenant la tête du côté de la souris (il était inversé).
- **Ton poste dans l'établi 3D** : un bouton « Mon poste » montre ton personnage assis à ton établi, avec sa tenue, ta table, ton tapis, ta plaque et ton décor de fond. La caméra se place de trois quarts face et le décor passe derrière toi. Avec un outil en main, ta main suit le trou survolé. « Ma plaque » ramène à la vue de travail, où le personnage est masqué pour ne pas cacher la plaque. Un lien mène à la boutique.

## 4.20.0

- **Personnage en haut à droite** : il passe la tête et les épaules derrière le coin des cartes du Parcours, juste sous le profil, et se voit dès l'ouverture de l'accueil. Il suit toujours la souris du regard. La plaque à son nom est retirée (le profil est déjà dans l'en-tête).
- **Plus de texte qui déborde** : les 6 cartes du bas gardent la même taille, un peu plus hautes, avec une icône plus petite, pour que tout le texte tienne dedans.

## 4.19.0

Ton personnage s'invite à l'accueil, et les cours n'ont plus qu'un seul format.

- **Ton personnage en 3D à l'accueil** : grand, à droite des catégories du bas, accoudé derrière les cartes. Il porte la tenue et la coiffure choisies en boutique, respire et suit la souris du regard. Sa plaque (niveau, titre, nom) mène à la boutique. Masqué sur les écrans étroits.
- **Cartes du bas de même taille** : Révision, Carnet, Contre un bot, Contre un joueur, Collection et Boutique ont toutes la même hauteur. Les cartes du Parcours ne changent pas.
- **Cours uniquement en plein écran** : la fiche résumé avant la leçon est supprimée. Un clic sur un cours ouvre directement la leçon, et la fermer ramène d'où l'on vient.

## 4.18.0

Chaque élément s'ouvre seul, avec sa flèche retour, et l'accueil se range par catégories.

- **Plus d'onglets dans les niveaux** : les boutons Cours, Missions, Défi, Établi 3D et Boss en haut des pages de niveau sont supprimés. On ouvre un élément depuis le fil rouge ou depuis sa page globale ; une ancienne adresse de liste (/niveau/1/missions…) renvoie vers la page globale.
- **Flèche retour** sur chaque élément lancé (cours, mission, défi, montage, boss) : elle ramène au fil rouge si l'élément a été ouvert depuis le fil rouge (en revenant sur sa bulle), sinon à la page globale d'où on vient, au bon niveau.
- **Cours en plein écran** : la leçon occupe tout l'écran, avec le suivi à gauche (retour, niveau, fiches lues, sommaire par chapitre, quiz).
- **Fil rouge** : le bandeau du chapitre ne suit plus le défilement ; la flèche flottante ramène à l'étape en cours.
- **Accueil par catégories** : Parcours (le grand Fil rouge, Cours, Missions, Défis, Établi 3D, Boss, Challenges), Au quotidien (Révision, Carnet), Versus (contre un bot, et contre un joueur, à venir) et Personnalisation (Collection et une nouvelle carte Boutique).
- **Clic sur une carte** : un choc électrique la secoue, une fissure lumineuse la traverse et la carte se fend en deux éclats avant d'ouvrir la page.

## 4.17.0

Accueil complet, une page par type d'épreuve, fil rouge épuré.

- **Accueil** : cinq cartes de plus, Cours, Missions, Défis, Établi 3D et Boss, à côté du Fil rouge, des Challenges, de la Révision, du Carnet, du Versus et de la Collection. La grille se range sur 4, 3 ou 2 colonnes selon l'écran, avec toujours les éclairs entre les cartes. Le bouton « Ouvrir le cours » a disparu.
- **Cinq pages qui regroupent tout** (/cours, /missions, /defis, /etabli, /boss) : on choisit le niveau en haut (le niveau en cours par défaut), puis toutes ses épreuves s'affichent. Chaque carte ouvre l'élément directement.
- **Fil rouge** : il ne reste que la grande route. Un clic sur une bulle ouvre directement l'élément (cours, mission, défi, montage, boss), sans fenêtre intermédiaire ; le détail passe en info-bulle. À gauche, un fil léger avec une bulle par niveau : un clic fait défiler la route jusqu'à la porte du niveau, et la bulle du niveau à l'écran s'allume.
- **Radio vivante** : elle quitte le fil rouge pour la page Collection.
- Les pages d'un niveau n'ont plus de fil à gauche : on y circule par les onglets.

## 4.16.0

Nouvelle navigation : plus de menu latéral, un en-tête épuré et une vraie page d'accueil.

- **En-tête** : le logo Ω d'Ohmnia à gauche ramène à l'accueil. À droite, la bourse (elle ouvre la boutique) puis la carte de profil : avatar, niveau en cours, XP, titre et barre vers le titre suivant. Elle ouvre le profil.
- **Accueil** : six grandes tuiles, Fil rouge, Challenges, Révision, Carnet, Versus et Collection, chacune avec son illustration et son état du moment (étoiles, questions du jour, erreurs à revoir, victoires, cartes). Elles sont séparées par des éclairs qui courent en continu. Au survol, la tuile se soulève et s'incline en 3D sous la souris, son illustration flotte au-dessus, un reflet suit le pointeur et les éclairs voisins s'allument. Au clic, la tuile s'enfonce, un éclair la traverse, elle pivote et bondit vers toi avant d'ouvrir la page. Sur téléphone, les tuiles s'empilent, un éclair entre chacune. Le mouvement est coupé si le système demande moins d'animations.
- **Fil rouge** (page /fil-rouge) : la prochaine étape, la radio vivante et la grande route. Un petit fil vertical à gauche remplace le menu : une borne par niveau, cerclée de son avancement, et les sections du niveau ouvert (cours, missions, défi, établi 3D, boss) en perles le long du fil. Au survol, le fil se déplie par-dessus la page avec les noms et les scores. Il suit aussi toutes les pages d'un niveau.
- Boutique et profil ne passent plus que par l'en-tête. Le boss vaincu ramène au fil rouge.

## 4.15.0

Personnalisation du personnage et de son poste, et la boutique pour dépenser ses crédits.

- **Boutique** (menu « Boutique », et la bourse de l'en-tête y mène) : plus de 100 articles payés en crédits, du commun au légendaire. Un clic essaie l'article sur un aperçu 3D qu'on fait tourner à la souris. On l'achète (il s'équipe aussitôt) ou on remet un article déjà acheté.
- **Personnage** : 14 coupes (de la rasée à l'afro, l'iroquoise et la coiffure « électrisée »), 12 couleurs de cheveux, 6 teints offerts, 18 vêtements (t-shirts, sweats à capuche, chemises, combinaisons, blouse de labo, gilet haute visibilité, veste en cuir), 12 couvre-chefs (casquettes, bonnets, casque de chantier, casque audio, chapeau, couronne), 8 paires de lunettes (dont loupe frontale et monocle), 7 barbes et moustaches, 8 accessoires (tabliers, écharpe, nœud papillon, médaille).
- **Poste de travail** : 7 breadboards (noire, jaune, transparente fumée, plaquée or…), 8 tapis (rayé chantier, damier, cuivre, circuit imprimé…), 7 tables et 7 décors pour le mur du fond (garage, laboratoire, chantier, studio radio, néons, centrale électrique). Ton poste s'affiche sur l'établi 3D de tous les montages.
- **Versus** : Lucas, Inès et Marc s'habillent dans le même catalogue et ont chacun leur poste (garage, laboratoire, néons). On voit leur tenue et leur établi en face, et leur portrait 3D dans le hall.
- **4 badges** (premier achat, tenue complète, mon atelier, légendaire), dans la catégorie « Versus et boutique ».

## 4.14.0

Mode versus contre un bot, en 3D, et une monnaie : les crédits.

- **Versus** (menu « Versus ») : choisis ton adversaire, un sujet est tiré au hasard et posé sur la table, puis le match se lance en plein écran sur l'établi 3D. Le premier dont le montage passe toute la fiche de contrôle gagne.
- **Sujets aléatoires** : trois familles (tableau de signalisation, guirlande économe sur pile, alarme de chaleur à relais), avec des couleurs, des nombres de LED, des piles et des limites de courant qui changent à chaque tirage. Un sujet n'utilise que les composants de ta collection, et chaque tirage est vérifié par le correcteur avant d'être proposé. L'alarme de chaleur n'arrive qu'avec la thermistance, le relais, la diode, le buzzer et le fusible.
- **L'adversaire en face** : un personnage 3D sur son propre établi, de l'autre côté, qui câble sa plaque pièce par pièce. Il se voit en direct dans un médaillon, ou en grand avec « Regarder l'adversaire ». Il réfléchit, se trompe parfois de résistance et la retire, lève les bras s'il gagne. Après une défaite, on peut regarder sa plaque.
- **Trois bots** : Lucas l'apprenti (lent, se trompe souvent), Inès la technicienne, Marc l'expert (rapide et juste). Record et victoires gardés par adversaire.
- **Crédits** : la monnaie d'Ohmnia. Une victoire rapporte la prime du bot (60, 120 ou 220 cr, plus pour la guirlande et l'alarme) et 40 XP. Ta bourse s'affiche dans l'en-tête et le menu, avec le journal des opérations dans le hall du versus.
- **5 badges versus** (première victoire, 10 victoires, battre Marc, battre les trois, 1 000 cr).
- Le personnage, sa table et ses composants sont décrits par une apparence modifiable : la base de la personnalisation à venir.

## 4.13.0

Révision du jour et radio vivante.

- **Révision du jour** (menu, et carte en tête du tableau de bord) : 8 questions par jour, tirées de ce que tu as déjà vu. D'abord jusqu'à 4 erreurs du carnet, puis les questions dont le rappel tombe aujourd'hui, puis des questions neuves de tes leçons faites et de tes défis joués (les défis avec de nouvelles valeurs). Répétition espacée : une bonne réponse repousse le rappel (1, 2, 4, 8, 16 puis 32 jours), une erreur le ramène au lendemain et part au carnet. 5 XP par bonne réponse, 30 XP pour la révision finie, 20 XP de plus sans faute, une fois par jour. Le tirage ne change pas dans la journée. Série de jours de révision.
- **Radio vivante** (tableau de bord) : la radio AM se dessine module par module, un par boss du niveau 1 battu (antenne, boîtier, façade, cadran, accord, volume et voyant, indicateur de signal, et à l'intérieur l'alimentation, la liaison RC et le récepteur). Une pièce en pointillés mène à son boss. Une fois le niveau 1 certifié, on l'allume et on l'écoute pour de vrai : du souffle entre les stations, une mélodie sur Radio Labo (1 070 kHz) et un indicatif en morse sur Radio Lingua (1 430 kHz), tout le son étant produit par le navigateur.
- **5 badges de révision** (série de 3 et 7 jours, 30 jours, révision sans faute).

## 4.12.0

Carnet d'erreurs, collection de composants, et un en-tête plus clair.

- **Carnet d'erreurs** (menu « Carnet d'erreurs ») : chaque mauvaise réponse de leçon, de quiz de section, de défi ou de quiz de boss, chaque mission ratée, chaque panne sur l'établi (LED grillée, court-circuit, fusible…) et chaque vie perdue contre un boss y est notée une fois, avec la correction, le nombre de fois et la date. Les questions se rejouent sur place (les défis avec de nouvelles valeurs) : réussie, l'erreur est corrigée et rapporte 10 XP. Une mission, un montage ou un boss sort du carnet dès qu'il est réussi. Refaite, une erreur corrigée revient.
- **Collection de composants** (menu « Collection ») : 24 cartes pour les composants du niveau 1, communes, rares et épiques. Une carte se gagne la première fois que tu poses le composant dans un schéma ou sur l'établi 3D (+25 XP) ; les composants des missions déjà réussies sont acquis d'office. Chaque carte retournée donne le rôle, les valeurs, le sens de branchement, le piège classique et l'usage dans la radio.
- **9 badges** en deux catégories nouvelles, Carnet d'erreurs et Collection. Le profil compte aussi l'XP des erreurs corrigées et des cartes.
- **En-tête** : plus de « Niveau 11 » qui prêtait à confusion avec les niveaux du cours. L'en-tête, le tableau de bord et le profil montrent le titre, l'XP et ce qu'il manque pour le titre suivant. Changer de titre se fête comme une étape.

## 4.11.0

Chaque épreuve récompense : XP, étoiles, badges, titres et statistiques.

- **XP partout, rangée par catégorie** : cours, missions de schéma, défis, établi 3D, boss, challenges, certifications et étapes du fil rouge. Le profil montre d'où vient ton XP.
- **Étoiles des défis** : série de 10 questions, 1 étoile à 7, 2 à 9, 3 à 10 ; défi chronométré, 1 à 6, 2 à 8, 3 à 10. Chaque étoile gagnée la première fois rapporte 20 XP. Les étoiles s'affichent sur les cartes et au bilan.
- **Étoiles des boss** : une par vie gardée. 150 XP à la première victoire, puis 40 XP par nouvelle étoile (remplace le bonus sans faute).
- **Menu latéral** : Défi, Boss et Challenges affichent leurs étoiles (Missions et Établi 3D les avaient déjà). En haut du menu, ton titre, ton XP et la barre jusqu'au titre suivant.
- **Titres selon l'XP** : 15 titres, de « Curieux » à « Maître de l'électronique », affichés dans le menu, l'en-tête et le profil, avec l'échelle complète.
- **73 badges, rangés en 10 catégories** : la radio module par module, un badge par section du niveau 1 bouclée (épreuves exigées et boss), cours, schémas, établi, défis, boss, challenges, régularité, paliers d'XP. Les badges pas encore gagnés montrent leur avancement. Ceux déjà mérités sont accordés à l'ouverture.
- **Statistiques du niveau 1** : leçons, quiz, missions (premier coup, essais par réussite), montages, défis (moyenne), boss (étoiles, combat le plus rapide), challenges, séries de jours.
- **Cartes de boss** : le nom n'est plus souligné par le filet de la carte.

## 4.10.0

Petites corrections de confort.

- **Missions de schéma** : le cahier des charges posé sur la feuille a un bouton × pour le masquer. Un onglet « Cahier des charges » le rouvre, et le choix est gardé d'une mission à l'autre.
- **Établi 3D** : l'anneau jaune de l'objet en main ne clignote plus (il scintillait sur les bobines de fil) et reste visible au-dessus des bacs et des socles, au lieu de passer dessous.
- **Menu latéral** : le bloc « Prochaine étape » disparaît (le tableau de bord la montre déjà).
- **Simulation plus rapide** : la mesure de surchauffe des résistances relisait tout le courant à chaque instant. La radio complète se corrige en 0,15 s au lieu de 2,3 s, et ses tests ne dépassent plus le délai.

## 4.9.0

Le tableau de bord devient un seul grand fil rouge, de niveau en niveau.

- **Un fil rouge continu** : la liste des niveaux disparaît. Une seule route part du premier cours, traverse chaque chapitre et son boss, monte à la certification, franchit la porte du niveau suivant, et ainsi de suite jusqu'aux niveaux à venir. En arrivant, la page se place sur l'étape en cours.
- **Chemin aéré et en relief** : étapes plus espacées et plus grandes, route en relief avec son marquage (vert quand c'est fait, marquage jaune qui défile là où tu avances), hexagones en prismes posés sur le sol avec leur ombre, panneau de chapitre sur la route, portes de niveau à bandes jaunes et noires. Chaque tronçon se déplie en entrant à l'écran.
- **Couleurs justes** : une étape réussie dans une ancienne version ne s'allume plus en vert au milieu d'un chemin encore gris. Elle compte quand le fil arrive jusqu'à elle (elle reste rejouable). Une ligne de sommets facultatifs ne passe plus au vert sans qu'on les ait faits.
- **Boutons centrés** : le texte des boutons-liens (« Ouvrir le cours », « Lancer le défi »…) est centré, et plus rien n'est souligné. Les boss portent une étiquette propre, sans cadre.
- **Onglet Boss dans le menu** : sous chaque niveau, à côté de Cours, Missions, Défi et Établi 3D, avec le compte des boss battus.

## 4.8.0

Une nouvelle page **Challenges**, ouverte depuis le menu latéral : de gros montages sans corrigé imposé.

- **Le principe** : un client, un cahier des charges chiffré, puis deux phases. D'abord le schéma sur une feuille deux fois plus grande (28 × 16), avec toutes les pièces du niveau. Ensuite le câblage sur l'établi 3D : plaque vide, bac complet avec des leurres. Le câblage s'ouvre quand le schéma remplit tout le cahier des charges.
- **Une correction par le comportement** : aucune solution n'est attendue. La fiche met le montage dans chaque situation du client (thermistance à 25 °C puis à 60 °C, pile neuve à 9,6 V puis usée à 7,5 V) et vérifie ce qu'il fait : sorties allumées ou éteintes, courant de chaque LED, budget de courant de la pile, fusible en tête, diode de roue libre, branches indépendantes, rien qui grille ou chauffe.
- **Quatre challenges du niveau 1** (17 à 22 pièces, 22 à 28 fils) : la guirlande du marché de Noël (LED en série pour tenir le budget), l'alarme du local radio (CTN, relais et un seul contact), le tableau de bord du voilier (détecter une batterie faible avec une zener et un relais), la couveuse (un thermostat qui tient avec une pile neuve comme usée). Les niveaux 2 à 4 sont annoncés, leurs challenges viendront ensuite.
- **Établi** : un grand bac range ses pièces sur deux rangées.

## 4.7.0

Le relais arrive sur l'établi 3D, sur une plaque d'essai plus grande.

- **Plaque d'essai agrandie** : 40 colonnes au lieu de 30. L'alimentation, le multimètre et le tapis s'écartent pour lui laisser la place.
- **Relais sur l'établi** : boîtier à cheval sur la tranchée, bobine à gauche, contact COM et NO trois colonnes plus loin. Il colle à 70 % de sa tension nominale (on voit la palette basculer et un témoin s'allumer), relâche sous 30 %, et sa bobine grille au-delà d'une fois et demie sa tension. Trois relais dans les bacs : 5 V (grille sur la pile 9 V), 9 V, 24 V (ne colle jamais).
- **Nouveaux montages 3D (2)** : la sirène sur relais avec sa diode de roue libre (1.5), l'alarme de surchauffe à CTN, relais et buzzer, qui se tait à 25 °C et hurle à 60 °C (1.10, difficile).

## 4.6.0

Tous les composants du cours du niveau 1 se manipulent enfin, dans l'éditeur de schéma et sur l'établi 3D.

- **Huit nouvelles pièces dans l'éditeur** : potentiomètre (curseur réglable), thermistance CTN (température essayée au curseur), photorésistance (de la nuit noire au plein soleil), relais (bobine et contact qui colle à 70 % de sa tension), écouteur (32 Ω ou 2 kΩ), fusible (il fond au-dessus de son calibre), diode Schottky (0,3 V), buzzer actif.
- **Sur l'établi 3D** : potentiomètre à trois pattes (clique-le mains libres pour tourner l'axe), CTN (clique-la pour la chauffer au sèche-cheveux), photorésistance (clique-la pour la cacher sous ta main), fusible en verre qui fond pour de vrai, buzzer, écouteur, Schottky.
- **Nouvelles missions (7)** : le réglage de volume (1.2), la radio qui s'allume à la nuit (1.3), le relais du moteur d'antenne (1.5), la protection Schottky (1.6), écouter au casque (1.8), le fusible du module et l'alarme « Il fait trop chaud ! » avec CTN, relais et buzzer (1.10).
- **Nouveaux montages 3D (4)** : le thermomètre à CTN (1.2), le capteur de lumière (1.3), le variateur du voyant (1.9), protéger l'alarme (1.10). La Schottky rejoint le bac de l'écrêteur, les écouteurs celui du détecteur AM.

## 4.5.0

Le niveau 1 harmonisé : des sections de même poids, plus de liberté sur l'établi, et chaque élément du cours pratiqué quelque part.

- **Sections équilibrées** : chaque section a maintenant 2 à 3 défis, 3 à 5 missions et 2 à 4 montages 3D (avant : de 1 à 10 missions selon la section). Les défis passent en tête de section, juste après la leçon.
- **Allègement** : 17 missions et 3 montages retirés parce qu'ils faisaient doublon (cabane, voyant de tableau, référence, piles série et parallèle, anti-inversion, lampe USB, escalier, deux mains, sonnette, moteur témoin, marche-arrêt, feu bicolore, banc prêt, voyant 24 V ; rails du bas, deux LED en série, LED blanches en série). Les défis Courant, Résistance, Tension et Puissance sont fusionnés en « Loi d'Ohm et puissance ».
- **Nouvelles missions de schéma (11)** : seuil logique, dérivateur, intégrateur, retard logique, passe-bas RL, restauration du continu, doubleur de tension, câble qui désaccorde, anti-ronflement, passe-bande RC, filtre à composants marqués.
- **Nouveaux montages 3D (9)** : atténuateur à l'oscilloscope, dérivateur, bobine en continu, bobine qui lisse, zener (nouvelle pièce dans le bac), écrêteur à deux diodes, passe-haut, coude à −3 dB, détecteur AM sur la plaque.
- **Nouveaux défis (8)** : Lire un schéma, Unités et notations, Décibels et amplitudes, Condensateurs, Impédance et réactance, Accord et sélectivité, Énergie magnétique, Loi d'Ohm et puissance.
- **Plus de choix dans les bacs** : valeurs voisines, LED et condensateurs leurres, deux bobines, zeners parmi les diodes. Il faut choisir, plus seulement poser.
- **Couverture du cours** : chaque sous-section des leçons 1.1 à 1.10 est pratiquée dans un défi, une mission, un montage, un boss ou la certification. 20 questions de boss ajoutées pour la théorie pure (thermistance, Norton, sources de courant, niveaux logiques, temps de montée, snubber, OU à diodes, puissance réactive, découplage, pôles, câble d'antenne, connecteurs, sonde ×10, code date).

## 4.4.0

Plus de challenge au niveau 1, et une radio qui grandit vraiment d'une épreuve à l'autre.

- **Épreuve du module** : dans chaque section, une épreuve difficile est maintenant exigée avant le boss (hexagone marqué ⚙ sur le chemin). 1.1 Le schéma faux du club, 1.2 La référence contrôlée, 1.3 L'atténuateur d'entrée, 1.4 L'arrêt automatique, 1.5 Le temps de réponse de la bobine, 1.6 Le pont de diodes, 1.7 Le piège à sifflement, 1.8 Une seule station à la fois, 1.9 Trois postes d'écoute, 1.10 Dépannage : une LED reste éteinte.
- **Bobines sur l'établi 3D** : nouvelle pièce dans le bac (noyau de ferrite et enroulement cuivre, 2 Ω de fil par millihenry), simulée dans le temps. Deux montages : « La bobine freine le courant » (τ = L / R à l'oscilloscope) et « Accorder la radio sur l'établi » (deux stations sur l'antenne, la fiche compare chacune seule).
- **Sections 1.3, 1.5, 1.7 et 1.8 étoffées** : atténuateur en décibels, constante de temps RL mesurée, passe-bande RLC, réjecteur (piège LC série), sélectivité de l'accord (la résistance d'antenne règle la finesse du pic).
- **Missions « suite »** : « Une seule station à la fois » repart de ton schéma du circuit d'accord, la radio finale repart de ta sélectivité, le va-et-vient avec témoin repart de ton va-et-vient. Sans brouillon, un schéma de départ est fourni.
- **Dépannages** : « Le schéma faux du club » (quatre erreurs) et « Dépanne le voyant de veille » (deux erreurs) démarrent sur un schéma fautif. Bouton « Schéma de départ » pour recommencer.
- **Missions LED durcies** : la lampe de cadran passe à deux LED (bleue et blanche) indépendantes et égales ; sur l'établi, la LED verte se monte avec des résistances sans étiquette et un courant prouvé à l'ampèremètre, la LED bleue demande d'associer deux résistances.

## 4.3.0

Le niveau 1 devient une vraie histoire : tu rejoins le radio-club et chaque épreuve sert à construire ta radio AM. Sa mise en service est la certification du niveau.

- **Certification « Assemble ta radio AM »** : une mission de schéma finale. L'antenne capte deux stations à la fois (Radio Labo et Radio Lingua) ; il faut accorder le circuit LC, détecter, filtrer et brancher le voyant de marche pour n'entendre que la bonne. Elle s'ouvre quand les dix modules de la radio sont installés, et sa réussite certifie le niveau 1 et débloque le niveau 2.
- **Modules de la radio = boss** : battre le boss d'une section installe son module. Le panneau « Ta radio AM » passe en jaune et noir (plus de bleu nulle part).
- **Parcours refait section par section**, dans l'ordre du cours : leçon, défis, missions et montages faciles, puis moyens, puis difficiles (facultatifs), puis le boss. Chaque mission et chaque montage 3D est rangé dans la section dont il pratique la notion.
- **Fil rouge partout** : chaque mission et montage 3D dit à quoi il sert dans ta radio (« Ta radio · alimentation », « Radio-club · … »), dans la fiche de mission et sur la feuille de l'établi 3D.
- **Nouveaux défis** « Bobines et transformateurs » et « Interrupteurs, relais et voyants » (9 modèles chacun), pour que chaque section ait ses calculs.
- **Boss 1.9 refait** : « Le Commutateur » garde la façade de ta radio. Quiz sur les contacts, relais, voyants et composants variables ; schéma avec interrupteur général, témoin et va-et-vient ; montage de deux voyants rouge et bleu au même courant, avec mesure de la tension de la LED bleue.

## 4.2.0

Refonte complète des cours du niveau 1 : des leçons interactives en plein écran qui suivent pas à pas le chapitre 1 de *The Art of Electronics*, avec la construction d'une radio AM comme fil rouge.

- **44 leçons, une par sous-section du livre** (1.1 à 1.10) : les explications, raisonnements, exemples chiffrés et exercices numérotés du livre, reformulés en français. Diviseurs et Thévenin, sources, zener, alarme « trop chaud », signaux et décibels, RC et minuteries, bobines et découpage, diodes et redresseurs, impédance, filtres exacts, phaseurs, circuits résonants, radio AM, interrupteurs et relais, voyants, marquages, exercices de fin de chapitre (Norton, filtres audio, sonde ×10).
- **Lecteur plein écran**, un écran à la fois, sans long défilement : notions, pièges, exemples guidés pas à pas, QCM, calculs à saisir (« 4,7k », « 4k7 », « 2R2 », µ, n, p…), mini-labos, ateliers radio et bilan. Indice après une erreur, solution après deux. Clavier : ← → Entrée, Échap. Étoiles selon les erreurs, XP à la première réussite et à chaque amélioration.
- **33 mini-labos** à manipuler : loi d'Ohm qui fait chauffer la résistance, diviseur sous charge, voltmètre qui perturbe, boîte noire de Thévenin, zener, alarme à thermistance, oscilloscope, décibels, charge RC, intégrateur et dérivateur, minuterie, bobine, formule de Wheeler, transformateur, découpage, diode, redresseur avec ondulation, écrêteur, roue libre, diagrammes de Bode, phaseur, circuit LC et facteur Q, détection AM, poste à galène (avec le câble qui change de station), alarme de portière, va-et-vient, voyants LED, marquages, sonde ×10 à compenser.
- **Fil rouge « Ta radio AM »** : chaque section terminée installe un module de la radio, visible au-dessus de chaque leçon. Nouveau défi « Atelier radio AM », missions de schéma « Le voyant de la radio » et « L'alarme de portière », montage 3D « Le voyant de ta radio ».
- **Progression** : une section dont toutes les anciennes fiches étaient lues reste acquise ; les quiz réussis et les certifications sont gardés.

## 4.1.0

Un boss de fin de chapitre derrière chaque trophée du chemin : 31 boss, des sections 1.1 à 4.9.

- **Combat en trois manches**, 3 vies pour tout le combat : quiz éclair (8 questions tirées parmi au moins 10, 20 secondes chacune), schéma à concevoir (8 minutes, chaque mise sous tension ratée coûte une vie), montage sur l'établi 3D (10 minutes, chaque incident coûte une vie). Plus de vie : le combat recommence depuis le début.
- **Tout est inédit** : aucune question, mission ou montage existant n'est réutilisé. Chaque boss a ses propres questions, sa mission de schéma (difficile, sans indice) et son montage 3D (difficile, sans indice), avec des variantes tirées au hasard.
- Exemples : diviseur à trois résistances et deux voltmètres, filtre passe-bande à deux cellules, PNP côté plus, source de courant qui ignore la charge, régulateur qui survit au court-circuit, porte NON-ET en quatre MOSFET, côté haut en 24 V sans claquer une grille, courant constant qui ne fait pas fondre le MOSFET, gain en T, détecteur de crête de précision, ampli d'instrumentation à deux AOP, Sallen-Key de Butterworth, déphaseur à 90°.
- **Trophée cliquable** sur le chemin : rouge et pulsant quand le boss est ouvert (section terminée), doré une fois vaincu. Nouvel onglet « Boss » dans chaque niveau.
- 150 XP par boss vaincu, 100 de plus sans perdre une vie. Badges « Tombeur de boss », « Intouchable » et « Maître du niveau ».

## 4.0.0

Niveau 4 « Amplificateurs opérationnels » (chapitre 4 du livre, sections 4.1 à 4.9), avec le plus de pratique possible et de vrais pièges.

- **Cours** : 29 fiches détaillées (règles d'or, comparateur, inverseur, non-inverseur, suiveur, sommateur, ampli de différence, intégrateur, trigger de Schmitt, booster et transimpédance, rails et courant de sortie, décalage et courants d'entrée, produit gain-bande, vitesse de balayage, redresseur de précision, source de courant, détails de câblage, alimentation unique, choix rail à rail, diviseur de rail, ampli d'instrumentation, familles d'AOP, comparateurs et puissance, alimentation stabilisée, oscillateur à relaxation, filtres actifs, marge de phase, compensation interne, stabilité), 21 schémas, 72 questions de quiz et des calculs générés.
- **AOP dans le simulateur** : gain fini, saturation près des rails selon le modèle (TL071, LM358, rail à rail, µA741), produit gain-bande, vitesse de balayage, limitation du courant de sortie, décalage d'entrée.
- **Éditeur de schéma** : AOP posé en deux clics, choix du modèle, bouton pour échanger les entrées. **19 missions** : suiveur, comparateur, inverseur, non-inverseur, convertisseur numérique-analogique, intégrateur, trigger de Schmitt, saturation, bande passante à deux étages, redresseur de précision, source de courant, amplificateur de différence, alimentation unique, rail à rail, vitesse de balayage, booster de courant, alimentation de labo, oscillateur, filtre actif.
- **Établi 3D** : AOP en boîtier DIP-8 à cheval sur la tranchée (TL071, µA741, LM358 double, MCP6002 rail à rail double), brochage réel, rôle de chaque broche au survol. Il claque s'il est alimenté à l'envers ou au-delà de sa tension maximale. **10 montages** : suiveur, alarme à comparateur, préampli de gain 3, brochage du TL071, inverseur sur une pile, gain sans écrêtage, LED à courant exact, clignotant à AOP, alimentation stabilisée, générateur de triangles à deux AOP.
- **8 défis** en trois paliers (règles d'or, montages, AOP réel, précision, une seule pile, alim et oscillateurs, stabilité), dont « AOP éclair » en chrono, qui compte pour la certification.
- Compétences du niveau 4 dans le profil ; le niveau s'ouvre à la certification du niveau 3.
- Résistances E12 jusqu'à 1 MΩ dans l'éditeur.

## 3.1.0

Niveau 3 « Transistors à effet de champ » (chapitre 3 du livre, sections 3.1 à 3.6), avec beaucoup de pratique variée.

- **Cours** : 24 fiches détaillées (commande en tension, familles MOSFET et JFET, courbes et régions, dispersion de VGS, source de courant à JFET, suiveur de source, ampli source commune, résistance commandée, mesure d'IDSS, JFET appariés, fuites et bruit, interrupteur analogique, échantillonneur-bloqueur, côté bas, côté haut, logique CMOS, MLI, fiche technique, commande de grille, pont en H, protection contre l'inversion, puits de courant, aire de sécurité, FET ou bipolaire), 17 schémas, 48 questions de quiz et des calculs générés.
- **MOSFET canal N et P, JFET canal N dans le simulateur** : loi quadratique, région ohmique ou saturée, canal symétrique (le courant passe dans les deux sens), grille qui ne consomme rien, et ils grillent si on les surcharge.
- **Éditeur de schéma** : MOSFET N, MOSFET P et JFET N, posés en deux clics (grille puis centre), bouton Retourner (drain ↔ source). **15 missions** : bouton qui ne débite rien, lampe sans radiateur (avec une grille limitée à 15 V), LED à courant constant, source réglée, suiveur sur pont de forte valeur, préampli de guitare, suiveur sans décalage à deux JFET, coupure de son analogique, coupure du +, porte CMOS qui ne consomme rien, ventilateur en MLI, gâche électrique et roue libre, protection contre la pile inversée, pont en H marche avant et arrière, driver de LED de puissance.
- **Établi 3D** : 2N7000 (MOSFET N), BS250 (MOSFET P) et J113 (JFET N) en TO-92, pattes source, grille, drain. **8 montages** : premier MOSFET, mesurer IDSS, détecteur de pluie, suiveur de source, couper le + avec un MOSFET P, bandeau de trois LED, LED à courant réglé par JFET, inverseur CMOS.
- **7 défis** sur les FET en trois paliers, dont « FET éclair » en chrono, qui compte pour la certification.
- Compétences du niveau 3 dans le profil ; le niveau s'ouvre à la certification du niveau 2.

## 3.0.0

Grande refonte : le parcours suit désormais le plan de « The Art of Electronics », un niveau par chapitre du livre, une section de cours par section du livre. Les textes, schémas et exercices sont originaux.

- **Ancien niveau 2 « Sécurité et matériel » supprimé**, avec son tableau électrique 3D, ses missions de dimensionnement et ses défis. Sa progression est effacée ; la certification du niveau 1 reste.
- **Niveau 1 « Fondements » redécoupé en sections 1.1 à 1.10** (introduction, tension et courant, signaux, condensateurs, inductances et transformateurs, diodes, impédance, radio AM, autres composants passifs, marquages et CMS). 7 nouvelles fiches et 14 questions pour les sections 1.1, 1.9 et 1.10. Les fiches lues, les quiz réussis et les étoiles sont gardés.
- **Niveau 2 « Transistors bipolaires » (sections 2.1 à 2.6)** : 19 fiches détaillées (règles du NPN, interrupteur, suiveur, source de courant, émetteur commun, Ebers et Moll, re, polarisation stable, effet Miller, push-pull, Darlington, paire différentielle, miroir, cascode, contre-réaction, régulateur à ballast, pont en H, ampli complet), 18 schémas et 47 questions de quiz plus des calculs générés.
- **Transistor NPN et PNP dans le simulateur** (modèle d'Ebers et Moll) : il se bloque, conduit ou sature, et grille si on le surcharge.
- **Éditeur de schéma** : transistor NPN et PNP, posé en deux clics (base puis centre), bouton Retourner. **11 missions** du facile au difficile : LED commandée, lampe de 2 W, suiveur, source de courant à zener, préampli à émetteur commun, relais et roue libre, gain indépendant de β, Darlington, push-pull sans distorsion de croisement, miroir de courant, alimentation à ballast.
- **Établi 3D** : transistor TO-92 (émetteur, base, collecteur), qui claque en cas d'abus. **6 montages** : premier transistor, mesurer β, suiveur d'émetteur, source de courant, Darlington, miroir de courant.
- **7 défis** de calcul sur les transistors, en trois paliers, dont un défi chrono.
- Barre latérale : les 15 niveaux du livre, les suivants marqués « bientôt ».

## 2.5.0

Le fil rouge devient un chemin, et chaque notion des cours se pratique enfin.

- **Fil rouge en chemin** : le tableau de bord montre le niveau chapitre par chapitre, comme une route qui serpente. Chaque étape est un hexagone (vert coché quand c'est fait, jaune quand c'est ouvert, gris verrouillé, étoile pour les sommets facultatifs), les étapes qui s'ouvrent ensemble sont côte à côte, et un trophée ferme chaque chapitre. Un bandeau suit le chapitre affiché avec un bouton pour continuer, une flèche en bas à droite ramène à l'étape en cours, un clic sur un hexagone montre l'objectif ou ce qui manque pour l'ouvrir.
- **Moteur dans le temps** : condensateurs, bobines, diodes, zeners, transformateur et générateur de signaux (sinus, carré, triangle, modulation AM) sont simulés pas à pas.
- **19 nouvelles missions de schéma** rattachées aux chapitres 5 à 14 : diviseur sous charge, piles en série et en parallèle, puissance d'une résistance, GBF et valeur efficace, horloge, oscilloscope deux voies, constante de temps RC, minuterie, diode de roue libre, transformateur, anti-inversion, zener 5 V, redressement simple et pont de Graetz, filtres passe-bas et passe-haut, circuit accordé, détecteur AM. Chacune a une solution de référence vérifiée.
- **Éditeur de schéma** : nouveaux composants (condensateur, bobine, diode, zener, GBF réglable, oscilloscope à deux voies, transformateur, module de charge) et un écran d'oscilloscope avec V/div, temps/div, crête à crête, efficace, moyenne et fréquence.
- **Établi 3D** : condensateurs (électrolytiques polarisés qui éclatent montés à l'envers, céramiques), diodes, générateur à la place de la pile et un oscilloscope posé sur la table avec sa sonde et sa pince de masse. Le circuit vit en temps réel : une LED s'éteint doucement, un condensateur se charge à l'écran.
- **7 nouveaux montages 3D** : lire le code couleur sans étiquettes, premier signal à l'oscilloscope, LED qui clignote au GBF, LED qui s'éteint doucement, courbe de charge d'un condensateur, redresser et lisser, adoucir des créneaux.
- Les nouvelles missions et les nouveaux montages s'ouvrent dans le parcours après le chapitre de cours correspondant.

## 2.4.0

Missions 100 % conception de schéma, beaucoup plus de contenu, et un parcours en arbre.

- **Les missions ne sont plus que de la conception de schéma** : l'ancien banc « choisir une résistance » disparaît. Chaque mission demande de choisir les bons composants, de calculer les résistances quand il le faut, et de dessiner le schéma jusqu'au dernier fil. Les étoiles déjà gagnées sur Veilleuse, Voyant, USB et Escalier sont gardées.
- **Éditeur immersif** : comme l'établi 3D, tout est dans le rendu. Le cahier des charges, la boîte à outils, les réglages et la correction flottent sur la feuille, avec un bouton plein écran.
- **Nouveaux composants** : lampe, moteur, ampèremètre et inverseur (deux positions, cliquer pour basculer), en plus de la pile, des résistances, des LED, des interrupteurs et du voltmètre.
- **24 missions de conception** en trois paliers : 8 faciles, 8 moyennes, 8 difficiles (va-et-vient, feu de passage, presse « prêt et marche », trois postes, LED sur 24 V, va-et-vient avec témoin…). Chacune a plusieurs jeux de valeurs et a été vérifiée par une solution de référence.
- **17 montages sur l'établi 3D**, classés facile, moyen, difficile : contrôler la pile, lire des résistances à l'ohmmètre, LED verte et bleue, deux LED en série, en parallèle, loi des mailles, alimenter le bas de la plaque, loi des nœuds, dépannages (LED à l'envers, résistance court-circuitée), feu tricolore, LED blanches en série.
- **Parcours en arbre** : quatre branches qui montent en parallèle (cours, schémas, établi 3D, défis). Une étape s'ouvre dès que ses prérequis sont validés, si bien que plusieurs défis sont ouverts en même temps. Le palier moyen d'une branche s'ouvre après quelques réussites du palier facile, le difficile après quelques moyennes.
- **Sommets facultatifs** : les missions et montages difficiles rapportent de l'XP mais ne sont pas exigés pour la certification.
- Le tableau de bord affiche l'arbre du niveau, branche par branche, avec ce qui manque pour ouvrir chaque étape ; la célébration annonce les étapes qui viennent de s'ouvrir.

## 2.3.0

Livraison 3 des retours d'usage : défis refaits, schéma dessiné de A à Z.

- **Défis en trois paliers** : chaque série de 10 questions monte d'un cran. D'abord 3 questions d'échauffement (la formule directe), puis 4 d'application (formule retournée, conversions, valeur normalisée à choisir), puis 3 situations (plusieurs étapes, cas concrets).
- **Fini le même calcul répété** : plus de 100 modèles de questions au lieu d'un seul par défi. Une série ne repose jamais un modèle tant qu'il en reste d'autres, et alterne calculs et questions à choix.
- **Correction expliquée** : en série, chaque réponse, juste ou fausse, affiche le calcul complet avant la question suivante. En chrono, l'explication s'affiche après une erreur.
- **4 nouveaux défis** pour les chapitres ajoutés en v2.2 : Signaux et oscilloscope, Alimentation, Filtres, Dépannage. Ils prennent place dans le parcours.
- **Missions « Concevoir le schéma »** : une feuille blanche et un cahier des charges. On pose soi-même la pile, les résistances (valeur au choix), les LED, les interrupteurs, le voltmètre et les fils, puis on met sous tension. Le schéma est simulé et corrigé point par point.
- **6 missions de conception** : lampe de poche, commande à deux mains (ET : interrupteurs en série), appel depuis deux pièces (OU : en parallèle), deux voyants indépendants (une branche chacun), tension de référence (pont diviseur et voltmètre), guirlande économe (LED en série). Chacune se rejoue avec d'autres valeurs ; elles sont réparties dans le parcours.
- Le brouillon de chaque schéma est gardé d'une visite à l'autre.

## 2.2.0

Livraison 2 des retours d'usage : le cours du niveau 1 refait sur le plan de « The Art of Electronics » (chapitre 1 et annexes). Textes, schémas et exercices originaux ; le livre sert de plan.

- **15 chapitres au lieu de 8**, 54 fiches au lieu de 21 (environ 4 h 40 de lecture) : tension, courant, résistance ; lire et dessiner un schéma ; multimètre ; série, parallèle, Kirchhoff ; diviseur et Thévenin ; sources et énergie ; les résistances en vrai (code couleur, séries E12, CMS) ; signaux (efficace, décibels) ; l'oscilloscope ; condensateur et RC ; bobines et transformateurs ; diodes (redressement, lissage, zener) ; impédance et filtres ; un récepteur radio AM qui assemble tout ; dépanner avec méthode.
- **Fiches plus lentes et plus détaillées** : chaque notion est expliquée, illustrée par un exemple chiffré, puis vérifiée.
- **Une cinquantaine de schémas dessinés** dans les fiches : circuits, courbes, écrans d'oscilloscope, breadboard.
- **88 questions de contrôle au fil des fiches** : la suite de la fiche s'ouvre quand on a trouvé la bonne réponse. On peut se tromper et réessayer.
- **Encadrés « Astuce »** pour les gestes et réflexes pratiques.
- **Plus de sertissage au niveau 1** : la fiche est remplacée par « Du schéma à la breadboard », la question de quiz aussi.
- **Quiz** : 39 nouvelles questions et 7 nouveaux calculs générés (période, valeur de crête, transformateur, alimentation redressée, fréquence de coupure, réactance).
- **Parcours** : les nouveaux chapitres prennent place dans le fil du niveau 1.
- **Progression conservée** : un chapitre déjà lu en entier reste validé ; les fiches ajoutées apparaissent comme non lues, à découvrir. Les chapitres « Le condensateur » et « Dépanner » deviennent les chapitres 10 et 15, leurs quiz réussis restent acquis.

## 2.1.0

Retours d'usage de la v2.0.

- **Mode test** : un interrupteur dans le profil ouvre tous les niveaux, étapes, missions, défis et établis. On joue sur une copie : rien n'est enregistré, et la vraie progression revient telle quelle en quittant (bouton « Mode test · quitter » dans l'en-tête).
- **Quiz tirés au hasard** : chaque essai pioche 5 questions dans le chapitre, dont des calculs aux valeurs nouvelles à chaque fois (loi d'Ohm, résistance de LED, série et parallèle, pont diviseur, autonomie, constante de temps, courant dans le corps, chute de tension, terre). Réponses mélangées. Il faut un sans-faute pour valider le chapitre ; une erreur et l'essai suivant repart de zéro avec d'autres questions. 56 nouvelles questions. Les chapitres déjà validés le restent.
- **Missions rejouables** : après chaque mise sous tension, « Rejouer avec d'autres valeurs » relance la mission avec un autre courant demandé (niveau 1) ou une autre longueur de câble (niveau 2). La 3e étoile se gagne au premier essai d'une partie, donc toujours en refaisant le calcul.
- **Établi 3D plus réaliste** : une LED trop alimentée grille pour de vrai (éclair, étincelles, claquement, fumée, boîtier noirci et fendu, trace de brûlé sur la plaque) ; une résistance surchargée rougeoie et fume ; un court-circuit fait jaillir des étincelles. Flash rouge et secousse de l'écran à chaque accident.
- **Outil en main** : l'objet pris brille et un anneau jaune l'entoure sur la table, et un bandeau « En main » l'affiche en permanence avec un bouton Poser (ou Échap).
- **Câblage** : la couleur du fil se change d'un clic dans le bandeau ; un aperçu du fil ou du composant suit la souris entre le premier trou et le second (rouge si les deux pattes tombent dans la même bande).
- **Multimètre** : dès qu'on prend les sondes, un écran lisible affiche la mesure, le calibre se choisit d'un clic (V, mA, Ω, BIP) avec ce qu'il faut savoir pour chacun, la sonde à poser ensuite est indiquée, et le fusible se change depuis le même écran.
- **Plein écran** pour les deux établis 3D.
- Supprimés : l'atelier (banc 2D) et l'établi libre.

## 2.0.0

- **Niveau 2 · Sécurité et matériel**, débloqué par la certification du niveau 1. 21 étapes dans le même fil conducteur, avec sa propre certification « Prévention du risque électrique ».
- **Cours** : 6 chapitres, 18 fiches et 18 questions de quiz. Effets du courant sur le corps (seuils INRS), contacts direct et indirect, domaines de tension, habilitation (NF C 18-510), EPI, consignation en 5 étapes, VAT pas à pas, fusible, disjoncteur et courbes, différentiel 30 mA, couleurs et types de conducteurs, sections et calibres (NF C 15-100), chute de tension, prise de terre et schéma TT.
- **Missions de dimensionnement** : 5 chantiers (éclairage du garage, prises de l'atelier, plaque de cuisson, chauffe-eau, abri de jardin). On choisit la section, le disjoncteur et le différentiel, puis on met en service. Chaque règle est vérifiée et expliquée (Ib ≤ In ≤ Iz, section imposée, chute de tension, différentiel 30 mA et type A). 3 étoiles pour la section juste suffisante du premier coup.
- **Établi 3D · Tableau électrique** : un tableau complet (disjoncteur de branchement, deux différentiels, huit départs), une prise à remplacer, une source de test, et sur le plan de travail les gants, l'écran facial, le cadenas, le VAT et le tournevis isolé. Trois interventions : consigner avant de remplacer une prise, l'étiquette qui ment (la VAT révèle la tension), et le différentiel qui saute (trouver le départ en défaut). Électrisation, VAT sans EPI ou travail sans VAT comptent comme incidents.
- **6 défis** : courant dans le corps, règles du métier (questions à choix), courant d'emploi, chute de tension, terre et défaut, et « Prévention éclair » en 60 s.
- 4 nouveaux badges, compétences du niveau 2 sur le profil, tableau de bord et menu qui suivent le niveau en cours.
- Une progression déjà certifiée reste acquise quand du contenu est ajouté à un niveau.

## 1.4.0

- **Un parcours unique de 27 étapes** pour le niveau 1 : cours, atelier, défis, missions et montages s'enchaînent dans un ordre pensé (chaque notion est vue, pratiquée, mesurée, puis chronométrée). La certification est la 27e étape.
- **Tout se débloque** : une étape s'ouvre quand la précédente est validée. Les onglets, chapitres, missions, défis et montages verrouillés affichent un cadenas et l'étape à valider pour les ouvrir. Quelques bonus se débloquent en chemin (défis Résistance, Code couleur, Expert, établi libre).
- **Récompenses** : chaque étape validée rapporte 40 XP et ouvre une célébration (confettis, « Débloqué : … » et un bouton vers la suite). Passage de niveau célébré. Combo dans les défis. Objectif de chaque défi affiché sur sa carte.
- **Tableau de bord** : la prochaine étape en grand, la carte du parcours avec les étapes faites, en cours et verrouillées, et les chiffres clés.
- **Établi 3D immersif** : plus aucun panneau à côté de la scène. On prend les composants dans le bac posé sur la table (bobines de fil, résistances étiquetées, LED), la pince coupante pour retirer une pièce, les sondes pour mesurer. Le calibre se choisit sur le multimètre, la pile s'allume par son interrupteur, le fusible de rechange est à côté de l'appareil. Les consignes et les contrôles sont sur une fiche posée sur la table, qu'on valide d'un coup de tampon. Le survol d'un objet l'éclaire et dit à quoi il sert.
- Le sertissage est supprimé (montage « Raccorder la pile » retiré, la pile est déjà raccordée). Le badge « Sertisseur » devient « Main de mesureur ».

## 1.3.0

- **Établi 3D** (Three.js) : une table avec tapis antistatique, une breadboard de 30 colonnes, une pile 9 V avec interrupteur et bornier à vis, un multimètre avec ses sondes, des pinces. On câble trou par trou (fils, résistances, LED), on met sous tension, on mesure. Le survol d'un trou montre toute la bande à laquelle il est relié.
- Simulation réelle du montage par le moteur nodal : LED qui s'allume selon le courant, LED qui grille, résistance qui chauffe, court-circuit qui coupe la pile.
- Multimètre complet : voltmètre, ampèremètre en série (avec fusible qui fond s'il est mal branché), ohmmètre et continuité hors tension.
- Sertissage : dénuder à la bonne encoche et à la bonne longueur, torsader, choisir l'embout, sertir avec la bonne pince, test de traction.
- 6 montages : raccorder la pile, première LED, mesurer le courant, diviseur de tension, dépannage, établi libre. Étoiles selon le nombre d'incidents.
- Cours : 8 chapitres et 21 fiches (schémas, breadboard, fils et embouts, multimètre, série et parallèle, Kirchhoff, pont diviseur, potentiomètre, énergie et autonomie, résistance interne, condensateur et constante de temps, dépannage). Un quiz par chapitre, 20 questions au total.
- 5 nouveaux défis : série et parallèle, pont diviseur, autonomie, constante de temps, et « Fondamentaux complets » en 60 s.
- Le fil rouge suit le parcours : chapitre 1, atelier et missions, chapitres 2 à 8, défi, puis établi 3D.

## 1.2.0

- Chaque onglet du niveau 1 occupe tout l'écran. Le banc de test n'apparaît plus que dans l'atelier et dans une mission ouverte.
- Cours : sommaire à gauche et une fiche à la fois, en plus gros caractères. Formules encadrées, exemples pas à pas, encadrés « Attention » et « À retenir ». Boutons fiche précédente / suivante.
- Quiz sur sa propre page, avec l'explication après chaque réponse. On peut refaire les questions ratées (avant, une erreur bloquait la certification).
- Missions : liste en cartes (étoiles, mission recommandée), un clic ouvre la mission en plein écran, puis « Mission suivante » quand elle est réussie.
- Défis : liste de 7 défis. Calcul éclair (60 s, compte pour la certification) et 6 séries de 10 questions : courant, résistance, tension, résistance de LED, puissance, et un nouveau défi Code couleur. Un record par défi.
- La prochaine étape du menu ouvre directement la bonne fiche, la bonne mission ou le bon défi.
- Les réponses acceptent « 2,2k » pour 2 200 Ω.

## 1.1.1

- Refonte de l'interface en mode sombre uniquement, avec la palette « Industriel » : fond #0F0F10, surface #1A1A1C, bordure #2E2E33, jaune sécurité #FFC700, texte #F2F2F2, secondaire #9A9AA0.
- Menu latéral permanent, fil rouge du parcours : prochaine étape, tableau de bord, niveaux, et les 4 sections du niveau 1 avec leur avancement. Tiroir sur mobile.
- Chaque section a sa propre adresse (`/niveau/1/cours`, `atelier`, `missions`, `defi`) : tout est accessible en 2 clics maximum, et l'état du banc est conservé d'une section à l'autre.
- Tableau de bord d'accueil avec la prochaine étape en un clic.
- Le profil n'est accessible que depuis l'en-tête.

## 1.1.0

- Sauvegarde en ligne avec Supabase : connexion par lien magique envoyé par e-mail, progression retrouvée sur tous les appareils.
- Synchronisation automatique : la version la plus récente l'emporte à la connexion, puis chaque changement est envoyé.
- Script SQL avec Row Level Security : chaque utilisateur ne lit et n'écrit que sa propre progression.
- Sans configuration, l'application reste en mode local comme en 1.0.

## 1.0.0

- Profil de l'apprenant : prénom ou pseudo, couleur d'avatar, objectif, date d'inscription.
- Page « Mon profil » : niveau et XP, rang, série de jours, avancement des 7 niveaux, maîtrise par compétence, certifications, tous les badges avec leur date, missions et étoiles, statistiques, calendrier d'activité sur 16 semaines.
- Export et import de la progression en JSON, remise à zéro avec confirmation.
- Nouveaux badges : « Assidu » (3 jours d'affilée) et « Certifié ».
- Statistiques suivies : LED grillées, essais de mission, défis joués, bonnes réponses.
- Migration automatique de la progression enregistrée par la version 0.1.

## 0.1.0

- Socle Next.js, moteur de circuits testé et niveau 1 jouable.
