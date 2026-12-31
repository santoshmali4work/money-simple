import { cp, mkdir, readdir, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = path.resolve(appDir, '..');
const webDir = path.join(appDir, 'www');

const allowedFiles = new Set([
  '.html', '.css', '.js', '.svg', '.png', '.jpg', '.jpeg', '.webp',
  '.ico', '.json', '.xml', '.txt', '.webmanifest', '.woff', '.woff2'
]);
const assetDirs = new Set(['assets', 'images', 'fonts']);

await rm(webDir, { recursive: true, force: true });
await mkdir(webDir, { recursive: true });

for (const entry of await readdir(repoRoot, { withFileTypes: true })) {
  if (entry.name === 'android-app' || entry.name.startsWith('.')) continue;

  const source = path.join(repoRoot, entry.name);
  const destination = path.join(webDir, entry.name);

  if (entry.isFile() && allowedFiles.has(path.extname(entry.name).toLowerCase())) {
    await cp(source, destination);
  } else if (entry.isDirectory() && assetDirs.has(entry.name)) {
    await cp(source, destination, { recursive: true });
  }
}

const homepage = path.join(webDir, 'index.html');
try {
  await stat(homepage);
} catch {
  throw new Error('index.html was not copied. Check the repository root and copy rules.');
}

console.log('Website files copied into android-app/www');
