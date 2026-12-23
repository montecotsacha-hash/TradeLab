import { describe, expect, it } from 'vitest';
import { createDefaultData } from '../state/defaults';
import { buildBackupFile, buildJournalCsv, validateBackupData, validateBackupFile } from './exportImport';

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

describe('Export CSV du journal', () => {
  it('exporte un CSV avec les en-têtes même sans opération', () => {
    const csv = buildJournalCsv([], []);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    const lines = csv.slice(1).split('\r\n');
    // Une ligne d'en-têtes, puis la ligne vide finale.
    expect(lines).toHaveLength(2);
    expect(lines[0]).toContain('Date;Actif;Symbole;Type');
    expect(lines[0]).toContain('Enseignement;Commentaires');
    expect(lines[1]).toBe('');
  });
});
