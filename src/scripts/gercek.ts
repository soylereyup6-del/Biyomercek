// Gerçek anatomi modelleri (CC BY 4.0, bkz. public/models/atlas/KAYNAKLAR.md)
import { parcaRenk } from "./renkler";
import * as THREE from "three";
import { cevir } from "../data/parca-tr";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";

const hra = "HuBMAP Human Reference Atlas, CC BY 4.0";
export const gercek: Record<string, string> = { kalp: hra, beyin: hra + " (Allen Institute beyin atlası)", "kurbaga-tarama": "Anatomy Frog, Brad Short (Sketchfab), CC BY 4.0", "balik-dis": "BarramundiFish, Khronos glTF Sample Assets (Microsoft), CC0 1.0", iskelet: "BodyParts3D © DBCLS, CC BY 4.0", solunum: hra, sindirim: hra, bosaltim: hra + "", kas: "BodyParts3D © DBCLS, CC BY 4.0" };
const ekModeller = "karaciger pankreas bobrek ince-bagirsak kalin-bagirsak idrar-kesesi soluk-borusu bronslar girtlak bademcik omurilik legen rahim yumurtalik fallop-tupu plasenta prostat meme-bezi damarlar goz deri lenf timus dalak diz".split(" ");
for (const id of ekModeller) gercek[id] = hra;
const onbellek: Record<string, THREE.Group> = {};

const sozluk: [RegExp, string, string?][] = [
  [/ureter/, "Üreter (idrar borusu)", "İdrarı böbrekten idrar kesesine taşır."], [/bladder|trigone|detrusor/, "İdrar kesesi bölümü", "İdrarı atılana kadar depolar."],
  [/pectoralis major/, "Büyük göğüs kası", "Kolu gövdeye yaklaştırır ve içe döndürür."],
  [/pectoralis minor/, "Küçük göğüs kası", "Kürek kemiğini öne ve aşağı çeker."],
  [/deltoid/, "Deltoid (omuz kası)", "Kolu yana kaldırır."],
  [/trapezius/, "Trapez kası", "Kürek kemiğini hareket ettirir ve sabitler."],
  [/latissimus dorsi/, "Sırtın geniş kası", "Kolu geriye ve gövdeye doğru çeker."],
  [/biceps brachii/, "Pazı kası (biceps brachii)", "Dirseği büker ve ön kolu dışa döndürür."],
  [/triceps brachii/, "Üç başlı kol kası (triceps)", "Dirseği açar."],
  [/rectus abdominis/, "Karın düz kası", "Gövdeyi öne büker."],
  [/external oblique/, "Dış eğik karın kası", "Gövdeyi büker ve döndürür."],
  [/internal oblique/, "İç eğik karın kası", "Gövdeyi büker ve döndürür."],
  [/diaphragm/, "Diyafram", "Kasılınca göğüs boşluğu genişler ve hava içeri girer."],
  [/gluteus maximus/, "Büyük kalça kası", "Kalçayı geriye doğru açar."],
  [/gluteus medius/, "Orta kalça kası", "Bacağı yana açar; yürürken leğen kemiğini dengeler."],
  [/rectus femoris/, "Uyluk düz kası", "Dizi açar, kalçayı büker."],
  [/vastus/, "Vastus (dört başlı uyluk kası parçası)", "Dizi açar."],
  [/biceps femoris/, "İki başlı uyluk kası", "Dizi büker."],
  [/semitendinosus/, "Yarı kirişli kas", "Dizi büker, kalçayı açar."],
  [/semimembranosus/, "Yarı zarlı kas", "Dizi büker, kalçayı açar."],
  [/sartorius/, "Terzi kası", "Kalça ve dizi büker."],
  [/gastrocnemius/, "İkiz baldır kası", "Ayak bileğini aşağı büker."],
  [/soleus/, "Soleus", "Ayakta dururken dengeye yardım eder."],
  [/tibialis anterior/, "Ön kaval kası", "Ayağı yukarı kaldırır."],
  [/sternocleidomastoid/, "Sternokleidomastoid", "Başı döndürür ve öne eğer."],
  [/masseter/, "Çiğneme kası (masseter)", "Alt çeneyi kaldırır."],
  [/intercostal/, "Kaburgalar arası kas", "Solunumda kaburgaları hareket ettirir."],
  [/trachea|tracheal cartilage/, "Soluk borusu (trakea)", "Havayı bronşlara iletir; C biçimli kıkırdaklar açık tutar."], [/carina/, "Karina", "Soluk borusunun iki ana bronşa ayrıldığı yerdeki çıkıntıdır."],
  [/bronchopulmonary/, "Akciğer segmenti", "Kendi bronşu ve atardamar dalı olan akciğer bölümüdür."], [/bronchus|bronchi/, "Bronş", "Havayı akciğer içine dağıtır."], [/epiglott/, "Epiglot (gırtlak kapağı)", "Yutkunurken besinin soluk yoluna kaçmasını önlemeye yardım eder."], [/hilum of kidney/, "Böbrek hilumu", "Damarların ve üreterin bağlandığı yerdir."], [/hilum/, "Akciğer hilusu", "Bronş ve damarların akciğere girip çıktığı yerdir."],
  [/renal column/, "Böbrek sütunu", "Piramitler arasına uzanan korteks dokusudur."], [/outer cortex/, "Böbrek korteksi", "Nefronların süzme birimleri (glomerulus) burada bulunur."], [/renal papilla/, "Böbrek papillası", "İdrar buradan küçük kalikslere akar."], [/renal pyramid/, "Böbrek piramidi", "Medulladadır; toplama kanalları ve Henle kulplarını içerir."], [/kidney capsule/, "Böbrek kapsülü"],
  [/liver|hepat|porta/, "Karaciğer bölümü", "Karaciğer safra üretir ve besinleri işler."], [/pancreas/, "Pankreas bölümü", "Sindirim enzimleri ve insülin gibi hormonlar salgılar."],
  [/duodenum|duodenal/, "Onikiparmak bağırsağı", "Safra ve pankreas salgısı buraya açılır."], [/jejunum/, "Jejunum (boş bağırsak)", "Besin emiliminin büyük bölümü ince bağırsakta olur."], [/ileocecal/, "İleoçekal kapak", "İnce bağırsaktan kalın bağırsağa geçişi denetler."], [/ileum/, "İleum (kıvrım bağırsak)", "B12 vitamini ve safra tuzları özellikle burada emilir."],
  [/appendix/, "Apandis"], [/c?aecum/, "Çekum (kör bağırsak)"], [/rectum/, "Rektum", "Dışkıyı atılmadan önce tutar."], [/colon/, "Kolon (kalın bağırsak)", "Su ve elektrolitleri emer."],
  [/mitral valve/, "Mitral kapak", "Sol kulakçıktan sol karıncığa tek yönlü geçiş sağlar."],
  [/tricuspid valve/, "Triküspit kapak", "Sağ kulakçıktan sağ karıncığa tek yönlü geçiş sağlar."],
  [/aortic valve/, "Aort kapağı", "Kanın aorttan sol karıncığa geri dönmesini önler."],
  [/pulmonary valve/, "Pulmoner kapak", "Kanın akciğer atardamarından sağ karıncığa dönmesini önler."],
  [/papillary/, "Papiller kas", "Kirişlerle kapakçıkları tutar; kapakların ters dönmesini önler."],
  [/left cardiac atrium/, "Sol atriyum", "Akciğerlerden pulmoner venlerle gelen oksijenli kanı alır."],
  [/right cardiac atrium/, "Sağ atriyum", "Vena kavalardan gelen oksijence fakir kanı alır ve sağ karıncığa iletir."],
  [/right ventricle/, "Sağ ventrikül", "Kanı akciğerlere pompalar."],
  [/left ventricle/, "Sol ventrikül", "Kanı aort ile vücuda pompalar; duvarı daha kalındır."],
  [/septum.*interventricular|interventricular septum/, "Karıncıklar arası bölme", "Sağ ve sol kanın karışmasını önler."],
  [/\bfemur\b/, "Femur (uyluk kemiği)", "Vücudun en uzun kemiğidir; kalça ve diz eklemine katılır."],
  [/\btibia\b/, "Tibia (kaval kemiği)", "Baldırın ağırlık taşıyan kemiğidir."], [/\bfibula\b/, "Fibula", "Baldırın ince dış kemiğidir."],
  [/patella/, "Patella (diz kapağı)"], [/humerus/, "Humerus (pazı kemiği)", "Omuz ve dirsek eklemine katılır."],
  [/\bradius\b/, "Radius (döner kemik)"], [/\bulna\b/, "Ulna (dirsek kemiği)"], [/clavicle/, "Klavikula (köprücük kemiği)"], [/scapula/, "Skapula (kürek kemiği)"],
  [/sternum|manubrium|xiphoid/, "Sternum bölümü", "Göğüs kafesini önden kapatır."], [/\brib\b/, "Kaburga", "Akciğer ve kalbi korur."],
  [/vertebra|\batlas\b|\baxis\b/, "Omur", "Omuriliği korur ve gövdeyi destekler."], [/sacrum/, "Sakrum"], [/coccyx/, "Kuyruk sokumu"], [/hip bone/, "Kalça kemiği"],
  [/mandible/, "Mandibula (alt çene)"], [/maxilla/, "Maksilla (üst çene)"], [/frontal bone/, "Alın kemiği"], [/parietal bone/, "Yan kafa kemiği"], [/occipital bone/, "Art kafa kemiği"], [/temporal bone/, "Şakak kemiği"],
  [/metacarpal/, "El tarak kemiği"], [/metatarsal/, "Ayak tarak kemiği"], [/phalanx/, "Parmak kemiği"], [/calcaneus/, "Topuk kemiği"], [/cartilage/, "Kıkırdak"],
  [/hippocamp/, "Hipokampus", "Yeni anıların oluşmasında görevlidir."], [/amygdal/, "Amigdala", "Duygusal, özellikle tehditle ilgili bilgiyi işler."],
  [/thalam/, "Talamus bölgesi", "Duyu bilgisini kortekse aktaran merkezdir."], [/cerebell/, "Serebellum (beyincik)", "Denge ve hareket eşgüdümü."],
  [/medulla/, "Omurilik soğanı", "Solunum ve dolaşımın düzenlenmesine katılır."], [/\bpons/, "Pons"], [/midbrain/, "Orta beyin"],
  [/caudate|putamen|pallid/, "Bazal çekirdek", "Hareket kontrolüne katılır."], [/gyrus|cortex|lobule/, "Beyin korteksi bölgesi"],
];
const tonlar: Record<string, number> = { karaciger: 0x8e4436, pankreas: 0xd9ab6c, bobrek: 0x9c4a42, "idrar-kesesi": 0xd8a08a, legen: 0xe6dabc, diz: 0xe6dabc, omurilik: 0xe3cf94, dalak: 0x7a3b55, lenf: 0x8fa36a, timus: 0xcf9a8e, deri: 0xd6a184, damarlar: 0xa83232, "soluk-borusu": 0xc9b8a6, bronslar: 0xc9b8a6, girtlak: 0xcdb59c, goz: 0xd8d2c8 };
const bul = (ham: string) => sozluk.find(([d]) => d.test(ham));
function adla(ham: string) {
  const t = ham.replace(/^(VH_[MF]_|Allen_|SBU_M_)/, "").replace(/_[LR]$/, (y) => (y === "_L" ? " left" : " right")).replace(/_/g, " ").replace(/ \d+$/, "");
  const s = bul(t.toLowerCase()), yan = /\bleft\b/i.test(t) ? "Sol " : /\bright\b/i.test(t) ? "Sağ " : "";
  const tr = cevir(t); if (tr) return { ad: yan + tr, bilgi: s?.[2] ?? "" };
  if (!s) return { ad: t, bilgi: "" };
  const hazir = /^(Sol|Sağ) /.test(s[1]);
  return { ad: `${hazir ? "" : yan}${s[1]} (${t})`, bilgi: s[2] ?? "" };
}
export const bilgiler: Record<string, string> = {};

export function yukle(id: string, durum: (m: string) => void, bitti: () => void) {
  durum("Model yükleniyor…");
  new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).load(`/models/atlas/${id}.glb`,
    (g) => { onbellek[id] = g.scene; durum(""); bitti(); },
    (e) => e.total && durum(`Model yükleniyor… %${Math.round((e.loaded / e.total) * 100)}`),
    () => durum("Model yüklenemedi. Bağlantınızı denetleyip sayfayı yenileyin."));
}
export const hazir = (id: string) => !!onbellek[id];

export function gercekKur(id: string, mat: (renk: number) => THREE.Material) {
  const ic = onbellek[id].clone(true), dis = new THREE.Group();
  ic.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    const ham = o.name || o.parent?.name || "", s = adla(ham), bilgi = s.bilgi;
    const ad = ekModeller.includes(id) && s.ad === ham.replace(/^(VH_[MF]_|Allen_|SBU_M_)/, "").replace(/_[LR]$/, (y) => (y === "_L" ? " left" : " right")).replace(/_/g, " ").replace(/ \d+$/, "") ? `Bölüm: ${s.ad.replace(/^VH [FM] /, "")}` : s.ad;
    o.geometry = o.geometry.clone(); if (!o.geometry.attributes.normal) o.geometry.computeVertexNormals();
    const h = [...ham.replace(/_[LR]$/, "")].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7);
    const secilen = parcaRenk(id, ham);
    const renk = secilen !== null ? new THREE.Color(secilen) : id === "kas" ? new THREE.Color().setHSL(.015, .45, .38 + (h % 20) / 100) : id === "iskelet" ? new THREE.Color(0xe9dfc4) : id === "kalp" ? new THREE.Color(/valve/.test(ham) ? 0xf0e6d0 : /left/.test(ham) ? 0xb8503a : /right/.test(ham) ? 0x4a74b0 : 0xa8605a) : ekModeller.includes(id) ? new THREE.Color(tonlar[id] ?? 0xc98476).offsetHSL((h % 9 - 4) / 200, 0, (h % 15 - 7) / 100) : new THREE.Color().setHSL(h / 360, .4, .62);
    if (id === "balik-dis" || id === "kurbaga-tarama") { // özgün doku korunur
      const m = (o.material as THREE.Material).clone(); m.clippingPlanes = mat(0).clippingPlanes; m.side = THREE.DoubleSide; o.material = m; o.name = id === "balik-dis" ? "Barramundi" : "Kurbağa diseksiyon modeli"; bilgiler[o.name] = id === "balik-dis" ? "Yanal çizgisiyle sudaki titreşimleri algılar; solungaçlarını operkulum örter." : "Model tek parçadır; organlar ayrı ayrı seçilemez."; return; }
    o.material = mat(renk.getHex()); o.name = ad;
    // Dış kılıflar saydam: içteki parçalar görünür ve tıklanabilir.
    if (/capsule|outer_cortex|bare_area|diaphragmatic_surface/.test(ham)) { const m = o.material as THREE.Material; m.transparent = true; m.opacity = .18; m.depthWrite = false; o.raycast = () => {}; } bilgiler[ad] = bilgi;
  });
  const kutu = new THREE.Box3().setFromObject(ic), boy = kutu.getSize(new THREE.Vector3());
  ic.scale.multiplyScalar(5 / Math.max(boy.x, boy.y, boy.z));
  ic.position.multiplyScalar(5 / Math.max(boy.x, boy.y, boy.z));
  dis.add(ic); if (id === "kurbaga-tarama") ic.position.sub(new THREE.Box3().setFromObject(ic).getCenter(new THREE.Vector3())), dis.rotation.set(.65, Math.PI, 0); if (id === "balik-dis") ic.position.sub(new THREE.Box3().setFromObject(ic).getCenter(new THREE.Vector3())), dis.rotation.y = Math.PI / 2; return dis;
}
