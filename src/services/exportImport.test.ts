import { describe, expect, it } from 'vitest';
import { createDefaultData } from '../state/defaults';
import { DEFAULT_ACCENT } from '../theme/scheme';
import { buildBackupFile, sanitizeStoredData, validateBackupData, validateBackupFile } from './exportImport';

describe('Sauvegarde — réglage des retours haptiques', () => {
  it('active les retours haptiques par défaut et les conserve dans une sauvegarde', () => {
    const data = createDefaultData('2026-12-23T10:00:00.000Z');
    expect(data.settings.hapticsEnabled).toBe(true);
    expect(data.settings.motion).toBe('full');
    expect(data.settings.motionMigrated).toBe(true);

    const file = buildBackupFile(data);
    const result = validateBackupFile(file);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.backup.data.settings.hapticsEnabled).toBe(true);

    const disabled = createDefaultData('2026-12-23T10:00:00.000Z');
    disabled.settings.hapticsEnabled = false;
    const restored = validateBackupData(JSON.parse(JSON.stringify(disabled)));
    expect(restored.ok).toBe(true);
    if (restored.ok) expect(restored.data.settings.hapticsEnabled).toBe(false);
  });

  it('complète les anciennes sauvegardes sans champ haptique et rejette les valeurs invalides', () => {
    const legacy = JSON.parse(JSON.stringify(createDefaultData('2026-12-23T10:00:00.000Z')));
    delete legacy.settings.hapticsEnabled;
    const restored = validateBackupData(legacy);
    expect(restored.ok).toBe(true);
    if (restored.ok) expect(restored.data.settings.hapticsEnabled).toBe(true);

    const invalid = JSON.parse(JSON.stringify(createDefaultData('2026-12-23T10:00:00.000Z')));
    invalid.settings.hapticsEnabled = 'oui';
    const repaired = validateBackupData(invalid);
    expect(repaired.ok).toBe(true);
    if (repaired.ok) expect(repaired.data.settings.hapticsEnabled).toBe(true);
  });

  it('ignore les champs de simulation des anciennes sauvegardes', () => {
    const legacy = JSON.parse(JSON.stringify(createDefaultData('2026-12-23T10:00:00.000Z')));
    legacy.settings.marketDataMode = 'demo';
    legacy.portfolio = { id: 'current', cash: '10000.00', initialCapital: '10000.00', currency: 'EUR' };
    legacy.positions = [{ id: 'pos-1', assetId: 'btc' }];
    legacy.transactions = [{ id: 'tx-1', assetId: 'btc' }];
    legacy.journal = [{ id: 'j-1', transactionId: 'tx-1' }];
    legacy.snapshots = [{ id: 's-1', totalValue: '10000.00' }];
    legacy.favorites = ['btc', 'inconnu'];
    const restored = validateBackupData(legacy);
    expect(restored.ok).toBe(true);
    if (restored.ok) {
      expect(restored.data.favorites).toEqual(['btc']);
      expect('portfolio' in restored.data).toBe(false);
      expect('positions' in restored.data).toBe(false);
      expect('transactions' in restored.data).toBe(false);
      expect('journal' in restored.data).toBe(false);
      expect('snapshots' in restored.data).toBe(false);
      expect('marketDataMode' in restored.data.settings).toBe(false);
    }
  });
});

describe('Thème clair unique', () => {
  it('convertit les anciens thèmes sombre et système en thème clair', () => {
    for (const legacyTheme of ['dark', 'system']) {
      const stored = sanitizeStoredData(
        { settings: { theme: legacyTheme, onboardingCompleted: true } },
        '2026-12-24T10:00:00.000Z',
      );
      expect(stored?.settings.theme).toBe('light');

      const backup = JSON.parse(JSON.stringify(createDefaultData('2026-12-24T10:00:00.000Z')));
      backup.settings.theme = legacyTheme;
      const restored = validateBackupData(backup);
      expect(restored.ok).toBe(true);
      if (restored.ok) expect(restored.data.settings.theme).toBe('light');
    }
  });
});

describe('Migration des anciennes données IndexedDB et sauvegardes JSON', () => {
  it('assainit un état local hérité de la v1/v2 (sans série, sans haptique, avec champs du simulateur)', () => {
    const legacy = {
      settings: {
        id: 'user',
        name: 'Camille',
        currency: 'EUR',
        theme: 'light',
        accentColor: '#586A82',
        motion: 'system',
        level: 'intermediate',
        interestedMarkets: ['crypto', 'stocks', 'inconnu'],
        learningGoals: ['discipline'],
        onboardingCompleted: true,
        disclaimerAcknowledgedAt: '2026-12-01T09:00:00.000Z',
        marketDataMode: 'demo',
        createdAt: '2026-12-01T09:00:00.000Z',
        updatedAt: '2026-12-21T11:00:00.000Z',
      },
      lessonProgress: {
        'm1-l1': { id: 'm1-l1', lessonId: 'm1-l1', completed: true, progress: 100, score: 80, attempts: 1, completedAt: '2026-12-20T12:00:00.000Z', updatedAt: '2026-12-20T12:00:00.000Z', simulatedField: 'x' },
        'm1-l2': { id: 'm1-l2', lessonId: 'm1-l2', completed: true, progress: 100, score: 100, attempts: 1, completedAt: '2026-12-21T12:00:00.000Z', updatedAt: '2026-12-21T12:00:00.000Z' },
        bad: { id: 'bad', lessonId: 'bad', completed: 'oui' },
        'm1-l3': { id: 'm1-l3', lessonId: 'm1-l3', completed: false, progress: 10 },
      },
      streak: null,
      favorites: ['btc', 'inconnu', 'btc', 'aapl'],
      coachMessages: [
        { id: 'c-1', role: 'assistant', content: 'Bonjour', createdAt: '2026-12-05T09:00:00.000Z', entryId: 'ancien', extra: 1 },
        { id: 'sans-date', role: 'assistant', content: 'Entrée héritée incomplète' },
      ],
      contentUpdatedAt: '2026-12-21T11:00:00.000Z',
      portfolio: { id: 'current', cash: '9000.00' },
      transactions: [{ id: 'tx-1' }],
    };
    const data = sanitizeStoredData(legacy, '2026-12-24T10:00:00.000Z');
    expect(data).not.toBeNull();
    if (!data) return;
    expect(data.settings.hapticsEnabled).toBe(true);
    expect(data.settings.accentColor).toBe(DEFAULT_ACCENT);
    // Ancien profil resté sur « Système » (sans marqueur) : migré une fois vers « Complètes ».
    expect(data.settings.motion).toBe('full');
    expect(data.settings.motionMigrated).toBe(true);
    expect(data.settings.interestedMarkets).toEqual(['crypto', 'stocks']);
    expect('marketDataMode' in data.settings).toBe(false);
    expect('portfolio' in data).toBe(false);
    expect('transactions' in data).toBe(false);
    expect(data.favorites).toEqual(['btc', 'aapl']);
    expect(Object.keys(data.lessonProgress).sort()).toEqual(['m1-l1', 'm1-l2', 'm1-l3']);
    expect('simulatedField' in data.lessonProgress['m1-l1']).toBe(false);
    expect(data.lessonProgress['m1-l3'].updatedAt).toBe('2026-12-24T10:00:00.000Z');
    expect(data.streak.current).toBe(2);
    expect(data.streak.longest).toBe(2);
    expect(data.streak.activeDates).toHaveLength(2);
    expect(data.coachMessages).toHaveLength(1);
    expect('extra' in data.coachMessages[0]).toBe(false);
  });

  it('retourne null sans paramètres (premier lancement) et tolère une devise héritée invalide', () => {
    expect(sanitizeStoredData(null)).toBeNull();
    expect(sanitizeStoredData({ lessonProgress: {} })).toBeNull();
    const data = sanitizeStoredData({ settings: { currency: 'XXX', onboardingCompleted: true } }, '2026-12-24T10:00:00.000Z');
    expect(data?.settings.currency).toBe('EUR');
    expect(data?.settings.accentColor).toBe(DEFAULT_ACCENT);
    expect(data?.settings.motion).toBe('full');
  });

  it('migre une seule fois « Système » vers « Complètes » et conserve ensuite le choix explicite', () => {
    // Ancien profil : « Système » sans marqueur → passe en « Complètes ».
    const migrated = sanitizeStoredData(
      { settings: { currency: 'EUR', motion: 'system', onboardingCompleted: true } },
      '2026-12-24T10:00:00.000Z',
    );
    expect(migrated?.settings.motion).toBe('full');
    expect(migrated?.settings.motionMigrated).toBe(true);
    if (!migrated) return;

    // Même migration pour une ancienne sauvegarde JSON importée (« Système » sans marqueur).
    const legacyFile = JSON.parse(JSON.stringify(buildBackupFile(createDefaultData('2026-12-23T10:00:00.000Z'))));
    legacyFile.data.settings.motion = 'system';
    delete legacyFile.data.settings.motionMigrated;
    const imported = validateBackupFile(legacyFile);
    expect(imported.ok).toBe(true);
    if (imported.ok) {
      expect(imported.backup.data.settings.motion).toBe('full');
      expect(imported.backup.data.settings.motionMigrated).toBe(true);
    }

    // Choix explicite de « Système » après migration : conservé au rechargement et dans les sauvegardes.
    const chosen: typeof migrated = { ...migrated, settings: { ...migrated.settings, motion: 'system' } };
    const reloaded = sanitizeStoredData(JSON.parse(JSON.stringify(chosen)), '2026-12-24T10:05:00.000Z');
    expect(reloaded?.settings.motion).toBe('system');
    const roundTrip = validateBackupFile(buildBackupFile(chosen));
    expect(roundTrip.ok).toBe(true);
    if (roundTrip.ok) expect(roundTrip.backup.data.settings.motion).toBe('system');

    // Un ancien profil explicitement en « Réduites » reste réduit.
    const reduced = sanitizeStoredData(
      { settings: { currency: 'EUR', motion: 'reduced', onboardingCompleted: true } },
      '2026-12-24T10:00:00.000Z',
    );
    expect(reduced?.settings.motion).toBe('reduced');
    expect(reduced?.settings.motionMigrated).toBe(true);
  });

  it('importe une sauvegarde JSON 1.8.2 en ignorant le simulateur et en migrant l’accent et la série', () => {
    const backup = {
      app: 'TradeLab',
      schemaVersion: 1,
      exportedAt: '2026-11-15T10:00:00.000Z',
      appVersion: '1.8.2',
      data: {
        settings: { id: 'user', currency: 'EUR', accentColor: '#586A82', onboardingCompleted: true, marketDataMode: 'demo' },
        portfolio: { id: 'current', initialCapital: '5000.00', cash: '4800.00', currency: 'EUR' },
        positions: [{ id: 'pos-1', assetId: 'eth' }],
        transactions: [{ id: 'tx-1', assetId: 'eth' }],
        journal: [{ id: 'j-1' }],
        snapshots: [{ id: 's-1' }],
        lessonProgress: {
          'm3-l1': { id: 'm3-l1', lessonId: 'm3-l1', completed: true, progress: 100, score: 90, attempts: 1, completedAt: '2026-11-14T12:00:00.000Z', updatedAt: '2026-11-14T12:05:00.000Z' },
        },
        favorites: ['btc', 'eth', 'inconnu'],
        coachMessages: [],
      },
    };
    const result = validateBackupFile(backup);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const data = result.backup.data;
    expect(data.settings.accentColor).toBe(DEFAULT_ACCENT);
    expect('marketDataMode' in data.settings).toBe(false);
    expect('portfolio' in data).toBe(false);
    expect(data.favorites).toEqual(['btc', 'eth']);
    expect(data.streak.current).toBe(1);
    expect(data.streak.activeDates).toHaveLength(1);
  });

  it('refuse toujours une sauvegarde avec une devise non prise en charge', () => {
    const backup = JSON.parse(JSON.stringify(buildBackupFile(createDefaultData('2026-12-23T10:00:00.000Z'))));
    backup.data.settings.currency = 'XXX';
    const result = validateBackupFile(backup);
    expect(result.ok).toBe(false);
  });
});
