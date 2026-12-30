// Hayvan hücresine özgü organeller: lizozom ve sentrozom
import * as THREE from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { sahneAraci, V, type Mat } from "./anim-arac";

export function lizozomKur(kutu: HTMLElement, mat: Mat, kamera: THREE.PerspectiveCamera, kontrol: OrbitControls) {
  const h: THREE.Mesh[] = [], parca: THREE.Mesh[] = [];
  let kese: THREE.Group;
  const s = sahneAraci(kutu, kamera, kontrol, [
    { baslik: "1/4 · Asidik iç ortam", metin: "Zardaki proton pompaları ATP harcayarak H⁺ iyonlarını içeri taşır; iç pH yaklaşık 4,5–5 olur.", cam: V(.2, .2, 6.6), hedef: V(0, 0, 0) },
    { baslik: "2/4 · Kesecikle kaynaşma", metin: "Parçalanacak maddeyi taşıyan kesecik lizozomla birleşir.", cam: V(.8, .2, 7), hedef: V(.7, 0, 0) },
    { baslik: "3/4 · Enzimlerle sindirim", metin: "Hidrolitik enzimler büyük molekülleri su kullanarak küçük yapı taşlarına ayırır.", cam: V(0, .1, 4.6), hedef: V(0, 0, 0) },
    { baslik: "4/4 · Geri dönüşüm", metin: "Amino asit ve şeker gibi ürünler zardaki taşıyıcılarla sitoplazmaya döner ve yeniden kullanılır.", cam: V(.2, .2, 7.4), hedef: V(0, 0, 0) },
  ], (a, _dt, z) => {
    const p = (z * .3) % 1;
    h.forEach((o, i) => { const q = (p + i / h.length) % 1, k = i * 2.4; o.visible = a === 0; o.position.set(Math.cos(k) * (2.5 - q * 1.7), Math.sin(k) * (2.5 - q * 1.7), .3); });
    kese.visible = a === 1; kese.position.set(3.1 - Math.min(p * 1.4, 1) * 1.8, .1, .25);
    parca.forEach((o, i) => { const k = i * 2.4, d = a === 3 ? .5 + p * 2.4 : a === 2 ? .15 + p * .8 : .25; o.visible = a >= 2; o.position.set(Math.cos(k) * d, Math.sin(k) * d * .8, .35); });
  });
  const yarim = new THREE.SphereGeometry(1, 52, 28, Math.PI, Math.PI);
  s.ekle(s.grup, yarim, mat(0x4f8f48, 1, 2), [0, 0, 0], 1.65); s.ekle(s.grup, yarim, mat(0xa9d89a), [0, 0, .01], 1.52);
  s.ekle(s.grup, new THREE.TorusGeometry(1.58, .08, 12, 90), mat(0x6fae62));
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; s.ekle(s.grup, new THREE.CylinderGeometry(.11, .11, .38, 14), mat(0xd8663a), [Math.cos(a) * 1.58, Math.sin(a) * 1.58, .05]).rotation.z = a + Math.PI / 2; }
  for (let i = 0; i < 16; i++) { const a = i * 2.4, d = .25 + (i % 5) * .22; s.ekle(s.grup, new THREE.IcosahedronGeometry(.11, 1), mat(0x2f6b34), [Math.cos(a) * d, Math.sin(a) * d, -.1]); }
  for (let i = 0; i < 12; i++) h.push(s.mol(0xffe45c, .055));
  for (let i = 0; i < 14; i++) parca.push(s.mol(0xf08a5a, .09));
  kese = new THREE.Group(); s.grup.add(kese);
  s.ekle(kese, s.kure, mat(0x9ad0ff, .45), [0, 0, 0], .55);
  for (let i = 0; i < 7; i++) s.ekle(kese, s.kure, mat(0xf08a5a), [Math.cos(i) * .24, Math.sin(i * 2) * .24, .1], .12);
  s.etiket("Lizozom zarı", -1.4, 1.2, .2);
  s.etiket("Proton pompası", 1.6, -.1, .2, false, 0);
  s.etiket("H⁺", -2, -1, .3, true, 0);
  s.etiket("Sindirim enzimleri", 0, -.9, .2, false, 2);
  s.etiket("Yapı taşları", 1.8, 1, .3, true, 3);
  s.baslat();
  return s;
}

export function sentrozomKur(kutu: HTMLElement, mat: Mat, kamera: THREE.PerspectiveCamera, kontrol: OrbitControls) {
  const lifler: THREE.Mesh[] = [];
  const s = sahneAraci(kutu, kamera, kontrol, [
    { baslik: "1/3 · Sentriyol çifti", metin: "Birbirine dik iki sentriyolün her biri dokuz üçlü mikrotübülden oluşur.", cam: V(.6, .5, 5), hedef: V(0, 0, 0) },
    { baslik: "2/3 · Mikrotübül düzenlenmesi", metin: "Çevredeki perisentriyolar maddeden (γ-tübülin içerir) mikrotübüller uzamaya başlar.", cam: V(.2, .2, 8), hedef: V(0, 0, 0) },
    { baslik: "3/3 · Bölünmeye hazırlık", metin: "Sentrozom S evresinde eşlenir; iki sentrozom kutuplara ayrılarak iğ ipliklerini düzenler.", cam: V(0, .2, 10), hedef: V(0, 0, 0) },
  ], (a, _dt, z) => {
    const u = .15 + .85 * ((z * .2) % 1), ac = a === 2 ? Math.min((z * .25) % 1.4, 1) * 2.2 : 0;
    lifler.forEach((l, i) => { l.visible = a > 0; l.scale.setScalar(a === 1 ? u : .7); l.position.x = (i % 2 ? 1 : -1) * ac; });
    ciftler[0].position.x = -ac; ciftler[1].position.x = ac; ciftler[1].visible = a === 2;
  });
  const ciftler = [new THREE.Group(), new THREE.Group()], tup = new THREE.CylinderGeometry(.065, .065, 1.3, 10);
  ciftler.forEach((c) => {
    s.grup.add(c);
    for (let n = 0; n < 2; n++) {
      const sent = new THREE.Group(); c.add(sent);
      for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; for (let k = 0; k < 3; k++) { const d = .36 + k * .055, b = a + k * .2; s.ekle(sent, tup, mat([0xf2d45c, 0xe8b84a, 0xd99a3a][k]), [Math.cos(b) * d, 0, Math.sin(b) * d]); } }
      if (n) { sent.rotation.z = Math.PI / 2; sent.position.set(1.15, -.35, 0); } else sent.position.set(-.35, .2, 0);
    }
  });
  for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2; lifler.push(s.boru([V(Math.cos(a) * .9, Math.sin(a) * .9, -.2), V(Math.cos(a) * 2, Math.sin(a) * 2, -.4 + (i % 3) * .2), V(Math.cos(a + .08) * 3.1, Math.sin(a + .08) * 3.1, -.2)], .025, mat(0x8fe0c0))); }
  s.etiket("Sentriyol (9 × 3)", -.6, 1.1, .3, false, 0);
  s.etiket("Mikrotübül", 2, 1.4, 0, false, 1);
  s.etiket("Eşlenmiş sentrozomlar", 0, 1.5, .3, false, 2);
  s.baslat();
  return s;
}
