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
});
