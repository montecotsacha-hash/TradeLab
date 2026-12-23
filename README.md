# TradeLab

**Apprendre le trading, s'entraîner avec un portefeuille virtuel et suivre sa progression.**

TradeLab est une application pédagogique de trading simulé, installable (PWA Android / Windows / macOS et application Android via Capacitor). Elle fonctionne **entièrement en local**, sans compte obligatoire, sans courtier et **sans clé API** : les cotations réelles sont fournies par Yahoo Finance via le proxy intégré.

**Site en ligne :** [https://tradelab-14h1ya.freebuff.site](https://tradelab-14h1ya.freebuff.site) (Sites Freebuff : Worker + assets statiques, proxy Yahoo Finance sous `/api/market/*`).

> ⚠️ **Avertissement** — TradeLab est un outil pédagogique de simulation. Les opérations sont fictives et ne constituent pas des transactions réelles ni des conseils financiers. Les résultats simulés ne préjugent pas des résultats obtenus sur les marchés.

---

## Sommaire

- [Fonctionnalités](#fonctionnalités)
- [Démarrage rapide](#démarrage-rapide)
- [Cotations : données réelles par défaut](#cotations--données-réelles-par-défaut)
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
| **Journal** | Historique filtrable et épuré, résumé en 3 chiffres (résultat cumulé, taux de réussite, nombre d'opérations), fiche détaillée avec annotations, export CSV possible même sans opération (le fichier contient alors seulement les colonnes), téléchargement web ou enregistrement dans Téléchargements sur Android. |
| **Academy** | Parcours ludique en **150 leçons (30 unités)** : 25 leçons historiques + 125 nouvelles leçons avancées, dont **52 leçons rédigées** (psychologie, fondamental, figures, indicateurs, risque avancé, ordres, stratégies, actions/crypto/Forex, matières premières, ETF, statistiques, fiscalité, algo, sécurité, études de cas, mathématiques, régulation, révisions, maîtrise) et **73 ateliers chiffrés déterministes contextualisés par unité** (12 types de calcul : frais, taille de position, ratio risque/rendement, PnL, prix moyen, change, drawdown, intérêts composés, PER, rendement, espérance, DCA ; réponse mise en cases et ordre des options variable). Unités colorées et chemin en zigzag, lecteur immersif (étapes courtes, correction immédiate, mascotte originale **Nova**, confettis, quiz validé à 75 %), **série d'apprentissage (« streak ») persistante** avec frise des 7 derniers jours, record, paliers (3, 7, 14, 30, 60, 100, 180, 365 jours) et 20 badges. Questions centrées sur le trading. |
| **TradeCoach** | Assistant pédagogique 100 % local : 37 fiches de connaissances, 164 termes de glossaire, refus des signaux et prédictions, analyse des opérations du journal, réponses adaptées au niveau. |
| **Paramètres** | Sections en onglets simples : Profil, Devise principale, Apparence (thème, accents, animations), Application (installation, mise à jour, haptique, stockage, partage), Données (export/import JSON, export CSV, réinitialisations), Synchronisation, À propos. |
| **Comportement natif (PWA)** | Bandeau d’installation sur l’accueil (invite native ou procédure guidée Android/iOS/ordinateur, report 14 jours), bouton **Redémarrer** quand une nouvelle version est prête, bouton **Retour** Android qui ferme d’abord la feuille ou boîte de dialogue ouverte, retours haptiques réglables, **tirer vers le bas pour actualiser** les cours, **balayer horizontalement** pour changer d’onglet, badge de l’icône avec les notifications non lues, partage natif, **partage entrant Android** (recevoir un texte ou un lien d’une autre application dans TradeCoach), **feuilles glissables vers le bas** pour fermer, **bandeau hors ligne global**, stockage local protégé, mode plein écran sans barre d’adresse avec respect des zones sûres, 4 raccourcis d’application (Simulateur, Academy, Journal, Marchés). |

**Design** : Material You / M3 Expressive avec accent violet par défaut (`#6750A4`, 9 accents + couleur libre), surfaces tonales et fond ambiant, thèmes clair/sombre/auto. **Navigation flottante** : pilule inférieure translucide sur mobile, rail latéral flottant à partir de 768 px, barre supérieure en pilule, indicateur actif animé (`layoutId`), icônes qui rebondissent, ripple sur les boutons, chiffres animés avec flash hausse/baisse, courbes tracées progressivement, sparklines animées, graphiques Recharts animés. **Animations de page** : changement d'onglet par glissement directionnel + fondu/flou avec contenu en cascade (Web Animations API, état des onglets préservé), apparition des sections au défilement (IntersectionObserver, cascade légère), barre de progression de lecture fixe en haut et défilement fluide. Tout est désactivé avec `prefers-reduced-motion` ou le réglage « animations réduites ». Responsive 360 → 1440 px.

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
| `npm test` | Tests unitaires Vitest (moteur de trading, TradeCoach, intégrité du parcours, série d'apprentissage, natif PWA, état de mise à jour, sauvegarde, partage entrant). |
| `npm run icons` | Régénère les icônes PWA (`public/icons/`) et les ressources Android (icônes, splash) avec sharp. |
| `npm run android:sync` | Build web puis copie dans le projet Android. |
| `npm run android:build` | Compile l'APK de debug avec Gradle. |

Copiez `.env.example` en `.env` uniquement si vous souhaitez activer les services facultatifs (Twelve Data, Supabase, proxy distant). **Sans `.env`, `npm run dev` et `npm start` fournissent déjà de vraies cotations de marché.**

---

## Cotations : données réelles par défaut

L'application est indépendante du fournisseur grâce à une couche `MarketProvider` :

- **Cotations réelles Yahoo Finance (par défaut, sans clé)** — le proxy serveur `/api/market` interroge Yahoo Finance côté serveur (en-tête navigateur requis par Yahoo, jamais exposé au navigateur) pour les 34 instruments : actions et ETF, crypto, Forex, indices et matières premières. La barre supérieure affiche « RÉEL » et les pages « Cotations réelles ». Les cours sont marqués **Différé** avec l'heure de marché (`quoteTime`), l'heure de collecte et la source « Yahoo Finance ».
- **Mode API Twelve Data (facultatif)** — si `TWELVE_DATA_API_KEY` est définie dans `.env`, Twelve Data remplace Yahoo Finance. La clé reste côté serveur.
- **Mode démonstration** — uniquement si vous le forcez dans **Paramètres → Données de marché**, ou si aucune source n'est joignable. Les cours simulés portent toujours la mention **DONNÉES SIMULÉES**.

```dotenv
# .env (côté serveur uniquement, facultatif)
TWELVE_DATA_API_KEY=votre_cle          # vide = Yahoo Finance (par défaut)
TWELVE_DATA_REALTIME=false             # true uniquement si votre offre Twelve Data autorise le temps réel
```

- Routes du proxy : `/api/market/health`, `/api/market/quotes?ids=aapl,btc,…`, `/api/market/history?id=aapl&range=1M`. Cache court (45 s pour les cours, 5 min pour l'historique), lots de 8 actifs, délai maximal de 9 s par appel.
- **Fraîcheur** : une cotation différée (Yahoo, FX quotidien) reste utilisable après la clôture tant qu'elle a été collectée récemment auprès du fournisseur ; l'heure du dernier échange réel reste affichée. Une cotation vraiment indisponible est signalée sans invention de prix.
- **Accès direct sans proxy** (APK ou site statique) : l'APK active `CapacitorHttp` pour interroger Yahoo Finance directement ; si Yahoo est injoignable (CORS), repli sur Binance (crypto, temps réel) et ExchangeRate-API (Forex quotidien). Les actions, indices et matières premières demandent alors le proxy serveur ou un accès direct autorisé.
- `VITE_MARKET_API_URL` permet de pointer vers un proxy distant (ex. hébergement serverless) avant `npm run build` / `npm run android:sync`.

> TradeLab n'invente aucun symbole : un actif non couvert affiche « Cotation indisponible ». Les cotations Yahoo Finance sont différées et fournies à titre informatif ; elles peuvent être indisponibles si Yahoo limite les requêtes.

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

- Manifest complet (`vite-plugin-pwa`) : `id`, `display_override` (`standalone`, `minimal-ui`), `launch_handler` (`navigate-existing`), `share_target` (`GET ./share-target`, champs `title`, `text`, `url`), thème `#6750A4`, 4 raccourcis (Simulateur, Academy, Journal, Marchés), service worker généré au build (`dist/sw.js`), précache de l'application, icônes 192/512/maskable/apple-touch.
- **Installation** : Chrome/Edge → invite native « Installer l'application » (Android et ordinateur) ou bandeau **Installer TradeLab** sur l'accueil ; Safari macOS/iOS → procédure guidée « Partager → Sur l'écran d'accueil → Ajouter ». Le bandeau peut être masqué 14 jours et réaffiché depuis **Paramètres → Application**. Sans invite native disponible (ordinateur, Firefox, Safari), le bandeau n'est pas affiché et les instructions restent dans les Paramètres.
- **Mises à jour** : le service worker est enregistré en mode « prompt ». Une nouvelle version publiée déclenche un bandeau **Nouvelle version disponible** avec le bouton **Redémarrer** (activation du nouveau service worker puis rechargement). La vérification est aussi lancée automatiquement au retour dans l'application (au plus toutes les 30 minutes) et manuellement dans **Paramètres → Application**. Dans l'APK Android, TradeLab vérifie la dernière release GitHub et propose **Mettre à jour** : l'APK est téléchargé dans l'application (DownloadManager), puis l'installateur Android s'ouvre directement. La première fois, Android demande d'autoriser l'installation depuis TradeLab (réglage « Installer des applications inconnues ») ; le téléchargement reprend automatiquement au retour dans l'application. Le toast « prêt à fonctionner hors ligne » confirme la fin du précache.
- **Comportement application** : en mode installé, la barre supérieure et le contenu respectent les zones sûres (`safe-area-inset-*`), le rebond de page est désactivé (`overscroll-behavior`), les retours haptiques (`navigator.vibrate`) accompagnent le changement d'onglet, les réponses aux exercices et les opérations simulées (désactivables dans **Paramètres → Application**). Une feuille ou boîte de dialogue ouverte pousse une entrée d'historique : le bouton Retour Android la ferme au lieu de quitter la page.
- **Gestes tactiles** : sur Accueil, Marchés et Simulateur, tirer vers le bas en haut de page affiche « Tirez pour actualiser » puis actualise les cours au relâchement (seuil avec résistance élastique). Sur une page principale, balayer horizontalement passe à l'onglet voisin sans bouclage ; les graphiques, champs, feuilles, barres de navigation et zones à défilement horizontal gardent leur geste natif. Une feuille (glossaire, etc.) se ferme aussi en la faisant glisser vers le bas depuis sa poignée ou son en-tête (au-delà de 92 px ou geste rapide dès 24 px) ; un petit glissement la remet en place.
- **Partage, stockage et badge** : **Paramètres → Application** affiche l'espace de stockage utilisé, l'état de protection et un bouton « Protéger mes données locales » (`navigator.storage.persist`). Le bouton « Partager TradeLab » ouvre la feuille de partage Android (`navigator.share`) ou copie le lien dans le presse-papiers. TradeLab reçoit aussi les partages entrants (`/share-target?title=…&text=…&url=…`) : le texte devient un brouillon dans TradeCoach, avec un encart « Contenu partagé importé » et le champ prérempli (l'URL est nettoyée ensuite pour ne pas réimporter le brouillon au rechargement). Le nombre de notifications non lues est reporté sur l'icône de l'application installée (Badging API, Chrome Android et ordinateur).
- **Hors ligne** : le simulateur, le journal, l'Academy, TradeCoach et les paramètres fonctionnent sans réseau après la première visite ; les cotations API et la synchronisation attendent la reconnexion. Un bandeau global « Hors ligne » s'affiche au-dessus du contenu dès que l'appareil perd le réseau et disparaît à la reconnexion. Une page `public/offline.html` (aux couleurs de l'application, clair/sombre) est fournie comme écran de repli.
- En production, servez le site en **HTTPS** (obligatoire pour l'installation et le service worker).
- **Site en ligne (Sites Freebuff)** : [https://tradelab-14h1ya.freebuff.site](https://tradelab-14h1ya.freebuff.site) — environnement de production publié ; aperçu : [https://tradelab-14h1ya-preview.freebuff.site](https://tradelab-14h1ya-preview.freebuff.site). Le manifeste `freebuff-site.json` associe le Worker `worker/index.mjs` (sert `dist/` via `env.ASSETS` + proxy `/api/market/health|quotes|history` Yahoo Finance) au dossier `dist/`. Identifiant du site : `84c60c83-7d9f-42a4-8de4-8d53ac77f329`. Après `npm run build`, déployez `dist/` avec ce manifeste via Sites.
- Déploiement statique : `npm run build` puis publiez `dist/`. Pour GitHub Pages sous `/<dépôt>/`, définissez `VITE_BASE=/<dépôt>/` au build. Sans le Worker, le site statique utilise l'accès direct Yahoo/Binance/ExchangeRate-API de l'APK.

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

> Dans l'APK, `CapacitorHttp` (client HTTP natif) est activé dans `capacitor.config.ts` pour permettre à l'application d'interroger Yahoo Finance sans blocage CORS, avec repli crypto/FX (Binance, ExchangeRate-API). L'APK 1.5.0 est compilé avec le proxy déployé : `VITE_MARKET_API_URL=https://tradelab-14h1ya.freebuff.site/api/market npm run android:sync` puis `npm run android:build`. Sans cette variable, l'APK tente l'accès direct. Le partage entrant par `share_target` est une fonctionnalité PWA du navigateur : l'APK Capacitor ne déclare pas encore d'intention Android de partage équivalente.

---

## Architecture du projet

```text
TradeLab/
├─ public/                  favicon, offline.html, icônes PWA
├─ scripts/                 generate-icons.mjs, generate-android-assets.mjs (sharp)
├─ server/                  serveur de production + proxy marché (Yahoo Finance, Twelve Data facultatif)
├─ worker/index.mjs         Worker Sites : assets dist/ + proxy marché Yahoo /api/market/*
├─ freebuff-site.json       manifeste de déploiement Sites (preview + production)
├─ shared/assets.json       catalogue d'actifs partagé
├─ supabase/schema.sql      table + RLS de synchronisation
├─ src/
│  ├─ components/           design system (ui.tsx), graphiques, ticket, coach, overlays…
│  ├─ data/                 actifs, 150 leçons (module1→5 + curriculum1→9 + ateliers chiffrés), glossaire (164 termes), badges
│  ├─ domain/               decimal, trading, valuation, stats, academy, streak, currency, format
│  ├─ hooks/                notifications, useScrollReveal, useNativeState, useNativeGestures
│  ├─ pages/                Onboarding, Home, Markets, AssetDetail, Simulator, Journal,
│  │                        TransactionDetail, Academy, LessonDetail, Coach, Settings
│  ├─ services/             IndexedDB (idb), export/import, Supabase, marché (démo + live),
│  │                        coach (moteur + base de connaissances), natif PWA (native.ts),
│  │                        cycle de vie du service worker (pwa.ts, pwaCore.ts),
│  │                        partage entrant (shareTarget.ts), gestes tactiles (gestures.ts), capacités de l'appareil
│  │                        (device.ts : partage, stockage, badge)
│  ├─ state/                AppContext (données/actions), UIContext (toasts, ticket, réseau)
│  ├─ styles/               base.css, shell.css, pages.css, learn.css, expressive.css (refonte M3), duo.css (Academy), native.css (mode installé, bannières)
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
# src/domain/trading.test.ts     26 tests — achat, vente, frais, conversion, SL/TP, erreurs
# src/services/coach/coachEngine.test.ts  13 tests — réponses, refus, intégrité des 150 leçons et du glossaire
# src/domain/streak.test.ts       8 tests — série, record, paliers, frise des 7 jours, migration, séries de plus d'un an
# src/services/native.test.ts     5 tests — plateformes, mode autonome, bandeau d'installation, report, haptique
# src/services/pwaCore.test.ts    2 tests — états du service worker, espacement des vérifications
# src/services/exportImport.test.ts 2 tests — réglage haptique par défaut, sauvegardes anciennes et invalides
# src/services/gestures.test.ts   6 tests — tirer pour actualiser, seuils, balayage d'onglet sans bouclage, fermeture des feuilles
# src/services/shareTarget.test.ts 6 tests — brouillon depuis un partage, URL /share-target, redirection, longueur maximale
# src/services/device.test.ts     6 tests — partage natif, tailles de stockage, badge de l'icône, repli
# Total : 74 tests
```

---

## Données personnelles et sauvegardes

- Toutes les données (préférences, portefeuille, transactions, notes, progression, série d'apprentissage, favoris, conversation Coach) sont stockées dans **IndexedDB sur l'appareil**. Aucun mot de passe, aucune donnée bancaire, aucun identifiant de courtier.
- **Paramètres → Données** : export/import JSON complet (validé et compatible avec les sauvegardes distantes), export CSV du journal, réinitialisations confirmées.
- Les corrections d'annotations sont conservées dans l'historique de la transaction ; les opérations financières simulées restent traçables.
- Les captures d'écran ajoutées au journal sont redimensionnées et stockées localement.

---

## Limites connues

- **Simulation** : uniquement au comptant, positions longues, pour les actions, ETF et cryptomonnaies. Le Forex, les indices et les matières premières sont **suivis mais non simulables** dans cette version (aucun levier, CFD ou multiplicateur inventé).
- **Cotations Yahoo Finance** : réelles mais **différées** (non temps réel), sans garantie de disponibilité (limitation de débit possible côté Yahoo). Les cotations restent indicatives et ne servent qu'à la simulation pédagogique. Elles ont été vérifiées depuis le proxy sur les 5 classes d'actifs ; l'accès direct `CapacitorHttp` dans l'APK n'a pas pu être testé sur un appareil.
- **Twelve Data** et **synchronisation Supabase** restent facultatifs et nécessitent vos propres identifiants ; ils n'ont pas été validés contre un compte réel dans ce dépôt.
- **TradeCoach** est un moteur local à base de règles et de connaissances rédigées : il ne fait pas d'IA générative et refuse volontairement prédictions et signaux personnalisés.
- L'APK publié dans les releases est un **build de debug** (non destiné au Play Store). L'installation PWA, le bandeau de mise à jour, le bouton Retour, le balayage d'onglet, le geste « tirer pour actualiser », le glissement des feuilles vers le bas et le partage entrant (route `/share-target`) ont été vérifiés dans Chromium (dont avec des événements tactiles simulés) ; ils n'ont pas été testés sur un appareil Android physique, et les vibrations ne s'expriment pas sur ordinateur. Le partage entrant Web Share Target ne s'applique pas à l'APK Capacitor (pas encore d'intention Android équivalente). Le partage natif et la protection du stockage dépendent du navigateur : sur ordinateur sans feuille de partage, le lien est copié si le presse-papiers est autorisé.
- Les performances passées d'une simulation ne préjugent aucunement des résultats réels.

---

## Licence

[MIT](LICENSE) — TradeLab est fourni à des fins éducatives, sans aucune garantie.
