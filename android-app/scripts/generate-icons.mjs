import sharp from 'sharp';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const appDir = process.cwd();
const repoRoot = path.resolve(appDir, '..');
const androidRes = path.join(appDir, 'android', 'app', 'src', 'main', 'res');
const logoSvg = await readFile(path.join(repoRoot, 'money-simple-icon.svg'));

const densities = [
  ['mdpi', 48],
  ['hdpi', 72],
  ['xhdpi', 96],
  ['xxhdpi', 144],
  ['xxxhdpi', 192]
];

for (const [density, size] of densities) {
  const dir = path.join(androidRes, `mipmap-${density}`);
  await mkdir(dir, { recursive: true });
  const png = await sharp(logoSvg).resize(size, size).png().toBuffer();
  await writeFile(path.join(dir, 'ic_launcher.png'), png);
  await writeFile(path.join(dir, 'ic_launcher_round.png'), png);

  const foregroundSvg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><text x="256" y="256" text-anchor="middle" dominant-baseline="central" fill="#ffffff" font-family="Inter, Arial, sans-serif" font-size="292" font-weight="800">₹</text></svg>`);
  const foreground = await sharp(foregroundSvg).resize(size * 3, size * 3).png().toBuffer();
  await writeFile(path.join(dir, 'ic_launcher_foreground.png'), foreground);
}

const adaptiveDir = path.join(androidRes, 'mipmap-anydpi-v26');
await mkdir(adaptiveDir, { recursive: true });
const adaptive = `<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@color/ic_launcher_background"/><foreground android:drawable="@mipmap/ic_launcher_foreground"/></adaptive-icon>`;
await writeFile(path.join(adaptiveDir, 'ic_launcher.xml'), adaptive);
await writeFile(path.join(adaptiveDir, 'ic_launcher_round.xml'), adaptive);

const valuesDir = path.join(androidRes, 'values');
await mkdir(valuesDir, { recursive: true });
await writeFile(path.join(valuesDir, 'ic_launcher_background.xml'), `<resources><color name="ic_launcher_background">#176b50</color></resources>`);

console.log('Generated Android launcher icons from the original Money Simple SVG logo.');
