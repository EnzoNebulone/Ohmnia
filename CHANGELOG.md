# Journal des versions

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
