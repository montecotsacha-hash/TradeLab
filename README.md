# TradeLab

**Apprendre les marchés, suivre ses actifs favoris et progresser à son rythme.**

TradeLab est une application pédagogique d'information sur les marchés, installable (PWA Android / Windows / macOS et application Android via Capacitor). Elle fonctionne **entièrement en local**, sans compte obligatoire, sans courtier et **sans clé API côté client** : les cotations réelles sont fournies par le proxy de marché intégré (Yahoo Finance par défaut, Twelve Data si une clé serveur est configurée), avec un accès public direct en secours.

> ⚠️ **Avertissement** — TradeLab est un outil pédagogique d'information sur les marchés. Ses contenus ne constituent pas des conseils financiers ni des incitations à investir. Aucune transaction réelle n'est possible. Les performances passées ne préjugent pas des résultats futurs.

## Fonctionnalités

| Domaine | Détails |
|---|---|
| **Accueil** | Salutation et date, watchlist (prix, variation, mini-tendance, retrait rapide), progression Academy (leçons terminées, série, badges, prochaine leçon), raccourcis (favori, leçon, marchés, TradeCoach), premiers pas, alertes d'état (hors ligne, stockage, synchronisation, données de marché). |
| **Marchés** | Catalogue de 5 classes d'actifs (cryptomonnaies, actions et ETF, Forex, indices, matières premières), recherche, filtres par catégorie, tri alphabétique ou par variation, favoris. |
| **Fiche actif** | Cours en direct ou différé, variation, badge de fraîcheur, graphique historique (1 j, 1 sem., 1 mois, 1 an, 5 ans), repères de séance, informations sur l'instrument, ajout aux favoris. |
| **Academy** | 150 leçons réparties dans 30 modules, quiz, exercices, badges, série d'apprentissage, glossaire de plus de 40 termes, progression enregistrée localement. |
| **TradeCoach** | Assistant pédagogique 100 % local : réponses structurées (faits, hypothèses, incertitudes), suggestions par niveau et par leçon, glossaire intégré, refus des signaux d'achat/vente et des prédictions. |
| **Paramètres** | Profil (nom, niveau, marchés, objectifs), devise principale, apparence Material You clair (couleur d'accent, animations, haptique), application (installation, mises à jour, stockage), données (export/import JSON, réinitialisations), synchronisation cloud facultative. |
| **Onboarding** | 3 étapes : bienvenue, profil (nom, devise, marchés, niveau), objectifs pédagogiques. Affiché uniquement au premier lancement. |
| **Synchronisation facultative** | Compte Supabase par lien magique, règles Row Level Security, fusion et résolution des conflits avec copie locale de sécurité. Sans configuration, l'application reste 100 % locale. |

## Données de marché

- **Source réelle uniquement** : l'application interroge le proxy `/api/market` (Yahoo Finance par défaut, Twelve Data si une clé est configurée côté serveur). Si le proxy est injoignable, elle tente un accès direct (Yahoo Finance, Binance pour la crypto, ExchangeRate-API pour le Forex).
- **Aucun cours inventé** : si un actif n'est pas couvert ou si la donnée est trop ancienne, l'application affiche « Indisponible » ou « Périmé ».
- Chaque cotation indique sa source, son mode (temps réel ou différé) et son heure de collecte.
- La clé d'un fournisseur payant reste côté serveur et n'est jamais exposée au navigateur.

## Données personnelles et stockage

- Toutes les données (préférences, progression Academy, série, favoris, conversation TradeCoach) sont stockées dans **IndexedDB sur l'appareil** (base `tradelab`, version 3). Aucun mot de passe, aucune donnée bancaire, aucun identifiant de courtier.
- **Export / import JSON** : sauvegarde complète et validée. Les anciennes sauvegardes contenant des champs de simulation (portefeuille, positions, transactions, journal, relevés) restent lisibles : ces champs sont ignorés et la base est nettoyée à la migration.
- Réinitialisations confirmées : formation seule ou application entière.

## Application installable et Android

- **Interface** : thème clair Material You (style Android) sur toute l'interface — surfaces tonales plates, coins arrondis, typographie Roboto embarquée, palette recalculée à partir de la couleur d'accent, transitions de page en fondu et léger glissement (réglage « Animations » : complètes, système ou réduites).
- **PWA** : manifest complet (icônes 192/512/maskable, raccourcis Accueil, Academy, Marchés, `share_target`), service worker généré au build, page de repli `offline.html`, mode hors ligne pour les leçons, le glossaire, les favoris et les préférences.
- **Mises à jour** : bandeau « Nouvelle version disponible » pour la PWA ; dans l'APK Android, vérification de la dernière release GitHub et téléchargement de l'APK dans l'application.
- **Confort natif** : bouton Retour Android qui ferme d'abord une feuille ou une boîte de dialogue, tirer vers le bas pour actualiser les cours (Accueil, Marchés), balayer horizontalement pour changer d'onglet, feuilles glissables, retours haptiques réglables, badge de notifications non lues, partage natif et partage entrant Android vers TradeCoach.
- **Version** : 2.0.0 (`versionCode` 21 pour l'APK).

## Routes

Le routeur utilise le hash : `#/home`, `#/markets`, `#/asset/:id`, `#/academy`, `#/academy/lesson/:id`, `#/academy/coach`, `#/settings`. Les anciennes adresses `#/simulator` et `#/journal` redirigent vers l'accueil. Les onglets déjà visités restent montés pour conserver leur état.

## Technologies et structure

- **Front** : React 19, TypeScript, Vite, Motion, Recharts, Lucide, decimal.js, idb, Supabase JS, vite-plugin-pwa, Capacitor.
- **Contenus** : `src/data/lessons/` (150 leçons), `src/data/glossary.ts`, `src/data/assets.ts` et `shared/assets.json`.
- **Logique** : `src/domain/` (formatage, fraîcheur des cotations, série, académie), `src/services/` (IndexedDB, export/import, marché, coach, synchronisation, appareil), `src/state/` (contexte applicatif et interface), `src/pages/` (Onboarding, Home, Markets, AssetDetail, Academy, LessonDetail, Coach, Settings), `src/components/`.
- **Serveur** : `server/index.mjs` et `server/market-api.mjs` pour le proxy de marché et le service de l'application.

## Commandes

```bash
npm install
npm run dev            # serveur de développement (127.0.0.1:5173) avec proxy de marché
npm test               # tests Vitest
npm run build          # vérification TypeScript + build PWA dans dist/
npm run android:sync   # build web + synchronisation Capacitor
npm run android:build  # APK debug (android/gradlew.bat assembleDebug)
```

## Licence

MIT — voir [LICENSE](LICENSE). TradeLab est un outil pédagogique d'information sur les marchés ; ses contenus ne constituent ni des conseils financiers ni des incitations à investir.
