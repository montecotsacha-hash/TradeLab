import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  Eraser,
  GraduationCap,
  MessageCircle,
  Search,
  Send,
  Share2,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import type { CoachMessage, GlossaryTerm } from '../types';
import { getLesson } from '../data/course';
import { GLOSSARY, getGlossaryTermById, searchGlossary } from '../data/glossary';
import { useApp } from '../state/AppContext';
import { useUI } from '../state/UIContext';
import { askCoach, getCoachSuggestions, COACH_DISCLAIMER } from '../services/coach/coachEngine';
import { formatTime } from '../domain/format';
import { navigate, coachRoute, lessonRoute } from '../router';
import { Button, Callout, Card, ConfirmDialog, EmptyState, IconButton, Overlay, TextArea, cx } from '../components/ui';

// ── Rendu structuré des réponses (titres, listes, paragraphes) ──────────────

function CoachContent({ content }: { content: string }) {
  const blocks: ReactNode[] = [];
  const lines = content.split('\n');
  let list: string[] = [];
  let ordered = false;

  const flushList = () => {
    if (list.length === 0) return;
    const items = list.map((item, index) => <li key={index}>{item}</li>);
    blocks.push(ordered ? <ol key={`list-${blocks.length}`} className="coach-list coach-list--ordered">{items}</ol> : <ul key={`list-${blocks.length}`} className="coach-list">{items}</ul>);
    list = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushList();
      continue;
    }
    const heading = /^\*\*(.+)\*\*$/.exec(line);
    if (heading) {
      flushList();
      blocks.push(<h4 key={`h-${blocks.length}`} className="coach-heading">{heading[1]}</h4>);
      continue;
    }
    const bullet = /^[-•]\s+(.*)$/.exec(line);
    if (bullet) {
      if (ordered) flushList();
      ordered = false;
      list.push(bullet[1]);
      continue;
    }
    const numbered = /^\d+\.\s+(.*)$/.exec(line);
    if (numbered) {
      if (!ordered) flushList();
      ordered = true;
      list.push(numbered[1]);
      continue;
    }
    flushList();
    blocks.push(<p key={`p-${blocks.length}`} className="coach-paragraph">{line}</p>);
  }
  flushList();
  return <div className="coach-content">{blocks}</div>;
}

// ── Dialogue glossaire ──────────────────────────────────────────────────────

function GlossaryDialog({ term, onClose }: { term: GlossaryTerm | null; onClose: () => void }) {
  return (
    <Overlay open={Boolean(term)} onClose={onClose} variant="dialog" size="sm" title={term ? term.term : 'Glossaire'} headerIcon={BookOpen}>
      {term ? (
        <>
          <p className="glossary-dialog__definition">{term.definition}</p>
          <p className="field__hint">Définition générale et pédagogique. Elle ne constitue ni une prédiction ni un conseil personnalisé.</p>
        </>
      ) : null}
    </Overlay>
  );
}

function GlossaryBrowser({
  open,
  onClose,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (term: GlossaryTerm) => void;
}) {
  const [query, setQuery] = useState('');
  const results = useMemo(() => (query.trim() ? searchGlossary(query) : GLOSSARY), [query]);
  return (
    <Overlay open={open} onClose={onClose} variant="sheet" size="md" title="Glossaire du trading" description={`${GLOSSARY.length} termes expliqués simplement.`} headerIcon={BookOpen}>
      <div className="search-bar search-bar--compact">
        <Search size={18} className="search-bar__icon" aria-hidden />
        <input
          type="search"
          className="search-bar__input"
          placeholder="Rechercher un terme (ex. : spread, stop-loss, RSI…)"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label="Rechercher un terme du glossaire"
          autoComplete="off"
        />
        {query ? (
          <button type="button" className="search-bar__clear" aria-label="Effacer la recherche" onClick={() => setQuery('')}>
            <X size={16} aria-hidden />
          </button>
        ) : null}
      </div>
      {results.length === 0 ? (
        <EmptyState compact icon={Search} title="Aucun terme trouvé" description="Essayez un autre mot ou demandez directement à TradeCoach." />
      ) : (
        <ul className="glossary-list">
          {results.map((item) => (
            <li key={item.id}>
              <button type="button" className="glossary-item" onClick={() => onSelect(item)}>
                <span className="glossary-item__term">{item.term}</span>
                <span className="glossary-item__def">{item.definition}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Overlay>
  );
}

// ── Bulle de message ────────────────────────────────────────────────────────

function MessageBubble({
  message,
  isLastAssistant,
  onAsk,
  onTerm,
}: {
  message: CoachMessage;
  isLastAssistant: boolean;
  onAsk: (question: string) => void;
  onTerm: (term: GlossaryTerm) => void;
}) {
  const isUser = message.role === 'user';
  const lesson = message.lessonId ? getLesson(message.lessonId) : null;

  if (isUser) {
    return (
      <div className="coach-msg coach-msg--user">
        <div className="coach-msg__bubble coach-msg__bubble--user">
          <p>{message.content}</p>
          <span className="coach-msg__time">{formatTime(message.createdAt)}</span>
        </div>
        <span className="coach-msg__avatar coach-msg__avatar--user" aria-hidden><User size={16} /></span>
      </div>
    );
  }

  const terms = (message.terms ?? []).map((id) => getGlossaryTermById(id)).filter((term): term is GlossaryTerm => Boolean(term));
  return (
    <div className="coach-msg coach-msg--assistant">
      <span className="coach-msg__avatar coach-msg__avatar--bot" aria-hidden><Bot size={17} /></span>
      <div className="coach-msg__bubble coach-msg__bubble--assistant">
        <div className="coach-msg__head">
          <strong>TradeCoach</strong>
          <span className="coach-msg__time">{formatTime(message.createdAt)}</span>
        </div>
        <CoachContent content={message.content} />

        {terms.length > 0 ? (
          <div className="coach-terms" aria-label="Définitions des termes employés">
            <span className="coach-terms__label"><BookOpen size={14} aria-hidden /> Définitions :</span>
            <div className="chip-row">
              {terms.map((term) => (
                <button key={term.id} type="button" className="chip chip--term" onClick={() => onTerm(term)}>
                  {term.term}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {lesson ? (
          <button type="button" className="coach-lesson-link" onClick={() => navigate(lessonRoute(lesson.id))}>
            <GraduationCap size={16} aria-hidden />
            <span>Revoir la leçon : {lesson.title}</span>
            <ArrowRight size={15} aria-hidden />
          </button>
        ) : null}

        {isLastAssistant && message.followUps && message.followUps.length > 0 ? (
          <div className="coach-followups">
            <span className="coach-followups__label">Vous pouvez aussi demander :</span>
            <div className="coach-followups__list">
              {message.followUps.map((question) => (
                <button key={question} type="button" className="coach-suggestion coach-suggestion--small" onClick={() => onAsk(question)}>
                  {question}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

// ── Page TradeCoach ─────────────────────────────────────────────────────────

export function CoachPage({ lessonId, draft = null }: { lessonId: string | null; draft?: string | null }) {
  const { data, actions } = useApp();
  const { showToast } = useUI();
  const [input, setInput] = useState(() => draft ?? '');
  const [sharedDraft, setSharedDraft] = useState(Boolean(draft));
  const [confirmClear, setConfirmClear] = useState(false);
  const [glossaryTerm, setGlossaryTerm] = useState<GlossaryTerm | null>(null);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const messages = data.coachMessages;
  const level = data.settings.level;
  const lesson = lessonId ? getLesson(lessonId) : undefined;
  const activeLessonId = lesson ? lesson.id : null;

  const sells = useMemo(() => data.transactions.filter((tx) => tx.type === 'sell'), [data.transactions]);
  const suggestions = useMemo(() => {
    const base = getCoachSuggestions(level, activeLessonId);
    if (activeLessonId) return base;
    const extras: string[] = [];
    if (sells.some((tx) => Number(tx.realizedPnl) < 0)) extras.push('Pourquoi mon opération est-elle perdante ?');
    if (sells.some((tx) => Number(tx.realizedPnl) > 0)) extras.push('Pourquoi mon opération est-elle gagnante ?');
    if (!extras.some((item) => item.includes('perdante'))) extras.push('Pourquoi mon opération est-elle perdante ?');
    return [...new Set([...base, ...extras])].slice(0, 6);
  }, [level, activeLessonId, sells]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: document.documentElement.dataset.motion === 'reduced' ? 'auto' : 'smooth', block: 'end' });
  }, [messages.length]);

  useEffect(() => {
    if (!activeLessonId) return;
    // Précharge les suggestions de la leçon dans le champ pour guider la question.
    inputRef.current?.focus();
  }, [activeLessonId]);

  // Contenu partagé depuis une autre application : amène l'utilisateur au brouillon prérempli.
  useEffect(() => {
    if (!draft) return;
    // Retire le brouillon de l'URL : un rechargement ne réimporte pas un contenu déjà affiché.
    try {
      const cleanHash = coachRoute(lessonId ?? undefined);
      window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}#${cleanHash}`);
    } catch {
      // URL inchangée : le brouillon reste simplement prérempli.
    }
    const timer = window.setTimeout(() => {
      const field = inputRef.current;
      if (!field) return;
      field.focus();
      field.scrollIntoView({ block: 'center', behavior: 'auto' });
      field.style.height = 'auto';
      field.style.height = `${Math.min(140, field.scrollHeight)}px`;
    }, 180);
    showToast('Contenu partagé importé dans TradeCoach. Ajoutez votre question puis envoyez.', 'info');
    return () => window.clearTimeout(timer);
  }, [draft, lessonId, showToast]);

  const sendQuestion = (raw: string) => {
    const question = raw.trim();
    if (!question) return;
    const answer = askCoach(question, {
      level,
      currency: data.portfolio.currency,
      transactions: data.transactions,
      positions: data.positions,
      portfolioCurrency: data.portfolio.currency,
      cash: data.portfolio.cash,
    });
    actions.appendCoachMessage({ role: 'user', content: question });
    actions.appendCoachMessage({
      role: 'assistant',
      content: answer.content,
      followUps: answer.followUps,
      terms: answer.terms,
      lessonId: answer.lessonId ?? null,
      entryId: answer.entryId,
    });
    setInput('');
    setSharedDraft(false);
    if (inputRef.current) inputRef.current.style.height = 'auto';
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    sendQuestion(input);
  };

  const handleClear = () => {
    actions.clearCoachHistory();
    setConfirmClear(false);
    showToast('Conversation effacée. Vous pouvez repartir de zéro.', 'success');
  };

  const lastAssistantIndex = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].role === 'assistant') return i;
    }
    return -1;
  }, [messages]);

  const levelLabel = level === 'beginner' ? 'Débutant' : level === 'intermediate' ? 'Intermédiaire' : 'Avancé';

  return (
    <div className="page coach-page">
      <div className="asset-topline">
        <Button variant="text" size="sm" icon={ArrowLeft} onClick={() => navigate(activeLessonId ? lessonRoute(activeLessonId) : '/academy')}>
          {activeLessonId ? 'Retour à la leçon' : 'Retour à Academy'}
        </Button>
      </div>

      <Card variant="tonal" className="coach-hero">
        <div className="coach-hero__main">
          <span className="coach-hero__icon" aria-hidden><Sparkles size={28} /></span>
          <div>
            <p className="eyebrow">Assistant pédagogique local</p>
            <h1 className="coach-hero__title">TradeCoach</h1>
            <p className="coach-hero__sub">Posez vos questions sur les marchés, les graphiques ou le risque. TradeCoach distingue toujours les faits, les hypothèses et les incertitudes.</p>
            <div className="coach-hero__meta">
              <span className="meta-pill"><GraduationCap size={14} aria-hidden /> Niveau : {levelLabel}</span>
              <span className="meta-pill"><ShieldCheck size={14} aria-hidden /> 100 % local, sans IA payante</span>
              <span className="meta-pill"><MessageCircle size={14} aria-hidden /> {messages.length} message{messages.length > 1 ? 's' : ''}</span>
            </div>
          </div>
        </div>
        <div className="coach-hero__actions">
          <Button variant="outlined" size="sm" icon={BookOpen} onClick={() => setGlossaryOpen(true)}>
            Glossaire
          </Button>
          {messages.length > 0 ? (
            <Button variant="outlined" size="sm" icon={Eraser} onClick={() => setConfirmClear(true)}>
              Effacer la conversation
            </Button>
          ) : null}
        </div>
      </Card>

      {lesson ? (
        <div className="coach-context">
          <CheckCircle2 size={18} aria-hidden />
          <div className="coach-context__text">
            <strong>Contexte : leçon « {lesson.title} »</strong>
            <span className="muted small">Les suggestions ci-dessous reprennent les notions clés de cette leçon.</span>
          </div>
          <div className="row wrap">
            <Button variant="tonal" size="sm" icon={BookOpen} onClick={() => navigate(lessonRoute(lesson.id))}>Voir la leçon</Button>
            <Button variant="text" size="sm" onClick={() => navigate(coachRoute())}>Retirer le contexte</Button>
          </div>
        </div>
      ) : null}

      {/* Fil de conversation */}
      <Card variant="filled" className="coach-chat">
        {messages.length === 0 ? (
          <div className="coach-welcome">
            <span className="coach-welcome__icon" aria-hidden><Bot size={30} /></span>
            <h2 className="coach-welcome__title">Bonjour, je suis TradeCoach 👋</h2>
            <p className="coach-welcome__text">
              Je peux expliquer une notion, détailler un calcul ou vous aider à relire une opération simulée de votre journal. Choisissez une question ci-dessous ou écrivez la vôtre.
            </p>
            <Callout tone="info" icon={ShieldCheck}>
              {COACH_DISCLAIMER}
            </Callout>
            <div className="coach-suggestions">
              {suggestions.map((question) => (
                <button key={question} type="button" className="coach-suggestion" onClick={() => sendQuestion(question)}>
                  <span>{question}</span>
                  <ArrowRight size={16} aria-hidden />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="coach-messages" aria-live="polite">
            {messages.map((message, index) => (
              <MessageBubble
                key={message.id}
                message={message}
                isLastAssistant={index === lastAssistantIndex}
                onAsk={sendQuestion}
                onTerm={setGlossaryTerm}
              />
            ))}
            <div ref={endRef} />
          </div>
        )}
      </Card>

      {/* Suggestions rapides sous la conversation */}
      {messages.length > 0 ? (
        <div className="coach-quick" aria-label="Suggestions de questions">
          <span className="coach-quick__label">Suggestions</span>
          <div className="chip-row chip-row--scroll">
            {suggestions.map((question) => (
              <button key={question} type="button" className="chip chip--filter chip--suggestion" onClick={() => sendQuestion(question)}>
                {question}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {/* Contenu reçu par le partage Android */}
      {sharedDraft ? (
        <div className="coach-shared">
          <span className="coach-shared__icon" aria-hidden><Share2 size={17} /></span>
          <div className="coach-shared__text">
            <strong>Contenu partagé importé</strong>
            <span className="muted small">Ajoutez votre question ou envoyez le texte tel quel. Rien n’est transmis à l’extérieur.</span>
          </div>
          <IconButton
            label="Retirer le contenu partagé"
            icon={X}
            onClick={() => {
              setInput('');
              setSharedDraft(false);
              if (inputRef.current) inputRef.current.style.height = 'auto';
            }}
          />
        </div>
      ) : null}

      {/* Zone de saisie */}
      <form className="coach-composer" onSubmit={handleSubmit}>
        <label htmlFor="coach-input" className="visually-hidden">Votre question à TradeCoach</label>
        <textarea
          id="coach-input"
          ref={inputRef}
          className="coach-composer__input"
          placeholder="Écrivez votre question…"
          rows={1}
          value={input}
          onChange={(event) => {
            setInput(event.target.value);
            const target = event.target as HTMLTextAreaElement;
            target.style.height = 'auto';
            target.style.height = `${Math.min(140, target.scrollHeight)}px`;
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault();
              sendQuestion(input);
            }
          }}
          maxLength={600}
        />
        <IconButton label="Envoyer la question" icon={Send} variant="filled" type="submit" disabled={input.trim() === ''} />
      </form>
      <p className="coach-footnote">
        TradeCoach fonctionne entièrement sur cet appareil à partir d’une base pédagogique locale et de votre journal. Il ne donne pas de conseil personnalisé, ne prédit pas les cours et n’invente pas de source. Entrée pour envoyer · Maj+Entrée pour un retour à la ligne.
      </p>

      <ConfirmDialog
        open={confirmClear}
        title="Effacer la conversation ?"
        message="Tous les messages échangés avec TradeCoach seront supprimés de cet appareil. Vos opérations, annotations et votre progression Academy ne sont pas concernées."
        confirmLabel="Effacer la conversation"
        cancelLabel="Annuler"
        tone="danger"
        onCancel={() => setConfirmClear(false)}
        onConfirm={handleClear}
      />
      <GlossaryDialog term={glossaryTerm} onClose={() => setGlossaryTerm(null)} />
      <GlossaryBrowser
        open={glossaryOpen}
        onClose={() => setGlossaryOpen(false)}
        onSelect={(term) => {
          setGlossaryOpen(false);
          setGlossaryTerm(term);
        }}
      />
    </div>
  );
}
