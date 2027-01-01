// Çalıştır: npm run kus-verisi   (internet gerekir; indirilenler data/raw/ içinde saklanır)
import { readFile, writeFile, mkdir, access } from "node:fs/promises";
import ExcelJS from "exceljs";

const RAW = process.env.RAW_DIR ?? "data/raw", OUT = process.env.OUT ?? "src/data/birdTraits.json", REPORT = process.env.REPORT ?? "data/reports/coverage.json";
const UA = { "User-Agent": "BiyoMercek/1.0 (https://github.com/soylereyup6-del/Biyomercek)" };
const birds = JSON.parse(await readFile("src/data/kuslar.json", "utf8"));
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const var_ = (p) => access(p).then(() => true, () => false);

async function indir(url, ad, secenek = {}) {
  const yol = `${RAW}/${ad}`;
  if (await var_(yol)) return yol;
  console.log("İndiriliyor:", ad);
  const c = await fetch(url, { ...secenek, headers: { ...UA, ...secenek.headers } });
  if (!c.ok) throw new Error(`${c.status} ${url}\nDosyayı tarayıcıdan indirip ${yol} olarak kaydet, sonra tekrar çalıştır.`);
  const veri = Buffer.from(await c.arrayBuffer());
  if (!veri.length) throw new Error(`Boş yanıt: ${url}\nDosyayı elle ${yol} olarak kaydet.`);
  await writeFile(yol, veri);
  return yol;
}
async function figshare(id, desen) {
  const meta = JSON.parse(await readFile(await indir(`https://api.figshare.com/v2/articles/${id}`, `figshare-${id}.json`)));
  const f = meta.files.find((x) => desen.test(x.name));
  if (!f) throw new Error(`Figshare ${id}: ${desen} dosyası yok. Olanlar: ${meta.files.map((x) => x.name)}`);
  if (!meta.license?.name) console.warn(`UYARI: Figshare ${id} kaydında lisans alanı BOŞ. Yayınlamadan önce sayfadan doğrula: ${meta.figshare_url}`);
  return indir(f.download_url, f.name);
}

// ---------- yardımcılar ----------
const ad = (s) => String(s ?? "").replaceAll("_", " ").trim().replace(/\s+/g, " ").split(" ").slice(0, 2).join(" ").toLowerCase();
const sayi = (v) => { const n = Number(v?.result ?? v); return v === "" || v == null || !Number.isFinite(n) ? null : n; };
const medyan = (a) => { const s = a.filter((x) => x != null).sort((x, y) => x - y), n = s.length; return n ? (s[(n - 1) >> 1] + s[n >> 1]) / 2 : null; };
const sinir = { bodyLength: [5, 300], wingspan: [8, 370], mass: [1.5, 200000], wingArea: [5, 15000] };
async function kitap(yol) { const k = new ExcelJS.Workbook(); await k.xlsx.readFile(yol); return k; }
function satirlar(sayfa) {
  const bas = sayfa.getRow(1).values.map((v) => String(v ?? "").trim()), liste = [];
  sayfa.eachRow((r, i) => { if (i > 1) liste.push(Object.fromEntries(bas.map((b, j) => [b, r.values[j]?.result ?? r.values[j]]).filter(([b]) => b))); });
  return { bas: bas.filter(Boolean), liste };
}
function sutun(bas, desen, yer, haric) {
  const b = bas.find((x) => desen.test(x) && !haric?.test(x));
  if (!b) throw new Error(`${yer}: ${desen} sütunu bulunamadı. Sütunlar: ${bas.join(" | ")}`);
  return b;
}
function csv(metin) {
  const t = []; let s = [], h = "", q = false;
  for (let i = 0; i < metin.length; i++) {
    const c = metin[i];
    if (q) { if (c === '"' && metin[i + 1] === '"') { h += '"'; i++; } else if (c === '"') q = false; else h += c; }
    else if (c === '"') q = true; else if (c === ",") { s.push(h); h = ""; }
    else if (c === "\n") { s.push(h.replace(/\r$/, "")); t.push(s); s = []; h = ""; } else h += c;
  }
  if (h || s.length) t.push([...s, h]);
  const [bas, ...g] = t; bas[0] = bas[0].replace(/^\uFEFF/, "");
  return g.map((r) => Object.fromEntries(bas.map((b, j) => [b, r[j]])));
}
const ekle = (m, k, v) => (m.get(k) ?? m.set(k, []).get(k)).push(v);

await mkdir(RAW, { recursive: true });

// ---------- AVONET ----------
const avonet = new Map(); // ad -> satır (BirdLife öncelikli)
const avk = await kitap(await figshare(16586228, /AVONET Supplementary dataset 1\.xlsx/i));
for (const s of avk.worksheets.filter((w) => /^AVONET\d/i.test(w.name))) {
  const { bas, liste } = satirlar(s), tur = sutun(bas, /^Species\d$/i, s.name);
  for (const a of ["Mass", "Wing.Length", "Migration"]) sutun(bas, new RegExp(`^${a.replace(".", "\\.")}$`), s.name);
  for (const r of liste) if (!avonet.has(ad(r[tur]))) avonet.set(ad(r[tur]), r);
}
if (!avonet.size) throw new Error("AVONET tür sayfaları bulunamadı.");

// ---------- BirdWingData: yalnız erişkin, A-II (gövde dahil iki kanat) ----------
const bwd = new Map();
for (const r of csv(await readFile(await figshare(23537892, /BirdWingData_tidy.*\.csv/i), "utf8"))) {
  if (r.Adult_Juvenile === "J") continue;
  const s = { kanat: r.def_span === "A-II" ? sayi(r.wingspan_m) : null, alan: r.def_area === "A-II" ? sayi(r["wing.area_m2"]) : null, kutle: sayi(r["body.mass_g"]) };
  for (const n of new Set([r.Species_original, r.Species_BirdTree, r["Species_IOC13.1"]].map(ad))) if (n && n !== "na") ekle(bwd, n, s);
}

// ---------- Fox: kanat açıklığı + ad köprüsü ----------
const foxK = await kitap(await figshare(32089083, /S2_wingspan.*\.xlsx/i));
const { bas: fb, liste: fl } = satirlar(foxK.getWorksheet("Wingspan") ?? foxK.worksheets[0]);
const fTur = sutun(fb, /^Species_BirdTree$/, "Fox"), fOlc = sutun(fb, /^wingspan_reported_mid_all$/, "Fox ölçülen");
const fTah = sutun(fb, /^wingspan_predicted$/, "Fox tahmin"), fBayrak = sutun(fb, /^is_predicted$/, "Fox");
// Sütun adında birim yok: BirdWingData (metre) ile ortak türleri karşılaştırarak veriden doğrula
const oranlar = fl.map((r) => { const o = sayi(r[fOlc]), m = medyan((bwd.get(ad(r[fTur])) ?? []).map((x) => x.kanat)); return o && m ? o / m : null; }).filter(Boolean);
const oran = medyan(oranlar);
const cmK = oran > 80 && oran < 125 ? 1 : oran > 800 && oran < 1250 ? 0.1 : oran > 0.8 && oran < 1.25 ? 100 : null;
if (!cmK) throw new Error(`Fox: birim doğrulanamadı (ortak tür: ${oranlar.length}, oran: ${oran}).`);
console.log(`Fox birimi doğrulandı: ${oranlar.length} ortak tür, cm katsayısı ${cmK}`);
const fox = new Map();
for (const r of fl) {
  const tahmin = /^(true|1|yes)$/i.test(String(r[fBayrak])), o = sayi(r[fOlc]), t = sayi(r[fTah]);
  fox.set(ad(r[fTur]), { olc: !tahmin && o ? o * cmK : null, tah: tahmin && t ? t * cmK : null });
}

// Köprü: yalnız bire bir eşler (bölünmüş türlerde başka türün ölçüsü aktarılmasın)
const komsu = new Map();
const kk = await kitap(await figshare(32089083, /S1_.*crosswalk.*\.xlsx/i));
for (const s of kk.worksheets) s.eachRow((r) => {
  const n = [...new Set(r.values.filter((v) => typeof v === "string" && /^[A-Z][a-z-]+[ _][a-z-]+$/.test(v.trim())).map(ad))];
  for (const a of n) for (const b of n) if (a !== b) (komsu.get(a) ?? komsu.set(a, new Set()).get(a)).add(b);
});
const esler = (a) => { const e = [...(komsu.get(a) ?? [])]; return e.length === 1 && (komsu.get(e[0])?.size ?? 0) === 1 ? e : []; };

// ---------- EltonTraits ----------
const eltonYol = await indir("https://esapubs.org/archive/ecol/E095/178/BirdFuncDat.txt", "BirdFuncDat.txt");
const [eb, ...es] = (await readFile(eltonYol, "latin1")).split(/\r?\n/).map((l) => l.split("\t").map((x) => x.replace(/^"|"$/g, "")));
const elton = new Map(es.filter((r) => r.length > 5).map((r) => { const o = Object.fromEntries(eb.map((b, i) => [b, r[i]])); return [ad(o.Scientific), o]; }));
if (!elton.size) throw new Error("EltonTraits okunamadı.");

// ---------- Wikidata (CC0), GBIF kimliğiyle ----------
async function sparql(q, dosya) {
  const secenek = { method: "POST", headers: { Accept: "application/sparql-results+json", "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ query: q }) };
  let yol;
  try { yol = await indir("https://query-next.wikidata.org/sparql", dosya, secenek); }
  catch { yol = await indir("https://query.wikidata.org/sparql", dosya, secenek); }
  return JSON.parse(await readFile(yol)).results.bindings;
}
const birim = { Q174789: ["uzunluk", 0.1], Q174728: ["uzunluk", 1], Q11573: ["uzunluk", 100], Q41803: ["kutle", 1], Q11570: ["kutle", 1000], Q2489298: ["alan", 1], Q25343: ["alan", 10000] };
const ozellik = { P2043: ["bodyLength", "uzunluk"], P2050: ["wingspan", "uzunluk"], P2067: ["mass", "kutle"], P2112: ["wingArea", "alan"] };
const iucnKod = { Q211005: "LC", Q719675: "NT", Q278113: "VU", Q11394: "EN", Q219127: "CR", Q3245245: "DD" };
const wd = new Map(birds.map((k) => [k.id, { sayilar: {}, adlar: new Set() }]));
const onek = "PREFIX wd: <http://www.wikidata.org/entity/> PREFIX wdt: <http://www.wikidata.org/prop/direct/> PREFIX p: <http://www.wikidata.org/prop/> PREFIX psv: <http://www.wikidata.org/prop/statement/value/> PREFIX wikibase: <http://wikiba.se/ontology#> ";
for (let i = 0; i < birds.length; i += 80) {
  const v = `VALUES ?g { ${birds.slice(i, i + 80).map((k) => `"${k.id}"`).join(" ")} } ?x wdt:P846 ?g .`;
  const no = i / 80;
  for (const [p, [alan, tur]] of Object.entries(ozellik))
    for (const r of await sparql(`${onek}SELECT ?g ?v ?u WHERE { ${v} ?x p:${p}/psv:${p} ?n . ?n wikibase:quantityAmount ?v ; wikibase:quantityUnit ?u . }`, `wd-${p}-${no}.json`)) {
      const b = birim[r.u.value.split("/").pop()];
      if (b?.[0] !== tur) continue;
      const d = Number(r.v.value) * b[1], [alt, ust] = sinir[alan];
      if (d >= alt && d <= ust) (wd.get(r.g.value).sayilar[alan] ??= []).push(d);
    }
  for (const r of await sparql(`${onek}SELECT ?g ?i ?s WHERE { ${v} OPTIONAL { ?x wdt:P141 ?i } OPTIONAL { { ?x wdt:P1420 ?y } UNION { ?y wdt:P1420 ?x } ?y wdt:P225 ?s } }`, `wd-ad-${no}.json`)) {
    const k = wd.get(r.g.value);
    k.iucn ??= iucnKod[r.i?.value.split("/").pop()];
    if (r.s) k.adlar.add(ad(r.s.value));
  }
  await bekle(1000);
}

// ---------- birleştir ----------
const kaynaklar = {
  bwd: { source: "BirdWingData (Shiomi ve ark.)", license: "CC BY 4.0", urlOrDoi: "https://doi.org/10.6084/m9.figshare.23537892" },
  fox: { source: "Fox ve ark. 2026", license: "CC BY 4.0", urlOrDoi: "https://doi.org/10.6084/m9.figshare.32089083" },
  avonet: { source: "AVONET (Tobias ve ark. 2022)", license: "CC BY 4.0", urlOrDoi: "https://doi.org/10.6084/m9.figshare.16586228" },
  elton: { source: "EltonTraits 1.0 (Wilman ve ark. 2014)", license: "CC BY 4.0", urlOrDoi: "https://doi.org/10.6084/m9.figshare.c.3306933.v1" },
  wd: { source: "Wikidata", license: "CC0", urlOrDoi: "https://www.wikidata.org" },
};
const cikti = {}, eslesmeyen = [];
for (const k of birds) {
  const w = wd.get(k.id), a0 = ad(k.latince);
  const adaylar = [[a0, "exact"], ...esler(a0).map((x) => [x, "crosswalk"]), ...[...w.adlar].map((x) => [x, "synonym"])];
  const yontem = {};
  const bul = (m, kume) => { const h = adaylar.find(([x]) => m.has(x)); if (h) yontem[kume] = h[1]; return h && m.get(h[0]); };
  const A = bul(avonet, "avonet"), B = bul(bwd, "bwd"), F = bul(fox, "fox"), E = bul(elton, "elton");
  const t = {};
  const koy = (alan, value, s, unit, measurementType) => {
    if (t[alan] || value == null || value === "" || value === "NA") return;
    if (sinir[alan] && (value < sinir[alan][0] || value > sinir[alan][1])) return;
    t[alan] = { value: typeof value === "number" ? Math.round(value * 10) / 10 : value, unit, measurementType, s };
  };
  const m = (alan) => medyan((B ?? []).map((x) => x[alan]));
  koy("wingspan", m("kanat") && m("kanat") * 100, "bwd", "cm", "empirical");
  koy("wingspan", F?.olc, "fox", "cm", "empirical");
  koy("wingspan", F?.tah, "fox", "cm", "predicted");
  koy("wingArea", m("alan") && m("alan") * 10000, "bwd", "cm²", "empirical");
  koy("mass", m("kutle"), "bwd", "g", "empirical");
  koy("mass", sayi(A?.Mass), "avonet", "g", "literature");
  koy("mass", sayi(E?.["BodyMass-Value"]), "elton", "g", "literature");
  for (const [alan, s] of [["wingLength", "Wing.Length"], ["beakCulmen", "Beak.Length_Culmen"], ["beakDepth", "Beak.Depth"], ["beakWidth", "Beak.Width"], ["tail", "Tail.Length"], ["tarsus", "Tarsus.Length"]]) koy(alan, sayi(A?.[s]), "avonet", "mm", "empirical");
  koy("hwi", sayi(A?.["Hand-Wing.Index"]), "avonet", "", "empirical");
  for (const [alan, s] of [["habitat", "Habitat"], ["niche", "Trophic.Niche"], ["level", "Trophic.Level"], ["lifestyle", "Primary.Lifestyle"]]) koy(alan, A?.[s], "avonet");
  koy("migration", sayi(A?.Migration), "avonet");
  if (E) {
    const y = (on) => Object.keys(E).filter((x) => x.startsWith(on) && Number(E[x]) > 0).map((x) => [x.slice(on.length), Number(E[x])]).sort((a, b) => b[1] - a[1]);
    const diyet = y("Diet-").filter(([x]) => !/Source|Certainty|5Cat/.test(x)), katman = y("ForStrat-").filter(([x]) => !/Source|Spec/.test(x));
    if (diyet.length) koy("diet", diyet, "elton", "%", "literature");
    if (katman.length) koy("strata", katman, "elton", "%", "literature");
    koy("nocturnal", sayi(E.Nocturnal), "elton");
  }
  for (const [alan, birimi] of [["bodyLength", "cm"], ["wingspan", "cm"], ["mass", "g"], ["wingArea", "cm²"]]) koy(alan, medyan(w.sayilar[alan] ?? []), "wd", birimi, "literature");
  if (w.iucn) koy("iucn", w.iucn, "wd");
  if (Object.keys(t).some((x) => t[x].s === "wd")) yontem.wikidata = "wikidata_qid";
  if (!A && !B && !F && !E) eslesmeyen.push(k.latince);
  cikti[k.id] = { match: yontem, traits: t };
}

const alanlar = [...new Set(Object.values(cikti).flatMap((x) => Object.keys(x.traits)))];
const yuzde = (a) => +(100 * Object.values(cikti).filter((x) => x.traits[a]).length / birds.length).toFixed(1);
const tip = (v) => Object.values(cikti).filter((x) => x.traits.wingspan?.measurementType === v).length;
const rapor = { toplam: birds.length, dolulukYuzde: Object.fromEntries(alanlar.map((a) => [a, yuzde(a)])), kanatAcikligi: { empirical: tip("empirical"), predicted: tip("predicted"), literature: tip("literature") }, eslesmeyen };
await mkdir(REPORT.replace(/\/[^/]*$/, ""), { recursive: true });
await writeFile(REPORT, JSON.stringify(rapor, null, 2));
await writeFile(OUT, JSON.stringify({ sources: kaynaklar, birds: cikti }));
console.log(rapor);
