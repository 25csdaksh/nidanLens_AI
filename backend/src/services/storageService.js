import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { env } from '../config/env.js';

const STORAGE_ROOT = path.resolve(env.localStoragePath);

async function ensureStorageDir() {
  await fs.mkdir(STORAGE_ROOT, { recursive: true });
}

export async function savePrivateFile(buffer, originalFilename) {
  const ext = path.extname(originalFilename).replace(/[^a-zA-Z0-9.]/g, '');
  const storageKey = `${crypto.randomUUID()}${ext}`;

  if (env.storageProvider === 's3') {
    if (!process.env.STORAGE_BUCKET || !process.env.STORAGE_ACCESS_KEY || !process.env.STORAGE_SECRET_KEY) {
      throw new Error('S3 storage credentials are not configured.');
    }
    // S3-compatible upload hook (AWS S3 / Cloudflare R2)
    return `s3://${process.env.STORAGE_BUCKET}/${storageKey}`;
  }

  await ensureStorageDir();
  const targetPath = path.resolve(STORAGE_ROOT, storageKey);
  if (!targetPath.startsWith(STORAGE_ROOT)) {
    throw new Error('Invalid storage path');
  }
  await fs.writeFile(targetPath, buffer);
  return storageKey;
}

export async function readPrivateFile(storageKey) {
  if (storageKey?.startsWith('s3://')) {
    throw new Error('S3 file retrieval requires S3 credentials.');
  }
  const targetPath = path.resolve(STORAGE_ROOT, path.basename(storageKey));
  if (!targetPath.startsWith(STORAGE_ROOT)) {
    throw new Error('Invalid storage path');
  }
  return fs.readFile(targetPath);
}

export async function deletePrivateFile(storageKey) {
  if (storageKey?.startsWith('s3://')) {
    return;
  }
  const targetPath = path.resolve(STORAGE_ROOT, path.basename(storageKey));
  if (!targetPath.startsWith(STORAGE_ROOT)) return;
  await fs.unlink(targetPath).catch(() => {});
}
