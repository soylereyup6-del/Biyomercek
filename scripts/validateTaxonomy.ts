// Çalıştır: node scripts/validateTaxonomy.ts
import { taksonlar } from "../src/data/taxonomy.ts";
const harita = new Map(taksonlar.map((t) => [t.id, t]));
const hata: string[] = [];
if (harita.size !== taksonlar.length) hata.push("Çift id var");
for (const t of taksonlar) {
  if (!t.name_tr || !t.name_la) hata.push(t.id + ": boş ad");
  if (t.parent_id && !harita.has(t.parent_id)) hata.push(t.id + ": yetim parent_id");
  if (t.rank === "species" && !/^[A-Z][a-z]+ [a-z]+$/.test(t.name_la)) hata.push(t.id + ": ikili ad hatalı");
  const gorulen = new Set<string>();
  for (let x = t; x?.parent_id; x = harita.get(x.parent_id)!) {
    if (gorulen.has(x.id)) { hata.push(t.id + ": döngü"); break; }
    gorulen.add(x.id);
  }
}
console.log(`${taksonlar.length} takson, ${hata.length} hata`, hata);
process.exit(hata.length ? 1 : 0);
