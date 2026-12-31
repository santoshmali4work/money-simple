import { cp, mkdir, readdir, rm, stat } from 'node:fs/promises';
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

// Use the WebView's real safe-area inset instead of assuming every Android phone
// has the same status-bar height. Native status-bar overlay is disabled in Capacitor.
const cssPath = path.join(webDir, 'style.css');
const { readFile, writeFile } = await import('node:fs/promises');
const css = await readFile(cssPath, 'utf8');
await writeFile(cssPath, css + `

/* Android app only: respect the actual device safe area, including cutouts. */
html { padding-top: env(safe-area-inset-top, 0px); }
/* Keep the complete brand/navigation header pinned below the system status bar. */
.site-head { top: env(safe-area-inset-top, 0px); }
`);
console.log('Website files copied with dynamic Android safe-area spacing.');
