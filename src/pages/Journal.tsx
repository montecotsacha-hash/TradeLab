import { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Download,
  FileText,
  Search,
  X,
} from 'lucide-react';
import { ASSET_MAP } from '../data/assets';
import { useApp } from '../state/AppContext';
import { useUI } from '../state/UIContext';
import { computeJournalStats } from '../domain/stats';
import { downloadJournalCsv } from '../services/exportImport';
import {
  formatDateTime,
  formatMoney,
  formatPercent,
  formatPrice,
  formatQuantity,
  formatSignedMoney,
} from '../domain/format';
import { normalizeText } from '../utils/text';
import { navigate, txRoute } from '../router';
import { Button, Card, EmptyState, SegmentedButtons, cx } from '../components/ui';

type TypeFilter = 'all' | 'buy' | 'sell';

export function JournalPage() {
  const { data } = useApp();
  const { showToast } = useUI();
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

  const realized = Number(stats.totalRealized);
  const realizedTone = realized > 0 ? 'positive' : realized < 0 ? 'negative' : 'neutral';
  const resetFilters = () => {
    setSearch('');
    setTypeFilter('all');
  };

  const handleExportCsv = () => {
    if (data.transactions.length === 0) {
      showToast('Aucune opération à exporter pour le moment.', 'info');
      return;
    }
    const result = downloadJournalCsv(data.transactions, data.journal);
    showToast(
      result === 'saved'
        ? 'Journal exporté dans Téléchargements.'
        : 'Export CSV du journal téléchargé.',
      'success',
    );
  };

  return (
    <div className="page journal-page">
      <header className="page-heading">
        <div>
          <p className="eyebrow">Historique</p>
          <h1 className="page-heading__title">Journal</h1>
          <p className="page-heading__sub">Vos opérations simulées et vos résultats.</p>
        </div>
        <div className="page-heading__actions">
          <Button variant="outlined" icon={Download} onClick={handleExportCsv}>
            Exporter CSV
          </Button>
        </div>
      </header>

      <Card variant="filled" className="journal-summary">
        <div className="journal-summary__item">
          <span>Résultat cumulé</span>
          <strong className={cx('num', `tone-${realizedTone}`)}>
            {stats.totalTransactions === 0 ? formatMoney('0', currency) : formatSignedMoney(stats.totalRealized, currency)}
          </strong>
        </div>
        <div className="journal-summary__item">
          <span>Taux de réussite</span>
          <strong className="num">{stats.winRate !== null ? formatPercent(stats.winRate) : '—'}</strong>
        </div>
        <div className="journal-summary__item">
          <span>Opérations</span>
          <strong className="num">{stats.totalTransactions}</strong>
        </div>
      </Card>

      <section aria-labelledby="history-title" className="journal-history">
        <div className="section-head">
          <h2 className="section-title" id="history-title">Opérations simulées</h2>
        </div>

        {data.transactions.length === 0 ? (
          <Card variant="filled">
            <EmptyState
              icon={FileText}
              title="Aucune opération enregistrée"
              description="Vos achats et ventes simulés apparaîtront ici après votre première opération dans le simulateur."
              action={
                <Button variant="filled" onClick={() => navigate('/simulator')}>
                  Ouvrir le simulateur
                </Button>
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
            </div>

            {filtered.length === 0 ? (
              <Card variant="filled">
                <EmptyState
                  compact
                  icon={Search}
                  title="Aucune opération ne correspond"
                  description="Modifiez la recherche ou le filtre."
                  action={<Button variant="tonal" onClick={resetFilters}>Réinitialiser</Button>}
                />
              </Card>
            ) : (
              <ul className="journal-list">
                {filtered.map((tx) => {
                  const asset = ASSET_MAP[tx.assetId];
                  const isBuy = tx.type === 'buy';
                  const pnl = Number(tx.realizedPnl);
                  const precision = asset?.precision ?? 2;
                  const symbol = asset?.symbol ?? tx.assetId;
                  return (
                    <li key={tx.id}>
                      <article className="journal-card journal-card--simple">
                        <button type="button" className="journal-card__main" onClick={() => navigate(txRoute(tx.id))}>
                          <div className="journal-card__top">
                            <span className="asset-avatar" aria-hidden>{symbol.slice(0, 3)}</span>
                            <div className="journal-card__identity">
                              <strong>{asset?.name ?? tx.assetId}</strong>
                              <span className="muted small">
                                {formatDateTime(tx.date)}{tx.quoteIsDemo ? ' · données simulées' : ''}
                              </span>
                            </div>
                            <span className={cx('side-badge', isBuy ? 'side-badge--buy' : 'side-badge--sell')}>
                              {isBuy ? <ArrowDownRight size={14} aria-hidden /> : <ArrowUpRight size={14} aria-hidden />}
                              {isBuy ? 'Achat' : 'Vente'}
                            </span>
                          </div>
                          <div className="journal-card__summary">
                            <span className="muted small">
                              {formatQuantity(tx.quantity)} {symbol} · {formatPrice(tx.price, tx.priceCurrency, precision)}
                            </span>
                            {isBuy ? (
                              <strong className="num">{formatMoney(tx.netCashFlow.replace('-', ''), tx.portfolioCurrency)}</strong>
                            ) : (
                              <strong className={cx('num', pnl > 0 ? 'tone-positive' : pnl < 0 ? 'tone-negative' : '')}>
                                {formatSignedMoney(tx.realizedPnl, tx.portfolioCurrency)}
                              </strong>
                            )}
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
    </div>
  );
}
