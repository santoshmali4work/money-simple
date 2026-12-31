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
  // Adaptive icons need only the white rupee mark on transparency; the
  // green rounded-square background is supplied separately by Android.
  const { data, info } = await sharp(logoSvg).resize(512,512,{fit:'contain'}).raw().toBuffer({ resolveWithObject: true });
  const transparentMark = Buffer.alloc(info.width * info.height * 4);
  for (let i = 0, p = 0; i < data.length; i += info.channels, p += 4) {
    const red = data[i], green = data[i + 1], blue = data[i + 2];
    const alpha = Math.max(0, Math.min(255, Math.round((red - 35) * 1.16)));
    transparentMark[p] = 255;
    transparentMark[p + 1] = 255;
    transparentMark[p + 2] = 255;
    transparentMark[p + 3] = alpha;
  }
  const foreground = await sharp(transparentMark, { raw: { width: 512, height: 512, channels: 4 } })
    .resize(Math.round(size * 2.25), Math.round(size * 2.25), { fit: 'contain' })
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
