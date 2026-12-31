import sharp from 'sharp';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const appDir = process.cwd();
const repoRoot = path.resolve(appDir, '..');
const androidRes = path.join(appDir, 'android', 'app', 'src', 'main', 'res');
const logoSvg = await readFile(path.join(repoRoot, 'money-simple-icon.svg'));
const densities = [['mdpi',48],['hdpi',72],['xhdpi',96],['xxhdpi',144],['xxxhdpi',192]];

for (const [density,size] of densities) {
  const dir = path.join(androidRes, `mipmap-${density}`);
  await mkdir(dir, { recursive: true });
  const icon = await sharp(logoSvg).resize(size,size,{fit:'contain'}).png().toBuffer();
  await writeFile(path.join(dir,'ic_launcher.png'),icon);
  await writeFile(path.join(dir,'ic_launcher_round.png'),icon);
  const foreground = await sharp(logoSvg)
    .resize(size*3,size*3,{fit:'contain',background:{r:0,g:0,b:0,alpha:0}})
    .png().toBuffer();
  await writeFile(path.join(dir,'ic_launcher_foreground.png'),foreground);
}
const adaptiveDir = path.join(androidRes,'mipmap-anydpi-v26');
await mkdir(adaptiveDir,{recursive:true});
const adaptive = `<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@color/ic_launcher_background"/><foreground android:drawable="@mipmap/ic_launcher_foreground"/></adaptive-icon>`;
await writeFile(path.join(adaptiveDir,'ic_launcher.xml'),adaptive);
await writeFile(path.join(adaptiveDir,'ic_launcher_round.xml'),adaptive);
const valuesDir = path.join(androidRes,'values');
await mkdir(valuesDir,{recursive:true});
await writeFile(path.join(valuesDir,'ic_launcher_background.xml'),`<resources><color name="ic_launcher_background">#176b50</color></resources>`);
console.log('Generated all Android icon variants from the original Money Simple SVG logo.');
