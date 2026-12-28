// 8 modeli doğrudan public/modeller içine indirir. biyomercek klasöründe:  node modelleri-indir.mjs
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
const LISTE = [
 [
  "Coelophysis bauri",
  "01_TRIAS/animals/Coelophysis_bauri.glb",
  "https://cdn.mint.gg/owned-artifacts/04b140a3cba438f5c8584baa2adc36d256a1f672fef0297276829f4568b3ffe2",
  "CC0 1.0"
 ],
 [
  "Plateosaurus trossingensis",
  "01_TRIAS/animals/Plateosaurus_trossingensis.glb",
  "https://cdn.mint.gg/owned-artifacts/13a17e2090b30dbd3ebb79af9fb0a289e96d3a14b95aaf4d5c05fd4e7e0a5f51",
  "CC0 1.0"
 ],
 [
  "Gastornis parisiensis",
  "04_PALEOJEN/animals/Gastornis_parisiensis.glb",
  "https://cdn.mint.gg/owned-artifacts/46efae7188b44872c9f4798b7162674fa401cb4e26e7cd997aca6f58b3fd4b77",
  "CC0 1.0"
 ],
 [
  "Megacerops coloradensis",
  "04_PALEOJEN/animals/Megacerops_coloradensis.glb",
  "https://leon-made-this.work/lowpoly-vault/assets/additions/megacerops/idle-r001/model.glb",
  "CC BY 4.0"
 ],
 [
  "Arsinoitherium zitteli",
  "04_PALEOJEN/animals/Arsinoitherium_zitteli.glb",
  "https://leon-made-this.work/lowpoly-vault/assets/additions/arsinoitherium/idle-r002/model.glb",
  "CC BY 4.0"
 ],
 [
  "Deinotherium giganteum",
  "05_NEOGEN/animals/Deinotherium_giganteum.glb",
  "https://cdn.mint.gg/owned-artifacts/8e726e25ff98bb90483335785a010fc5d5629ec67ac89e64335b41f53a423503",
  "CC0 1.0"
 ],
 [
  "Chalicotherium goldfussi",
  "05_NEOGEN/animals/Chalicotherium_goldfussi.glb",
  "https://leon-made-this.work/lowpoly-vault/assets/additions/chalicotherium/idle-r001/model.glb",
  "CC BY 4.0"
 ],
 [
  "Megaloceros giganteus",
  "06_KUVATERNER/animals/Megaloceros_giganteus.glb",
  "https://cdn.mint.gg/owned-artifacts/3bad528ba577732928550573b5f17b7310ac72077549d1f4060c5d83d5807cca",
  "CC0 1.0"
 ]
];
let tamam = 0; const hata = [];
for (const [ad, yol, url, lisans] of LISTE) {
  const hedef = "public/modeller/" + yol;
  if (existsSync(hedef)) { console.log("zaten var:", ad); tamam++; continue; }
  try {
    const r = await fetch(url, { headers: { "User-Agent": "BiyoMercek/0.1 (egitim projesi)" } });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const veri = Buffer.from(await r.arrayBuffer());
    if (veri.subarray(0, 4).toString() !== "glTF") throw new Error("gelen dosya GLB değil");
    mkdirSync(dirname(hedef), { recursive: true }); writeFileSync(hedef, veri); tamam++;
    console.log(`✓ ${ad} (${(veri.length / 1e6).toFixed(1)} MB, ${lisans})`);
  } catch (e) { hata.push(`${ad}: ${e.message}`); console.log("✗", ad, e.message); }
}
console.log(`\nBitti: ${tamam}/${LISTE.length} model hazır.`);
writeFileSync("model-hatalar.txt", hata.join("\n"));
