import { validateFileSignature, computeFileHash, sanitizeFilename } from '../src/utils/fileValidation.js';

describe('File Validation Utilities', () => {
  it('validates PDF magic bytes', () => {
    const pdfBuf = Buffer.from([0x25, 0x50, 0x44, 0x46, 0x2d]);
    expect(validateFileSignature(pdfBuf, 'application/pdf')).toBe(true);
    expect(validateFileSignature(pdfBuf, 'image/png')).toBe(false);
  });

  it('validates PNG magic bytes', () => {
    const pngBuf = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d]);
    expect(validateFileSignature(pngBuf, 'image/png')).toBe(true);
  });

  it('computes deterministic SHA-256 hash', () => {
    const buf = Buffer.from('sample-report');
    expect(computeFileHash(buf)).toHaveLength(64);
  });

  it('sanitizes unsafe filenames', () => {
    expect(sanitizeFilename('../../etc/passwd')).toBe('.._.._etc_passwd');
  });
});
