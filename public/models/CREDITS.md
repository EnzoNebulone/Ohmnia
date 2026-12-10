# Crédits des modèles 3D

- `perso.glb` : corps humain, yeux, dents et langue tirés de **MakeHuman** (base.obj, squelette `default`, cibles « macrodetails » et cibles de visage et de corps pour les 31 réglages de l’éditeur),
  https://github.com/makehumancommunity/makehuman — données publiées sous **CC0 1.0** (domaine public).
  Fichier généré par `scripts/perso/build-mesh.mjs` (proportions, squelette réduit à 22 os, mise à l'échelle du personnage).
- `perso.glb` (maillage « Meches ») et `meches/*.png` : coiffures short02, short04, long01, ponytail01, afro01 et sourcils eyebrow001 des **assets système MakeHuman** (https://github.com/makehumancommunity, copie https://github.com/dmaugis/makehuman-py3-assets), sous licence AGPL v3 avec l'exception CC0 de MakeHuman pour les personnages exportés. Recalage (fichiers .mhclo) fait par `scripts/perso/build-mesh.mjs <data> <assets/base>` ; textures passées en niveaux de gris pour être teintées.
