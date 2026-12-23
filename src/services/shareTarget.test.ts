import { describe, expect, it } from 'vitest';
import {
  MAX_COACH_DRAFT_LENGTH,
  buildCoachDraftFromShare,
  buildShareTargetRedirect,
  captureShareTarget,
  isShareTargetLocation,
} from './shareTarget';

describe('Partage entrant vers TradeCoach', () => {
  it('construit un brouillon à partir du texte, du titre et du lien', () => {
    expect(
      buildCoachDraftFromShare({
        title: 'Article',
        text: '  Le   stop-loss expliqué  ',
        url: 'https://exemple.test/article',
      }),
    ).toBe('Le stop-loss expliqué https://exemple.test/article');

    // Sans texte, le titre sert de contenu.
    expect(buildCoachDraftFromShare({ title: 'Titre seul', url: 'https://exemple.test/' })).toBe(
      'Titre seul https://exemple.test/',
    );
    // Un contenu vide ne produit aucun brouillon.
    expect(buildCoachDraftFromShare({ title: '   ', text: '', url: '' })).toBe('');
    expect(buildCoachDraftFromShare({})).toBe('');
  });

  it('évite les doublons de lien et ignore les URL non http', () => {
    expect(
      buildCoachDraftFromShare({
        text: 'Lis ça https://exemple.test/page',
        url: 'https://exemple.test/page',
      }),
    ).toBe('Lis ça https://exemple.test/page');
    expect(buildCoachDraftFromShare({ text: 'Bonjour', url: 'javascript:alert(1)' })).toBe('Bonjour');
  });

  it('tronque un contenu partagé trop long', () => {
    const longText = 'a '.repeat(400);
    const draft = buildCoachDraftFromShare({ text: longText });
    expect(draft.length).toBeLessThanOrEqual(MAX_COACH_DRAFT_LENGTH);
    expect(draft.endsWith('…')).toBe(true);
    expect(buildCoachDraftFromShare({ text: 'abcdefghij' }, 6)).toBe('abcde…');
  });

  it('reconnaît le chemin /share-target, y compris sous un sous-dossier', () => {
    expect(isShareTargetLocation({ pathname: '/share-target' })).toBe(true);
    expect(isShareTargetLocation({ pathname: '/share-target/' })).toBe(true);
    expect(isShareTargetLocation({ pathname: '/app/share-target' })).toBe(true);
    expect(isShareTargetLocation({ pathname: '/share-target-extra' })).toBe(false);
    expect(isShareTargetLocation({ pathname: '/' })).toBe(false);
  });

  it('redirige vers la route Coach avec le brouillon encodé', () => {
    const redirect = buildShareTargetRedirect(
      'https://tradelab.test/share-target?title=Article&text=Bonjour%20le%20monde&url=https%3A%2F%2Fexemple.test%2F',
    );
    expect(redirect).toBe(
      'https://tradelab.test/#/academy/coach?q=Bonjour%20le%20monde%20https%3A%2F%2Fexemple.test%2F',
    );

    const subpath = buildShareTargetRedirect('https://tradelab.test/app/share-target?text=Test');
    expect(subpath).toBe('https://tradelab.test/app/#/academy/coach?q=Test');

    expect(buildShareTargetRedirect('https://tradelab.test/share-target')).toBe(
      'https://tradelab.test/#/academy/coach',
    );
    expect(buildShareTargetRedirect('https://tradelab.test/#/home')).toBeNull();
    expect(buildShareTargetRedirect('pas une url')).toBeNull();
  });

  it('ne fait rien hors navigateur', () => {
    expect(captureShareTarget()).toBeNull();
  });
});
