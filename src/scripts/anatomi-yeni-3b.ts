// Yaprak, gövde, kök, ksilem, floem, tohum, deri, kulak (temsilî, ölçekli değil)
import * as THREE from "three";
import { organel3b } from "./organel-3b";
import { bilgiler } from "./gercek";
import { V, kure, boru, sil, yumru, kur } from "./yapi-3b";
type Mat = Parameters<typeof kur>[0];
const kutu = (w: number, h: number, d: number, x: number, y: number, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const halka = (r: number, t: number, p: THREE.Vector3) => new THREE.TorusGeometry(r, t, 10, 40).translate(p.x, p.y, p.z);
const kabuk = (r: number, h: number, a0: number, a: number, y = 0) => new THREE.CylinderGeometry(r, r, h, 64, 1, true, a0, a).translate(0, y, 0);
const P = (r: number, a: number, z = 0) => V(Math.cos(a) * r, Math.sin(a) * r, z);

Object.assign(organel3b, {
  yaprak(mat) {
    const { ek, bitir } = kur(mat);
    ek("Üst kütikula", 0xe8f0a0, kutu(6.2, .09, 2, 0, 1.75), .6); ek("Alt kütikula", 0xe8f0a0, kutu(6.2, .06, 2, 0, -1.78), .6);
    for (let i = 0; i < 14; i++) for (const z of [-.7, 0, .7]) {
      const x = -2.86 + i * .44;
      ek("Üst epidermis", 0xb9d98a, yumru(V(x, 1.52, z), .22, .18, .34, .04));
      if (Math.abs(x + .45) > .4 || z < 0) ek("Alt epidermis", 0xa8c97a, yumru(V(x, -1.6, z), .22, .15, .34, .04));
      ek("Palizat parankiması", 0x86bc55, new THREE.CapsuleGeometry(.17, .8, 6, 14).translate(x, .75, z), .65);
      for (let k = 0; k < 7; k++) ek("Kloroplast", 0x2f7d32, kure(V(x + (k % 2 ? .12 : -.12), .35 + k * .13, z + .12), .08, 1, .65));
    }
    for (let i = 0; i < 42; i++) {
      const p = V(-2.8 + (i * 1.31) % 5.6, -.3 - (i % 4) * .3, -.8 + (i * .57) % 1.6);
      if (Math.hypot(p.x - 1.3, p.y + .55) < .75) continue;
      ek("Sünger parankiması", 0x9ac968, yumru(p, .27, .22, .26, .1), .65);
      for (let k = 0; k < 3; k++) ek("Kloroplast", 0x2f7d32, kure(p.clone().add(V(Math.cos(k * 2) * .14, Math.sin(k * 2) * .11, .2)), .07, 1, .65));
    }
    for (let k = 0; k < 14; k++) ek("Demet kını", 0x6f9f4a, sil(P(.58, k * .449).add(V(1.3, -.55, -1)), P(.58, k * .449).add(V(1.3, -.55, 1)), .13));
    for (let k = 0; k < 7; k++) { const x = 1.05 + (k % 3) * .24, y = -.3 - Math.floor(k / 3) * .2; ek("Ksilem", 0xc0504a, halka(.09, .035, V(x, y, 1))); ek("Ksilem", 0xc0504a, sil(V(x, y, -1), V(x, y, 1), .08)); }
    for (let k = 0; k < 10; k++) ek("Floem", 0x4a86c8, sil(V(1 + (k % 5) * .15, -.78 - (k > 4 ? .14 : 0), -1), V(1 + (k % 5) * .15, -.78 - (k > 4 ? .14 : 0), 1.02), .065));
    for (const s of [-1, 1]) ek("Stoma bekçi hücresi", 0x3f9f3a, boru([V(-.45, -1.65, .35), V(-.45 + s * .24, -1.65, .7), V(-.45, -1.65, 1.05)], .11));
    return bitir();
  },
  govde(mat) {
    const { ek, bitir } = kur(mat), disk = (r: number) => new THREE.CylinderGeometry(r, r, .9, 72).rotateX(Math.PI / 2);
    ek("Korteks", 0xb5d48a, disk(2.5).translate(0, 0, -.06)); ek("Epidermis", 0x6f9f4a, halka(2.52, .09, V(0, 0, .4)));
    ek("Öz", 0xf0e6c0, disk(1.15).translate(0, 0, -.03));
    for (let i = 0; i < 70; i++) ek("Öz", 0xe0d2a0, halka(.11, .018, P(Math.sqrt((i + .5) / 70) * 1, i * 2.4, .44)));
    for (let i = 0; i < 44; i++) { ek("Korteks", 0x8fb866, halka(.13, .018, P(2.2, i * .1428, .41))); ek("Kollenkima", 0x5a8f6a, kure(P(2.39, i * .1428, .42), .09)); }
    ek("Kambiyum", 0xe8a030, halka(1.68, .045, V(0, 0, .45)));
    for (let d = 0; d < 8; d++) {
      const a = d * .785;
      for (let s = 0; s < 4; s++) for (let k = -s; k <= s; k++) if (Math.abs(k) < 3) ek("Ksilem", 0xc0504a, halka(.055 + s * .014, .03, P(1.23 + s * .12, a + k * .085, .46)));
      for (let k = 0; k < 14; k++) ek("Floem", 0x4a86c8, kure(P(1.8 + (k % 3) * .09, a + (Math.floor(k / 3) - 2) * .065, .45), .055));
      for (let k = -3; k <= 3; k++) ek("Sklerenkima (demet lifleri)", 0x8a6a3a, kure(P(2.07 - Math.abs(k) * .025, a + k * .05, .45), .07));
    }
    return bitir();
  },
  kok(mat) {
    const { ek, bitir } = kur(mat), A = Math.PI * .35, U = Math.PI * 1.3;
    const kat: [string, number, number, number][] = [["Epidermis", 0xd8c49a, 1.5, 1.6], ["Korteks", 0xe8d8b0, 1.25, 2], ["Endodermis", 0xc89a50, .82, 2.4], ["Perisikl", 0x9ac968, .66, 2.75]];
    for (const [ad, c, r, ust] of kat) { ek(ad, c, kabuk(r, ust + 1.6, A, U, (ust - 1.6) / 2)); for (let k = 0; k < 26; k++) ek(ad, c, halka(.1, .045, V(0, 0)).rotateX(Math.PI / 2).translate(Math.sin(k * .242) * (r - .11), ust, Math.cos(k * .242) * (r - .11))); }
    for (let k = 0; k < 24; k++) ek("Kaspari şeridi", 0xb03a2a, sil(V(Math.sin(k * .262) * .77, 2.4, Math.cos(k * .262) * .77), V(Math.sin(k * .262) * .77, 2.47, Math.cos(k * .262) * .77), .055));
    for (let k = 0; k < 4; k++) { const a = k * 1.571; for (let i = 0; i < 3; i++) ek("Ksilem", 0xc0504a, sil(V(Math.sin(a) * i * .18, -1.6, Math.cos(a) * i * .18), V(Math.sin(a) * i * .18, 3.15, Math.cos(a) * i * .18), .13 - i * .025)); ek("Floem", 0x4a86c8, sil(V(Math.sin(a + .785) * .4, -1.6, Math.cos(a + .785) * .4), V(Math.sin(a + .785) * .4, 3, Math.cos(a + .785) * .4), .12)); }
    for (let i = 0; i < 70; i++) { const a = A + (i * 2.4) % U, y = -1 + (i * .173) % 2.5, x = Math.sin(a), z = Math.cos(a); ek("Emici tüy", 0xf4ead0, boru([V(x * 1.5, y, z * 1.5), V(x * 2, y - .05, z * 2), V(x * (2.3 + (i % 5) * .12), y - .22, z * (2.3 + (i % 5) * .12))], .025)); }
    for (let s = 0; s < 5; s++) { const r = 1.35 - s * .25; for (let k = 0; k < 18 - s * 3; k++) { const a = k / (18 - s * 3) * Math.PI * 2 + s; ek(s < 2 ? "Büyüme (meristem) bölgesi" : "Kök şapkası (kaliptra)", s < 2 ? 0x8fbf6a : 0xb58a5a, yumru(V(Math.sin(a) * r, -1.8 - s * .3, Math.cos(a) * r), .24, .18, .24, .05)); } }
    return bitir();
  },
  ksilem(mat) {
    const { ek, bitir } = kur(mat);
    for (const [x, r, tur] of [[-1.1, .75, 0], [.6, .65, 1]]) {
      ek("Trake (odun borusu)", 0xd9b074, kabuk(r, 5, Math.PI * .4, Math.PI * 1.2).translate(x, 0, 0));
      if (tur) for (let i = 0; i < 60; i++) { const a = Math.PI * (.5 + (i % 5) * .23), y = -2.2 + Math.floor(i / 5) * .4; ek("Geçit", 0x6a4020, kure(V(x + Math.sin(a) * r, y, Math.cos(a) * r), .08)); }
      else ek("Sarmal lignin kalınlaşması", 0xa8482a, boru(Array.from({ length: 161 }, (_, i) => V(x + Math.sin(i * .393) * r * .97, -2.4 + i * .03, Math.cos(i * .393) * r * .97)), .07));
      for (const y of [-.9, 1.6]) ek("Delikli uç (perforasyon)", 0x8a5a30, halka(r, .07, V(0, 0)).rotateX(Math.PI / 2).translate(x, y, 0));
    }
    ek("Trakeit", 0xc8955a, new THREE.LatheGeometry(Array.from({ length: 21 }, (_, i) => new THREE.Vector2(.02 + Math.sin(i / 20 * Math.PI) * .38, -2.5 + i * .25)), 32, Math.PI * .4, Math.PI * 1.2).translate(2, 0, 0));
    for (let i = 0; i < 6; i++) ek("Ksilem parankiması", 0x9ac968, yumru(V(-2.4, -2 + i * .8, 0), .38, .37, .4, .05));
    for (let i = 0; i < 24; i++) ek("Su ve mineraller", 0x4ab0e8, kure(V((i % 2 ? .6 : -1.1) + Math.sin(i * 2.1) * .25, -2.3 + i * .2, Math.cos(i) * .2), .09));
    return bitir();
  },
  floem(mat) {
    const { ek, bitir } = kur(mat);
    for (let k = -1; k <= 1; k++) {
      ek("Kalburlu boru elemanı", 0x8fc0e0, kabuk(.75, 1.65, Math.PI * .4, Math.PI * 1.2, k * 1.75));
      ek("Arkadaş hücresi", 0xe0a85a, yumru(V(1.2, k * 1.75, 0), .36, .75, .4, .03), .65);
      ek("Çekirdek", 0x6a48b0, kure(V(1.2, k * 1.75, .25), .19, 1, 1.4));
      for (let i = 0; i < 4; i++) { ek("Plazmodezma", 0x2f8f9a, sil(V(.68, k * 1.75 - .45 + i * .3, .2), V(.95, k * 1.75 - .45 + i * .3, .2), .035)); ek("Mitokondri", 0xb5523a, kure(V(1.05 + (i % 2) * .3, k * 1.75 - .5 + i * .32, .32), .09, 1.6)); }
    }
    for (const y of [-.875, .875]) { ek("Kalburlu plak", 0x3a6f9a, halka(.72, .07, V(0, 0)).rotateX(Math.PI / 2).translate(0, y, 0)); for (let i = 0; i < 14; i++) { const p = P(Math.sqrt((i + .5) / 14) * .6, i * 2.4); ek("Kalburlu plak", 0x3a6f9a, halka(.11, .04, V(0, 0)).rotateX(Math.PI / 2).translate(p.x, y, p.y)); } }
    for (let i = 0; i < 30; i++) ek("Şeker (sakkaroz)", 0xffd97a, kure(V(Math.sin(i * 2.4) * .35, 2.4 - i * .16, Math.cos(i * 1.7) * .25), .08));
    for (let i = 0; i < 6; i++) ek("Floem parankiması", 0x9ac968, yumru(V(-1.25, -2.1 + i * .85, 0), .38, .4, .4, .05));
    return bitir();
  },
  tohum(mat) {
    const { ek, bitir } = kur(mat), fasulye = (a: number, b: number, c: number, z: number) => { const g = yumru(V(0, 0), a, b, c, .004), n = g.attributes.position; for (let i = 0; i < n.count; i++) n.setXYZ(i, n.getX(i), n.getY(i) + .14 * n.getX(i) ** 2 - .45, n.getZ(i) + z); g.computeVertexNormals(); return g; };
    ek("Tohum kabuğu (testa)", 0xa0522d, new THREE.SphereGeometry(1, 64, 40, Math.PI, Math.PI).scale(2.6, 1.7, 1).translate(0, 0, -.05));
    ek("Çenek (kotiledon)", 0xf0e0a8, fasulye(2.35, 1.4, .4, -.35));
    ek("Kökçük (radikula)", 0xd8eea0, boru([V(-.9, .1, .15), V(-1.6, .15, .2), V(-2.1, .55, .15)], .17));
    ek("Hipokotil", 0xb8d878, boru([V(-.9, .1, .15), V(-.4, -.05, .15), V(0, -.35, .15)], .2));
    for (const s of [-1, 1]) ek("Tomurcukçuk (plumula)", 0x6fbf4a, yumru(V(.4, -.4 + s * .16, .17), .5, .15, .08, .08));
    ek("Göbek (hilum)", 0xf4e8d0, kure(V(0, 1.66, -.1), .16, 4, .5)); ek("Mikropil", 0x3a1a0a, kure(V(-1.4, 1.43, -.1), .09));
    return bitir();
  },
  "deri-katman"(mat) {
    const { ek, bitir } = kur(mat), dalga = (x: number) => .95 + Math.sin(x * 5) * .16;
    ek("Dermis", 0xe89a8a, kutu(6, 2.1, 1.4, 0, -.25, -.7), .9); ek("Hipodermis", 0xf0d890, kutu(6, 1.2, 1.4, 0, -1.9, -.75), .5);
    for (let i = 0; i < 60; i++) { const x = -2.95 + i * .1; for (let k = 0; k < 3; k++) ek("Epidermis", k % 2 ? 0xd9906a : 0xe8a880, kure(V(x, dalga(x) + k * .17, -.05 - (i % 3) * .1), .11)); }
    for (let k = 0; k < 3; k++) ek("Boynuzsu tabaka", 0xf4d8b0, kutu(6, .07, 1.4, 0, 1.55 + k * .1, -.7));
    for (let i = 0; i < 34; i++) ek("Yağ dokusu", 0xf8d860, yumru(V(-2.8 + (i * 1.13) % 5.6, -1.55 - (i % 3) * .34, -.1), .27, .23, .22, .02));
    ek("Kıl", 0x4a2a1a, boru([V(-1.9, -1.1, .1), V(-1.65, .6, .1), V(-1.5, 1.8, .15), V(-1.15, 2.9, .2)], .07));
    ek("Kıl folikülü", 0xb5705a, boru([V(-1.9, -1.15, .06), V(-1.65, .6, .06), V(-1.55, 1.4, .06)], .15), .6); ek("Kıl soğanı", 0x7a3a2a, kure(V(-1.9, -1.18, .1), .24));
    for (let i = 0; i < 7; i++) ek("Yağ bezi", 0xf2c14e, yumru(V(-1.22 + Math.cos(i * .9) * .2, .35 + Math.sin(i * .9) * .2, .12), .16, .16, .14, .04));
    ek("Arrektör pili kası", 0xa83a3a, boru([V(-1.72, -.1, .1), V(-.7, .9, .1)], .07));
    ek("Ter bezi", 0x8fd0ee, boru(Array.from({ length: 90 }, (_, i) => V(.3 + Math.sin(i * .55) * .33, -1 + Math.sin(i * .23) * .22, .15 + Math.cos(i * .55) * .2)), .055));
    ek("Ter kanalı", 0x8fd0ee, boru(Array.from({ length: 14 }, (_, i) => V(.3 + (i > 4 ? Math.sin(i * 1.8) * .09 : 0), -.8 + i * .197, .15)), .045));
    for (const [ad, c, y] of [["Atardamar", 0xd02a2a, -.9], ["Toplardamar", 0x3a5ab8, -1.1], ["Sinir", 0xf2e040, -1.3]] as const) { ek(ad, c, boru(Array.from({ length: 13 }, (_, i) => V(-3 + i * .5, y + Math.sin(i * 1.4) * .08, .05)), .07)); ek(ad, c, boru([V(1.5, y, .05), V(1.9, .3, .1), V(2.1, .85, .1)], .035)); }
    for (let i = 0; i < 5; i++) ek("Pacini cisimciği (basınç)", 0xe8e0f8, new THREE.SphereGeometry(.34 - i * .06, 20, 14, 0, Math.PI).scale(.75, 1.2, .75).translate(2.4, -.75, .02 + i * .02), .5);
    ek("Meissner cisimciği (dokunma)", 0xb08ae0, yumru(V(2.1, .95, .1), .11, .2, .11, .12));
    return bitir();
  },
  kulak(mat) {
    const { ek, bitir } = kur(mat);
    ek("Kulak kepçesi", 0xe8b098, new THREE.TorusGeometry(1.35, .27, 16, 60, Math.PI * 1.65).rotateZ(.7).scale(.75, 1.15, 1).translate(-3, 0, 0));
    ek("Kulak kepçesi", 0xe8b098, new THREE.TorusGeometry(.7, .17, 12, 40, Math.PI * 1.4).rotateZ(1).translate(-2.9, 0, -.1));
    ek("Dış kulak yolu", 0xd89880, new THREE.CylinderGeometry(.34, .42, 2.1, 32, 1, true, Math.PI, Math.PI).rotateZ(Math.PI / 2).translate(-1.6, 0, 0));
    ek("Kulak zarı (timpan)", 0xf0d8c0, new THREE.SphereGeometry(1, 32, 20).scale(.07, .45, .45).rotateZ(-.3).translate(-.5, 0, 0), .85);
    ek("Çekiç", 0xf4f0dc, boru([V(-.45, -.05), V(-.3, .35), V(-.1, .55)], .07)); ek("Çekiç", 0xf4f0dc, kure(V(-.1, .58), .15));
    ek("Örs", 0xe0d8b0, yumru(V(.13, .52), .18, .15, .13)); ek("Örs", 0xe0d8b0, boru([V(.2, .45), V(.3, .15), V(.42, .06)], .055));
    ek("Üzengi", 0xfff8e0, halka(.13, .035, V(.57, .05))); ek("Oval pencere", 0x8a4fa8, kure(V(.74, .05), .13, .4, 1.4));
    ek("Vestibül", 0x5ab0a0, yumru(V(1, .15), .3, .36, .28, .03));
    for (const [x, y] of [[0, 0], [Math.PI / 2, 0], [0, Math.PI / 2]]) ek("Yarım daire kanalları", 0x4a9ad0, new THREE.TorusGeometry(.52, .085, 12, 48).rotateX(x).rotateY(y).translate(1.05 + y * .15, .85, -x * .12));
    const s = Array.from({ length: 111 }, (_, i) => { const t = i / 110, r = .66 * (1 - t * .82); return V(1.65 + Math.cos(2.6 - t * 17) * r, -.35 + Math.sin(2.6 - t * 17) * r, t * .45); });
    ek("Salyangoz (koklea)", 0xc86a9a, boru(s, .13)); ek("İşitme siniri", 0xf2e040, boru([V(1.65, -.35, .1), V(2.5, -.2), V(3.3, .1)], .16));
    ek("Östaki borusu", 0xc07060, boru([V(.1, -.35), V(.7, -1.15), V(1.7, -1.8)], .16), .75);
    return bitir();
  },
} satisfies Record<string, (mat: Mat) => THREE.Group>);

Object.assign(bilgiler, {
  "Palizat parankiması": "Fotosentezin en yoğun olduğu tabakadır.", "Sünger parankiması": "Aralarındaki boşluklar gaz alışverişini sağlar.", "Stoma bekçi hücresi": "Gözeneği açıp kapatır.", "Demet kını": "İletim demetini sarar.",
  "Endodermis": "Suyun iletim dokusuna geçişini denetler.", "Kaspari şeridi": "Hücre duvarları arasından geçişi engeller.", "Perisikl": "Yan köklerin çıktığı tabakadır.", "Emici tüy": "Su ve mineral emme yüzeyini artırır.", "Kök şapkası (kaliptra)": "Büyüme ucunu korur.",
  "Trakeit": "Ucu sivri, geçitli iletim hücresidir.", "Kalburlu plak": "Delikli uç duvarıdır; besin özsuyu buradan geçer.", "Arkadaş hücresi": "Kalburlu borunun yaşamını ve yüklenmesini destekler.",
  "Çenek (kotiledon)": "Embriyoya besin sağlar.", "Tomurcukçuk (plumula)": "Gövde ve ilk yaprakları oluşturur.", "Mikropil": "Çimlenirken su girişine yardım eder.",
  "Pacini cisimciği (basınç)": "Derin basınç ve titreşimi algılar.", "Meissner cisimciği (dokunma)": "Hafif dokunmayı algılar.", "Üzengi": "Titreşimi oval pencereye iletir.", "Östaki borusu": "Orta kulak basıncını dengeler.", "Yarım daire kanalları": "Baş dönme hareketlerini algılar.",
});
