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

// Enable viewport safe-area values for device cutouts and edge-to-edge layouts.
for (const entry of await readdir(webDir, { withFileTypes: true })) {
  if (!entry.isFile() || !entry.name.endsWith('.html')) continue;
  const file = path.join(webDir, entry.name);
  let html = await readFile(file, 'utf8');
  html = html.replace(/<meta name="viewport" content="([^"]*)">/i, (_, value) =>
    '<meta name="viewport" content="' + (value.includes('viewport-fit=cover') ? value : value + ', viewport-fit=cover') + '">');
  await writeFile(file, html);
}

// Use the WebView's real safe-area inset instead of assuming every Android phone
// has the same status-bar height. Native status-bar overlay is disabled in Capacitor.
// Keep the sticky brand/navigation header opaque so scrolling page content passes
// underneath it without showing through the banner.
const cssPath = path.join(webDir, 'style.css');
const css = await readFile(cssPath, 'utf8');
await writeFile(cssPath, css + `

/* Android app only: respect the actual device safe area, including cutouts. */
html { padding-top: env(safe-area-inset-top, 0px); }
/* Keep the complete brand/navigation header pinned below the system status bar. */
.site-head {
  top: env(safe-area-inset-top, 0px);
  background: #f7f8f5 !important;
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
  opacity: 1 !important;
  isolation: isolate;
  z-index: 1000;
}
`);
console.log('Website files copied with dynamic Android safe-area spacing and an opaque sticky header.');
