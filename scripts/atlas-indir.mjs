// HuBMAP organ modellerini indirir, küçültür, katalog yazar:  node scripts/atlas-indir.mjs
import { writeFileSync, existsSync, statSync, readFileSync, unlinkSync } from "node:fs";
import { execSync } from "node:child_process";
const KOK = "https://raw.githubusercontent.com/hubmapconsortium/ccf-releases/main/v1.3/models/";
const L = { karaciger: "VH_F_Liver", pankreas: "VH_F_Pancreas", bobrek: "VH_F_Kidney_L", "ince-bagirsak": "VH_F_Small_Intestine", "kalin-bagirsak": "SBU_M_Intestine_Large", "idrar-kesesi": "VH_F_Urinary_Bladder", "soluk-borusu": "../../v1.4/models/3d-vh-f-trachea", bronslar: "../../v1.4/models/3d-vh-f-main-bronchus", girtlak: "../../v1.4/models/3d-vh-f-larynx", bademcik: "../../v1.4/models/3d-vh-f-palatine-tonsil-l", omurilik: "VH_F_Spinal_Cord", legen: "VH_F_Pelvis", rahim: "VH_F_Uterus", yumurtalik: "VH_F_Ovary_L", "fallop-tupu": "VH_F_Fallopian_Tube_L", plasenta: "VH_F_Placenta", prostat: "VH_M_Prostate", "meme-bezi": "3d-vh-f-mammary-gland-l", damarlar: "VH_F_Blood_Vasculature" };
const katalog = [];
for (const [id, ad] of Object.entries(L)) {
  const hedef = `public/models/atlas/${id}.glb`, url = KOK + ad + ".glb", k = { id, dosya: hedef, url, uretici: "HuBMAP Human Reference Atlas v1.3", lisans: "CC BY 4.0", kategori: "İnsan" };
  try {
    if (!existsSync(hedef)) {
      const r = await fetch(url); if (!r.ok) throw new Error("HTTP " + r.status);
      const v = Buffer.from(await r.arrayBuffer());
      if (v.subarray(0, 4).toString() !== "glTF" || v.readUInt32LE(8) !== v.length) throw new Error("GLB bozuk");
      writeFileSync("ham.glb", v);
      execSync(`npx -y @gltf-transform/cli@4.1.1 optimize ham.glb ${hedef} --compress meshopt --join false --flatten false --instance false --simplify true --simplify-error 0.001 --palette false`, { stdio: "pipe" });
      unlinkSync("ham.glb");
    }
    if (readFileSync(hedef).subarray(0, 4).toString() !== "glTF") throw new Error("çıktı bozuk");
    Object.assign(k, { durum: "hazır", bayt: statSync(hedef).size });
  } catch (e) { Object.assign(k, { durum: "hata", hata: String(e.message).slice(0, 200) }); }
  katalog.push(k); console.log(id, k.durum, k.bayt ?? k.hata);
}
writeFileSync("public/models/atlas/katalog.json", JSON.stringify(katalog, null, 1));
