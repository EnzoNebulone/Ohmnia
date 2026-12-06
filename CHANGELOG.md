# Journal des versions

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
