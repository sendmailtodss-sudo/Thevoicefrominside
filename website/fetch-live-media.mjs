// Prefer complete local recipes. restore-media.mjs verifies every part and the final file.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

const manifest = JSON.parse(readFileSync('PUBLIC-SHA256.json', 'utf8'));
const recipes = JSON.parse(readFileSync('release-media.json', 'utf8'));
const missing = Object.entries(manifest).filter(([name]) => {
  if (existsSync('public/' + name)) return false;
  const parts = recipes[name];
  return !Array.isArray(parts) || !parts.length ||
    !parts.every(id => /^[a-f0-9]{64}$/.test(id) && existsSync('release-media-parts/' + id));
});
const origin = 'https://thevoicefrominside.dev/';
let next = 0;
const worker = async () => {
  while (next < missing.length) {
    const [name, entry] = missing[next++];
    const response = await fetch(origin + name.split('/').map(encodeURIComponent).join('/'));
    if (!response.ok) throw Error(`Cannot fetch ${name}: ${response.status}`);
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length !== entry.bytes || createHash('sha256').update(bytes).digest('hex') !== entry.sha256) throw Error('Live file differs: ' + name);
    await mkdir(dirname('public/' + name), { recursive: true });
    await writeFile('public/' + name, bytes);
  }
};
await Promise.all(Array.from({ length: 8 }, worker));
console.log(`Fetched ${missing.length} files from the live site`);
