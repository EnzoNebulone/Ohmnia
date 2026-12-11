# Ohmnia

Salle d'entraînement en ligne pour progresser en électricité par la pratique, des bases jusqu'au niveau professionnel : cours courts, missions réalistes sur simulateur, défis, badges et certifications internes.

Projet personnel, non commercial.

## Démarrer

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # tests du moteur de circuits et des missions
npm run build
```

Node 22 ou plus récent.

Mesurer le chargement de chaque page (poids, premier affichage, blocage du fil principal, shaders) : `npm run build && npm start`, puis `node scripts/perf/mesure.mjs`.

## Sauvegarde en ligne (Supabase)

Sans configuration, Ohmnia garde la progression dans le navigateur. Pour la sauvegarder en ligne et la retrouver partout :

1. Dans le tableau de bord Supabase, ouvre **SQL Editor**, colle le contenu de `supabase/migrations/0001_progress.sql` et exécute-le. Il crée la table `progress` et ses règles d'accès : chacun ne lit et n'écrit que sa propre ligne.
2. Dans **Authentication > URL Configuration**, mets `http://localhost:3000` comme *Site URL* et ajoute `http://localhost:3000/profil` aux *Redirect URLs* (plus l'adresse du site s'il est en ligne).
3. Copie `.env.example` en `.env.local` et remplis l'adresse du projet et la clé publiable (`sb_publishable_…`), visibles dans le bouton **Connect** ou dans **Settings > API Keys**. N'utilise jamais la clé secrète.
4. Relance `npm run dev`, va sur **Mon profil** et demande un lien de connexion par e-mail.

À la connexion, Ohmnia compare la progression du navigateur et celle en ligne, et garde la plus récente. Ensuite, chaque changement est envoyé quelques secondes plus tard.

## Organisation

| Dossier | Contenu |
| --- | --- |
| `src/engine/` | Moteur de circuits (analyse nodale, LED, interrupteurs), banc du niveau 1, correction des missions, défi. Sans dépendance à React, testé avec Vitest. |
| `src/content/niveau-1/` | Contenu du niveau 1 : fiches de cours, quiz et missions au format JSON. |
| `src/components/` | Interface : banc de test en SVG, missions, cours, défis, établis 3D, progression. |
| `src/lib/sync.ts`, `src/lib/supabase.ts` | Sauvegarde en ligne : client Supabase, choix entre version locale et en ligne. |
| `supabase/migrations/` | Script SQL de la table `progress` et de ses règles d'accès. |
| `src/lib/progress.ts` | Profil et progression (XP, badges datés, certificats, activité, compétences). Stockés dans le navigateur, avec export et import JSON depuis la page profil. |
| `src/app/` | Pages Next.js : parcours, niveau 1 et profil. |

## Ajouter une mission

Créer un fichier JSON dans `src/content/niveau-1/missions/`, puis l'ajouter à `src/content/niveau-1/index.ts` :

```json
{
  "id": "veilleuse",
  "level": 1,
  "title": "Veilleuse de chambre",
  "client": "Léa, maman d'un enfant de 4 ans",
  "brief": "Une petite lumière rouge qui reste allumée toute la nuit sur une pile 9 V.",
  "setup": { "volts": 9, "ledColor": "rouge", "ledCount": 1 },
  "target": { "minMilliamps": 5, "maxMilliamps": 10 },
  "resistorWatts": 0.25,
  "xpPerStar": 50
}
```

Un test vérifie automatiquement que chaque mission a au moins une solution dans la série E12.

## Feuille de route

1. Prototype jouable du niveau 1 (fait)
2. Socle : application, moteur testé, format des missions (cette version) ; comptes et sauvegarde en ligne à venir
3. Vue 3D du tableau, schémas normalisés, niveau 3 (électricité domestique)
4. Électronique, triphasé, moteurs, schémas de commande, armoire et dépannage

Les certificats sont internes à Ohmnia : ils ne remplacent ni un diplôme ni une habilitation électrique.
