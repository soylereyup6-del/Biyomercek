// Çekirdek, endoplazmik retikulum, Golgi ve hücre çeperi
import * as THREE from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { sahneAraci, proteinGeo, V, type Mat, type Asama } from "./anim-arac";

type S = [string, string, number?, number?]; // başlık, metin, kamera x, uzaklık
export function kur(kutu: HTMLElement, kamera: THREE.PerspectiveCamera, kontrol: OrbitControls, asamalar: S[], tick: (s: number, p: number, t: number) => void) {
  const list: Asama[] = asamalar.map(([b, m, x = 0, z = 6.4], i) => ({ baslik: `${i + 1}/${asamalar.length} · ${b}`, metin: m, cam: V(x, .4, z), hedef: V(x, 0, 0) }));
  const a = sahneAraci(kutu, kamera, kontrol, list, (s, _dt, t) => tick(s, (t * .2) % 1, t));
  const M = new Map<number, THREE.Material>();
  const m = (c: number) => M.get(c) ?? M.set(c, new THREE.MeshPhysicalMaterial({ color: c, roughness: .35, clearcoat: .6, side: THREE.DoubleSide })).get(c)!;
  const alt = () => { const g = new THREE.Group(); a.grup.add(g); return g; };
  const top = (c: number, x: number, y: number, z: number, r: number, g: THREE.Object3D = a.grup) => a.ekle(g, a.kure, m(c), [x, y, z], r);
  const yol = (n: [number, number, number?][], r: number, c: number) => a.boru(n.map(([x, y, z = 0]) => V(x, y, z)), r, m(c), a.grup);
  const prot = (c: number, x: number, y: number, z: number, o: [number, number, number]) => a.ekle(a.grup, proteinGeo(x * 3 + y), m(c), [x, y, z], o);
  const et = (yazi: string, x: number, y: number, s: number) => a.etiket(yazi, x, y, .3, false, s);
  const bitir = () => { a.baslat(); tick(0, 0, 0); return { grup: a.grup, etiketler: a.etiketler, setEtiketAcik: a.setEtiketAcik, guncelle: a.guncelle, temizle: a.temizle }; };
  return { a, m, alt, top, yol, prot, et, bitir };
}

export function cekirdekKur(kutu: HTMLElement, mat: Mat, kamera: THREE.PerspectiveCamera, kontrol: OrbitControls) {
  const k = kur(kutu, kamera, kontrol, [
    ["Çekirdek yapısı", "Çift katlı çekirdek zarı porlarla delinmiştir. İçinde kromatin ve çekirdekçik bulunur."],
    ["Transkripsiyon", "RNA polimeraz DNA sarmalını yerel olarak açar ve kalıp ipliğe göre mRNA sentezler (A-U, G-C).", -.5, 4.6],
    ["Çekirdekçik", "rRNA burada üretilir ve proteinlerle birleşerek büyük ve küçük ribozom alt birimlerini oluşturur.", .9, 4],
    ["Porlardan çıkış", "İşlenmiş mRNA ve ribozom alt birimleri por komplekslerinden sitoplazmaya geçer.", 1.4, 4.4],
  ], tick);
  for (const [rx, ry, c] of [[2.4, 1.7, 0x6c5ce7], [2.25, 1.56, 0xa29bfe]]) k.a.ekle(k.a.grup, new THREE.TorusGeometry(1, .03, 10, 100), k.m(c), [0, 0, 0], [rx, ry, 1]);
  k.a.ekle(k.a.grup, new THREE.SphereGeometry(1, 48, 32, Math.PI, Math.PI), k.m(0x2d2a5a), [0, 0, 0], [2.3, 1.62, .8]);
  for (let i = 0; i < 9; i++) { const g = i * .698; const x = Math.cos(g) * 2.32, y = Math.sin(g) * 1.63; k.a.ekle(k.a.grup, new THREE.TorusGeometry(.13, .055, 10, 8), k.m(0xf6b93b), [x, y, .05]).rotation.set(Math.PI / 2, g, 0); }
  // çift sarmal: ortası açık
  for (const faz of [0, Math.PI]) k.yol(Array.from({ length: 60 }, (_, i) => { const x = -1.9 + i * .045, ac = Math.exp(-((x + .5) ** 2) * 8); return [x, Math.sin(i * .5 + faz) * .2 * (1 - ac) + (faz ? -.3 : .3) * ac, Math.cos(i * .5 + faz) * .2 * (1 - ac)] as [number, number, number]; }), .035, faz ? 0x48dbfb : 0xff9ff3);
  k.prot(0x1dd1a1, -.5, 0, -.2, [.35, .45, .25]);
  const rna = Array.from({ length: 12 }, () => k.top(0xfeca57, 0, 0, .3, .065));
  k.prot(0x8854d0, .95, .45, -.1, [.55, .5, .35]);
  const birim = [k.alt(), k.alt()];
  birim.forEach((g) => { k.top(0x74b9ff, 0, .07, 0, .14, g); k.top(0xfdcb6e, 0, -.09, 0, .09, g); });
  k.et("Çift katlı zar", -1.7, 1.45, 0); k.et("Por kompleksi", 2.4, .2, 0); k.et("Çekirdekçik", .95, 1.05, 0); k.et("DNA", -1.6, -.45, 0);
  k.et("RNA polimeraz", -.5, .7, 1); k.et("mRNA", -.1, -.85, 1); k.et("Ribozom alt birimleri", .95, -.25, 2); k.et("Por kompleksi", 2.3, .6, 3);
  function tick(s: number, p: number) {
    rna.forEach((r, i) => {
      r.visible = s === 1 ? i < p * 14 : s === 3;
      if (s === 1) r.position.set(-.45 + i * .07, -.15 - i * .065, .35);
      else r.position.set(.4 + p * 2.8 - i * .09, Math.sin(i * .9) * .05, .35);
    });
    birim.forEach((g, i) => { g.visible = s >= 2; const u = (p + i * .5) % 1; g.position.set(1 + u * (s === 3 ? 2 : .8), s === 3 ? .45 + u * (i ? .6 : .2) : .4 - u * .8 * (i ? 1 : -.3), .4); });
  }
  return k.bitir();
}

export function erKur(kutu: HTMLElement, mat: Mat, kamera: THREE.PerspectiveCamera, kontrol: OrbitControls) {
  const k = kur(kutu, kamera, kontrol, [
    ["Endoplazmik retikulum", "Çekirdek zarıyla bağlantılı zar ağıdır. Granüllü ER ribozom taşır, granülsüz ER taşımaz."],
    ["Proteinin lümene girişi", "Ribozomda üretilen zincir zardaki kanaldan lümene geçer. Şaperonlar doğru katlanmasına yardım eder.", -1.2, 4.4],
    ["Glikozilasyon ve kesecik", "Proteine şeker zinciri eklenir; protein taşıma keseciğiyle Golgi’ye gönderilir.", -1, 4.8],
    ["Granülsüz ER", "Fosfolipit ve steroitler sentezlenir. Ca²⁺ depolanır ve sinyal gelince sitoplazmaya salınır.", 1.4, 4.4],
  ], tick);
  for (let j = 0; j < 3; j++) for (const d of [-.14, .14]) k.yol([[-2.6, -.9 + j * .8 + d], [-1.7, -.75 + j * .8 + d], [-.8, -.95 + j * .8 + d], [.1, -.85 + j * .8 + d]], .045, 0x5f9ea0);
  for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) { const x = -2.5 + i * .3, y = -.57 + j * .8 + Math.sin(i * 1.2) * .06; k.top(0xe17055, x, y, .05, .075); k.top(0xfab1a0, x, y + .08, .05, .05); }
  for (let j = 0; j < 3; j++) k.yol([[.1, -.85 + j * .8], [.8, -.5 + j * .5, .2], [1.5, -1 + j * .9], [2.3, -.6 + j * .7, -.2]], .16, 0x55efc4);
  k.prot(0x6c5ce7, -1.4, .11, .1, [.14, .2, .14]);
  const zincir = Array.from({ length: 9 }, () => k.top(0xfdcb6e, 0, 0, .25, .065));
  const saperon = k.prot(0x00b894, -1.1, -.05, .25, [.17, .12, .12]);
  const seker = [0, 1, 2].map(() => k.top(0x74b9ff, 0, 0, .3, .07));
  const kese = k.alt(); k.a.ekle(kese, new THREE.TorusGeometry(.24, .05, 10, 32), k.m(0x81ecec), [0, 0, .3]);
  const ca = Array.from({ length: 10 }, () => k.top(0xff5c8a, 0, 0, .35, .06));
  k.et("Granüllü ER", -1.8, 1.25, 0); k.et("Granülsüz ER", 1.6, 1.25, 0); k.et("Lümen", -2.5, .02, 0); k.et("Ribozom", -1.4, .55, 1);
  k.et("Şaperon", -.8, -.3, 1); k.et("Şeker zinciri", -1.3, -.4, 2); k.et("Taşıma keseciği", .5, .5, 2); k.et("Ca²⁺", 1.4, .2, 3);
  function tick(s: number, p: number) {
    zincir.forEach((z, i) => { z.visible = (s === 1 && i < p * 12) || s === 2; z.position.set(-1.4 + (s === 2 ? Math.cos(i) * .12 + p * 1.5 : Math.sin(i * 1.4) * .1), s === 2 ? .02 + Math.sin(i * 2) * .08 : .25 - i * .04, .28); });
    saperon.visible = s === 1; seker.forEach((q, i) => { q.visible = s === 2; q.position.set(-1.4 + p * 1.5 + i * .09, .14 + i * .07, .3); });
    kese.visible = s === 2; kese.position.set(.1 + p * .8, .02 + p * p * .8, 0);
    ca.forEach((c, i) => { c.visible = s === 3; const u = (p + i / 10) % 1; c.position.set(.7 + (i % 5) * .35, -.3 + u * (i % 2 ? 1.1 : -1), .35); });
  }
  return k.bitir();
}

export function golgiKur(kutu: HTMLElement, mat: Mat, kamera: THREE.PerspectiveCamera, kontrol: OrbitControls) {
  const k = kur(kutu, kamera, kontrol, [
    ["Golgi aygıtı", "Üst üste dizilmiş yassı zar keselerinden (sarnıç) oluşur. ER’ye bakan yüzü cis, karşı yüzü trans’tır."],
    ["Cis yüzüne kaynaşma", "ER’den gelen kesecik cis sarnıcıyla birleşir ve yükünü boşaltır.", 0, 5],
    ["İşleme", "Protein sarnıçlar boyunca ilerlerken şeker zincirleri kesilir, eklenir ve hedef etiketleri takılır."],
    ["Sınıflandırma", "Trans yüzünden ayrılan kesecikler hücre zarına, salgıya veya sindirim kofulu / lizozoma yönelir."],
  ], tick);
  k.a.grup.scale.setScalar(.7);
  // yassı, düzensiz kenarlı sarnıçlar: kalın zar + önde açık renkli lümen (kesit)
  [0xb5476b, 0xc0567a, 0xc96688, 0xd27896, 0xda8aa4].forEach((c, i) => {
    const y = 1 - i * .5, w = 1.8 - Math.abs(i - 2) * .18;
    const kese = (kalin: number, boy: number) => {
      const ust: THREE.Vector2[] = [], alt: THREE.Vector2[] = [];
      for (let j = 0; j <= 40; j++) {
        const u = j / 40 * 2 - 1, orta = y + .32 * u * u + .035 * Math.sin(u * 9 + i * 2);
        const h = kalin * (1 + .8 * Math.abs(u) ** 6) * Math.min(1, (1 - Math.abs(u)) * 9 + .25);
        ust.push(new THREE.Vector2(u * boy, orta + h)); alt.unshift(new THREE.Vector2(u * boy, orta - h));
      }
      return new THREE.Shape([...ust, ...alt]);
    };
    const kat = (kalin: number, boy: number, renk: number, derin: number, z: number) => k.a.ekle(k.a.grup, new THREE.ExtrudeGeometry(kese(kalin, boy), { depth: derin, bevelEnabled: true, bevelSize: .035, bevelThickness: .06, bevelSegments: 4 }), k.m(renk), [0, 0, z]);
    kat(.13, w, c, .5, -.5); kat(.055, w * .93, 0xf6c9d4, .02, .06);
    for (const yon of [-1, 1]) for (let j = 0; j < 3; j++) k.a.ekle(k.a.grup, new THREE.TorusGeometry(.07 - j * .012, .028, 8, 20), k.m(c), [yon * (w + .16 + j * .13), y + .34 + Math.sin(i * 3 + j) * .14, -.1 * j]);
  });
  const kese = [0, 1, 2].map(() => { const g = k.alt(); k.a.ekle(g, new THREE.TorusGeometry(.2, .05, 10, 32), k.m(0xdfe6e9), [0, 0, 0]); k.top(0xe84393, 0, 0, 0, .09, g); return g; });
  const seker = [0, 1, 2].map(() => k.top(0x00cec9, 0, 0, .4, .065));
  k.et("cis yüzü", -2.2, 1.3, 0); k.et("trans yüzü", -2.2, -1, 0); k.et("ER keseciği", .8, 1.7, 1);
  k.et("Şeker ekleme", .9, .1, 2); k.et("Hücre zarı", -2, -1.8, 3); k.et("Salgı", 0, -1.95, 3); k.et("Lizozom / koful", 2, -1.8, 3);
  function tick(s: number, p: number) {
    kese.forEach((g, i) => {
      g.visible = (s === 1 && i === 0) || s === 2 && i === 0 || s === 3;
      if (s === 1) g.position.set(.6 * (1 - p), 2 - p * .9, .35);
      else if (s === 2) g.position.set(Math.sin(p * 9) * .3, 1 - p * 2, .35);
      else g.position.set((i - 1) * p * 2, -1.05 - p * .6, .3);
    });
    seker.forEach((q, i) => { q.visible = s === 2 && p > (i + 1) * .22; q.position.set(kese[0].position.x + .14 + i * .08, kese[0].position.y + .14 + i * .05, .42); });
  }
  return k.bitir();
}

export function duvarKur(kutu: HTMLElement, mat: Mat, kamera: THREE.PerspectiveCamera, kontrol: OrbitControls) {
  const k = kur(kutu, kamera, kontrol, [
    ["Hücre çeperi", "İki komşu hücre arasında pektince zengin orta lamel, iki yanında selüloz çeper ve hücre zarları bulunur."],
    ["Selüloz ağı", "Zardaki selüloz sentaz kompleksleri mikrofibril üretir. Hemiselüloz bağları lifleri birbirine bağlar.", -.9, 4.4],
    ["Apoplast yolu", "Su ve çözünmüş maddeler zardan geçmeden çeperlerin içinden ilerler.", 0, 5.4],
    ["Simplast ve plazmodezm", "Plazmodezmler iki hücrenin sitoplazmasını birleştirir; maddeler bir hücreden diğerine doğrudan geçer.", 0, 4.6],
  ], tick);
  k.a.ekle(k.a.grup, new THREE.BoxGeometry(.18, 3.4, .5), k.m(0xe1b382), [0, 0, -.25]);
  for (const yon of [-1, 1]) {
    for (let i = 0; i < 9; i++) { const y = -1.55 + i * .39; k.yol([[yon * .15, y, 0], [yon * .9, y + .35, 0]], .04, 0x7cb342); k.yol([[yon * .15, y + .35, -.2], [yon * .9, y, -.2]], .04, 0x558b2f); k.yol([[yon * .3, y + .1, .06], [yon * .55, y + .25, -.05], [yon * .75, y + .1, .05]], .018, 0xffca28); }
    for (let i = 0; i < 22; i++) { const y = -1.65 + i * .157; if (Math.abs(y) > .2) for (const d of [0, .13]) k.top(d ? 0x80cbc4 : 0x26a69a, yon * (1.02 + d), y, 0, .065); }
    k.prot(0x8e44ad, yon * 1.08, .85, .15, [.17, .17, .17]);
  }
  for (const y of [-.17, .17]) k.yol([[-1.1, y], [0, y * .8], [1.1, y]], .045, 0x26a69a);
  k.yol([[-1.2, 0], [0, 0], [1.2, 0]], .035, 0x80deea);
  const su = Array.from({ length: 8 }, () => k.top(0x29b6f6, 0, 0, .35, .08));
  k.et("Orta lamel (pektin)", 0, 1.95, 0); k.et("Selüloz çeper", -.6, -1.95, 0); k.et("Hücre zarı", 1.4, 1.5, 0); k.et("Sitoplazma", -2, .6, 0);
  k.et("Selüloz mikrofibrili", -.6, 1.4, 1); k.et("Selüloz sentaz", -1.6, .9, 1); k.et("Hemiselüloz", -.5, -1.2, 1); k.et("Su (apoplast)", .9, -1.3, 2); k.et("Plazmodezm", 0, .5, 3);
  function tick(s: number, p: number) {
    su.forEach((w, i) => { w.visible = s >= 2; const u = (p + i / 8) % 1; if (s === 2) w.position.set((i % 2 ? 1 : -1) * (.3 + Math.sin(u * 14) * .12), 1.7 - u * 3.4, .35); else w.position.set(-2 + u * 4, Math.sin(u * 9 + i) * .04, .3); });
  }
  return k.bitir();
}
