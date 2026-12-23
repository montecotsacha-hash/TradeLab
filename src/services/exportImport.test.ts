import { describe, expect, it } from 'vitest';
import { createDefaultData } from '../state/defaults';
import { buildBackupFile, validateBackupData, validateBackupFile } from './exportImport';

describe('Sauvegarde — réglage des retours haptiques', () => {
  it('active les retours haptiques par défaut et les conserve dans une sauvegarde', () => {
    const data = createDefaultData('2026-12-23T10:00:00.000Z');
    expect(data.settings.hapticsEnabled).toBe(true);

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
