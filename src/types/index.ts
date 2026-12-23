// ─────────────────────────────────────────────────────────────
// TradeLab — types partagés
// ─────────────────────────────────────────────────────────────

export type AssetCategory = 'crypto' | 'stocks' | 'forex' | 'indices' | 'commodities';

export interface Asset {
  id: string;
  name: string;
  symbol: string;
  category: AssetCategory;
  currency: string;
  precision: number;
  quantityDecimals: number;
  provider: string;
  providerSymbol: string;
  simulatable: boolean;
  /** Prix d'ancrage utilisé uniquement par le moteur de démonstration. */
  basePrice: number;
  demoVolatility: number;
  demoDrift: number;
  description: string;
}

export type ThemeMode = 'system' | 'light' | 'dark';
export type MotionPreference = 'system' | 'reduced' | 'full';
export type TradingLevel = 'beginner' | 'intermediate' | 'advanced';
export type LearningGoalId =
  | 'understand-markets'
  | 'manage-position'
  | 'asset-classes'
  | 'discipline'
  | 'financial-analysis';

export type MarketDataPreference = 'auto' | 'demo';

export interface UserSettings {
  id: 'user';
  name: string;
  currency: string;
  theme: ThemeMode;
  accentColor: string;
  motion: MotionPreference;
  hapticsEnabled: boolean;
  level: TradingLevel;
  interestedMarkets: AssetCategory[];
  learningGoals: LearningGoalId[];
  onboardingCompleted: boolean;
  disclaimerAcknowledgedAt: string | null;
  marketDataMode: MarketDataPreference;
  notificationsLastReadAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Portfolio {
  id: 'current';
  initialCapital: string;
  cash: string;
  currency: string;
  createdAt: string;
  updatedAt: string;
}

export interface Position {
  id: string;
  assetId: string;
  quantity: string;
  /** Prix moyen d'entrée dans la devise de cotation de l'actif. */
  avgEntryPrice: string;
  /** Frais d'achat restants imputés à la position, dans la devise du portefeuille. */
  entryFees: string;
  /** Coût de revient complet (montant converti + frais), dans la devise du portefeuille. */
  costBasis: string;
  openedAt: string;
  updatedAt: string;
  status: 'open';
  stopLoss: string | null;
  takeProfit: string | null;
}

export type TransactionType = 'buy' | 'sell';
export type TradeReason = 'manual' | 'stop_loss' | 'take_profit';

export interface Transaction {
  id: string;
  assetId: string;
  type: TransactionType;
  quantity: string;
  /** Prix d'exécution dans la devise de cotation de l'actif. */
  price: string;
  priceCurrency: string;
  amountQuote: string;
  conversionRate: string;
  /** Valeur de la quantité échangée dans la devise du portefeuille (hors frais). */
  amountPortfolio: string;
  /** Frais simulés, positifs, dans la devise du portefeuille. */
  fee: string;
  /** Flux de trésorerie signé dans la devise du portefeuille. */
  netCashFlow: string;
  realizedPnl: string;
  portfolioCurrency: string;
  date: string;
  positionId: string;
  entryPrice: string | null;
  exitPrice: string | null;
  holdingDurationMs: number | null;
  reason: TradeReason;
  quantityBefore: string;
  quantityAfter: string;
  quoteSource: string;
  quoteMode: QuoteMode;
  quoteTime: string;
  quoteIsDemo: boolean;
}

export interface JournalComment {
  id: string;
  text: string;
  createdAt: string;
}

export interface JournalEntry {
  id: string;
  transactionId: string;
  reasoning: string;
  hypothesis: string;
  objective: string;
  risk: string;
  confidence: number | null;
  learned: string;
  comments: JournalComment[];
  screenshotDataUrl: string | null;
  screenshotName: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LessonProgress {
  id: string;
  lessonId: string;
  completed: boolean;
  progress: number;
  score: number | null;
  attempts: number;
  completedAt: string | null;
  updatedAt: string;
}

export interface FavoriteRecord {
  id: string;
  addedAt: string;
  order: number;
}

export interface CoachMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  followUps?: string[];
  terms?: string[];
  lessonId?: string | null;
  entryId?: string | null;
}

export interface PortfolioSnapshot {
  id: string;
  timestamp: string;
  totalValue: string;
  cash: string;
  positionsValue: string;
  note?: string;
}

export interface StreakState {
  /** Série en cours (jours consécutifs avec au moins une leçon validée). */
  current: number;
  /** Meilleure série atteinte. */
  longest: number;
  /** Date locale (YYYY-MM-DD) de la dernière activité. */
  lastActiveDate: string | null;
  /** Dates locales actives, triées (pour la frise des 7 derniers jours). */
  activeDates: string[];
}

export interface AppData {
  settings: UserSettings;
  portfolio: Portfolio;
  positions: Position[];
  transactions: Transaction[];
  journal: JournalEntry[];
  lessonProgress: Record<string, LessonProgress>;
  streak: StreakState;
  favorites: string[];
  coachMessages: CoachMessage[];
  snapshots: PortfolioSnapshot[];
  /** Dernière modification des données locales (utilisée par la synchronisation). */
  contentUpdatedAt: string;
}

export interface SyncMeta {
  id: 'sync';
  lastSyncAt: string | null;
  lastSyncError: string | null;
  lastRemoteUpdatedAt: string | null;
  conflictBackup: {
    savedAt: string;
    localUpdatedAt: string;
    remoteUpdatedAt: string;
  } | null;
}

export interface BackupFile {
  app: 'TradeLab';
  schemaVersion: 1;
  exportedAt: string;
  appVersion: string;
  data: AppData;
}

// ── Marchés ──────────────────────────────────────────────────

export type QuoteMode = 'realtime' | 'delayed' | 'simulated';
export type QuoteFreshness = 'fresh' | 'delayed' | 'stale' | 'unavailable';
export type QuoteStatusKind = 'realtime' | 'delayed' | 'simulated' | 'stale' | 'unavailable';

export interface MarketQuote {
  assetId: string;
  price: number;
  currency: string;
  symbol: string;
  source: string;
  /** Heure de collecte de la donnée par le fournisseur / moteur. */
  collectedAt: string;
  /** Heure de marché associée à la cotation. */
  quoteTime: string;
  /**
   * Base de calcul de la fraîcheur : l'heure de marché (par défaut) ou l'heure de collecte.
   * Les cotations différées (Yahoo Finance, FX quotidien) restent utilisables après la clôture
   * tant qu'elles ont été collectées récemment auprès du fournisseur.
   */
  freshnessBasis?: 'quote' | 'collected';
  mode: QuoteMode;
  isDemo: boolean;
  change?: number | null;
  changePercent?: number | null;
  previousClose?: number | null;
  open?: number | null;
  dayHigh?: number | null;
  dayLow?: number | null;
  sparkline?: number[];
}

export interface QuoteStatus {
  kind: QuoteStatusKind;
  label: string;
  detail: string;
  /** La cotation peut servir à valoriser un portefeuille (fraîche ou différée). */
  usable: boolean;
  /** La cotation est assez fraîche pour exécuter une opération simulée. */
  executable: boolean;
  ageMs: number | null;
}

export type ChartRange = '1D' | '1W' | '1M' | '1Y' | '5Y';

export interface HistoryPoint {
  /** Timestamp en millisecondes. */
  time: number;
  close: number;
}

export interface HistoryResult {
  assetId: string;
  range: ChartRange;
  points: HistoryPoint[];
  source: string;
  isDemo: boolean;
  mode: QuoteMode;
  currency: string;
  collectedAt: string;
}

export interface MarketProviderInfo {
  kind: 'demo' | 'live';
  label: string;
  detail: string;
  source: string;
  isDemo: boolean;
}

// ── Formation ────────────────────────────────────────────────

export type IllustrationKey =
  | 'shares'
  | 'crypto'
  | 'forex'
  | 'indices'
  | 'commodities'
  | 'market-order'
  | 'limit-order'
  | 'candlesticks'
  | 'support-resistance'
  | 'trend'
  | 'volatility'
  | 'volumes'
  | 'indicators'
  | 'risk-reward'
  | 'position-size'
  | 'diversification'
  | 'leverage'
  | 'journal'
  | 'scenario'
  | 'thinking'
  | 'chart';

export interface LessonSection {
  title?: string;
  body: string[];
  bullets?: string[];
  illustration?: IllustrationKey;
  illustrationCaption?: string;
}

export interface LessonExample {
  title: string;
  body: string[];
  takeaway: string;
}

export type LessonExercise =
  | {
      type: 'numeric';
      prompt: string;
      unit: string;
      answer: number;
      tolerance: number;
      hint: string;
      explanation: string;
    }
  | {
      type: 'choice';
      prompt: string;
      options: { id: string; label: string; correct: boolean; feedback: string }[];
      explanation: string;
    };

export interface QuizQuestion {
  id: string;
  question: string;
  options: { id: string; label: string }[];
  correctOptionId: string;
  explanation: string;
}

export interface KeyTerm {
  term: string;
  definition: string;
}

export interface Lesson {
  id: string;
  moduleId: string;
  title: string;
  shortDescription: string;
  durationMinutes: number;
  intro: string;
  sections: LessonSection[];
  example: LessonExample;
  exercise: LessonExercise;
  quiz: QuizQuestion[];
  summary: string[];
  keyTerms: KeyTerm[];
  coachPrompt?: string;
}

export interface CourseModule {
  id: string;
  order: number;
  title: string;
  shortTitle: string;
  description: string;
  illustration: IllustrationKey;
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  icon: 'seedling' | 'compass' | 'candles' | 'shield' | 'scales' | 'trophy';
  earned: (completedLessonIds: string[]) => boolean;
}

export interface GlossaryTerm {
  id: string;
  term: string;
  definition: string;
}

// ── Assistant ────────────────────────────────────────────────

export interface CoachContext {
  level: TradingLevel;
  currency: string;
  transactions: Transaction[];
  positions: Position[];
  portfolioCurrency: string;
  cash: string;
}

export interface CoachAnswer {
  entryId: string;
  title: string;
  /** Texte lisible, avec titres « **…** » et listes « - … ». */
  content: string;
  followUps: string[];
  terms: string[];
  lessonId?: string | null;
}

// ── Synchronisation ──────────────────────────────────────────

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  kind: 'alert' | 'info' | 'sync';
  createdAt: string;
  read: boolean;
}
