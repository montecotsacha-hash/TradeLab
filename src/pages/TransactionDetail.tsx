import { useMemo, useRef, useState } from 'react';
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowUpRight,
  Camera,
  CheckCircle2,
  FileText,
  Info,
  MessageCircle,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { JournalComment, Transaction } from '../types';
import { ASSET_MAP, categoryLabel } from '../data/assets';
import { useApp } from '../state/AppContext';
import { useUI } from '../state/UIContext';
import { createId } from '../utils/id';
import {
  formatDateTime,
  formatDuration,
  formatFxRate,
  formatMoney,
  formatPrice,
  formatQuantity,
  formatSignedMoney,
  formatTime,
} from '../domain/format';
import { navigate, coachRoute } from '../router';
import { Button, Callout, Card, ConfirmDialog, EmptyState, TextArea, cx } from '../components/ui';

const REASON_LABEL: Record<string, string> = {
  manual: 'Opération manuelle',
  stop_loss: 'Stop-loss automatique',
  take_profit: 'Take-profit automatique',
};

const MAX_SCREENSHOT_BYTES = 3 * 1024 * 1024;

function TransactionNotFound() {
  return (
    <div className="page">
      <EmptyState
        icon={FileText}
        title="Opération introuvable"
        description="Cette opération n’existe pas dans le journal local, ou les données ont été réinitialisées."
        action={<Button variant="tonal" icon={ArrowLeft} onClick={() => navigate('/journal')}>Retour au journal</Button>}
      />
    </div>
  );
}

export function TransactionDetailPage({ transactionId }: { transactionId: string }) {
  const { data, actions } = useApp();
  const { showToast } = useUI();
  const tx: Transaction | undefined = data.transactions.find((item) => item.id === transactionId);
  const existingEntry = data.journal.find((item) => item.transactionId === transactionId);
  const asset = tx ? ASSET_MAP[tx.assetId] : undefined;

  const [reasoning, setReasoning] = useState(existingEntry?.reasoning ?? '');
  const [hypothesis, setHypothesis] = useState(existingEntry?.hypothesis ?? '');
  const [objective, setObjective] = useState(existingEntry?.objective ?? '');
  const [risk, setRisk] = useState(existingEntry?.risk ?? '');
  const [learned, setLearned] = useState(existingEntry?.learned ?? '');
  const [confidence, setConfidence] = useState<number | null>(existingEntry?.confidence ?? null);
  const [comments, setComments] = useState<JournalComment[]>(existingEntry?.comments ?? []);
  const [screenshotDataUrl, setScreenshotDataUrl] = useState<string | null>(existingEntry?.screenshotDataUrl ?? null);
  const [screenshotName, setScreenshotName] = useState<string | null>(existingEntry?.screenshotName ?? null);
  const [newComment, setNewComment] = useState('');
  const [savedAt, setSavedAt] = useState<string | null>(existingEntry?.updatedAt ?? null);
  const [error, setError] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const baseline = useMemo(
    () =>
      JSON.stringify({
        reasoning: existingEntry?.reasoning ?? '',
        hypothesis: existingEntry?.hypothesis ?? '',
        objective: existingEntry?.objective ?? '',
        risk: existingEntry?.risk ?? '',
        learned: existingEntry?.learned ?? '',
        confidence: existingEntry?.confidence ?? null,
        comments: existingEntry?.comments ?? [],
        screenshotDataUrl: existingEntry?.screenshotDataUrl ?? null,
      }),
    [existingEntry],
  );
  const currentSnapshot = JSON.stringify({
    reasoning,
    hypothesis,
    objective,
    risk,
    learned,
    confidence,
    comments,
    screenshotDataUrl,
  });
  const dirty = currentSnapshot !== baseline;

  if (!tx || !asset) return <TransactionNotFound />;

  const isBuy = tx.type === 'buy';
  const precision = asset.precision;
  const pnl = Number(tx.realizedPnl);
  const pnlTone = pnl > 0 ? 'positive' : pnl < 0 ? 'negative' : 'neutral';
  const displayName = asset.name;

  const persist = (
    patch: {
      reasoning?: string;
      hypothesis?: string;
      objective?: string;
      risk?: string;
      learned?: string;
      confidence?: number | null;
      comments?: JournalComment[];
      screenshotDataUrl?: string | null;
      screenshotName?: string | null;
    },
    message = 'Annotations enregistrées.',
  ): boolean => {
    const saved = actions.saveJournalEntry(tx.id, {
      reasoning,
      hypothesis,
      objective,
      risk,
      learned,
      confidence,
      comments,
      screenshotDataUrl,
      screenshotName,
      ...patch,
    });
    if (!saved) {
      showToast('Les annotations n’ont pas pu être enregistrées.', 'error');
      return false;
    }
    setError(null);
    setSavedAt(saved.updatedAt);
    showToast(message, 'success');
    return true;
  };

  const handleSave = () => {
    if (screenshotDataUrl && screenshotDataUrl.length > 6_000_000) {
      setError('La capture d’écran est trop volumineuse pour être enregistrée localement. Choisissez une image plus légère (3 Mo maximum).');
      return;
    }
    if (confidence !== null && (!Number.isInteger(confidence) || confidence < 1 || confidence > 5)) {
      setError('La confiance doit être un entier compris entre 1 et 5.');
      return;
    }
    persist({}, 'Annotations enregistrées.');
  };

  const handleAddComment = () => {
    const text = newComment.trim();
    if (!text) {
      showToast('Écrivez un commentaire avant de le publier.', 'info');
      return;
    }
    const comment: JournalComment = { id: createId('comment'), text: text.slice(0, 2000), createdAt: new Date().toISOString() };
    const nextComments = [...comments, comment];
    if (persist({ comments: nextComments }, 'Commentaire ajouté.')) {
      setComments(nextComments);
      setNewComment('');
    }
  };

  const handleDeleteComment = (commentId: string) => {
    const nextComments = comments.filter((item) => item.id !== commentId);
    if (persist({ comments: nextComments }, 'Commentaire supprimé.')) {
      setComments(nextComments);
    }
  };

  const handleFileChange = (file: File | null) => {
    if (!file) return;
    setUploadError(null);
    if (!file.type.startsWith('image/')) {
      setUploadError('Le fichier choisi n’est pas une image. Formats acceptés : PNG, JPG, WebP, GIF.');
      return;
    }
    if (file.size > MAX_SCREENSHOT_BYTES) {
      setUploadError('L’image dépasse 3 Mo. Compressez-la ou choisissez une capture plus légère.');
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => setUploadError('Impossible de lire le fichier image.');
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : null;
      if (!result || !result.startsWith('data:image/')) {
        setUploadError('Le fichier image est illisible.');
        return;
      }
      if (result.length > 6_000_000) {
        setUploadError('L’image est trop volumineuse une fois encodée. Choisissez une image plus légère.');
        return;
      }
      setScreenshotDataUrl(result);
      setScreenshotName(file.name.slice(0, 120));
      showToast('Capture ajoutée. Enregistrez les annotations pour la conserver.', 'info');
    };
    reader.readAsDataURL(file);
  };

  const handleClearNote = () => {
    actions.clearJournalAnnotations(tx.id);
    setReasoning('');
    setHypothesis('');
    setObjective('');
    setRisk('');
    setLearned('');
    setConfidence(null);
    setComments([]);
    setScreenshotDataUrl(null);
    setScreenshotName(null);
    setNewComment('');
    setUploadError(null);
    setError(null);
    setConfirmClear(false);
    setSavedAt(null);
    showToast('Note personnelle supprimée. L’opération financière reste inchangée dans l’historique.', 'success');
  };

  const hasNoteContent = Boolean(
    reasoning || hypothesis || objective || risk || learned || confidence !== null || comments.length > 0 || screenshotDataUrl,
  );
  const currency = tx.portfolioCurrency;

  return (
    <div className="page tx-page">
      <div className="asset-topline">
        <Button variant="text" size="sm" icon={ArrowLeft} onClick={() => navigate('/journal')}>
          Retour au journal
        </Button>
      </div>

      {/* Résumé de l'opération */}
      <Card variant="tonal" className="tx-hero">
        <div className="tx-hero__top">
          <div className="tx-hero__identity">
            <span className="asset-avatar asset-avatar--lg" aria-hidden>{asset.symbol.slice(0, 3)}</span>
            <div>
              <div className="tx-hero__badges">
                <span className={cx('side-badge', isBuy ? 'side-badge--buy' : 'side-badge--sell')}>
                  {isBuy ? <ArrowDownRight size={14} aria-hidden /> : <ArrowUpRight size={14} aria-hidden />}
                  {isBuy ? 'Achat simulé' : 'Vente simulée'}
                </span>
                <span className="tag tag--neutral">{REASON_LABEL[tx.reason] ?? tx.reason}</span>
                {tx.quoteIsDemo ? <span className="tag tag--simulable">DONNÉES SIMULÉES</span> : null}
              </div>
              <h1 className="tx-hero__title">{displayName} <span className="muted">({asset.symbol})</span></h1>
              <p className="muted small">{categoryLabel(asset.category)} · {formatDateTime(tx.date)}</p>
            </div>
          </div>
          <div className="tx-hero__result">
            {isBuy ? (
              <>
                <span className="kpi__label">Montant investi (frais inclus)</span>
                <strong className="tx-hero__pnl num">{formatMoney(tx.netCashFlow.replace('-', ''), currency)}</strong>
                <span className="muted small">Position ouverte, résultat latent dans le simulateur</span>
              </>
            ) : (
              <>
                <span className="kpi__label">Résultat réalisé (frais inclus)</span>
                <strong className={cx('tx-hero__pnl num', `tone-${pnlTone}`)}>{formatSignedMoney(tx.realizedPnl, currency)}</strong>
                <span className="muted small">Enregistré dans la devise du portefeuille ({currency})</span>
              </>
            )}
          </div>
        </div>
        {!isBuy ? (
          <div className="tx-hero__coach">
            <Button variant="tonal" icon={MessageCircle} onClick={() => navigate(coachRoute())}>
              Analyser avec TradeCoach
            </Button>
            <span className="muted small">TradeCoach s’appuie sur votre journal local pour expliquer cette opération, sans donner de conseil personnalisé.</span>
          </div>
        ) : null}
      </Card>

      <div className="tx-layout">
        {/* Détails financiers */}
        <Card variant="filled" className="tx-details">
          <div className="card-head">
            <div>
              <p className="eyebrow">Traçabilité</p>
              <h2 className="card-title">Détail de l’opération</h2>
            </div>
            <span className="tag tag--neutral">Lecture seule</span>
          </div>
          <Callout tone="info" icon={Info}>
            L’historique financier de cette opération simulée reste inchangé et traçable. Vous pouvez modifier, ajouter ou supprimer uniquement vos annotations personnelles ci-contre.
          </Callout>
          <dl className="tx-detail-grid">
            <div><dt>Actif</dt><dd>{asset.name} ({asset.symbol})</dd></div>
            <div><dt>Sens</dt><dd>{isBuy ? 'Achat au comptant' : 'Vente au comptant'}</dd></div>
            <div><dt>Quantité</dt><dd className="num">{formatQuantity(tx.quantity)} {asset.symbol}</dd></div>
            <div><dt>Prix d’exécution</dt><dd className="num">{formatPrice(tx.price, tx.priceCurrency, precision)}</dd></div>
            <div><dt>Devise de cotation</dt><dd>{tx.priceCurrency}</dd></div>
            <div><dt>Montant en devise de cotation</dt><dd className="num">{formatPrice(tx.amountQuote, tx.priceCurrency, precision)}</dd></div>
            <div><dt>Taux de conversion appliqué</dt><dd className="num">{tx.conversionRate ? formatFxRate(tx.conversionRate) : '—'}</dd></div>
            <div><dt>Montant converti ({currency})</dt><dd className="num">{formatMoney(tx.amountPortfolio, currency)}</dd></div>
            <div><dt>Frais simulés (0,10 %)</dt><dd className="num">{formatMoney(tx.fee, currency)}</dd></div>
            <div><dt>Flux net de trésorerie</dt><dd className="num">{formatSignedMoney(tx.netCashFlow, currency)}</dd></div>
            {!isBuy ? (
              <>
                <div><dt>Prix moyen d’entrée</dt><dd className="num">{tx.entryPrice ? formatPrice(tx.entryPrice, tx.priceCurrency, precision) : '—'}</dd></div>
                <div><dt>Prix de sortie</dt><dd className="num">{formatPrice(tx.exitPrice ?? tx.price, tx.priceCurrency, precision)}</dd></div>
                <div><dt>Durée de détention</dt><dd>{formatDuration(tx.holdingDurationMs)}</dd></div>
                <div><dt>Résultat réalisé</dt><dd className={cx('num', `tone-${pnlTone}`)}>{formatSignedMoney(tx.realizedPnl, currency)}</dd></div>
              </>
            ) : null}
            <div><dt>Quantité avant l’opération</dt><dd className="num">{formatQuantity(tx.quantityBefore)} {asset.symbol}</dd></div>
            <div><dt>Quantité après l’opération</dt><dd className="num">{formatQuantity(tx.quantityAfter)} {asset.symbol}</dd></div>
            <div><dt>Origine</dt><dd>{REASON_LABEL[tx.reason] ?? tx.reason}</dd></div>
            <div><dt>Référence de position</dt><dd className="mono">{tx.positionId}</dd></div>
            <div><dt>Référence de transaction</dt><dd className="mono">{tx.id}</dd></div>
            <div><dt>Source de la cotation</dt><dd>{tx.quoteSource}</dd></div>
            <div><dt>Mode de cotation</dt><dd>{tx.quoteIsDemo ? 'Simulé — DONNÉES SIMULÉES' : tx.quoteMode === 'realtime' ? 'Temps réel' : 'Différé'}</dd></div>
            <div><dt>Heure de la cotation utilisée</dt><dd>{formatDateTime(tx.quoteTime)} ({formatTime(tx.quoteTime)})</dd></div>
          </dl>
          {!isBuy ? (
            <p className="field__hint">
              Le résultat réalisé correspond au produit net de la vente diminué du coût de revient de la part vendue (frais d’achat et de vente imputés au prorata). Pour une vente totale, la position est clôturée.
            </p>
          ) : null}
        </Card>

        {/* Annotations */}
        <div className="tx-notes">
          <Card variant="filled" className="tx-note-card">
            <div className="card-head">
              <div>
                <p className="eyebrow">Analyse personnelle</p>
                <h2 className="card-title">Mes annotations</h2>
              </div>
              {dirty ? <span className="tag tag--warning">Modifications non enregistrées</span> : savedAt ? <span className="tag tag--simulable"><CheckCircle2 size={12} aria-hidden /> Enregistré à {formatTime(savedAt)}</span> : null}
            </div>

            <TextArea
              label="Pourquoi ai-je pris cette position ?"
              optional
              rows={3}
              value={reasoning}
              onValueChange={setReasoning}
              placeholder="Ce que j’ai observé, mon déclencheur d’entrée."
            />
            <div className="tx-note-grid">
              <TextArea
                label="Quelle était mon hypothèse ?"
                optional
                rows={3}
                value={hypothesis}
                onValueChange={setHypothesis}
                placeholder="Ce que je pensais qu’il allait se passer et pourquoi."
              />
              <TextArea
                label="Quel était mon objectif ?"
                optional
                rows={3}
                value={objective}
                onValueChange={setObjective}
                placeholder="Gain visé, niveau de sortie, durée envisagée."
              />
              <TextArea
                label="Quel risque avais-je identifié ?"
                optional
                rows={3}
                value={risk}
                onValueChange={setRisk}
                placeholder="Ce qui aurait invalidé mon scénario, comportement en cas de gap."
              />
              <TextArea
                label="Qu’ai-je appris après cette opération ?"
                optional
                rows={3}
                value={learned}
                onValueChange={setLearned}
                placeholder="Ce que je ferai pareil ou différemment la prochaine fois."
              />
            </div>

            <div className="confidence-picker">
              <span className="confidence-picker__label">Confiance dans ma décision au moment d’agir (facultatif)</span>
              <div className="chip-row" role="group" aria-label="Niveau de confiance de 1 à 5">
                {[1, 2, 3, 4, 5].map((level) => (
                  <button
                    key={level}
                    type="button"
                    className={cx('confidence-dot', confidence === level && 'is-selected')}
                    aria-pressed={confidence === level}
                    aria-label={`Confiance ${level} sur 5`}
                    onClick={() => setConfidence(confidence === level ? null : level)}
                  >
                    {level}
                  </button>
                ))}
              </div>
              <p className="field__hint">1 = très incertain · 5 = très confiant. La confiance n’est pas une probabilité de réussite.</p>
            </div>

            {error ? <Callout tone="error">{error}</Callout> : null}

            <div className="tx-note-actions">
              <Button
                variant="filled"
                icon={Save}
                disabled={!dirty}
                onClick={handleSave}
              >
                Enregistrer les annotations
              </Button>
              {dirty ? (
                <Button variant="text" onClick={() => {
                  setReasoning(existingEntry?.reasoning ?? '');
                  setHypothesis(existingEntry?.hypothesis ?? '');
                  setObjective(existingEntry?.objective ?? '');
                  setRisk(existingEntry?.risk ?? '');
                  setLearned(existingEntry?.learned ?? '');
                  setConfidence(existingEntry?.confidence ?? null);
                  setComments(existingEntry?.comments ?? []);
                  setScreenshotDataUrl(existingEntry?.screenshotDataUrl ?? null);
                  setScreenshotName(existingEntry?.screenshotName ?? null);
                  setUploadError(null);
                  setError(null);
                }}>
                  Annuler les modifications
                </Button>
              ) : null}
            </div>
          </Card>

          {/* Commentaires */}
          <Card variant="filled" className="tx-note-card">
            <div className="card-head">
              <div>
                <p className="eyebrow">Suivi</p>
                <h2 className="card-title">Commentaires</h2>
              </div>
              <span className="muted small">{comments.length} commentaire{comments.length > 1 ? 's' : ''}</span>
            </div>
            {comments.length === 0 ? (
              <p className="muted small">Aucun commentaire pour le moment. Ajoutez une observation datée pour suivre votre réflexion après l’opération.</p>
            ) : (
              <ul className="comment-list">
                {comments.map((comment) => (
                  <li key={comment.id} className="comment-item">
                    <div className="comment-item__body">
                      <p>{comment.text}</p>
                      <span className="muted small">{formatDateTime(comment.createdAt)}</span>
                    </div>
                    <button
                      type="button"
                      className="comment-item__delete"
                      aria-label="Supprimer ce commentaire"
                      onClick={() => handleDeleteComment(comment.id)}
                    >
                      <Trash2 size={16} aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className="comment-form">
              <TextArea
                label="Ajouter un commentaire"
                optional
                rows={2}
                value={newComment}
                onValueChange={setNewComment}
                placeholder="Ex. : j’ai vendu trop tôt car j’ai eu peur de perdre mon gain."
                maxLength={2000}
              />
              <div className="comment-form__actions">
                <Button variant="tonal" icon={MessageCircle} onClick={handleAddComment}>
                  Publier le commentaire
                </Button>
                <span className="muted small">Le commentaire est enregistré immédiatement avec les annotations en cours.</span>
              </div>
            </div>
          </Card>

          {/* Capture d'écran */}
          <Card variant="filled" className="tx-note-card">
            <div className="card-head">
              <div>
                <p className="eyebrow">Visuel</p>
                <h2 className="card-title">Capture d’écran</h2>
              </div>
              {screenshotDataUrl ? <span className="tag tag--simulable"><Camera size={12} aria-hidden /> Capture présente</span> : null}
            </div>
            <p className="muted small">
              Ajoutez une capture (graphique, notes, contexte) pour documenter cette opération. L’image est stockée uniquement dans votre navigateur (IndexedDB), 3 Mo maximum.
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="visually-hidden"
              onChange={(event) => {
                handleFileChange(event.target.files?.[0] ?? null);
                event.target.value = '';
              }}
            />
            {uploadError ? <Callout tone="error">{uploadError}</Callout> : null}
            {screenshotDataUrl ? (
              <figure className="screenshot">
                <img src={screenshotDataUrl} alt={`Capture d’écran de l’opération : ${screenshotName ?? 'image'}`} />
                <figcaption>
                  <span className="muted small">{screenshotName ?? 'Capture d’écran'}{dirty && screenshotDataUrl !== (existingEntry?.screenshotDataUrl ?? null) ? ' · non enregistrée' : ''}</span>
                  <div className="row wrap">
                    <Button variant="tonal" size="sm" icon={Upload} onClick={() => fileInputRef.current?.click()}>
                      Remplacer
                    </Button>
                    <Button
                      variant="text"
                      size="sm"
                      icon={X}
                      onClick={() => {
                        setScreenshotDataUrl(null);
                        setScreenshotName(null);
                        showToast('Capture retirée du formulaire. Enregistrez pour confirmer.', 'info');
                      }}
                    >
                      Retirer
                    </Button>
                  </div>
                </figcaption>
              </figure>
            ) : (
              <div className="screenshot-empty">
                <span className="screenshot-empty__icon" aria-hidden><Camera size={24} /></span>
                <div>
                  <strong>Aucune capture d’écran</strong>
                  <p className="muted small">PNG, JPG, WebP ou GIF · 3 Mo maximum.</p>
                </div>
                <Button variant="outlined" icon={Upload} onClick={() => fileInputRef.current?.click()}>
                  Ajouter une capture
                </Button>
              </div>
            )}
            {screenshotDataUrl && screenshotDataUrl !== (existingEntry?.screenshotDataUrl ?? null) ? (
              <p className="field__hint">La capture a été ajoutée au formulaire. Touchez « Enregistrer les annotations » pour la conserver.</p>
            ) : null}
          </Card>

          {/* Suppression de la note personnelle */}
          <Card variant="outlined" className="tx-danger-zone">
            <div>
              <h3 className="card-title">Supprimer mes annotations</h3>
              <p className="muted small">
                Efface le raisonnement, les commentaires et la capture de cette opération. La transaction financière simulée et son résultat restent dans l’historique.
              </p>
            </div>
            <Button variant="danger" icon={Trash2} disabled={!hasNoteContent && !existingEntry} onClick={() => setConfirmClear(true)}>
              Supprimer la note personnelle
            </Button>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={confirmClear}
        title="Supprimer la note personnelle ?"
        message="Toutes les annotations de cette opération (raisonnement, hypothèse, objectif, risque, confiance, enseignement, commentaires et capture d’écran) seront effacées. L’opération financière simulée restera intacte dans le journal."
        confirmLabel="Supprimer la note"
        cancelLabel="Conserver"
        tone="danger"
        onCancel={() => setConfirmClear(false)}
        onConfirm={handleClearNote}
      />
    </div>
  );
}
