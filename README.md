# TradeLab

**Apprendre le trading, s'entraîner avec un portefeuille virtuel et suivre sa progression.**

TradeLab est une application pédagogique de trading simulé, installable (PWA Android / Windows / macOS et application Android via Capacitor). Elle fonctionne **entièrement en local**, sans compte obligatoire, sans courtier et sans API payante indispensable.

> ⚠️ **Avertissement** — TradeLab est un outil pédagogique de simulation. Les opérations sont fictives et ne constituent pas des transactions réelles ni des conseils financiers. Les résultats simulés ne préjugent pas des résultats obtenus sur les marchés.

---

## Sommaire

- [Fonctionnalités](#fonctionnalités)
- [Démarrage rapide](#démarrage-rapide)
- [Cotations : mode démonstration et API réelle](#cotations--mode-démonstration-et-api-réelle)
- [Synchronisation cloud facultative (Supabase)](#synchronisation-cloud-facultative-supabase)
- [PWA, hors ligne et installation](#pwa-hors-ligne-et-installation)
- [Application Android (Capacitor)](#application-android-capacitor)
- [Architecture du projet](#architecture-du-projet)
- [Calculs et tests](#calculs-et-tests)
- [Données personnelles et sauvegardes](#données-personnelles-et-sauvegardes)
- [Limites connues](#limites-connues)
- [Licence](#licence)

---

## Fonctionnalités

| Section | Contenu |
|---|---|
| **Onboarding** | 4 écrans animés : bienvenue, profil (nom, devise, marchés, niveau), capital virtuel (1 000 à 50 000 + montant personnalisé), objectifs pédagogiques. Affiché uniquement au premier lancement. |
| **Home** | Capital total animé, solde, positions, gains/pertes, progression Academy, watchlist, activité récente, actions rapides, états skeleton / vide / hors ligne / indisponible. |
| **Markets** | 34 instruments répartis en 5 classes (cryptomonnaies, actions & ETF, Forex, indices, matières premières). Recherche, filtres, tri, favoris, fiche détaillée avec graphique multi-intervalles, source, horodatage et fraîcheur. |
| **Simulator** | Portefeuille virtuel, achat et vente au comptant (positions longues uniquement), frais simulés de 0,10 %, conversion de devise, stop-loss / take-profit, vente partielle, confirmation et reçu, erreurs explicatives. |
| **Journal** | Historique filtrable, statistiques expliquées (taux de réussite, gain/perte moyen, ratio, frais cumulés…), fiche détaillée avec annotations, commentaires, capture d'écran, export CSV. |
| **Academy** | 25 leçons (5 modules), quiz corrigés, exercices interactifs, badges pédagogiques, progression persistante. |
| **TradeCoach** | Assistant pédagogique 100 % local : 37 fiches de connaissances, 69 termes de glossaire, refus des signaux et prédictions, analyse des opérations du journal, réponses adaptées au niveau. |
| **Paramètres** | Profil, devise, thème clair/sombre/auto, 8 accents + couleur personnalisée, animations, export/import JSON, export CSV, réinitialisations confirmées, synchronisation, à propos. |

**Design** : Material You / M3 Expressive, palette OKLCH générée localement, thèmes clair/sombre/auto, animations `motion` avec respect de `prefers-reduced-motion`, responsive 360 → 1440 px (barre inférieure sur mobile, rail latéral à partir de 768 px).

---

## Démarrage rapide

Prérequis : **Node.js ≥ 20.12** (testé avec Node 24).

```bash
npm install
npm run dev       # http://127.0.0.1:5173 (PWA + proxy marché local)
```

| Script | Rôle |
|---|---|
| `npm run dev` | Serveur de développement Vite sur `127.0.0.1:5173`. |
| `npm run build` | Vérification TypeScript puis build de production dans `dist/`. |
| `npm start` | Serveur Node de production : sert `dist/` et le proxy `/api/market`. |
| `npm test` | Tests unitaires Vitest (moteur de trading et TradeCoach). |
| `npm run icons` | Régénère les icônes PWA dans `public/icons/` (sharp). |
| `npm run android:sync` | Build web puis copie dans le projet Android. |
| `npm run android:build` | Compile l'APK de debug avec Gradle. |

Copiez `.env.example` en `.env` uniquement si vous souhaitez activer les services facultatifs. **Sans `.env`, TradeLab fonctionne à 100 % en mode démonstration local.**

---

## Cotations : mode démonstration et API réelle

L'application est indépendante du fournisseur grâce à une couche `MarketProvider` :

- **Mode démonstration (par défaut)** — cours déterministes générés localement, toujours accompagnés de la mention permanente **DONNÉES SIMULÉES** et de la source « Moteur de démonstration TradeLab ». Aucun cours fictif n'est présenté comme réel.
- **Mode API (Twelve Data, facultatif)** — via le proxy serveur `/api/market`. La clé n'est **jamais** exposée au navigateur.

```dotenv
# .env (côté serveur uniquement)
TWELVE_DATA_API_KEY=votre_cle
TWELVE_DATA_REALTIME=false   # true uniquement si votre offre autorise le temps réel
```

- Le proxy (`server/market-api.mjs`) est branché sur `npm run dev` et `npm start`.
- Les cotations API sont marquées **Différé** par défaut (ou **Temps réel** si `TWELVE_DATA_REALTIME=true`), avec horodatage et état de fraîcheur ; une cotation périmée ou indisponible est signalée explicitement, sans invention de prix.
- Si l'API est absente, en erreur ou hors ligne, l'application bascule sur le mode démonstration ou affiche l'indisponibilité.
- `VITE_MARKET_API_URL` permet de pointer vers un proxy distant (ex. hébergement serverless).

> Les quotas et la couverture exacte des instruments dépendent de votre offre Twelve Data. TradeLab n'invente aucun symbole : un actif non couvert affiche « Cotation indisponible ».

---

## Synchronisation cloud facultative (Supabase)

TradeLab reste **local par défaut**. La synchronisation multi-appareils est un plus, pas une dépendance.

1. Créez un projet Supabase (forfait gratuit possible).
2. Dans **SQL Editor**, exécutez [`supabase/schema.sql`](supabase/schema.sql) : table `public.tradelab_backups`, clés étrangères vers `auth.users`, **Row Level Security** (chaque utilisateur lit/écrit uniquement sa ligne), aucune policy anonyme.
3. Dans **Authentication → Providers → Email**, activez le **Magic Link**. Ajoutez l'URL de l'application dans **URL Configuration → Redirect URLs** (`http://127.0.0.1:5173/`, votre domaine, etc.).
4. Renseignez `.env` :

```dotenv
VITE_SUPABASE_URL=https://xxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

5. Redémarrez `npm run dev` puis, dans **Paramètres → Synchronisation**, saisissez votre e-mail pour recevoir un lien de connexion, puis poussez ou récupérez la sauvegarde.

La clé `anon` est publique par conception : la sécurité repose sur les règles RLS. Les erreurs réseau, RLS ou de schéma sont traduites en messages clairs et **ne suppriment jamais les données locales**. Le forfait gratuit Supabase peut mettre un projet en pause après inactivité ; l'application continue de fonctionner localement.

---

## PWA, hors ligne et installation

- Manifest complet (`vite-plugin-pwa`), service worker généré au build (`dist/sw.js`), précache de l'application, icônes 192/512/maskable/apple-touch.
- **Installation** : Chrome/Edge → icône « Installer l'application » (Android et ordinateur) ; Safari macOS/iOS → « Ajouter à l'écran d'accueil ».
- **Hors ligne** : le simulateur, le journal, l'Academy, TradeCoach et les paramètres fonctionnent sans réseau après la première visite ; les cotations API et la synchronisation attendent la reconnexion. Une page `public/offline.html` est fournie comme écran de repli.
- En production, servez le site en **HTTPS** (obligatoire pour l'installation et le service worker).
- Déploiement statique : `npm run build` puis publiez `dist/`. Pour GitHub Pages sous `/<dépôt>/`, définissez `VITE_BASE=/<dépôt>/` au build.

---

## Application Android (Capacitor)

Le projet Capacitor est configuré dans `capacitor.config.ts` (`appId: com.tradelab.app`, `webDir: dist`).

Prérequis pour compiler soi-même : **JDK 21+** et **Android SDK** (variables `ANDROID_HOME` / `ANDROID_SDK_ROOT`).

```bash
npm run android:sync
npm run android:build
# APK généré : android/app/build/outputs/apk/debug/app-debug.apk
```

Les releases GitHub joignent un APK de debug (`TradeLab-<version>-debug.apk`) à chaque version importante. C'est un APK **de test**, non signé pour le Play Store : Android demandera d'autoriser l'installation depuis une source inconnue.

> La PWA et le projet Android embarqué fonctionnent sans clé API (mode démonstration). Pour utiliser le proxy de marché en direct dans l'APK, configurez `VITE_MARKET_API_URL` vers un proxy HTTPS distant avant `npm run android:sync`.

---

## Architecture du projet

```text
TradeLab/
├─ public/                  favicon, offline.html, icônes PWA
├─ scripts/                 generate-icons.mjs (sharp)
├─ server/                  serveur de production + proxy marché Twelve Data
├─ shared/assets.json       catalogue d'actifs partagé
├─ supabase/schema.sql      table + RLS de synchronisation
├─ src/
│  ├─ components/           design system (ui.tsx), graphiques, ticket, coach, overlays…
│  ├─ data/                 actifs, 25 leçons (module1→5), glossaire, badges
│  ├─ domain/               decimal, trading, valuation, stats, academy, currency, format
│  ├─ hooks/                notifications
│  ├─ pages/                Onboarding, Home, Markets, AssetDetail, Simulator, Journal,
│  │                        TransactionDetail, Academy, LessonDetail, Coach, Settings
│  ├─ services/             IndexedDB (idb), export/import, Supabase, marché (démo + live),
│  │                        coach (moteur + base de connaissances)
│  ├─ state/                AppContext (données/actions), UIContext (toasts, ticket, réseau)
│  ├─ styles/               base.css, shell.css, pages.css, learn.css
│  ├─ theme/scheme.ts       palettes OKLCH Material 3 (clair/sombre, accents)
│  ├─ App.tsx, router.ts, main.tsx
├─ capacitor.config.ts
└─ vite.config.ts
```

**Choix techniques** : React 19, TypeScript 7, Vite 8, CSS personnalisé à variables Material 3 (aucune bibliothèque UI), `motion` pour les animations, Recharts pour les graphiques, Lucide pour les icônes, `decimal.js` pour l'arithmétique financière, `idb` pour IndexedDB.

Le routeur est basé sur le hash (`#/home`, `#/markets`, `#/asset/:id`, `#/simulator`, `#/journal`, `#/journal/tx/:id`, `#/academy`, `#/academy/lesson/:id`, `#/academy/coach`, `#/settings`). Les onglets déjà visités restent montés pour conserver leur état.

---

## Calculs et tests

- **Arithmétique décimale exacte** (`decimal.js`) pour tous les montants, quantités, frais et conversions ; arrondi monétaire au centime (`ROUND_HALF_UP`).
- **Frais** : 0,10 % par opération. **Conversion de devise** : taux disponible dans les cotations, sinon opération bloquée avec message explicatif.
- **Prix moyen d'entrée** recalculé à chaque achat (frais inclus dans le coût de revient) ; vente partielle au prorata ; résultat latent = (prix actuel − prix moyen) × quantité, le résultat réalisé tenant compte des frais.
- **Stop-loss / take-profit** surveillés à chaque nouvelle cotation ; un avertissement rappelle que le déclenchement simulé ne garantit pas un prix réel.
- **Blocages** : solde insuffisant, vente supérieure à la quantité détenue, quantité nulle/négative, actif non simulable (Forex, indices, matières premières), cotation absente ou périmée.

```bash
npm test
# src/domain/trading.test.ts     25 tests — achat, vente, frais, conversion, SL/TP, erreurs
# src/services/coach/coachEngine.test.ts  13 tests — réponses, refus, analyse contextuelle
```

---

## Données personnelles et sauvegardes

- Toutes les données (préférences, portefeuille, transactions, notes, progression, favoris, conversation Coach) sont stockées dans **IndexedDB sur l'appareil**. Aucun mot de passe, aucune donnée bancaire, aucun identifiant de courtier.
- **Paramètres → Données** : export/import JSON complet (validé et compatible avec les sauvegardes distantes), export CSV du journal, réinitialisations confirmées.
- Les corrections d'annotations sont conservées dans l'historique de la transaction ; les opérations financières simulées restent traçables.
- Les captures d'écran ajoutées au journal sont redimensionnées et stockées localement.

---

## Limites connues

- **Simulation** : uniquement au comptant, positions longues, pour les actions, ETF et cryptomonnaies. Le Forex, les indices et les matières premières sont **suivis mais non simulables** dans cette version (aucun levier, CFD ou multiplicateur inventé).
- **Cours live Twelve Data** et **synchronisation Supabase** nécessitent vos propres identifiants ; sans eux, ils ne sont pas activables. Ils n'ont pas été validés contre un compte réel dans ce dépôt.
- **TradeCoach** est un moteur local à base de règles et de connaissances rédigées : il ne fait pas d'IA générative et refuse volontairement prédictions et signaux personnalisés.
- L'APK publié dans les releases est un **build de debug** (non destiné au Play Store).
- Les performances passées d'une simulation ne préjugent aucunement des résultats réels.

---

## Licence

[MIT](LICENSE) — TradeLab est fourni à des fins éducatives, sans aucune garantie.
