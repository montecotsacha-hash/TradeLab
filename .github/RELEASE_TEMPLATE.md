# Modèle de notes de release

Les notes des releases publiées par le workflow [`.github/workflows/release.yml`](workflows/release.yml) sont reprises de la section de la version dans [CHANGELOG.md](../CHANGELOG.md) ; le workflow ajoute le lien vers l'APK. Écrire chaque section avec une liste **courte et simple** : une ligne par changement, sans détail technique inutile. N'afficher que les sections utiles.

```md
## X.Y.Z — date

**✅ Ajouté**
- …

**🔧 Modifié**
- …

**🗑️ Retiré**
- …

- Version X.Y.Z (versionCode N).
```

- Ajouter aussi l'entrée correspondante dans [CHANGELOG.md](../CHANGELOG.md) : c'est elle qui sert de notes de release.
- Retirer les sections vides plutôt que d'écrire « aucun ».
- Augmenter la version dans `package.json`, `src/state/defaults.ts` et `android/app/build.gradle` (`versionCode` + 1 et `versionName`).
- L'APK debug est joint automatiquement à la release (même clé de signature que les versions précédentes).
