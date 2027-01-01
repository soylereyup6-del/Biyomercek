// Çalıştır: node kus-indir.mjs  (internet gerekir, birkaç dakika sürer)
// Liste ve sınıflandırma: GBIF. Türkçe ad: Wikidata. Fotoğraf: Wikimedia Commons (yalnız serbest lisans).
import { writeFile } from "node:fs/promises";
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
async function al(url, deneme = 4) {
  const c = await fetch(url, { headers: { "User-Agent": "BiyoMercek/1.0 (https://github.com/soylereyup6-del/Biyomercek)", Accept: "application/json" } });
  if (c.ok) return c.json();
  if (deneme > 1) { await bekle(3000); return al(url, deneme - 1); }
  throw new Error(c.status + " " + url);
}
const parcala = (d, n) => Array.from({ length: Math.ceil(d.length / n) }, (_, i) => d.slice(i * n, i * n + n));

const arama = await al("https://api.gbif.org/v1/occurrence/search?country=TR&classKey=212&limit=0&facet=speciesKey&facetLimit=1200");
const sayimlar = arama.facets[0].counts.filter((s) => s.count >= 5); // tek tük/hatalı kayıtları ele
const kuslar = [];
for (const grup of parcala(sayimlar, 8)) {
  const bilgiler = await Promise.all(grup.map((s) => al("https://api.gbif.org/v1/species/" + s.name)));
  bilgiler.forEach((b, i) => kuslar.push({ id: String(grup[i].name), latince: b.canonicalName, takim: b.order ?? "Belirsiz", familya: b.family ?? "Belirsiz", cins: b.genus ?? "", kayit: grup[i].count }));
  process.stdout.write(`\rTür: ${kuslar.length}/${sayimlar.length}`);
}
const harita = new Map(kuslar.map((k) => [k.id, k]));
const dosyalar = new Map();
for (const grup of parcala(kuslar, 100)) {
  const q = `SELECT ?g ?ad ?img WHERE { VALUES ?g { ${grup.map((k) => `"${k.id}"`).join(" ")} } ?x wdt:P846 ?g.
    OPTIONAL { ?x rdfs:label ?ad FILTER(lang(?ad)="tr") } OPTIONAL { ?x wdt:P18 ?img } }`;
  const s = await al("https://query.wikidata.org/sparql?format=json&query=" + encodeURIComponent(q));
  for (const r of s.results.bindings) {
    const k = harita.get(r.g.value);
    if (r.ad && r.ad.value !== k.latince) k.turkce = r.ad.value;
    if (r.img) dosyalar.set("File:" + decodeURIComponent(r.img.value.split("/Special:FilePath/")[1]).replaceAll("_", " "), k);
  }
}
for (const grup of parcala([...dosyalar.keys()], 40)) {
  const s = await al("https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=500&titles=" + encodeURIComponent(grup.join("|")));
  for (const sayfa of Object.values(s.query.pages)) {
    const b = sayfa.imageinfo?.[0], k = dosyalar.get(sayfa.title);
    const lisans = b?.extmetadata?.LicenseShortName?.value ?? "";
    if (!k || !/^(CC0|Public domain|CC BY(-SA)? )/i.test(lisans)) continue;
    k.gorsel = { url: b.thumburl, sayfa: b.descriptionurl, lisans, sahip: (b.extmetadata.Artist?.value ?? "Bilinmiyor").replace(/<[^>]*>/g, "").trim() };
  }
}
if (!kuslar.length) throw new Error("Hiç tür gelmedi; dosya değiştirilmedi.");
await writeFile("src/data/kuslar.json", JSON.stringify(kuslar, null, 1));
console.log(`\n${kuslar.length} tür kaydedildi.`);
