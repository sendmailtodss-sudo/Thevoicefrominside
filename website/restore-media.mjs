import { createHash, randomUUID } from 'node:crypto';
import { closeSync, lstatSync, mkdirSync, openSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const manifest = JSON.parse(readFileSync('PUBLIC-SHA256.json', 'utf8'));
const recipes = JSON.parse(readFileSync('release-media.json', 'utf8'));
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

for (const [name, parts] of Object.entries(recipes)) {
  const entry = manifest[name];
  if (!entry || !Array.isArray(parts) || parts.length === 0 ||
      name.split('/').some(segment => !segment || segment === '.' || segment === '..') ||
      name.includes('\\')) {
    throw Error('Invalid media restore destination: ' + name);
  }

  const target = 'public/' + name;
  const existing = lstatSync(target, { throwIfNoEntry: false });
  if (existing) {
    if (!existing.isFile() || existing.size !== entry.bytes || sha256(readFileSync(target)) !== entry.sha256) {
      throw Error('Conflicting existing public media: ' + name);
    }
    continue;
  }

  mkdirSync(dirname(target), { recursive: true });
  const temporary = target + '.restore-' + randomUUID();
  const digest = createHash('sha256');
  let size = 0;
  try {
    const file = openSync(temporary, 'wx', 0o600);
    try {
      for (const part of parts) {
        if (!/^[a-f0-9]{64}$/.test(part)) throw Error('Invalid media part identifier');
        const bytes = readFileSync('release-media-parts/' + part);
        if (!bytes.length || sha256(bytes) !== part) throw Error('Media part integrity mismatch: ' + part);
        writeFileSync(file, bytes);
        digest.update(bytes);
        size += bytes.length;
      }
    } finally {
      closeSync(file);
    }
    if (size !== entry.bytes || digest.digest('hex') !== entry.sha256) {
      throw Error('Restored media integrity mismatch: ' + name);
    }
    renameSync(temporary, target);
  } finally {
    rmSync(temporary, { force: true });
  }
}
