// Arka plan fotoğraflarını küçültür (daha hızlı açılış). biyomercek klasöründe:  node arkaplan-kucult.mjs
// Asıl dosyalar public/atmosfer-asil klasöründe saklanır.
import { existsSync, mkdirSync, readdirSync, copyFileSync, statSync } from "node:fs";
import sharp from "sharp";
const K = "public/atmosfer", Y = "public/atmosfer-asil";
if (!existsSync(K)) { console.log("public/atmosfer klasörü yok; önce node gorsel-indir.mjs çalıştır."); process.exit(0); }
mkdirSync(Y, { recursive: true });
for (const f of readdirSync(K).filter((f) => f.endsWith(".jpg"))) {
  if (!existsSync(`${Y}/${f}`)) copyFileSync(`${K}/${f}`, `${Y}/${f}`);
  await sharp(`${Y}/${f}`).resize({ width: 1600, withoutEnlargement: true }).jpeg({ quality: 68, progressive: true, mozjpeg: true }).toFile(`${K}/${f}`);
  console.log(f, Math.round(statSync(`${Y}/${f}`).size / 1024), "KB →", Math.round(statSync(`${K}/${f}`).size / 1024), "KB");
}
