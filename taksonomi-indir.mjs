// Çalıştır: node taksonomi-indir.mjs (internet gerekir). GBIF'teki hayvan, bitki ve mantar familyalarını indirir.
import { writeFile } from "node:fs/promises";
const sonuc = [];
for (const alem of [1, 6, 5]) {
  for (let offset = 0, bitti = false; !bitti; offset += 1000) {
    const c = await fetch(`https://api.gbif.org/v1/species/search?datasetKey=d7dddbf4-2cf0-4f39-9b2a-bb099caae36c&rank=FAMILY&status=ACCEPTED&highertaxonKey=${alem}&limit=1000&offset=${offset}`);
    if (!c.ok) throw new Error("GBIF hatası " + c.status + "; dosya değiştirilmedi.");
    const v = await c.json();
    for (const r of v.results) if (r.family) sonuc.push([r.family, r.order ?? "", r.class ?? "", r.phylum ?? ""]);
    bitti = v.endOfRecords;
    process.stdout.write(`\rFamilya: ${sonuc.length}`);
  }
}
if (!sonuc.length) throw new Error("Veri gelmedi; dosya değiştirilmedi.");
await writeFile("src/data/aileler.json", JSON.stringify(sonuc));
console.log("\nKaydedildi: src/data/aileler.json");
