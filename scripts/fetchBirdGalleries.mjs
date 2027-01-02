// Kuş galerisi: npm run kus-galeri  (deneme: npm run kus-galeri -- --limit=5)
// Yalnızca URL + atıf kaydeder. Yarıda kesilirse kaldığı yerden devam eder.
import { readFile, writeFile } from "node:fs/promises";
const UA = "BiyoMercek/1.0 (https://github.com/soylereyup6-del/Biyomercek; bird-atlas-script)";
const CIKTI = "src/data/birdGalleries.json", RAPOR = "data/kus-galeri-rapor.json", EK = 5; // kapak + 5 = en çok 6
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const son = {};

async function istek(url, ayar = {}) { // sıralı, nazik, yeniden denemeli
  const host = new URL(url).host, ara = /inaturalist|gbif/.test(host) ? 1100 : 350;
  for (let d = 0; d < 5; d++) {
    await bekle(Math.max(0, (son[host] ?? 0) + ara - Date.now())); son[host] = Date.now();
    try {
      const r = await fetch(url, { ...ayar, headers: { "User-Agent": UA, ...ayar.headers }, signal: AbortSignal.timeout(30000) });
      if (r.status !== 429 && r.status < 500) return r;
      await bekle((Number(r.headers.get("retry-after")) || 2 ** d * 2) * 1000);
    } catch { await bekle(2 ** d * 2000); }
  }
  throw new Error("Ulaşılamadı: " + host);
}
const json = async (u) => { const r = await istek(u); if (!r.ok) throw new Error(`HTTP ${r.status}: ${u}`); return r.json(); };
const duz = (s = "") => String(s).replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const norm = (s = "") => { try { s = decodeURIComponent(s); } catch {} return s.split("File:").pop().replace(/_/g, " ").toLowerCase(); };
const ELE = /\b(illustrations?|drawings?|paintings?|lithographs?|maps?|distribution|range|eggs?|feathers?|skeletons?|skulls?|specimens?|taxiderm\w*|mounted|museum|MHNT|stamps?|coins?|footprints?|tracks|dead|logo|diagram|permission pending)\b/i;
const etiket = (m) => [["Uçuşta", /\b(in flight|flying)\b/i], ["Dişi", /\bfemale\b/i], ["Erkek", /\bmale\b/i], ["Genç", /\bjuvenile\b/i]]
  .filter(([, r]) => r.test(m)).reduce((a, [ad], _, l) => (l.some((x) => x[0] === "Dişi") && l.some((x) => x[0] === "Erkek") ? a : a ?? ad), undefined);
const ccUrl = (u = "") => {
  if (/publicdomain\/zero/.test(u)) return "CC0";
  if (/publicdomain\/mark/.test(u)) return "PD";
  const m = u.match(/licenses\/(by|by-sa)\/(2\.0|3\.0|4\.0)(\/|$)/);
  return m ? `CC ${m[1].toUpperCase()} ${m[2]}` : null;
};

async function commons(ad) {
  const ortak = "https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|size|mime|extmetadata&iiurlwidth=1280&";
  const sorgular = [
    `generator=categorymembers&gcmtitle=${encodeURIComponent("Category:" + ad)}&gcmtype=file&gcmlimit=50`,
    `generator=search&gsrnamespace=6&gsrlimit=50&gsrsearch=${encodeURIComponent(`"${ad}" filetype:bitmap`)}`,
  ];
  const sayfalar = new Map();
  for (const s of sorgular) for (const p of Object.values((await json(ortak + s)).query?.pages ?? {})) sayfalar.set(p.title, p);
  return [...sayfalar.values()].flatMap((p) => {
    const i = p.imageinfo?.[0], e = i?.extmetadata ?? {}, v = (k) => duz(e[k]?.value);
    const lisans = v("LicenseShortName"), sahip = v("Artist");
    const metin = [p.title, v("Categories"), v("ImageDescription"), v("ObjectName")].join(" ");
    if (!i || !/^(CC0( 1\.0)?|Public domain|PDM.*|CC BY(-SA)? [234]\.0( [a-z]{2})?)$/i.test(lisans)) return [];
    if (!sahip || /^unknown/i.test(sahip) || v("Restrictions") || ELE.test(`${p.title} ${v("Categories")}`) || !norm(metin).includes(ad.toLowerCase())) return [];
    const boy = (w) => (i.width > w && /\/1280px-/.test(i.thumburl) ? i.thumburl.replace("/1280px-", `/${w}px-`) : i.url);
    const puan = v("Assessments"), lisansKodu = /public|pdm/i.test(lisans) ? "PD" : lisans.replace(" 1.0", "");
    return [{ id: "c" + p.pageid, thumbUrl: boy(500), url: boy(1280), fullUrl: boy(1920), width: i.width, height: i.height,
      photographer: sahip, licenseCode: lisansKodu, licenseUrl: v("LicenseUrl") || i.descriptionurl, source: "Wikimedia Commons",
      sourcePageUrl: i.descriptionurl, tag: etiket(`${p.title} ${v("ImageDescription")}`),
      isFeatured: /featured/.test(puan) || undefined, puan: /featured/.test(puan) ? 3 : /quality/.test(puan) ? 2 : /valued/.test(puan) ? 1 : 0 }];
  });
}

async function inat(ad) {
  const u = `https://api.inaturalist.org/v1/observations?taxon_name=${encodeURIComponent(ad)}&quality_grade=research&photos=true&photo_license=cc0,cc-by,cc-by-sa&order_by=votes&per_page=20`;
  let r = (await json(u + "&popular=true")).results;
  if (r.length < EK) r = (await json(u)).results;
  const kod = { cc0: ["CC0", "publicdomain/zero/1.0/"], "cc-by": ["CC BY 4.0", "licenses/by/4.0/"], "cc-by-sa": ["CC BY-SA 4.0", "licenses/by-sa/4.0/"] };
  return r.filter((g) => g.taxon?.name?.startsWith(ad)).flatMap((g) => {
    const f = g.photos?.find((p) => kod[p.license_code] && p.original_dimensions), sahip = g.user?.name || g.user?.login;
    if (!f || !sahip) return [];
    const b = (x) => f.url.replace("/square.", `/${x}.`), [lisans, yol] = kod[f.license_code];
    return [{ id: "i" + f.id, thumbUrl: b("medium"), url: b("large"), fullUrl: b("original"), width: f.original_dimensions.width, height: f.original_dimensions.height,
      photographer: sahip, licenseCode: lisans, licenseUrl: "https://creativecommons.org/" + yol, source: "iNaturalist",
      sourcePageUrl: `https://www.inaturalist.org/photos/${f.id}`, tag: etiket(g.description ?? ""), puan: 0 }];
  });
}

async function olcu(url) { // GBIF ölçü vermez: dosya başlığından oku
  const r = await istek(url, { headers: { Range: "bytes=0-262143" } });
  if (!r.ok) return null;
  const b = Buffer.from(await r.arrayBuffer());
  if (b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  for (let i = 2; b[0] === 0xff && i + 9 < b.length && b[i] === 0xff; i += 2 + b.readUInt16BE(i + 2))
    if (b[i + 1] >= 0xc0 && b[i + 1] <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
  return null;
}
async function gbif(anahtar) {
  const r = (await json(`https://api.gbif.org/v1/occurrence/search?taxonKey=${anahtar}&mediaType=StillImage&limit=40`)).results, liste = [];
  for (const g of r) {
    const m = g.media?.find((x) => x.identifier?.startsWith("https://") && ccUrl(x.license)), sahip = duz(m?.creator || m?.rightsHolder);
    if (!m || !sahip || ELE.test(`${m.title ?? ""} ${g.basisOfRecord === "PRESERVED_SPECIMEN" ? "specimen" : ""}`)) continue;
    const o = await olcu(m.identifier).catch(() => null);
    if (!o) continue;
    liste.push({ id: `g${g.key}`, thumbUrl: m.identifier, url: m.identifier, width: o[0], height: o[1], photographer: sahip,
      licenseCode: ccUrl(m.license), licenseUrl: m.license, source: "GBIF", sourcePageUrl: m.references || `https://www.gbif.org/occurrence/${g.key}`, puan: 0 });
    if (liste.length >= EK * 2) break;
  }
  return liste;
}

const gorselMi = async (u) => { try { const r = await istek(u, { method: "HEAD" }); return r.ok && /^image\/(jpeg|png|webp)/.test(r.headers.get("content-type") ?? ""); } catch { return false; } };

async function sec(adaylar, secilen, kapak, enAz) { // farklı fotoğrafçılar önce
  const uygun = adaylar.filter((f) => Math.max(f.width, f.height) >= enAz && f.width / f.height >= 0.55 && f.width / f.height <= 2.4 && norm(f.sourcePageUrl) !== kapak)
    .sort((a, b) => b.puan - a.puan);
  for (const tekSahip of [true, false]) for (const f of uygun) {
    if (secilen.length >= EK) return;
    if (secilen.some((s) => s.id === f.id || s.url === f.url || (tekSahip && s.photographer === f.photographer))) continue;
    if ((await gorselMi(f.thumbUrl)) && (await gorselMi(f.url))) {
      if (f.fullUrl && f.fullUrl !== f.url && !(await gorselMi(f.fullUrl))) delete f.fullUrl;
      secilen.push(f);
    }
  }
}

const kuslar = JSON.parse(await readFile("src/data/kuslar.json", "utf8"));
const galeri = JSON.parse(await readFile(CIKTI, "utf8").catch(() => "{}"));
const limit = Number(process.argv.find((a) => a.startsWith("--limit="))?.split("=")[1]) || Infinity;
let yapilan = 0;
for (const [n, k] of kuslar.entries()) {
  if (galeri[k.id] || yapilan >= limit) continue;
  yapilan++;
  try {
    const kapak = norm(k.gorsel?.sayfa), secilen = [];
    const c = await commons(k.latince); await sec(c, secilen, kapak, 900);
    let i = [], g = [];
    if (secilen.length < EK) { i = await inat(k.latince); await sec(i, secilen, kapak, 900); }
    if (secilen.length < 2) { g = await gbif(k.id); await sec(g, secilen, kapak, 900); }
    if (secilen.length < 2) await sec([...c, ...i, ...g], secilen, kapak, 600);
    galeri[k.id] = secilen.map(({ puan, ...f }) => ({ ...f, aspectRatio: +(f.width / f.height).toFixed(3),
      alt: `${k.turkce ?? k.latince} (${k.latince})${f.tag ? ", " + f.tag : ""}` }));
    await writeFile(CIKTI, JSON.stringify(galeri));
    console.log(`${n + 1}/${kuslar.length} ${k.latince}: ${secilen.length} ek fotoğraf`);
  } catch (e) { console.warn(`${k.latince} atlandı (sonraki çalıştırmada denenir): ${e.message}`); }
}
const rapor = {
  tamamlanan: Object.keys(galeri).length, toplam: kuslar.length,
  ucFotografAlti: kuslar.filter((k) => galeri[k.id] && galeri[k.id].length + (k.gorsel ? 1 : 0) < 3).map((k) => k.latince),
  dusukCozunurluk: kuslar.filter((k) => galeri[k.id]?.some((f) => Math.max(f.width, f.height) < 900)).map((k) => k.latince),
};
await writeFile(RAPOR, JSON.stringify(rapor, null, 2));
console.log(`Bitti: ${rapor.tamamlanan}/${rapor.toplam}. Rapor: ${RAPOR}`);
