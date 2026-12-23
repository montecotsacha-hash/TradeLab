import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Info,
  Lock,
  RefreshCw,
  Search,
  SearchX,
  Star,
  WifiOff,
  X,
} from 'lucide-react';
import type { AssetCategory } from '../types';
import { ASSETS, ASSET_CATEGORIES, categoryLabel, CATEGORY_MAP } from '../data/assets';
import { useApp } from '../state/AppContext';
import { useUI } from '../state/UIContext';
import { useMarketData } from '../services/market/MarketDataContext';
import { getQuoteStatus } from '../domain/quotes';
import { formatPercent, formatPrice } from '../domain/format';
import { normalizeText } from '../utils/text';
import { navigate, assetRoute } from '../router';
import { Sparkline } from '../components/charts';
import { Button, Callout, Chip, DataBadge, EmptyState, IconButton, SegmentedButtons, Skeleton, cx } from '../components/ui';

type CategoryFilter = 'all' | AssetCategory;
type SortMode = 'alpha' | 'variation';

const AVATAR_TONES = ['mint', 'sky', 'sand', 'lilac', 'peach', 'rose'] as const;

function toneFor(assetId: string): string {
  let hash = 0;
  for (let i = 0; i < assetId.length; i += 1) hash = (hash * 31 + assetId.charCodeAt(i)) % 997;
  return AVATAR_TONES[hash % AVATAR_TONES.length];
}

export function MarketsPage() {
  const { data, actions } = useApp();
  const { ready, quotes, quoteErrors, now, refreshQuotes, ensureQuotes, loadingIds, providerInfo } = useMarketData();
  const { showToast, online } = useUI();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [sort, setSort] = useState<SortMode>('alpha');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const filteredBase = useMemo(() => {
    const query = normalizeText(search);
    return ASSETS.filter((asset) => {
      if (category !== 'all' && asset.category !== category) return false;
      if (favoritesOnly && !data.favorites.includes(asset.id)) return false;
      if (!query) return true;
      return (
        normalizeText(asset.name).includes(query) ||
        normalizeText(asset.symbol).includes(query) ||
        normalizeText(asset.id).includes(query)
      );
    });
  }, [search, category, favoritesOnly, data.favorites]);

  const sorted = useMemo(() => {
    const list = [...filteredBase];
    if (sort === 'alpha') {
      list.sort((a, b) => a.name.localeCompare(b.name, 'fr'));
    } else {
      list.sort((a, b) => {
        const ca = quotes[a.id]?.changePercent;
        const cb = quotes[b.id]?.changePercent;
        const va = typeof ca === 'number' ? ca : null;
        const vb = typeof cb === 'number' ? cb : null;
        if (va === null && vb === null) return a.name.localeCompare(b.name, 'fr');
        if (va === null) return 1;
        if (vb === null) return -1;
        return vb - va;
      });
    }
    return list;
  }, [filteredBase, sort, quotes]);

  const filteredIds = useMemo(() => filteredBase.map((asset) => asset.id), [filteredBase]);

  useEffect(() => {
    if (ready && filteredIds.length > 0) void ensureQuotes(filteredIds);
  }, [ready, filteredIds, ensureQuotes]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: ASSETS.length };
    for (const item of ASSET_CATEGORIES) counts[item.id] = ASSETS.filter((asset) => asset.category === item.id).length;
    return counts;
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      if (category === 'all' && !search && !favoritesOnly) await refreshQuotes();
      else await refreshQuotes(filteredIds.length > 0 ? filteredIds : undefined);
      showToast('Cours actualisés.', 'success');
    } finally {
      setRefreshing(false);
    }
  };

  const resetFilters = () => {
    setSearch('');
    setCategory('all');
    setFavoritesOnly(false);
  };

  const activeCategory = category === 'all' ? null : CATEGORY_MAP[category];

  if (!ready) {
    return (
      <div className="page markets-page" aria-label="Chargement des marchés">
        <div className="page-heading">
          <div className="stack stack--xs">
            <Skeleton width={160} height={30} />
            <Skeleton width={300} height={16} />
          </div>
        </div>
        <Skeleton height={52} radius={26} />
        <div className="chip-row">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} width={96} height={36} radius={18} />
          ))}
        </div>
        <div className="market-grid">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} height={112} radius={26} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="page markets-page">
      <header className="page-heading">
        <div>
          <p className="eyebrow">Explorer</p>
          <h1 className="page-heading__title">Marchés</h1>
          <p className="page-heading__sub">Suivez les cours, les variations et la fraîcheur des données de 5 classes d’actifs.</p>
        </div>
        <div className="page-heading__actions">
          {providerInfo.isDemo ? <DataBadge kind="simulated" label="DONNÉES SIMULÉES" title={providerInfo.detail} /> : <DataBadge kind="delayed" label={providerInfo.label} title={providerInfo.detail} />}
          <Button variant="tonal" icon={RefreshCw} loading={refreshing} onClick={() => void handleRefresh()}>
            Actualiser
          </Button>
        </div>
      </header>

      {!online ? (
        <Callout tone="warning" icon={WifiOff} title="Vous êtes hors ligne">
          Les dernières cotations chargées restent affichées lorsqu’elles sont encore utilisables. En mode démonstration, les cours simulés continuent de fonctionner localement.
        </Callout>
      ) : null}

      {/* Recherche */}
      <div className="search-bar">
        <Search size={20} className="search-bar__icon" aria-hidden />
        <input
          type="search"
          className="search-bar__input"
          placeholder="Rechercher un actif ou un symbole"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          aria-label="Rechercher un actif par nom ou symbole"
          autoComplete="off"
        />
        {search ? (
          <button type="button" className="search-bar__clear" aria-label="Effacer la recherche" onClick={() => setSearch('')}>
            <X size={18} aria-hidden />
          </button>
        ) : null}
      </div>

      {/* Filtres catégories */}
      <div className="chip-row chip-row--scroll" role="group" aria-label="Filtrer par catégorie">
        <Chip selected={category === 'all'} onClick={() => setCategory('all')}>
          Tous <span className="chip__count">{categoryCounts.all}</span>
        </Chip>
        {ASSET_CATEGORIES.map((item) => (
          <Chip key={item.id} selected={category === item.id} onClick={() => setCategory(item.id)}>
            {item.shortLabel} <span className="chip__count">{categoryCounts[item.id]}</span>
          </Chip>
        ))}
      </div>

      <div className="markets-toolbar">
        <div className="markets-toolbar__left">
          <SegmentedButtons
            label="Trier les actifs"
            value={sort}
            onChange={setSort}
            size="sm"
            options={[
              { value: 'alpha', label: 'Alphabétique' },
              { value: 'variation', label: 'Variation' },
            ]}
          />
          <Chip selected={favoritesOnly} onClick={() => setFavoritesOnly((value) => !value)} icon={Star}>
            Favoris {data.favorites.length > 0 ? <span className="chip__count">{data.favorites.length}</span> : null}
          </Chip>
        </div>
        <p className="markets-toolbar__count muted small" aria-live="polite">
          {sorted.length} actif{sorted.length > 1 ? 's' : ''} affiché{sorted.length > 1 ? 's' : ''} sur {ASSETS.length}
          {sort === 'variation' ? ' · triés par variation décroissante' : ' · triés de A à Z'}
        </p>
      </div>

      {activeCategory ? (
        <div className="category-note">
          <span className="category-note__icon" aria-hidden><Info size={18} /></span>
          <div>
            <strong>{activeCategory.label}</strong>
            <p>{activeCategory.description} {activeCategory.simulationNote}</p>
          </div>
        </div>
      ) : (
        <div className="category-note">
          <span className="category-note__icon" aria-hidden><Info size={18} /></span>
          <div>
            <strong>Disponibilité des instruments</strong>
            <p>
              Seuls les actions, ETF et cryptomonnaies sont simulables au comptant dans cette version. Le Forex, les indices et les matières premières sont suivis mais ne sont pas simulés : aucun levier, CFD ou multiplicateur n’est inventé.
            </p>
          </div>
        </div>
      )}

      {sorted.length === 0 ? (
        <EmptyState
          icon={favoritesOnly && data.favorites.length === 0 ? Star : SearchX}
          title={favoritesOnly && data.favorites.length === 0 ? 'Aucun favori pour le moment' : 'Aucun actif ne correspond à votre recherche'}
          description={
            favoritesOnly && data.favorites.length === 0
              ? 'Touchez l’étoile d’un actif pour l’ajouter à votre watchlist.'
              : 'Essayez un autre nom, un symbole ou réinitialisez les filtres.'
          }
          action={
            <Button variant="tonal" onClick={resetFilters}>
              Réinitialiser la recherche et les filtres
            </Button>
          }
        />
      ) : (
        <ul className="market-grid">
          {sorted.map((asset) => {
            const quote = quotes[asset.id] ?? null;
            const status = getQuoteStatus(quote, now);
            const favorite = data.favorites.includes(asset.id);
            const usable = status.usable && quote;
            const change = quote?.changePercent;
            const positive = (change ?? 0) >= 0;
            const loading = Boolean(loadingIds[asset.id]);
            return (
              <li key={asset.id}>
                <article className={cx('market-card', !usable && 'market-card--unavailable')}>
                  <button type="button" className="market-card__main" onClick={() => navigate(assetRoute(asset.id, 'markets'))}>
                    <div className="market-card__head">
                      <span className={cx('asset-avatar', `asset-avatar--${toneFor(asset.id)}`)} aria-hidden>{asset.symbol.slice(0, 3)}</span>
                      <span className="market-card__identity">
                        <strong>{asset.name}</strong>
                        <span className="muted small">{asset.symbol} · {categoryLabel(asset.category)}</span>
                      </span>
                      <span className="market-card__tags">
                        {asset.simulatable ? (
                          <span className="tag tag--simulable">Simulable</span>
                        ) : (
                          <span className="tag tag--track"><Lock size={11} aria-hidden /> Suivi</span>
                        )}
                      </span>
                    </div>
                    <div className="market-card__price-row">
                      <div className="market-card__price">
                        {usable && quote ? (
                          <>
                            <strong className="num market-card__last">{formatPrice(quote.price, asset.currency, asset.precision)}</strong>
                            <span className={cx('num market-card__change', change === null || change === undefined ? 'muted' : positive ? 'tone-positive' : 'tone-negative')}>
                              {change !== null && change !== undefined ? (
                                <>
                                  {positive ? <ArrowUpRight size={15} aria-hidden /> : <ArrowDownRight size={15} aria-hidden />}
                                  {formatPercent(change, { signed: true })}
                                </>
                              ) : (
                                'Variation indisponible'
                              )}
                            </span>
                          </>
                        ) : loading ? (
                          <span className="stack stack--xs">
                            <Skeleton width={110} height={24} />
                            <Skeleton width={80} height={14} />
                          </span>
                        ) : (
                          <>
                            <strong className="muted">Cotation indisponible</strong>
                            <span className="small muted">{quoteErrors[asset.id] ?? (status.kind === 'stale' ? 'Cotation périmée' : 'Source non disponible')}</span>
                          </>
                        )}
                      </div>
                      <span className="market-card__spark" aria-hidden>
                        {usable && quote?.sparkline ? (
                          <Sparkline values={quote.sparkline} positive={positive} width={96} height={38} />
                        ) : null}
                      </span>
                    </div>
                    <div className="market-card__foot">
                      {usable && quote ? (
                        <>
                          <DataBadge kind={status.kind} label={status.label} compact title={status.detail} />
                          <span className="market-card__source">{quote.source}</span>
                        </>
                      ) : (
                        <span className="market-card__source muted">Aucun cours inventé · {asset.currency}</span>
                      )}
                    </div>
                  </button>
                  <div className="market-card__fav">
                    <IconButton
                      label={favorite ? `Retirer ${asset.name} des favoris` : `Ajouter ${asset.name} aux favoris`}
                      icon={Star}
                      size="sm"
                      selected={favorite}
                      onClick={() => {
                        const added = actions.toggleFavorite(asset.id);
                        showToast(added ? `${asset.name} ajouté aux favoris.` : `${asset.name} retiré des favoris.`, 'success');
                      }}
                    />
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
