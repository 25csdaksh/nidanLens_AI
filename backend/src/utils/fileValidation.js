import crypto from 'node:crypto';

const MAGIC_BYTES = {
  'application/pdf': [0x25, 0x50, 0x44, 0x46], // %PDF
  'image/png': [0x89, 0x50, 0x4e, 0x47], // .PNG
  'image/jpeg': [0xff, 0xd8, 0xff], // JPEG
  'image/webp': [0x52, 0x49, 0x46, 0x46], // RIFF
};

export function validateFileSignature(buffer, mimeType) {
  const expected = MAGIC_BYTES[mimeType];
  if (!expected || !buffer || buffer.length < expected.length) {
    return false;
  }
  return expected.every((byte, index) => buffer[index] === byte);
}

export function computeFileHash(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

export function sanitizeFilename(filename) {
  return filename.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120);
}
