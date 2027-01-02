// Gerçek tarama modellerinin anatomi renk düzeni (öğretim renkleridir, doku rengi değildir)
type Kural = [RegExp, number];
const damar = (n: string): number | null => {
  if (/valve/.test(n)) return null;
  const atar = /arter|aorta|pulmonary trunk/.test(n), top = /\bvein|vena|venous|venule/.test(n);
  if (!atar && !top) return null;
  // akciğer ve göbek damarlarında oksijen durumu tersinedir
  const ters = /pulmonary|umbilical/.test(n);
  return atar !== ters ? 0xd3303a : 0x2f62c4;
};
const ortak: Kural[] = [
  [/nerve|optic tract|chiasm/, 0xf0cc48], [/lymph/, 0x68b068], [/valve/, 0xf2e8d0],
  [/tendon|ligament|enthesis|aponeuro|fascia/, 0x9fc4d8], [/cartilage|meniscus|epiglot/, 0x86c0d4],
  [/gallbladder|gall bladder|bile|cystic duct|hepatic duct/, 0x3f9a58], [/ureter|renal pelvis|calyx/, 0xe8bc48],
];
const ozelKurallar: Record<string, Kural[]> = {
  beyin: [
    [/ventricle|aqueduct|central canal/, 0x58c4ee], [/white matter|commissure|callosum|fornix|tract|radiation|chiasm|cerebellar peduncle/, 0xeee2c8],
    [/hypothal|hth/, 0xc8448c], [/thalam|geniculate|pulvinar|habenul|midline|parafascic|reuniens|ventral posterior|zona/, 0x2f9aa8],
    [/substantia/, 0x5c3c48], [/red nucleus/, 0xc0262e], [/cerebell|vermis/, 0x5a58b4],
    [/pons|pontine|medulla|midbrain|collicul|olive|cerebral peduncle|pretect/, 0xc8906c],
    [/cingul|parahippocamp|isthmus/, 0xc85c84], [/hippocamp/, 0xf0b83c], [/caudate|putamen|pallidus|accumbens|claustrum/, 0xe8862c],
    [/amygdal|central nuclear|lateral nucleus|basolateral|basomedial|medial nucleus|cortical nucleus/, 0x94244c],
    [/insul/, 0x2fa890], [/olfactory|piriform|septal|forebrain|stria|pineal/, 0xb0a848],
    [/parietal|postcentral|angular|supramarginal|precuneus/, 0x3f78cc], [/occipital |occipital$|cuneus|lingual/, 0x8458bc],
    [/temporal|planum|fusiform|perirhinal|ambiens/, 0x48a468], [/frontal|frontomarginal|precentral|orbital|rectus|rostral|paracentral|subcallosal/, 0xd8483c],
  ],
  kalp: [
    [/papillary/, 0x8c3448], [/septum/, 0x8a58a0], [/left.*atrium|atrium.*left/, 0xe8605a], [/right.*atrium|atrium.*right/, 0x5a90e0],
    [/left.*ventric|ventric.*left/, 0xb82834], [/right.*ventric|ventric.*right/, 0x2a54ac], [/./, 0xb86468],
  ],
  iskelet: [
    [/frontal bone/, 0xd8766a], [/parietal/, 0x749cd4], [/temporal/, 0x80b688], [/occipital/, 0xa88ccc], [/sphenoid|ethmoid/, 0x58b0b0],
    [/zygomatic/, 0xe8b050], [/maxilla|palatine|nasal|lacrimal|vomer/, 0xe09c74], [/mandible/, 0xc8a060],
    [/tooth|molar|incisor|canine/, 0xfbfaf0], [/atlas|axis|cervical/, 0xdc8878], [/thoracic vert/, 0x84a4d8],
    [/lumbar/, 0xb094d0], [/sacrum|coccyx/, 0xd8ac68], [/sternum|manubrium|xiphoid/, 0xd8c8a0], [/./, 0xece0c0],
  ],
  bosaltim: [[/capsule/, 0xc89080], [/cortex/, 0xa84040], [/pyramid/, 0xd86a60], [/column/, 0xbc5850], [/papilla/, 0xf09080], [/bladder|trigone|detrusor/, 0xdca450]],
  sindirim: [
    [/liver|hepat|segment/, 0x8c362e], [/pancrea/, 0xeab458], [/duoden/, 0xe8946c], [/jejun|ileum|ileal|ileo/, 0xe8928c],
    [/appendix|caecum|cecum/, 0x9c5c88], [/rectum|anal/, 0x8c5070], [/colon|flexure/, 0xb87098], [/stomach|gastric|pylor/, 0xd46c70], [/spleen/, 0x74305c],
  ],
  goz: [[/iris/, 0x2f6cc0], [/lens/, 0xc4e8fa], [/cornea/, 0x9cd0ec], [/sclera/, 0xf4f0e8], [/retina|macula|fovea/, 0xdc5c34], [/choroid|ciliary/, 0x7c2c38], [/conjunctiva/, 0xf0b4b0], [/vitreous|aqueous/, 0xa8d8e8], [/rectus|oblique|levator/, 0xb8403c]],
  omurilik: [[/c\d/, 0xd84c48], [/t\d/, 0x3c70c8], [/l\d/, 0x8c60bc], [/s\d|coccy/, 0xe0a040]],
  diz: [[/femur|tibia|fibula|patella/, 0xece0c0]],
};
ozelKurallar.bobrek = ozelKurallar.bosaltim; ozelKurallar.karaciger = ozelKurallar.sindirim;
const akciger = [0xe8949c, 0xd8606c, 0xc47cac, 0x9890d4, 0x6ca4e0, 0xeca484, 0xcc4c58, 0x4c84cc, 0xb06890, 0xf0b8ac];

const ozet = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7);
// aynı bölgedeki komşu parçalar ayrışsın diye hafif açıklık-koyuluk
const ton = (renk: number, s: string) => {
  const k = 1 + (ozet(s) % 9 - 4) * .035;
  return [16, 8, 0].reduce((t, b) => t | (Math.min(255, Math.round(((renk >> b) & 255) * k)) << b), 0);
};

export function parcaRenk(id: string, ham: string): number | null {
  const n = ham.replace(/^(VH_[MF]_|VHM_|Allen_|SBU_M_|Yao_)/, "").replace(/_[LR]$/, "").replace(/_/g, " ").toLowerCase();
  if (id !== "beyin") { const d = damar(n); if (d !== null) return d; }
  const bul = (l: Kural[] = []) => l.find(([r]) => r.test(n))?.[1];
  if (id === "kas") return /tendon|aponeuro|fascia|ligament|retinacul/.test(n) ? 0xe8e0d0 : null;
  if (id === "solunum" && /segment|lobe|hilum|lingula/.test(n) && !/bronchus|bronchi$|cartilage/.test(n)) return akciger[ozet(n) % akciger.length];
  const renk = (id === "beyin" || id === "iskelet" || id === "kalp") ? bul(ozelKurallar[id]) ?? bul(ortak) : bul(ortak) ?? bul(ozelKurallar[id]);
  if (renk !== undefined) return ton(renk, n);
  return /bronch|trachea|carina/.test(n) ? ton(0x8cc4dc, n) : null;
}
