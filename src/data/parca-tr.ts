// İngilizce parça adı → Türkçe (kaynaktaki adlardan elle çevrildi, uzman kontrolünden geçmedi)
import veri from "./parca-tr.json";
const sira = ["first","second","third","fourth","fifth","sixth","seventh","eigth","eighth","ninth","tenth","eleventh","twelfth"], no = [1,2,3,4,5,6,7,8,8,9,10,11,12];
const bolge: Record<string, string> = { cervical: "Boyun", thoracic: "Göğüs", lumbar: "Bel", sacral: "Sağrı", coccygeal: "Kuyruk" };
export function cevir(ham: string): string | undefined {
  let t = ham.toLowerCase().replace(/\b(vhm|vhf|yao|left|right)\b/g, "").replace(/\s+/g, " ").trim(), ek = "";
  const s = t.match(/(cervical|thoracic|lumbar|sacral|coccygeal)/), n = t.match(/c(\d) segment/)?.[1] ?? no[sira.indexOf(t.split(" ")[0])];
  if (s && n && t.includes("spinal")) return `Omurilik: ${bolge[s[1]]} ${n}. bölüt`;
  const h = t.match(/^(.*?) ([a-n])$/); if (h) { t = h[1].trim(); ek = " " + h[2].toUpperCase(); }
  const c = (veri as Record<string, string>)[t];
  return c && c + ek;
}
