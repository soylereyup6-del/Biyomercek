// Sitedeki görselleri bir kez indirir. Kullanım (biyomercek klasöründe):  node gorsel-indir.mjs
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from "node:fs";
const UA = { "User-Agent": "BiyoMercek/0.1 (egitim projesi; yerel kullanim)" };
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
async function al(url) {
  for (let n = 1; ; n++) {
    await bekle(400);
    const r = await fetch(url, { headers: UA });
    if (r.ok) return r;
    if (r.status !== 429 || n > 4) throw new Error(`HTTP ${r.status}`);
    await bekle(1000 * (Number(r.headers.get("retry-after")) || 5 * n));
  }
}
const kaydet = async (url, yol) => {
  const r = await al(url);
  if (!r.headers.get("content-type")?.startsWith("image")) throw new Error("görsel değil");
  writeFileSync(yol, Buffer.from(await r.arrayBuffer()));
};
mkdirSync("public/gorsel", { recursive: true }); mkdirSync("public/atmosfer", { recursive: true });
const liste = existsSync("public/gorsel/liste.json") ? JSON.parse(readFileSync("public/gorsel/liste.json")) : {};
const hata = [];

// 1) Commons dosyaları
const atmosfer = { molekul: "HEK_293.jpg", ana: "Sun_getting_through_fog_in_the_New_Zealand_bush,_Bryant_Range.jpg", hucre: "HEK_293.jpg", bitki: "Plagiomnium_affine_laminazellen.jpeg", sualti: "Coral_Outcrop_Flynn_Reef.jpg", orman: "Dülmen,_Umland,_Sonnenaufgang_--_2012_--_8069.jpg", kanopi: "Amazon_Manaus_forest.jpg", evrim: "Grand_Canyon_South_Rim_at_Sunset.jpg" };
const organel = ["Chloroplast_in_leaf_of_Anemone_sp_TEM_85000x.png", "Mitochondria,_mammalian_lung_-_TEM.jpg", "80S_2XZM_4A17_4A19.png", "Human_leukocyte,_showing_golgi_-_TEM.jpg", "Clara_cell_lung_-_TEM.jpg"];
const dosyalar = [...Object.entries(atmosfer).map(([k, d]) => [d, `public/atmosfer/${k}.jpg`, 1280]), ...organel.map((d) => [d, `public/gorsel/${d}`, 960])];
for (const [dosya, yol, en] of dosyalar) {
  if (existsSync(yol)) continue;
  try { await kaydet(`https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(dosya)}?width=${en}`, yol); console.log("✓", yol); }
  catch (e) { hata.push(`${dosya}: ${e.message}`); console.log("✗", dosya, e.message); }
}

// 2) Vikipedi maddelerinin görselleri (site kodundaki adlar okunur)
const oku = (y) => readFileSync(y, "utf-8");
const adlar = new Map(); // ad -> canlandırma görseli aransın mı
for (const f of readdirSync("src/components")) for (const m of oku(`src/components/${f}`).matchAll(/data-wiki="([^"{}]+)"/g)) adlar.set(m[1], false);
const blok = (metin, ad) => metin.slice(metin.indexOf(`const ${ad} = {`), metin.indexOf("\n};", metin.indexOf(`const ${ad} = {`)));
for (const m of blok(oku("src/pages/evrim.astro"), "C").matchAll(/"[^"|]+\|([^"]+)"/g)) adlar.set(m[1], true);
const bitki = oku("src/pages/evrim.astro"), bas = bitki.indexOf("const BITKI = [");
for (const m of bitki.slice(bas, bitki.indexOf("\n];", bas)).matchAll(/"[^"|]+\|([^"]+)"/g)) if (!adlar.has(m[1])) adlar.set(m[1], false);
for (const m of blok(oku("src/pages/agac.astro"), "LAT").matchAll(/\["[^"]*","([^"]+)"\]/g)) if (!adlar.has(m[1])) adlar.set(m[1], false);

for (const [ad, canlandirma] of adlar) {
  if (liste[ad]) continue;
  try {
    let adres, kaynak = `https://en.wikipedia.org/wiki/${ad}`;
    if (canlandirma) try {
      const l = await (await al(`https://en.wikipedia.org/api/rest_v1/page/media-list/${encodeURIComponent(ad)}`)).json();
      const x = l.items.find((r) => r.type === "image" && r.srcset && /restoration|reconstruction|life|_BW|_NT/i.test(r.title) && !/skelet|skull|size|scale|map|clado|chart|\.svg/i.test(r.title));
      if (x) { adres = "https:" + x.srcset[x.srcset.length - 1].src; kaynak = `https://commons.wikimedia.org/wiki/${encodeURIComponent(x.title)}`; }
    } catch {}
    if (!adres) adres = (await (await al(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(ad)}`)).json()).thumbnail?.source;
    if (!adres) throw new Error("maddede görsel yok");
    const uzanti = /\.png($|\?)/i.test(adres) ? "png" : "jpg", dosya = `${ad.replace(/[^\w()-]/g, "_")}.${uzanti}`;
    try { await kaydet(adres.replace(/\/\d+px-/, "/500px-"), `public/gorsel/${dosya}`); }
    catch { await kaydet(adres, `public/gorsel/${dosya}`); }
    liste[ad] = [`/gorsel/${dosya}`, kaynak];
    writeFileSync("public/gorsel/liste.json", JSON.stringify(liste, null, 1));
    console.log("✓", ad);
  } catch (e) { hata.push(`${ad}: ${e.message}`); console.log("✗", ad, e.message); }
}
console.log(`\nBitti. ${Object.keys(liste).length} madde görseli hazır, ${hata.length} hata.`);
writeFileSync("gorsel-hatalar.txt", hata.join("\n"));
