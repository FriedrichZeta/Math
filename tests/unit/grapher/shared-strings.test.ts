import { describe, expect, it } from 'vitest';
import { t } from '../../../src/i18n';

describe('grapher strings', () => {
  it('has the shared labels in both languages', () => {
    expect(t('en').grapher).toMatchObject({ reset: 'Reset', traceLabel: 'Point x', tracePrefix: 'Point:', axisX: 'x', axisY: 'y' });
    expect(t('id').grapher).toMatchObject({ reset: 'Atur ulang', traceLabel: 'Titik x', tracePrefix: 'Titik:', axisX: 'x', axisY: 'y' });
    expect(t('en').grapher.tableCaption('y = 2x')).toBe('Table of values for y = 2x');
    expect(t('id').grapher.tableCaption('y = 12/x')).toBe('Tabel nilai untuk y = 12/x');
  });
});
