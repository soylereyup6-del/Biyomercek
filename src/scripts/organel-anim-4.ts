// Koful, hücre zarı, lizozom, sentrozom ve bakteri yapıları
import * as THREE from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { type Mat, V } from "./anim-arac";
import { kur } from "./organel-anim-3";

type K = THREE.PerspectiveCamera;
const halka = (k: ReturnType<typeof kur>, rx: number, ry: number, c: number, kalin = .04, g: THREE.Object3D = k.a.grup) => { const h = k.a.ekle(g, new THREE.TorusGeometry(1, kalin, 10, 90), k.m(c), [0, 0, 0], [rx, ry, 1]); return h; };
const dizi = (n: number, f: (i: number) => THREE.Mesh) => Array.from({ length: n }, (_, i) => f(i));
// çift lipit tabakası: baş + iki kuyruk
function cift(k: ReturnType<typeof kur>) {
  const kuyruk = new THREE.CylinderGeometry(.012, .012, .22, 5);
  for (let x = -2.7; x <= 2.7; x += .16) for (const y of [1, -1]) { k.top(0x74b9ff, x, y * .3, 0, .075); for (const d of [-.03, .03]) k.a.ekle(k.a.grup, kuyruk, k.m(0xffeaa7), [x + d, y * .13, 0]); }
}

export function zarKur(kutu: HTMLElement, _m: Mat, kamera: K, kontrol: OrbitControls) {
  const k = kur(kutu, kamera, kontrol, [
    ["Akıcı mozaik model", "Fosfolipit çift tabakasında proteinler, kolesterol (bitkide fitosterol) ve karbonhidrat zincirleri bulunur."],
    ["Basit difüzyon", "O₂ ve CO₂ gibi küçük apolar moleküller çok yoğundan az yoğuna doğrudan geçer.", -1.6, 4.6],
    ["Kolaylaştırılmış difüzyon", "İyonlar ve su, kanal proteinlerinden derişim farkı yönünde geçer; ATP harcanmaz.", -.3, 4.4],
    ["Aktif taşıma", "Na⁺/K⁺ pompası 1 ATP ile 3 Na⁺ dışarı, 2 K⁺ içeri taşır.", 1.2, 4.4],
    ["Endositoz ve ekzositoz", "Büyük maddeler zar keseciğiyle alınır veya dışarı verilir.", .4, 5.6],
  ], tick);
  cift(k);
  for (const x of [-.45, -.12]) k.prot(0x55efc4, x, 0, .1, [.16, .5, .25]);
  k.prot(0xe17055, 1.2, 0, .1, [.36, .52, .3]);
  k.yol([[1.9, .35], [2, .6], [1.9, .8], [2.05, 1]], .03, 0xfd79a8);
  const o = dizi(6, () => k.top(0xff7675, 0, 0, .25, .075)), iyon = dizi(5, () => k.top(0xa29bfe, 0, 0, .3, .08));
  const na = dizi(3, () => k.top(0xfdcb6e, 0, 0, .45, .085)), kp = dizi(2, () => k.top(0x6c5ce7, 0, 0, .45, .11));
  const kese = halka(k, .5, .5, 0x74b9ff, .12), yuk = k.top(0xff9ff3, 0, 0, 0, .18);
  k.et("Hücre dışı", -2.2, 1.2, 0); k.et("Sitoplazma", -2.2, -1.1, 0); k.et("Glikoprotein", 2, 1.25, 0); k.et("O₂ / CO₂", -1.7, 1.2, 1); k.et("Kanal proteini", -.3, -.9, 2); k.et("Na⁺/K⁺ pompası", 1.2, -.9, 3); k.et("3 Na⁺ dışarı", 1, 1.4, 3); k.et("2 K⁺ içeri", 2, -1.3, 3); k.et("Kesecik", 1.3, -1.2, 4);
  function tick(s: number, p: number) {
    o.forEach((q, i) => { q.visible = s === 1; const u = (p + i / 6) % 1; q.position.set(-2 + (i % 3) * .3, 1.2 - u * 2.4, .25); });
    iyon.forEach((q, i) => { q.visible = s === 2; q.position.set(-.29, 1.3 - ((p + i / 5) % 1) * 2.6, .35); });
    na.forEach((q, i) => { q.visible = s === 3; q.position.set(.9 + i * .18, -1 + p * 2.2, .45); });
    kp.forEach((q, i) => { q.visible = s === 3; q.position.set(1.35 + i * .25, 1.1 - p * 2.2, .45); });
    kese.visible = yuk.visible = s === 4; const y = .7 - p * 2; kese.position.set(.55, y, .4); yuk.position.set(.55, y, .4);
  }
  return k.bitir();
}

export function kofulKur(kutu: HTMLElement, _m: Mat, kamera: K, kontrol: OrbitControls) {
  const k = kur(kutu, kamera, kontrol, [
    ["Merkezi koful", "Tonoplast adlı tek zarla çevrilidir. Su, iyon, pigment ve atık depolar."],
    ["Proton pompaları", "Tonoplasttaki pompalar ATP ile H⁺’yı koful içine taşır; bu gradyan madde depolanmasını sağlar.", 1, 4.6],
    ["Hipotonik ortam", "Su akuaporinlerden girer, koful şişer ve zarı çepere bastırır: turgor basıncı."],
    ["Hipertonik ortam", "Su dışarı çıkar, koful küçülür ve zar çeperden ayrılır: plazmoliz."],
  ], tick);
  for (const [w, h, c] of [[2.6, 1.8, 0x7cb342], [2.45, 1.65, 0x558b2f]]) halka(k, w, h, c, .045);
  const zar = halka(k, 1, 1, 0xffd166, .03), koful = new THREE.Group(); k.a.grup.add(koful);
  k.a.ekle(koful, k.a.kure, new THREE.MeshPhysicalMaterial({ color: 0x4fc3f7, transparent: true, opacity: .35, roughness: .1, depthWrite: false }), [0, 0, 0], [1.7, 1.15, .6]);
  halka(k, 1.7, 1.15, 0x81d4fa, .045, koful);
  k.prot(0x26c6da, -1.6, .35, .2, [.16, .2, .16]); k.prot(0xab47bc, 1.62, .25, .2, [.2, .22, .2]);
  const su = dizi(10, () => k.top(0x29b6f6, 0, 0, .6, .075)), h = dizi(5, () => k.top(0xff5c8a, 0, 0, .5, .06));
  k.et("Hücre çeperi", -2, 1.75, 0); k.et("Tonoplast", 0, 1.25, 0); k.et("H⁺ pompası", 1.7, .65, 1); k.et("Akuaporin", -1.8, .75, 2); k.et("Turgor basıncı", 0, -1.5, 2); k.et("Plazmoliz", 0, -1.3, 3);
  function tick(s: number, p: number, t: number) {
    const b = s === 2 ? 1 + .25 * Math.min(1, p * 1.6) : s === 3 ? 1 - .35 * Math.min(1, p * 1.6) : 1;
    koful.scale.setScalar(b);
    const c = s === 3 ? 1 - .25 * Math.min(1, p * 1.6) : 1; zar.scale.set(2.32 * c, 1.54 * c, 1);
    su.forEach((w, i) => { w.visible = s >= 2; let u = (t * .25 + i / 10) % 1; if (s === 3) u = 1 - u; w.position.set((-2.7 + u * 1.8), .35 + Math.sin(i * 2) * .25, .6); });
    h.forEach((q, i) => { q.visible = s === 1; const u = (p + i / 5) % 1; q.position.set(2.3 - u * 1.4, .25 + Math.sin(i) * .1, .5); });
  }
  return k.bitir();
}

export function lizozomKur(kutu: HTMLElement, _m: Mat, kamera: K, kontrol: OrbitControls) {
  const k = kur(kutu, kamera, kontrol, [
    ["Lizozom", "Sindirim enzimleri taşıyan tek zarlı bir keseciktir. İçi asidiktir (pH ≈ 5)."],
    ["Asit ortam", "Zardaki proton pompası ATP harcayarak H⁺ biriktirir.", .9, 4.6],
    ["Kaynaşma", "Besin kofulu lizozomla birleşir.", -.8, 5.4],
    ["Sindirim", "Hidrolitik enzimler büyük molekülleri yapı taşlarına ayırır; bunlar sitoplazmada yeniden kullanılır."],
  ], tick);
  halka(k, 1.4, 1.4, 0xe84393, .09); k.prot(0x6c5ce7, 1.4, 0, .1, [.22, .26, .2]);
  const enzim = dizi(9, (i) => k.prot(0xfdcb6e, Math.cos(i * 2.4) * (.3 + (i % 3) * .3), Math.sin(i * 2.4) * (.3 + (i % 3) * .3), 0, [.14, .12, .12]));
  const h = dizi(6, () => k.top(0xff5c8a, 0, 0, .3, .06)), av = halka(k, .5, .5, 0x55efc4, .06);
  const parca = dizi(10, () => k.top(0x00cec9, 0, 0, .25, .11));
  k.et("Zar", 0, 1.65, 0); k.et("Hidrolitik enzimler", 0, -1.7, 0); k.et("H⁺ pompası", 1.75, .45, 1); k.et("Besin kofulu", -2.2, .8, 2); k.et("Yapı taşları", 0, 1.65, 3);
  function tick(s: number, p: number, t: number) {
    h.forEach((q, i) => { q.visible = s === 1; q.position.set(2.3 - ((p + i / 6) % 1) * 1.5, Math.sin(i * 2) * .15, .3); });
    av.visible = s === 2; const x = -2.8 + Math.min(1, p * 1.4) * 1.9; av.position.set(x, 0, .2);
    parca.forEach((q, i) => { q.visible = s >= 2; const d = s === 3 ? p * 1.6 : 0; const g = i * .63; q.position.set((s === 2 ? x : -.3) + Math.cos(g) * (.25 + d), Math.sin(g) * (.25 + d), .25); });
    enzim.forEach((e, i) => (e.rotation.z = t * .4 + i));
  }
  return k.bitir();
}

export function sentrozomKur(kutu: HTMLElement, _m: Mat, kamera: K, kontrol: OrbitControls) {
  const k = kur(kutu, kamera, kontrol, [
    ["Sentrozom", "Birbirine dik iki sentriyol ve çevresindeki proteinlerden oluşur. Her sentriyol 9 üçlü mikrotübül içerir."],
    ["Eşlenme", "Hücre döngüsünün S evresinde sentriyoller eşlenir."],
    ["İğ ipliği", "Mitozda iki sentrozom zıt kutuplara gider ve iğ iplikleri kromozomlara tutunur.", 0, 6.8],
  ], tick);
  const boru = new THREE.CylinderGeometry(.05, .05, 1.2, 10);
  const sentriyol = () => { const g = k.alt(); for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { const a = i * .698 + j * .2, r = .28 + j * .05; k.a.ekle(g, boru, k.m([0x00cec9, 0x55efc4, 0x81ecec][j]), [Math.cos(a) * r, 0, Math.sin(a) * r]); } return g; };
  const s4 = [0, 1, 2, 3].map(sentriyol);
  const ig = k.alt(); for (const y of [-.8, -.3, .3, .8]) k.a.boru([V(-2.2, 0), V(0, y * 1.6), V(2.2, 0)], .018, k.m(0xfdcb6e), ig);
  const kr = dizi(4, (i) => k.a.ekle(k.a.grup, new THREE.CapsuleGeometry(.09, .3, 4, 10), k.m(0xe84393), [0, [-1.28, -.48, .48, 1.28][i], .1]));
  k.et("Sentriyol", -.7, 1, 0); k.et("Yavru sentriyol", .9, -1, 1); k.et("İğ iplikleri", -1.2, 1.4, 2); k.et("Kromozom", .6, .5, 2);
  function tick(s: number, p: number) {
    const u = Math.min(1, p * 1.5);
    s4.forEach((g, i) => {
      g.visible = s > 0 || i < 2; const yan = i % 2, kutup = i < 2 ? -1 : 1;
      if (s === 2) { g.position.set(kutup * (.6 + 1.7 * u), yan * .5 - .25, 0); g.scale.setScalar(.6); }
      else { g.position.set((yan ? .7 : -.5) + (i > 1 ? .5 * u : 0), (yan ? -.3 : .1) - (i > 1 ? .9 * u : 0), 0); g.scale.setScalar(i > 1 ? u : 1); }
      g.rotation.set(yan ? Math.PI / 2 : .3, 0, .2);
    });
    ig.visible = s === 2; kr.forEach((c) => (c.visible = s === 2));
  }
  return k.bitir();
}

// --- Bakteri
export function zarfKur(kutu: HTMLElement, _m: Mat, kamera: K, kontrol: OrbitControls) {
  const k = kur(kutu, kamera, kontrol, [
    ["Hücre zarfı", "İçten dışa: hücre zarı, peptidoglikan çeper ve bazı bakterilerde kapsül."],
    ["Peptidoglikan", "Şeker zincirleri kısa peptitlerle çapraz bağlanır. Gram pozitiflerde kalın, Gram negatiflerde incedir ve dış zar bulunur."],
    ["Kapsül", "Kurumaya ve bağışıklık hücrelerinin yutmasına karşı korur, yüzeye tutunmayı sağlar."],
  ], tick);
  cift(k);
  for (const y of [.62, .86, 1.1]) { k.yol([[-2.7, y], [2.7, y]], .05, 0xffb74d); for (let x = -2.6; x < 2.7; x += .4) { k.a.ekle(k.a.grup, new THREE.TorusGeometry(.085, .033, 6, 6), k.m(0xffe0b2), [x, y, .03]); if (y < 1) k.yol([[x, y], [x + .1, y + .24]], .022, 0x81c784); } }
  const jel = dizi(90, (i) => { const x = -2.65 + (i % 45) * .12, y = 1.25 + (i > 44 ? .22 : 0); return k.yol([[x, y], [x + Math.sin(i * 7) * .14, y + .22], [x + Math.sin(i * 3) * .2, y + .45 + Math.sin(i) * .1, Math.cos(i) * .15]], .016, 0x80deea); });
  for (const x of [-1.7, .2, 1.9]) k.prot(0x5c86c5, x, 0, .08, [.2, .42, .2]);
  k.et("Hücre zarı", -1.8, -.65, 0); k.et("Peptidoglikan", 1.6, .86, 0); k.et("Kapsül", -1.6, 2.05, 0); k.et("Sitoplazma", 1.6, -.9, 0);
  function tick(s: number, _p: number, t: number) { jel.forEach((j, i) => { j.position.x = Math.sin(t * 1.5 + i) * (s === 2 ? .07 : .025); }); }
  return k.bitir();
}

export function dnaKur(kutu: HTMLElement, _m: Mat, kamera: K, kontrol: OrbitControls) {
  const k = kur(kutu, kamera, kontrol, [
    ["Nükleoid ve plazmit", "Bakteri DNA’sı zarsız nükleoid bölgesinde halkasaldır. Plazmitler küçük, ek DNA halkalarıdır."],
    ["DNA eşlenmesi", "Eşlenme tek bir başlangıç noktasından iki yöne ilerler; sonra hücre ikiye bölünür."],
    ["Konjugasyon", "Pilus iki bakteriyi birleştirir; plazmidin bir kopyası diğerine aktarılır (ör. antibiyotik direnci).", 0, 6.8],
  ], tick);
  const sarmal = (c: number) => { const g = k.alt(); for (const f of [0, Math.PI]) k.a.boru(Array.from({ length: 121 }, (_, i) => { const a = i / 120 * Math.PI * 2, r = 1 + .15 * Math.sin(a * 5) + .07 * Math.cos(a * 24 + f); return V(Math.cos(a) * r, Math.sin(a) * r * .75, .07 * Math.sin(a * 24 + f)); }), .025, k.m(f ? c : 0xff9ff3), g); return g; };
  const ana = sarmal(0x48dbfb), kopya = sarmal(0x55efc4), pl = halka(k, .28, .28, 0xfdcb6e, .05), pl2 = halka(k, .28, .28, 0xfdcb6e, .05);
  const pilus = k.yol([[-1.2, -1], [0, -1.2], [1.2, -1]], .07, 0xb2bec3);
  k.et("Halkasal DNA", -.6, 1.2, 0); k.et("Plazmit", 1.8, -.7, 0); k.et("Eşlenen DNA", 0, 1.4, 1); k.et("Pilus", 0, -1.5, 2); k.et("Verici", -1.8, .7, 2); k.et("Alıcı", 1.8, .7, 2);
  function tick(s: number, p: number) {
    const u = Math.min(1, p * 1.4);
    kopya.visible = s > 0; pilus.visible = pl2.visible = s === 2;
    ana.position.x = s === 1 ? -u * 1.2 : s === 2 ? -1.8 : 0; kopya.position.x = s === 1 ? u * 1.2 : 1.8;
    ana.scale.setScalar(s === 2 ? .65 : 1); kopya.scale.setScalar(s === 2 ? .65 : 1);
    pl.position.set(s === 2 ? -1.2 : 1.6, s === 2 ? -.9 : -1, .2); pl2.position.set(-1.2 + u * 2.4, -1.15, .3);
  }
  return k.bitir();
}

export function kamciKur(kutu: HTMLElement, _m: Mat, kamera: K, kontrol: OrbitControls) {
  const k = kur(kutu, kamera, kontrol, [
    ["Kamçı ve pilus", "Kamçı hareketi, piluslar tutunmayı ve DNA aktarımını sağlar."],
    ["Döner motor", "Zardaki motor, H⁺ akışının enerjisiyle kamçıyı pervane gibi döndürür (ATP ile değil).", -1.2, 4.4],
  ], tick);
  k.prot(0x26a69a, -1.9, 0, -.1, [1, .75, .6]);
  const motor = k.alt(); motor.position.set(-.85, 0, 0);
  for (const x of [0, .14]) k.a.ekle(motor, new THREE.TorusGeometry(.24, .06, 10, 30), k.m(0xab47bc), [x, 0, 0]).rotation.y = Math.PI / 2;
  const kuyruk = k.alt(); k.a.boru(Array.from({ length: 80 }, (_, i) => { const x = i / 79 * 3.4, r = Math.min(.28, x * .5); return V(-.7 + x, Math.sin(x * 5) * r, Math.cos(x * 5) * r); }), .06, k.m(0xffb74d), kuyruk);
  for (let i = 0; i < 9; i++) { const g = 1 + i * .5; k.yol([[-1.9 + Math.cos(g) * .9, Math.sin(g) * .68], [-1.9 + Math.cos(g) * 1.35, Math.sin(g) * 1.1]], .02, 0xb2bec3); }
  const h = dizi(5, () => k.top(0xff5c8a, 0, 0, .35, .06));
  k.et("Kamçı", 1.4, .6, 0); k.et("Pilus", -2.3, 1.35, 0); k.et("Motor", -.8, -.6, 1); k.et("H⁺ akışı", -.6, .8, 1);
  function tick(s: number, p: number, t: number) { kuyruk.rotation.x = motor.rotation.x = t * 5; h.forEach((q, i) => { q.visible = s === 1; q.position.set(-.55 - ((p * 2 + i / 5) % 1) * .8, .42, .35); }); }
  return k.bitir();
}

export function ribo70Kur(kutu: HTMLElement, _m: Mat, kamera: K, kontrol: OrbitControls) {
  const k = kur(kutu, kamera, kontrol, [
    ["70S ribozom", "Bakteri ribozomu 50S ve 30S alt birimlerinden oluşur; ökaryot 80S ribozomundan küçüktür."],
    ["Protein sentezi", "mRNA 30S’e bağlanır; ilk amino asit formil-metiyonindir (fMet). Transkripsiyon sürerken çeviri başlayabilir."],
    ["Antibiyotik hedefi", "Streptomisin 30S’i, eritromisin 50S’i hedefler; yapı farkı bu ilaçların bakteriye seçici olmasını sağlar."],
  ], tick);
  const ust = k.prot(0x7986cb, 0, .55, -.3, [1.3, .9, .6]), alt = k.prot(0xffb877, 0, -.65, -.2, [1.2, .42, .5]);
  k.yol([[-2.8, -.25, .35], [0, -.2, .45], [2.8, -.25, .35]], .06, 0xecf0f1);
  for (let i = 0; i < 24; i++) k.top([0x2ecc71, 0xe74c3c, 0xf1c40f, 0x3498db][i % 4], -2.6 + i * .225, -.08, .45, .065);
  const aa = dizi(8, (i) => k.prot(i ? 0x1abc9c : 0xff7f50, 0, i * .01, .4, [.13, .12, .11])), ilac = k.top(0xff1744, 0, 0, .6, .2);
  k.et("50S", -1.4, 1.2, 0); k.et("30S", -1.4, -1, 0); k.et("mRNA", 2.2, -.55, 0); k.et("fMet", .7, 1.9, 1); k.et("Antibiyotik", 1.6, .5, 2);
  function tick(s: number, p: number) {
    aa.forEach((q, i) => { q.visible = s === 1 && i < 1 + p * 8; const d = Math.min(7, Math.floor(p * 8)) - i; q.position.set(.1 + Math.sin(d) * .12, .25 + d * .22, .45); });
    ilac.visible = s === 2; ilac.position.set(2.4 - Math.min(1, p * 1.5) * 2.1, .5 - Math.min(1, p * 1.5) * .9, .6);
    ust.position.y = .55; alt.position.y = -.65;
  }
  return k.bitir();
}
