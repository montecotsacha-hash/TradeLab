# Journal des modifications

Chaque release GitHub reprend une liste courte de ce qui a été **ajouté**, **modifié** ou **retiré**.

## 2.2.7 — 28 décembre 2026

✅ **Ajouté**
- Réglages (À propos) : bouton « Journal des modifications » pour ouvrir l’historique des versions sur GitHub.

🔧 **Modifié**
- Version 2.2.7 (versionCode 32).

## 2.2.6 — 28 décembre 2026

✅ **Ajouté**
- Publication automatique : à chaque push sur `main`, un workflow GitHub Actions teste le projet, construit l'APK debug, vérifie sa version et sa signature, puis publie la release GitHub avec l'APK joint (notes reprises du journal).

🔧 **Modifié**
- L'APK est signé avec la même clé que les versions déjà installées : la mise à jour intégrée fonctionne comme avant. Le workflow s'arrête si la signature diffère.
- Version 2.2.6 (versionCode 31).

## 2.2.5 — 28 décembre 2026

🔧 **Modifié**
- Site (PWA) : `index.html`, `sw.js`, le manifeste et la page hors ligne sont envoyés avec les en-têtes `no-store` du navigateur et du CDN (`CDN-Cache-Control`, `Cloudflare-CDN-Cache-Control`). Le CDN de la plateforme peut encore garder une copie de courte durée pendant un déploiement.
- Site (PWA) : tests automatisés du worker (fichier `/assets/…` introuvable → 404 non mis en cache, vrais assets immuables, `index.html` et `sw.js` sans cache, proxy de marché hors cache).
- Version 2.2.5 (versionCode 30).

## 2.2.4 — 28 décembre 2026

🔧 **Modifié**
- Site (PWA) : un fichier `/assets/…` introuvable (déploiement en cours de propagation, ancien chunk d’une page en cache) renvoie désormais une erreur 404 non mise en cache, au lieu de la page HTML de repli mise en cache un an comme un fichier immuable.
- Site (PWA) : `index.html`, `sw.js`, le manifeste et la page hors ligne sont envoyés avec des en-têtes `no-store` (navigateur et CDN).
- Version 2.2.4 (versionCode 29).

## 2.2.3 — 28 décembre 2026

🔧 **Modifié**
- Mise à jour PWA : « Redémarrer » envoie directement l’ordre d’activation au service worker en attente et recharge dès que la nouvelle version a réellement pris la main, même si le navigateur n’émet pas l’événement de changement de contrôleur.
- Android : l’APK téléchargé est vérifié (même certificat que l’application installée) avant d’ouvrir l’installateur, un téléchargement en attente ou une permission accordée reprend après un redémarrage, et un téléchargement dans le navigateur est proposé si l’installation intégrée échoue.
- Un bandeau de mise à jour obsolète disparaît dès que la version installée est déjà à jour.
- Version 2.2.3 (versionCode 28).

## 2.2.2 — 28 décembre 2026

🔧 **Modifié**
- Mise à jour PWA : contrôle automatique pendant que l’application reste ouverte (environ toutes les 5 minutes), sans attendre un retour au premier plan.
- Android : l’ancien APK téléchargé est effacé du stockage une fois la mise à jour installée ou reconnu obsolète.
- Version 2.2.2 (versionCode 27).

## 2.2.1 — 28 décembre 2026

🔧 **Modifié**
- Mise à jour PWA : contrôle automatique plus fréquent (toutes les 5 minutes environ au lieu de 30) pour afficher le bandeau plus vite.
- Android : un APK téléchargé lors d’une session précédente est ignoré s’il n’est pas plus récent que l’application installée (pas de réinstallation ni de boucle après une mise à jour).
- Version 2.2.1 (versionCode 26).

## 2.2.0 — 28 décembre 2026

✅ **Ajouté**
- Journal de bord : nouvel onglet qui récapitule l’activité d’apprentissage sur l’appareil.
- Entraînement illimité : leçons générées sans plafond au-delà du parcours (plus de 1 150 leçons disponibles).

🔧 **Modifié**
- Mises à jour PWA et APK fiabilisées : bandeau affiché uniquement quand une nouvelle version est prête, un seul rechargement après « Redémarrer », installation Android sans boucle.
- Version 2.2.0 (versionCode 25).

## 2.1.1 — 24 décembre 2026

🔧 **Modifié**
- Mise à jour Android plus fiable : la version installée de l’APK fait foi, le fichier téléchargé est vérifié et l’installateur s’ouvre au retour dans l’application.
- Mise à jour du site (PWA) : la nouvelle version reste en attente, le bandeau n’apparaît que lorsqu’elle est prête et « Redémarrer » charge réellement la nouvelle version.
- Plus de bandeau de mise à jour après une mise à jour installée ; purge des anciens caches web au premier démarrage après mise à jour.
- Version 2.1.1 (versionCode 24).

## 2.1.0 — 24 décembre 2026

✅ **Ajouté**
- Graphiques interactifs en SVG natif (curseur, infobulle, périodes) sans bibliothèque externe.
- Onglets conservés en mémoire : recherche et défilement retrouvés instantanément.
- Cache immuable d'un an pour les fichiers versionnés.

🔧 **Modifié**
- Démarrage et navigation beaucoup plus rapides : écrans chargés à la demande, accueil affiché sans attendre les cotations.
- Academy et TradeCoach plus fluides : moins de rendus inutiles, animations CSS, unités peintes à la demande.
- Enregistrement local incrémental et requêtes de cotations en parallèle.
- Version 2.1.0 (versionCode 23).

🗑️ **Retiré**
- Recharts, decimal.js et le moteur d'animation de la coque (remplacés par SVG, nombres natifs et CSS).

## 2.0.1 — 24 décembre 2026

✅ **Ajouté**
- Nouveau logo TradeLab sur le site, l'application, les icônes et l'écran de démarrage.
- Captures d'écran, vidéo de présentation et README illustré (émojis, palette, descriptions courtes).
- Journal des modifications et modèle de notes pour chaque release.

🔧 **Modifié**
- Favicon, icône Apple, icônes maskables, icônes Android et page hors ligne au nouveau logo.
- Version 2.0.1 (versionCode 22).

🗑️ **Retiré**
- Ancien logo violet et ancien écran de démarrage « TL ».

## 2.0.0 — 24 décembre 2026

✅ **Ajouté**
- Thème clair Material You Android sur toute l'interface.
- Transitions animées entre les pages.
- Police Roboto embarquée, nouvel écran hors ligne, exercices numériques Material 3.

🔧 **Modifié**
- Toutes les pages : Accueil, Marchés, Academy, leçons, TradeCoach, Réglages, Onboarding.
- Icônes et écran de démarrage Android en clair.

🗑️ **Retiré**
- Thème sombre et sélecteur de thème, mascotte Nova, emojis, confettis, dégradés et icônes « IA ».

## 1.9.5 — 24 décembre 2026

🔧 **Modifié**
- Animation de la mascotte arrêtée immédiatement en mode « Réduites » ou « Système ».
- Inclut les animations complètes de la 1.9.4.

## 1.9.4 — 24 décembre 2026

🔧 **Modifié**
- Animations complètes (mascotte, compteurs, onboarding) pilotées par le réglage de l'application, même si Windows coupe les animations.

## 1.9.3 — 24 décembre 2026

🔧 **Modifié**
- Les profils « Système » passent une fois en « Complètes » ; le choix reste modifiable ensuite.

## 1.9.2 — 24 décembre 2026

🔧 **Modifié**
- Démarrage tolérant aux anciennes données incomplètes, nettoyage des copies de sécurité héritées, animations complètes par défaut.

## 1.9.1 — 24 décembre 2026

✅ **Ajouté**
- Barre inférieure flottante et rail latéral flottant.

🔧 **Modifié**
- Migration IndexedDB renforcée, import JSON assaini, accent violet Material You par défaut.

🗑️ **Retiré**
- Champs hérités du simulateur, favoris inconnus et entrées invalides.

## 1.9.0 — 23 décembre 2026

✅ **Ajouté**
- Trois onglets : Accueil, Marchés, Academy (avec TradeCoach).
- Cotations réelles uniquement, aucun cours inventé.
- 150 leçons et glossaire conservés, contenus reformulés.

🔧 **Modifié**
- Données locales simplifiées (IndexedDB v3), import JSON tolérant aux anciennes sauvegardes.

🗑️ **Retiré**
- Simulation : portefeuille virtuel, positions, transactions, journal, relevés et mode démonstration.

## 1.8.2 — 23 décembre 2026

🔧 **Modifié**
- Barre du haut descendue sous la barre d'état Android (marges système et encoche).

## 1.8.1 — 23 décembre 2026

🔧 **Modifié**
- Export CSV du journal possible même sans opération.

## 1.8.0 — 23 décembre 2026

✅ **Ajouté**
- Mise à jour Android téléchargée et installée depuis l'application.
- Autorisation unique « Installer des applications inconnues » et suivi dans le bandeau et les Réglages.

## 1.7.1 — 23 décembre 2026

🔧 **Modifié**
- Brouillons des Réglages conservés, onglet actif reflété dans l'URL, vérification GitHub rétablie sur le web.

🗑️ **Retiré**
- Code mort.

## 1.7.0 — 23 décembre 2026

🔧 **Modifié**
- Journal simplifié, export CSV fiable, barre du haut statique, navigation plate et Réglages en onglets.

🗑️ **Retiré**
- Bouton « Nouvelle opération ».

## 1.6.1 — 23 décembre 2026

🔧 **Modifié**
- Plus de saut de la barre de navigation lors de la pression.

## 1.6.0 — 23 décembre 2026

✅ **Ajouté**
- Détection des nouvelles versions GitHub et mise à jour sans quitter l'application.

## 1.5.1 — 23 décembre 2026

🔧 **Modifié**
- Barre supérieure statique, barre inférieure fixe, texte plus lisible, saut de la barre corrigé.

🗑️ **Retiré**
- Dégradés.

## 1.5.0 — 23 décembre 2026

✅ **Ajouté**
- Partage entrant Android vers TradeCoach.
- Feuilles glissables vers le bas.
- Bandeau hors ligne global.

## 1.4.0 — 23 décembre 2026

✅ **Ajouté**
- Tirer pour actualiser et balayage horizontal entre onglets.
- Badge de notifications non lues, bouton « Partager TradeLab », protection du stockage local.

## 1.3.0 — 23 décembre 2026

✅ **Ajouté**
- Bandeau d'installation PWA (invite native, guide iOS) et mises à jour à la demande.
- Bouton Retour Android, retours haptiques, section Application dans les Réglages.
- Mode installé : zones sûres, écran de démarrage et page hors ligne.

## 1.2.0 — 23 décembre 2026

✅ **Ajouté**
- Site tradelab et proxy de marché Yahoo Finance.
- 150 leçons en 30 unités et glossaire de 164 termes.
- Série d'apprentissage et animations d'onglets et de sections.

🔧 **Modifié**
- Mascotte Nova à la place du personnage vert, CTA et halo de l'Academy en violet/bleu Material.

## 1.1.0 — 23 décembre 2026

✅ **Ajouté**
- Interface Material You : navigation flottante, rail latéral, surfaces tonales, thème violet.
- Cotations réelles Yahoo Finance via proxy (Twelve Data en option).
- Academy façon Duolingo : unités colorées, chemin en zigzag, lecteur immersif, quiz notés sur 75 %.

🔧 **Modifié**
- Correctifs sur les cotations différées et la validation des leçons.
