import { compareReportParameters } from '../src/utils/reportComparison.js';

describe('Report Comparison Logic', () => {
  it('computes neutral difference for compatible units', () => {
    const a = [{ canonicalName: 'Hemoglobin', value: '13.5', numericValue: 13.5, unit: 'g/dL', status: 'Within stated range' }];
    const b = [{ canonicalName: 'Hemoglobin', value: '14.2', numericValue: 14.2, unit: 'g/dL', status: 'Within stated range' }];
    const res = compareReportParameters(a, b);
    expect(res).toHaveLength(1);
    expect(res[0].unitCompatible).toBe(true);
    expect(res[0].difference).toBe(0.7);
  });

  it('refuses to compute difference for incompatible units', () => {
    const a = [{ canonicalName: 'Glucose', value: '100', numericValue: 100, unit: 'mg/dL', status: 'Above stated range' }];
    const b = [{ canonicalName: 'Glucose', value: '5.5', numericValue: 5.5, unit: 'mmol/L', status: 'Within stated range' }];
    const res = compareReportParameters(a, b);
    expect(res).toHaveLength(1);
    expect(res[0].unitCompatible).toBe(false);
    expect(res[0].difference).toBeNull();
  });
});
