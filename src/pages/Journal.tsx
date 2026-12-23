import { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Download,
  FileText,
  Plus,
  Scale,
  Search,
  ShieldAlert,
  Target,
  Wallet,
  X,
} from 'lucide-react';
import { ASSET_MAP, categoryLabel } from '../data/assets';
import { useApp } from '../state/AppContext';
import { useUI } from '../state/UIContext';
import { computeJournalStats } from '../domain/stats';
import { downloadJournalCsv } from '../services/exportImport';
import {
  formatDateMedium,
  formatDateTime,
  formatDuration,
  formatMoney,
  formatPercent,
  formatPrice,
  formatQuantity,
  formatSignedMoney,
  formatTime,
} from '../domain/format';
import { normalizeText } from '../utils/text';
import { navigate, txRoute } from '../router';
import { Button, Card, EmptyState, SegmentedButtons, cx } from '../components/ui';

type TypeFilter = 'all' | 'buy' | 'sell';

const REASON_LABEL: Record<string, string> = {
  manual: 'Manuelle',
  stop_loss: 'Stop-loss automatique',
  take_profit: 'Take-profit automatique',
};

function StatCard({
  label,
  value,
  explanation,
  tone = 'neutral',
  icon: Icon,
}: {
  label: string;
  value: string;
  explanation: string;
  tone?: 'positive' | 'negative' | 'neutral';
  icon?: typeof BarChart3;
}) {
  return (
    <div className="stat-card">
      <div className="stat-card__head">
        <span className="stat-card__label">{label}</span>
        {Icon ? <span className="stat-card__icon" aria-hidden><Icon size={16} /></span> : null}
      </div>
      <strong className={cx('stat-card__value num', tone !== 'neutral' && `tone-${tone}`)}>{value}</strong>
      <p className="stat-card__hint">{explanation}</p>
    </div>
  );
}

export function JournalPage() {
  const { data } = useApp();
  const { openTicket, showToast } = useUI();
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [search, setSearch] = useState('');
  const currency = data.portfolio.currency;
  const stats = useMemo(() => computeJournalStats(data.transactions), [data.transactions]);

  const filtered = useMemo(() => {
    const query = normalizeText(search);
    return data.transactions.filter((tx) => {
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
      if (!query) return true;
      const asset = ASSET_MAP[tx.assetId];
      return (
        normalizeText(asset?.name ?? '').includes(query) ||
        normalizeText(asset?.symbol ?? '').includes(query) ||
        normalizeText(tx.assetId).includes(query)
      );
    });
  }, [data.transactions, typeFilter, search]);

  const totalClosed = stats.closedTrades;
  const winPct = totalClosed > 0 ? (stats.winningTrades / totalClosed) * 100 : 0;
  const lossPct = totalClosed > 0 ? (stats.losingTrades / totalClosed) * 100 : 0;
  const flatPct = totalClosed > 0 ? (stats.breakEvenTrades / totalClosed) * 100 : 0;
  const realizedTone = Number(stats.totalRealized) > 0 ? 'positive' : Number(stats.totalRealized) < 0 ? 'negative' : 'neutral';

  const handleExportCsv = () => {
    if (data.transactions.length === 0) {
      showToast('Aucune opération à exporter pour le moment.', 'info');
      return;
    }
    downloadJournalCsv(data.transactions, data.journal);
    showToast('Export CSV du journal téléchargé.', 'success');
  };

  const startTrade = () => {
    const assetId = data.favorites.find((id) => ASSET_MAP[id]?.simulatable) ?? 'btc';
    openTicket({ assetId, side: 'buy' });
  };

  return (
    <div className="page journal-page">
      <header className="page-heading">
        <div>
          <p className="eyebrow">Historique et analyse</p>
          <h1 className="page-heading__title">Journal</h1>
          <p className="page-heading__sub">Relisez vos opérations simulées, comprenez vos statistiques et notez ce que vous apprenez de chaque décision.</p>
        </div>
        <div className="page-heading__actions">
          <Button variant="outlined" icon={Download} onClick={handleExportCsv}>
            Exporter CSV
          </Button>
          <Button variant="filled" icon={Plus} onClick={startTrade}>
            Nouvelle opération
          </Button>
        </div>
      </header>

      {/* Statistiques */}
      <section aria-labelledby="stats-title" className="journal-stats">
        <div className="section-head">
          <div>
            <p className="eyebrow">Analyse personnelle</p>
            <h2 className="section-title" id="stats-title">Vos statistiques</h2>
          </div>
          <span className="muted small">Une opération clôturée correspond à une vente (totale ou partielle).</span>
        </div>

        <div className="journal-hero">
          <Card variant="tonal" className="journal-hero__result">
            <span className="kpi__label">Résultat cumulé réalisé</span>
            <strong className={cx('journal-hero__value num', `tone-${realizedTone}`)}>
              {stats.totalTransactions === 0 ? formatMoney('0', currency) : formatSignedMoney(stats.totalRealized, currency)}
            </strong>
            <span className="muted small">Somme des résultats réalisés sur les ventes, frais inclus.</span>
            <div className="journal-hero__mini">
              <div>
                <span className="muted small">Frais simulés cumulés</span>
                <strong className="num">{formatMoney(stats.totalFees, currency)}</strong>
              </div>
              <div>
                <span className="muted small">Opérations enregistrées</span>
                <strong className="num">{stats.totalTransactions}</strong>
              </div>
            </div>
          </Card>

          <Card variant="filled" className="journal-hero__mix">
            <div className="card-head">
              <h3 className="card-title">Répartition des opérations clôturées</h3>
              <span className="muted small">{totalClosed} vente{totalClosed > 1 ? 's' : ''}</span>
            </div>
            {totalClosed === 0 ? (
              <p className="muted">Aucune vente enregistrée pour le moment. Les proportions apparaîtront après votre première vente simulée.</p>
            ) : (
              <>
                <div className="mix-bar" role="img" aria-label={`${stats.winningTrades} gagnantes, ${stats.losingTrades} perdantes, ${stats.breakEvenTrades} neutres`}>
                  {winPct > 0 ? <span className="mix-bar__win" style={{ width: `${winPct}%` }} /> : null}
                  {flatPct > 0 ? <span className="mix-bar__flat" style={{ width: `${flatPct}%` }} /> : null}
                  {lossPct > 0 ? <span className="mix-bar__loss" style={{ width: `${lossPct}%` }} /> : null}
                </div>
                <ul className="mix-legend">
                  <li><span className="mix-dot mix-dot--win" aria-hidden /> Gagnantes : <strong className="num">{stats.winningTrades}</strong> ({formatPercent(winPct)})</li>
                  <li><span className="mix-dot mix-dot--loss" aria-hidden /> Perdantes : <strong className="num">{stats.losingTrades}</strong> ({formatPercent(lossPct)})</li>
                  <li><span className="mix-dot mix-dot--flat" aria-hidden /> Nulles : <strong className="num">{stats.breakEvenTrades}</strong> ({formatPercent(flatPct)})</li>
                </ul>
              </>
            )}
            <p className="journal-warning">
              <ShieldAlert size={16} aria-hidden /> Un taux de réussite élevé ne garantit pas la rentabilité : quelques pertes importantes peuvent effacer de nombreux petits gains.
            </p>
          </Card>
        </div>

        <div className="stats-cards">
          <StatCard
            label="Nombre d’opérations"
            value={String(stats.totalTransactions)}
            explanation={`${stats.buyCount} achat${stats.buyCount > 1 ? 's' : ''} et ${stats.closedTrades} vente${stats.closedTrades > 1 ? 's' : ''} enregistrés dans le journal.`}
            icon={FileText}
          />
          <StatCard
            label="Opérations gagnantes"
            value={stats.winRate !== null ? formatPercent(stats.winRate) : '—'}
            tone={stats.winRate !== null && stats.winRate > 0 ? 'positive' : 'neutral'}
            explanation="Part des ventes dont le résultat réalisé est positif, après frais. Ce n’est pas une garantie de rentabilité."
            icon={Target}
          />
          <StatCard
            label="Opérations perdantes"
            value={stats.lossRate !== null ? formatPercent(stats.lossRate) : '—'}
            tone={stats.lossRate !== null && stats.lossRate > 0 ? 'negative' : 'neutral'}
            explanation="Part des ventes dont le résultat réalisé est négatif, après frais. Une perte prévue par le plan fait partie du trading."
            icon={ShieldAlert}
          />
          <StatCard
            label="Gain moyen"
            value={stats.averageWin !== null ? formatSignedMoney(stats.averageWin, currency) : '—'}
            tone={stats.averageWin !== null ? 'positive' : 'neutral'}
            explanation="Moyenne des résultats positifs des ventes. Affiché seulement si au moins une vente est gagnante."
          />
          <StatCard
            label="Perte moyenne"
            value={stats.averageLoss !== null ? formatSignedMoney(stats.averageLoss, currency) : '—'}
            tone={stats.averageLoss !== null ? 'negative' : 'neutral'}
            explanation="Moyenne des résultats négatifs des ventes. Affiché seulement si au moins une vente est perdante."
          />
          <StatCard
            label="Ratio gain / perte moyen"
            value={stats.averageGainLossRatio !== null ? `${stats.averageGainLossRatio.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} : 1` : '—'}
            explanation="Gain moyen divisé par la valeur absolue de la perte moyenne. Calculable seulement avec au moins un gain et une perte ; il ne prédit pas les opérations futures."
            icon={Scale}
          />
          <StatCard
            label="Résultat cumulé"
            value={stats.totalTransactions === 0 ? formatMoney('0', currency) : formatSignedMoney(stats.totalRealized, currency)}
            tone={realizedTone}
            explanation="Somme de tous les résultats réalisés sur les ventes, frais d’achat et de vente imputés."
            icon={BarChart3}
          />
          <StatCard
            label="Frais simulés cumulés"
            value={formatMoney(stats.totalFees, currency)}
            explanation="Total des frais de 0,10 % payés sur l’ensemble des achats et ventes simulés."
            icon={Wallet}
          />
        </div>
      </section>

      {/* Historique */}
      <section aria-labelledby="history-title" className="journal-history">
        <div className="section-head">
          <div>
            <p className="eyebrow">Historique</p>
            <h2 className="section-title" id="history-title">Opérations simulées</h2>
          </div>
        </div>

        {data.transactions.length === 0 ? (
          <Card variant="filled">
            <EmptyState
              icon={FileText}
              title="Aucune opération enregistrée"
              description="Chaque achat ou vente fictif apparaît ici avec son prix, ses frais, son résultat et sa durée de détention. Commencez dans le simulateur pour remplir votre journal."
              action={
                <div className="row wrap center">
                  <Button variant="filled" icon={Plus} onClick={startTrade}>Nouvelle simulation</Button>
                  <Button variant="tonal" onClick={() => navigate('/simulator')}>Ouvrir le simulateur</Button>
                </div>
              }
            />
          </Card>
        ) : (
          <>
            <div className="journal-toolbar">
              <div className="search-bar search-bar--compact">
                <Search size={18} className="search-bar__icon" aria-hidden />
                <input
                  type="search"
                  className="search-bar__input"
                  placeholder="Rechercher un actif…"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  aria-label="Rechercher une opération par actif"
                />
                {search ? (
                  <button type="button" className="search-bar__clear" aria-label="Effacer la recherche" onClick={() => setSearch('')}>
                    <X size={16} aria-hidden />
                  </button>
                ) : null}
              </div>
              <SegmentedButtons
                label="Filtrer par type d’opération"
                value={typeFilter}
                onChange={setTypeFilter}
                size="sm"
                options={[
                  { value: 'all', label: 'Toutes' },
                  { value: 'buy', label: 'Achats' },
                  { value: 'sell', label: 'Ventes' },
                ]}
              />
              <span className="muted small">{filtered.length} opération{filtered.length > 1 ? 's' : ''} affichée{filtered.length > 1 ? 's' : ''}</span>
            </div>

            {filtered.length === 0 ? (
              <Card variant="filled">
                <EmptyState
                  compact
                  icon={Search}
                  title="Aucune opération ne correspond"
                  description="Modifiez le filtre ou la recherche pour retrouver vos opérations."
                  action={
                    <Button variant="tonal" onClick={() => { setSearch(''); setTypeFilter('all'); }}>
                      Réinitialiser les filtres
                    </Button>
                  }
                />
              </Card>
            ) : (
              <ul className="journal-list">
                {filtered.map((tx) => {
                  const asset = ASSET_MAP[tx.assetId];
                  const isBuy = tx.type === 'buy';
                  const pnl = Number(tx.realizedPnl);
                  const entry = data.journal.find((item) => item.transactionId === tx.id);
                  const hasNotes = Boolean(entry && (entry.reasoning || entry.hypothesis || entry.objective || entry.risk || entry.learned || entry.comments.length > 0 || entry.screenshotDataUrl));
                  const precision = asset?.precision ?? 2;
                  return (
                    <li key={tx.id}>
                      <article className="journal-card">
                        <button type="button" className="journal-card__main" onClick={() => navigate(txRoute(tx.id))}>
                          <div className="journal-card__top">
                            <span className="asset-avatar" aria-hidden>{asset?.symbol.slice(0, 3) ?? tx.assetId.slice(0, 3)}</span>
                            <div className="journal-card__identity">
                              <strong>{asset?.name ?? tx.assetId}</strong>
                              <span className="muted small">{asset?.symbol ?? tx.assetId} · {asset ? categoryLabel(asset.category) : '—'} · {formatDateTime(tx.date)}</span>
                            </div>
                            <span className={cx('side-badge', isBuy ? 'side-badge--buy' : 'side-badge--sell')}>
                              {isBuy ? <ArrowDownRight size={14} aria-hidden /> : <ArrowUpRight size={14} aria-hidden />}
                              {isBuy ? 'Achat' : 'Vente'}
                            </span>
                          </div>

                          <dl className="journal-card__grid">
                            <div>
                              <dt>Quantité</dt>
                              <dd className="num">{formatQuantity(tx.quantity)} {asset?.symbol ?? ''}</dd>
                            </div>
                            <div>
                              <dt>{isBuy ? 'Prix d’exécution' : 'Prix d’entrée'}</dt>
                              <dd className="num">{isBuy ? formatPrice(tx.price, tx.priceCurrency, precision) : tx.entryPrice ? formatPrice(tx.entryPrice, tx.priceCurrency, precision) : '—'}</dd>
                            </div>
                            <div>
                              <dt>{isBuy ? 'Montant (frais inclus)' : 'Prix de sortie'}</dt>
                              <dd className="num">{isBuy ? formatMoney(tx.netCashFlow.replace('-', ''), tx.portfolioCurrency) : formatPrice(tx.exitPrice ?? tx.price, tx.priceCurrency, precision)}</dd>
                            </div>
                            <div>
                              <dt>Frais simulés</dt>
                              <dd className="num">{formatMoney(tx.fee, tx.portfolioCurrency)}</dd>
                            </div>
                            <div>
                              <dt>Résultat</dt>
                              <dd className={cx('num', isBuy ? 'muted' : pnl > 0 ? 'tone-positive' : pnl < 0 ? 'tone-negative' : '')}>
                                {isBuy ? '— (position)' : formatSignedMoney(tx.realizedPnl, tx.portfolioCurrency)}
                              </dd>
                            </div>
                            <div>
                              <dt>Durée de détention</dt>
                              <dd className="num">{isBuy ? '—' : formatDuration(tx.holdingDurationMs)}</dd>
                            </div>
                          </dl>

                          <div className="journal-card__foot">
                            <span className="tag tag--neutral">{REASON_LABEL[tx.reason] ?? tx.reason}</span>
                            <span className="tag tag--neutral">{tx.quoteIsDemo ? 'DONNÉES SIMULÉES' : 'Données de marché'}</span>
                            {hasNotes ? <span className="tag tag--simulable">Annotations</span> : null}
                            <span className="journal-card__time">{formatTime(tx.date)}</span>
                          </div>
                        </button>
                        <span className="journal-card__chevron" aria-hidden><ArrowRight size={18} /></span>
                      </article>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </section>

      <p className="home-disclaimer">
        Les transactions financières simulées restent dans un historique traçable : les annotations personnelles peuvent être modifiées ou effacées, jamais l’opération elle-même.
      </p>
    </div>
  );
}
