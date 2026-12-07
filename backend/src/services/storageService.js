import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { env } from '../config/env.js';

const STORAGE_ROOT = path.resolve(env.localStoragePath);

async function ensureStorageDir() {
  await fs.mkdir(STORAGE_ROOT, { recursive: true });
}

export async function savePrivateFile(buffer, originalFilename) {
  await ensureStorageDir();
  const ext = path.extname(originalFilename).replace(/[^a-zA-Z0-9.]/g, '');
  const storageKey = `${crypto.randomUUID()}${ext}`;
  const targetPath = path.resolve(STORAGE_ROOT, storageKey);

  // Prevent path traversal
  if (!targetPath.startsWith(STORAGE_ROOT)) {
    throw new Error('Invalid storage path');
  }

  await fs.writeFile(targetPath, buffer);
  return storageKey;
}

export async function deletePrivateFile(storageKey) {
  const targetPath = path.resolve(STORAGE_ROOT, path.basename(storageKey));
  if (!targetPath.startsWith(STORAGE_ROOT)) return;
  await fs.unlink(targetPath).catch(() => {});
}
