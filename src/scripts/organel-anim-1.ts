// Aşama 5 (Bölüm 1): Çekirdek, Ribozom, Golgi aygıtı ve Endoplazmik retikulum 3B animasyonları
import * as THREE from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { sahneAraci, V, type Mat } from "./anim-arac";

export function cekirdekKur(kutu: HTMLElement, mat: Mat, kamera: THREE.PerspectiveCamera, kontrol: OrbitControls) {
  const yarim = new THREE.SphereGeometry(1, 56, 32, Math.PI, Math.PI);
  const porGeo = new THREE.TorusGeometry(.09, .032, 8, 18);
  let dna1: THREE.Mesh, dna2: THREE.Mesh, rnaPol: THREE.Mesh, mrna: THREE.Mesh, rAlt: THREE.Mesh;

  const s = sahneAraci(kutu, kamera, kontrol, [
    { baslik: "1/4 · Çekirdek anatomisi", metin: "Çift zarlı çekirdek kılıfı üzerinde porlar bulunur; içte kromatin (DNA) ve çekirdekçik yer alır.", cam: V(.3, .3, 7.2), hedef: V(0, 0, 0) },
    { baslik: "2/4 · DNA ve transkripsiyon", metin: "RNA polimeraz enzimi DNA çift sarmalının ilgili gen bölgesini okuyarak tek zincirli mRNA sentezler.", cam: V(-.45, -.1, 3.6), hedef: V(-.45, -.1, -.1) },
    { baslik: "3/4 · Çekirdekçikte rRNA", metin: "Çekirdekçikte ribozomal RNA (rRNA) üretilir ve ribozomun büyük/küçük alt birimleri hazırlanır.", cam: V(.6, .35, 3.8), hedef: V(.5, .35, -.1) },
    { baslik: "4/4 · Çekirdek porundan çıkış", metin: "Üretilen mRNA ve ribozom alt birimleri çekirdek porlarından geçerek sitoplazmaya aktarılır.", cam: V(1.3, .1, 4.2), hedef: V(1.1, 0, 0) },
  ], (a, dt, z) => {
    rnaPol.position.x = -.95 + ((z * .32) % 1) * .9;
    rnaPol.visible = a === 1;
    const mp = (z * .35) % 1;
    mrna.position.lerpVectors(a === 1 ? V(-.5, -.1, .05) : V(.1, -.05, .05), a === 1 ? V(.15, -.15, .15) : V(2.25, .05, .25), mp);
    mrna.visible = a === 1 || a === 3;
    rAlt.position.lerpVectors(V(.5, .35, .1), V(1.95, .65, .25), (z * .3) % 1);
    rAlt.visible = a === 2 || a === 3;
    dna1.rotation.z = dna2.rotation.z = Math.sin(z * .6) * .05;
  });

  s.ekle(s.grup, yarim, mat(0x8660c8, 1, 2), [0, 0, 0], [2, 2, 1.35]);
  s.ekle(s.grup, yarim, mat(0x6a46a8), [0, 0, .01], [1.8, 1.72, 1.15]);
  for (const [r, c] of [[1.98, 0x8660c8], [1.82, 0xb79be8]] as const) {
    const t = s.ekle(s.grup, new THREE.TorusGeometry(r, .045, 10, 96), mat(c));
    t.scale.set(1, .98, 1);
  }
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    s.ekle(s.grup, porGeo, mat(0xe4d6ff), [Math.cos(a) * 1.9, Math.sin(a) * 1.9, .04]);
  }
  // DNA çift sarmalı
  const p1 = Array.from({ length: 18 }, (_, i) => V(-1.1 + i * .08, -.1 + Math.sin(i * .9) * .18, -.15 + Math.cos(i * .9) * .12));
  const p2 = Array.from({ length: 18 }, (_, i) => V(-1.1 + i * .08, -.1 - Math.sin(i * .9) * .18, -.15 - Math.cos(i * .9) * .12));
  dna1 = s.boru(p1, .032, mat(0x48c9b0));
  dna2 = s.boru(p2, .032, mat(0x5dade2));
  s.ekle(s.grup, s.kure, mat(0x2c1860, 1, 4), [.5, .35, -.15], .52); // çekirdekçik

  rnaPol = s.mol(0xf5b041, .11);
  mrna = s.mol(0xe74c3c, .065);
  rAlt = s.mol(0xd7bde2, .08);

  s.etiket("Çift zar", -1.45, 1.45, .15, false, 0);
  s.etiket("Çekirdek porları", 1.9, 0, .15, false, 0);
  s.etiket("Çekirdekçik", .5, .35, .42, false, 0);
  s.etiket("DNA çift sarmalı", -.55, .25, .1, false, 1);
  s.etiket("RNA polimeraz", -.55, -.42, .15, true, 1);
  s.etiket("mRNA", .1, -.22, .2, true, 1);
  s.etiket("rRNA alt birimi", .95, .55, .2, true, 2);
  s.etiket("mRNA sitoplazmaya çıkar", 2.05, .25, .25, true, 3);
  s.baslat();
  return s;
}

export function ribozomKur(kutu: HTMLElement, mat: Mat, kamera: THREE.PerspectiveCamera, kontrol: OrbitControls) {
  let trna1: THREE.Mesh, trna2: THREE.Mesh, mrnaSerit: THREE.Mesh;
  const zincir: THREE.Mesh[] = [];

  const s = sahneAraci(kutu, kamera, kontrol, [
    { baslik: "1/4 · Ribozom yapısı", metin: "Büyük ve küçük alt birimden oluşur; aralarındaki oluktan mRNA geçer.", cam: V(.2, .2, 6.8), hedef: V(0, 0, 0) },
    { baslik: "2/4 · mRNA bağlanması", metin: "mRNA şeridi küçük alt birime yerleşir; üçlü kodonlar sırayla okunur.", cam: V(0, -.35, 3.8), hedef: V(0, -.35, .6) },
    { baslik: "3/4 · tRNA aminoasit getirir", metin: "Antikodonu kodonla eşleşen tRNA, taşıdığı aminoasidi büyük alt birime bırakır.", cam: V(.25, .15, 3.8), hedef: V(.1, .1, .3) },
    { baslik: "4/4 · Polipeptit uzaması", metin: "Aminoasitler peptit bağlarıyla birleşerek çıkış tünelinden protein zinciri olarak uzar.", cam: V(.1, .95, 4.0), hedef: V(0, .85, .1) },
  ], (a, _dt, z) => {
    mrnaSerit.position.x = a >= 1 ? -((z * .18) % .6) : 0;
    const tp = (z * .45) % 1;
    trna1.position.lerpVectors(V(1.6, -.15, .9), V(.2, -.1, .8), tp);
    trna2.position.lerpVectors(V(-.25, -.1, .8), V(-1.6, -.2, .9), tp);
    trna1.visible = trna2.visible = a >= 2;
    const gorunen = a < 3 ? Math.floor(((z * 1.5) % 4) + 3) : zincir.length;
    zincir.forEach((o, i) => { o.visible = a >= 2 && i < gorunen; });
  });

  for (const [y, sc, c] of [[.35, [1.45, 1.05, .95], 0x8a7bd0], [-.9, [1.2, .58, .82], 0xe0a85a]] as const) {
    s.ekle(s.grup, s.kure, mat(c, 1, 4), [0, y, 0], [...sc]);
  }
  mrnaSerit = s.boru([V(-2.6, -.45, .6), V(-1.1, -.3, .95), V(0, -.3, 1.08), V(1.1, -.3, .95), V(2.6, -.2, .6)], .065, mat(0xd04a6a));
  trna1 = s.mol(0x48c9b0, .14, new THREE.CylinderGeometry(.08, .08, .38, 12));
  trna2 = s.mol(0x5dade2, .14, new THREE.CylinderGeometry(.08, .08, .38, 12));
  for (let i = 0; i < 10; i++) {
    zincir.push(s.ekle(s.grup, s.kure, mat(i % 2 ? 0x5ac09a : 0x2ecc71), [Math.sin(i * .8) * .22, 1.25 + i * .13, i * .02], .11));
  }

  s.etiket("Büyük alt birim", -1.3, .65, .4, false, 0);
  s.etiket("Küçük alt birim", 1.0, -1.2, .5, false, 0);
  s.etiket("mRNA (kodonlar)", -2.0, -.55, .65, true, 1);
  s.etiket("tRNA + aminoasit", 1.15, .05, .9, true, 2);
  s.etiket("Uzayan polipeptit", 0, 2.35, .15, true, 3);
  s.baslat();
  return s;
}

export function golgiKur(kutu: HTMLElement, mat: Mat, kamera: THREE.PerspectiveCamera, kontrol: OrbitControls) {
  let gelen: THREE.Mesh;
  const gidenler: THREE.Mesh[] = [];

  const s = sahneAraci(kutu, kamera, kontrol, [
    { baslik: "1/4 · Golgi anatomisi", metin: "Üst üste dizili yassı sarnıçlardan (sisternae) oluşur; cis (giriş) ve trans (çıkış) yüzü vardır.", cam: V(.2, .2, 6.8), hedef: V(0, 0, 0) },
    { baslik: "2/4 · cis yüzünden giriş", metin: "Endoplazmik retikulumdan gelen taşıma keseciği cis yüzündeki ilk sarnıçla kaynaşır.", cam: V(0, -1.1, 3.8), hedef: V(0, -.95, .1) },
    { baslik: "3/4 · Sarnıçlarda işleme", metin: "Protein ve lipitlere şeker grupları eklenir, moleküller gidecekleri yere göre sınıflandırılır.", cam: V(0, 0, 3.6), hedef: V(0, 0, .1) },
    { baslik: "4/4 · trans yüzünden paketleme", metin: "Hazırlanan ürünler trans yüzünden salgı kesecikleri hâlinde tomurcuklanarak hedeflere gönderilir.", cam: V(.2, 1.0, 4.0), hedef: V(.2, .95, .1) },
  ], (a, _dt, z) => {
    const gp = (z * .45) % 1;
    gelen.position.lerpVectors(V(-.4, -1.85, .25), V(0, -.85, .1), gp);
    gelen.visible = a === 1;
    gidenler.forEach((o, i) => {
      const p = (z * .38 + i * .33) % 1;
      o.position.lerpVectors(V((i - 1) * .9, .85, .1), V((i - 1) * 1.4, 1.85, .25), p);
      o.visible = a >= 3 || a === 0;
    });
  });

  [0xc98a2a, 0xd8a53a, 0xe6b84a, 0xf0ca66, 0xf8dc92].forEach((c, i) => {
    const w = 1.65 - Math.abs(i - 2) * .14;
    const n = Array.from({ length: 9 }, (_, j) => { const t = j / 4 - 1; return V(t * w, -.8 + i * .4 - t * t * .45); });
    s.boru(n, .11, mat(c)).scale.z = 3.5;
    for (const p of [n[0], n[8]]) s.ekle(s.grup, s.kure, mat(c), [p.x, p.y, 0], .17);
  });
  gelen = s.mol(0x5dade2, .13);
  for (let i = 0; i < 3; i++) gidenler.push(s.mol(0xf8dc92, .14));

  s.etiket("cis yüz (giriş)", 0, -1.25, .35, false, 0);
  s.etiket("Sarnıçlar (sisternae)", -1.55, -.1, .4, false, 0);
  s.etiket("trans yüz (çıkış)", 0, 1.05, .35, false, 0);
  s.etiket("ER taşıma keseciği", -.35, -1.65, .3, true, 1);
  s.etiket("Salgı keseciği", 1.1, 1.55, .3, true, 3);
  s.baslat();
  return s;
}

export function erKur(kutu: HTMLElement, mat: Mat, kamera: THREE.PerspectiveCamera, kontrol: OrbitControls) {
  let kesecik: THREE.Mesh, lipit: THREE.Mesh;

  const s = sahneAraci(kutu, kamera, kontrol, [
    { baslik: "1/4 · Endoplazmik retikulum", metin: "Çekirdek dış zarıyla bağlantılı zar ağıdır; granüllü (ribozomlu) ve granülsüz (düz) bölümleri vardır.", cam: V(.2, .2, 7.2), hedef: V(0, 0, 0) },
    { baslik: "2/4 · Granüllü ER (protein)", metin: "Yüzeydeki ribozomlarda sentezlenen proteinler ER lümenine geçer ve doğru biçimde katlanır.", cam: V(-.8, .25, 3.8), hedef: V(-.7, .15, .1) },
    { baslik: "3/4 · Kesecik tomurcuklanması", metin: "Katlanan proteinler taşıma kesecikleri içinde Golgi aygıtına gönderilmek üzere ayrılır.", cam: V(-.1, .55, 3.8), hedef: V(-.1, .4, .1) },
    { baslik: "4/4 · Granülsüz ER (lipit)", metin: "Ribozom taşımayan düz ER tüplerinde zar fosfolipitleri ve yağ asitleri sentezlenir, Ca²⁺ depolanır.", cam: V(1.3, -.85, 3.8), hedef: V(1.25, -.95, .1) },
  ], (a, _dt, z) => {
    const p = (z * .42) % 1;
    kesecik.position.lerpVectors(V(-.4, .35, .15), V(.65, .95, .25), p);
    kesecik.visible = a === 2;
    lipit.position.lerpVectors(V(.5, -1.05, .1), V(2.05, -1.15, .2), p);
    lipit.visible = a === 3;
  });

  s.ekle(s.grup, new THREE.SphereGeometry(1, 48, 28, Math.PI, Math.PI), mat(0x8660c8), [-2.15, 0, 0], .95);
  [1.2, 1.58, 1.96].forEach((R, i) => {
    const n = Array.from({ length: 12 }, (_, j) => { const a = -1.1 + j * .2; return V(-2.15 + Math.cos(a) * R, Math.sin(a) * R, 0); });
    s.boru(n, .095, mat(0x4f8fd0)).scale.z = 2.6;
    for (const p of n) s.ekle(s.grup, s.kure, mat(0xf4ecc8), [p.x + .12, p.y, .15], .052);
    if (!i) s.boru([V(-1.25, .25), n[6]], .085, mat(0x4f8fd0));
  });
  for (let i = 0; i < 7; i++) {
    s.boru([V(-.1, -1.1 + i * .12), V(.75, -1.35 + (i % 3) * .25, .1), V(1.55, -.9 + (i % 2) * .3, -.1), V(2.25, -1.2 + i * .08)], .072, mat(0x46b89a));
  }
  kesecik = s.mol(0x5dade2, .12);
  lipit = s.mol(0xf5b041, .11);

  s.etiket("Çekirdek zarı", -2.1, .95, .2, false, 0);
  s.etiket("Granüllü ER", -.55, .9, .2, false, 0);
  s.etiket("Ribozom", -.65, -.15, .25, false, 1);
  s.etiket("Taşıma keseciği", .35, .85, .25, true, 2);
  s.etiket("Granülsüz ER", 1.45, -1.35, .2, false, 3);
  s.etiket("Lipit sentezi", 1.65, -.85, .25, true, 3);
  s.baslat();
  return s;
}
