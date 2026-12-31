import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = path.resolve(appDir, '..');
const webDir = path.join(appDir, 'www');
const allowedFiles = new Set(['.html','.css','.js','.svg','.png','.jpg','.jpeg','.webp','.ico','.json','.xml','.txt','.webmanifest','.woff','.woff2']);
const assetDirs = new Set(['assets','images','fonts']);

await rm(webDir, { recursive: true, force: true });
await mkdir(webDir, { recursive: true });

for (const entry of await readdir(repoRoot, { withFileTypes: true })) {
  if (entry.name === 'android-app' || entry.name.startsWith('.')) continue;
  const source = path.join(repoRoot, entry.name);
  const destination = path.join(webDir, entry.name);
  if (entry.isFile() && allowedFiles.has(path.extname(entry.name).toLowerCase())) await cp(source, destination);
  else if (entry.isDirectory() && assetDirs.has(entry.name)) await cp(source, destination, { recursive: true });
}

const homepage = path.join(webDir, 'index.html');
try { await stat(homepage); } catch { throw new Error('index.html was not copied. Check the repository root and copy rules.'); }

// The Android WebView draws behind the status bar; reserve its safe area on every page.
for (const entry of await readdir(webDir, { withFileTypes: true })) {
  if (!entry.isFile() || !entry.name.endsWith('.html')) continue;
  const file = path.join(webDir, entry.name);
  let html = await readFile(file, 'utf8');
  html = html.replace(/<meta name="viewport" content="([^"]*)">/i, (_, value) =>
    `<meta name="viewport" content="${value.includes('viewport-fit=cover') ? value : value + ', viewport-fit=cover'}">`);
  await writeFile(file, html);
}
const cssPath = path.join(webDir, 'style.css');
const css = await readFile(cssPath, 'utf8');
await writeFile(cssPath, css + `

/* Android app only: keep content clear of the system status bar. */
html { padding-top: 28px; }
/* Keep the brand and navigation pinned below the Android status bar while scrolling. */
.site-head { top: 28px; }
`);
console.log('Website files copied with Android status-bar safe-area spacing.');
