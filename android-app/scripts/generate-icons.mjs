import sharp from 'sharp';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const appDir = process.cwd();
const repoRoot = path.resolve(appDir, '..');
const androidRes = path.join(appDir, 'android', 'app', 'src', 'main', 'res');
const logoSvg = await readFile(path.join(repoRoot, 'money-simple-icon.svg'));
const densities = [['mdpi',48],['hdpi',72],['xhdpi',96],['xxhdpi',144],['xxxhdpi',192]];

// Legacy launchers receive the exact website logo SVG at each density.
for (const [density,size] of densities) {
  const dir = path.join(androidRes, `mipmap-${density}`);
  await mkdir(dir, { recursive: true });
  const icon = await sharp(logoSvg).resize(size,size,{fit:'contain'}).png().toBuffer();
  await writeFile(path.join(dir,'ic_launcher.png'),icon);
  await writeFile(path.join(dir,'ic_launcher_round.png'),icon);
}

// Android 8+ launchers apply their own adaptive mask. Keep the complete
// website logo (green rounded square + white rupee) together as foreground,
// with transparent space around it, instead of turning the green tile into
// the adaptive icon's full-bleed circular background.
const adaptiveSize = 512;
const logoSize = Math.round(adaptiveSize * 0.66);
const logo = await sharp(logoSvg).resize(logoSize,logoSize,{fit:'contain'}).png().toBuffer();
const foregroundBuffer = await sharp({
  create: {
    width: adaptiveSize,
    height: adaptiveSize,
    channels: 4,
    background: { r: 0, g: 0, b: 0, alpha: 0 }
  }
}).composite([{ input: logo, gravity: 'centre' }]).png().toBuffer();

for (const [density,size] of densities) {
  const dir = path.join(androidRes, `mipmap-${density}`);
  await writeFile(
    path.join(dir,'ic_launcher_foreground.png'),
    await sharp(foregroundBuffer).resize(Math.round(size * 2.25),Math.round(size * 2.25),{fit:'contain'}).png().toBuffer()
  );
}

const adaptiveDir = path.join(androidRes,'mipmap-anydpi-v26');
await mkdir(adaptiveDir,{recursive:true});
const adaptive = `<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@color/ic_launcher_background"/><foreground android:drawable="@mipmap/ic_launcher_foreground"/></adaptive-icon>`;
await writeFile(path.join(adaptiveDir,'ic_launcher.xml'),adaptive);
await writeFile(path.join(adaptiveDir,'ic_launcher_round.xml'),adaptive);

const valuesDir = path.join(androidRes,'values');
await mkdir(valuesDir,{recursive:true});
// Transparent adaptive background lets the complete rounded-square logo
// remain visible inside the launcher-controlled outer icon shape.
await writeFile(path.join(valuesDir,'ic_launcher_background.xml'),`<resources><color name="ic_launcher_background">#00000000</color></resources>`);
console.log('Generated Android launcher icons using the complete original Money Simple website logo.');
