// Arke, tohum, iletim dokuları, kulak, deri, örümcek, kelebek, ahtapot (temsilî, ölçekli değil)
import * as THREE from "three";
import { organel3b } from "./organel-3b";
import { hayvan } from "./hayvan-organ-3b";
import { bilgiler } from "./gercek";
const V = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);
const yarim = new THREE.SphereGeometry(1, 48, 32, Math.PI, Math.PI);

Object.assign(organel3b, {
  arke(mat) {
    const { g, ek, tup, canak, serp, halka } = hayvan(mat);
    canak("S-tabaka (dış protein kılıf)", 2.3, 1.25, 1, 0x8a7a3a, .1); canak("Hücre zarı (eter bağlı lipit)", 2.12, 1.08, .86, 0xe09a4a, .07);
    ek("Sitoplazma", yarim, 0xf2e4c0, V(0, 0), V(2, .98, .75));
    halka("Nükleoid (halkasal DNA)", -.2, 0, .55, 0x5a3a9a); halka("Plazmit", 1.15, .3, .18, 0xb03a72); serp("Ribozom", 0x7a6020, 80, 1.8, .85, .04);
    for (let i = 0; i < 4; i++) tup("Arkellum (arke kamçısı)", Array.from({ length: 10 }, (_, k) => V(2.25 + k * .25, (i - 1.5) * .22 + Math.sin(k + i) * .14, Math.cos(k + i) * .1)), .025, 0x6a5a2a);
    return g;
  },
  tohum(mat) {
    const { g, ek, tup, organ } = hayvan(mat);
    ek("Tohum kabuğu (testa)", yarim, 0x8a5a34, V(0, 0), V(1.9, 2.4, .8)); ek("Çenek (kotiledon)", yarim, 0xe8d59a, V(0, 0, .02), V(1.7, 2.18, .68));
    tup("Embriyo: kökçük (radikula)", [V(.2, -.2, .1), V(-.3, -.9, .12), V(-1.1, -1.5, .12)], .18, 0xb8c878);
    tup("Embriyo: sapçık (epikotil)", [V(.2, -.2, .1), V(.35, .35, .12), V(.25, .8, .12)], .11, 0x9ac46a);
    for (const s of [-1, 1]) organ("Embriyo: ilk yapraklar (plumula)", 0x6fae4a, .25 + s * .18, 1.05, .14, .34, .08, .14).rotation.z = -s * .5;
    organ("Hilum (bağlanma izi)", 0xf0e6c8, -1.85, 0, .08, .55, .2);
    return g;
  },
  ksilem(mat) {
    const { g, ek, tup } = hayvan(mat);
    const boru = new THREE.CylinderGeometry(.55, .55, 1.25, 32, 1, true, Math.PI / 2, Math.PI * 1.4), halka = new THREE.TorusGeometry(.55, .055, 8, 40);
    for (const x of [-.65, .65]) for (let i = 0; i < 4; i++) { ek("Trake elemanı (ölü hücre)", boru, 0xd8b078, V(x, i * 1.3 - 2)); for (let k = 0; k < 5; k++) ek("Lignin kalınlaşması", halka, 0x9a4a34, V(x, i * 1.3 - 2.5 + k * .25)).rotation.x = Math.PI / 2; }
    for (const x of [-1.6, 1.6]) tup("Trakeit", [V(x, -2.8), V(x, -1), V(x, 1), V(x, 2.7)], .2, 0xc89a60);
    tup("Su ve mineral akışı (yukarı)", [V(0, -2.6, .3), V(0, 2.2, .3)], .06, 0x3f8ac8); ek("Su ve mineral akışı (yukarı)", new THREE.ConeGeometry(.2, .45, 20), 0x3f8ac8, V(0, 2.4, .3));
    return g;
  },
  floem(mat) {
    const { g, ek, tup, organ } = hayvan(mat);
    const boru = new THREE.CylinderGeometry(.6, .6, 1.4, 32, 1, true, Math.PI / 2, Math.PI * 1.4);
    for (let i = 0; i < 4; i++) ek("Kalburlu boru elemanı", boru, 0xb8d89a, V(-.35, i * 1.5 - 2.2));
    for (let i = 0; i < 3; i++) { const y = i * 1.5 - 1.45; ek("Kalburlu plak", new THREE.CylinderGeometry(.6, .6, .08, 32), 0x8aa860, V(-.35, y)); for (let k = 0; k < 14; k++) organ("Kalbur porları", 0x35502a, -.35 + Math.cos(k * 2.4) * .14 * Math.sqrt(k), y + .05, .06, .02, .06, Math.sin(k * 2.4) * .14 * Math.sqrt(k)); }
    for (let i = 0; i < 3; i++) { ek("Arkadaş hücresi", new THREE.CapsuleGeometry(.27, .9, 8, 24), 0x7fb86a, V(.6, i * 1.5 - 1.4)); organ("Arkadaş hücresi çekirdeği", 0x6a46a8, .6, i * 1.5 - 1.4, .14, .25, .14, .25); }
    tup("Şeker akışı", [V(-.35, 2.6, .2), V(-.35, -2.4, .2)], .05, 0xe8a030); ek("Şeker akışı", new THREE.ConeGeometry(.17, .4, 20), 0xe8a030, V(-.35, -2.6, .2)).rotation.z = Math.PI;
    return g;
  },
  kulak(mat) {
    const { g, ek, tup, organ } = hayvan(mat);
    ek("Kulak kepçesi", new THREE.TorusGeometry(.9, .24, 16, 48, 5.2), 0xe0a888, V(-2.9, 0), V(.8, 1.25, .8)).rotation.z = .55;
    ek("Kulak kepçesi", new THREE.TorusGeometry(.42, .15, 12, 32, 4.4), 0xd89a7a, V(-2.85, 0)).rotation.z = .8;
    tup("Dış kulak yolu", [V(-2.7, -.1), V(-1.8, .05), V(-.9, 0)], .24, 0xc8866a);
    organ("Kulak zarı (timpan)", 0xf0d8c0, -.85, 0, .06, .4, .4);
    tup("Çekiç (malleus)", [V(-.78, -.1), V(-.55, .3), V(-.42, .52)], .075, 0xf0e6cc); organ("Örs (incus)", 0xe0d0a8, -.2, .48, .2, .16); tup("Örs (incus)", [V(-.15, .45), V(.08, .05)], .06, 0xe0d0a8);
    ek("Üzengi (stapes)", new THREE.TorusGeometry(.14, .045, 10, 24), 0xcdb98a, V(.24, .02));
    tup("Östaki borusu", [V(-.3, -.35), V(.4, -1.1), V(1.4, -1.7)], .14, 0xb87060);
    for (let i = 0; i < 3; i++) { const h = ek("Yarım daire kanalları (denge)", new THREE.TorusGeometry(.52, .08, 12, 40, 4.6), 0x7a8ac8, V(.75, .55)); h.rotation.set(i === 1 ? 1.4 : 0, i === 2 ? 1.4 : 0, -.7); }
    organ("Vestibül", 0x8a9ad0, .65, 0, .32, .3);
    tup("Salyangoz (koklea)", Array.from({ length: 60 }, (_, i) => { const a = i * .28, r = .62 * (1 - i / 75); return V(1.4 + Math.cos(a + 2.6) * r, -.25 + Math.sin(a + 2.6) * r, i * .005); }), .11, 0x5aa89a);
    tup("İşitme siniri", [V(1.4, -.25), V(2.2, 0), V(3, .1)], .13, 0xe8c840);
    return g;
  },
  "deri-katman"(mat) {
    const { g, ek, tup, organ } = hayvan(mat);
    const kat = (ad: string, renk: number, y: number, h: number) => ek(ad, new THREE.BoxGeometry(5, h, 1.6), renk, V(0, y, -.9));
    kat("Epidermis (üst deri)", 0xd89a78, 1.45, .4); kat("Dermis (alt deri)", 0xeab8a8, .35, 1.8); kat("Hipodermis (deri altı)", 0xf0d890, -1.25, 1.4);
    for (let i = 0; i < 40; i++) organ("Yağ hücreleri", 0xf6e4a0, -2.3 + (i % 10) * .5 + (i % 3) * .08, -.75 - Math.floor(i / 10) * .33, .22, .19, .15, -.08);
    for (const x of [-1.5, 1.1]) { tup("Kıl", [V(x, -.35, .05), V(x + .25, .9, .05), V(x + .6, 2.6, .05)], .045, 0x4a3020); organ("Kıl kökü (folikül)", 0xa86a50, x, -.35, .14, .2); organ("Yağ bezi", 0xe8c860, x + .38, .55, .2, .27); }
    tup("Ter bezi", [...Array.from({ length: 24 }, (_, i) => V(-.2 + Math.sin(i * 1.9) * .27, -.25 + Math.cos(i * 1.4) * .22, .08)), V(-.1, .5, .08), V(.15, 1, .08), V(0, 1.68, .08)], .045, 0x5aa0c8);
    for (const [ad, renk, y] of [["Atardamar", 0xc0392b, -.52], ["Toplardamar", 0x3f62b0, -.72]] as const) { tup(ad, [V(-2.5, y, .1), V(-.8, y + .12, .1), V(1, y - .08, .1), V(2.5, y, .1)], .075, renk); for (const x of [-2, .5, 2]) tup(ad, [V(x, y, .1), V(x + .12, .4, .1), V(x, 1.15, .1)], .028, renk); }
    tup("Sinir", [V(2.5, -.3, .1), V(2, .2, .1), V(1.9, 1.1, .1)], .045, 0xe8d030); organ("Duyu alıcısı", 0xe8d030, 1.9, 1.15, .1, .16);
    return g;
  },
  orumcek(mat) {
    const { g, tup, kabuk, organ, uzuv } = hayvan(mat);
    kabuk("Sefalotoraks (baş-göğüs)", [[-1.6, 0, .15], [-.9, .1, .55, .75], [.1, 0, .15]], 0x8a6040, .45);
    kabuk("Karın (opistozoma)", [[0, 0, .12], [.9, .25, .8, .85], [1.9, .2, .65, .7], [2.5, .05, .08]], 0x6a4430, .4);
    for (const z of [1, -1]) [[-1.2, -1.2], [-.85, -.45], [-.5, .45], [-.15, 1.2]].forEach(([x, d]) => uzuv("Bacak (dört çift)", [[x, 0, .14, .14, .5 * z], [x + d * .6, .75, .1, .1, 1.35 * z], [x + d, -.25, .07, .07, 2 * z], [x + d * 1.25, -1.05, .025, .025, 2.4 * z]], 0x5a3a28));
    for (const z of [.22, -.22]) { uzuv("Keliser (zehir dişi)", [[-1.5, 0, .14, .14, z], [-1.8, -.2, .1, .1, z], [-1.78, -.55, .01, .01, z]], 0x2a1a12); uzuv("Pedipalp", [[-1.35, -.05, .09, .09, z * 1.8], [-1.9, .1, .07, .07, z * 2.4], [-2.2, -.35, .05, .05, z * 2.5]], 0x7a5038); }
    for (let i = 0; i < 8; i++) organ("Gözler", 0x101010, -1.45 + (i % 2) * .16, .33 + (i % 2) * .15, .065, .065, .065, (Math.floor(i / 2) - 1.5) * .17);
    organ("Beyin", 0xe8b8c0, -.95, .12, .28, .17); organ("Zehir bezi", 0x6ac06a, -1.35, .05, .22, .1);
    tup("Kalp (sırt damarı)", [V(.4, .75), V(1.2, .85), V(2, .6)], .07, 0xc83a3a); organ("Kitap akciğeri", 0x8ac8e0, .65, -.25, .3, .14); organ("İpek bezleri", 0xe8e0c0, 2, -.05, .32, .18);
    tup("İpek ipliği", [V(2.45, -.05), V(3.2, -.5), V(3.8, -1.3)], .012, 0xf4f4f4);
    return g;
  },
  kelebek(mat) {
    const { g, ek, tup, kabuk, organ } = hayvan(mat);
    kabuk("Gövde", [[0, 1.2, .1], [0, .85, .28], [0, .5, .15], [0, .15, .3], [0, -.5, .24], [0, -1.6, .04]], 0x3a2a22, .95);
    for (const s of [1, -1]) {
      const kanat = (ad: string, renk: number, n: number[], z: number) => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(s * n[0], n[1], s * n[2], n[3], s * n[4], n[5]); sh.bezierCurveTo(s * n[6], n[7], s * .4, -.1, 0, 0); ek(ad, new THREE.ShapeGeometry(sh, 40), renk, V(s * .15, .4, z)); for (const t of [.35, .65, .92]) tup("Kanat damarları", [V(s * .15, .4, z + .02), V(s * (.15 + n[4] * t), .4 + n[5] * t, z + .02)], .018, 0x2a1a10); };
      kanat("Ön kanat", 0xe8862a, [.6, 1.6, 2.6, 2.4, 3, 1.5, 3, .2], 0); kanat("Arka kanat", 0xe8b030, [1.8, -.1, 2.8, -1.1, 1.8, -2, .6, -2.4], -.05);
      for (const [x, y] of [[2.3, 1.75], [1.65, -1.45]]) organ("Göz lekesi", 0x2a1a50, s * x, y, .18, .18, .03, .05);
      organ("Bileşik göz", 0x101014, s * .2, 1.15, .13, .15); tup("Anten", [V(s * .12, 1.35), V(s * .6, 2.1), V(s * 1, 2.5)], .022, 0x2a1a10); organ("Anten", 0x2a1a10, s * 1, 2.5, .07, .11);
    }
    tup("Hortum (probosis)", Array.from({ length: 24 }, (_, i) => { const a = i * .35, r = .25 * (1 - i / 30); return V(0, 1.45 - Math.cos(a) * r, .2 + Math.sin(a) * r); }), .022, 0x6a4a30);
    return g;
  },
  ahtapot(mat) {
    const { g, kabuk, organ, uzuv, goz } = hayvan(mat);
    kabuk("Manto", [[0, .3, .5], [.2, 1.2, 1], [.7, 2.1, .85], [1, 2.7, .1]], 0xc8604a, .38);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + .4, p = (r: number, y: number, d = 0) => [Math.cos(a + d) * r, y, Math.sin(a + d) * r] as const;
      const yol = [p(.35, .25), p(1.1, -.6), p(2, -1.1, .15), p(2.6, -.8, .4), p(2.7, -.35, .6)];
      uzuv("Kol", yol.map(([x, y, z], k) => [x, y, .27 - k * .06, .27 - k * .06, z]), 0xd8705a);
      const c = new THREE.CatmullRomCurve3(yol.map((q) => V(...q)));
      for (let k = 1; k < 12; k++) { const q = c.getPointAt(k / 13), s = .085 - k * .005; organ("Vantuzlar", 0xf4c8b8, q.x, q.y - .22 + k * .015, s, s * .5, s, q.z); }
    }
    goz(-.1, .55, .55, .19); organ("Beyin", 0xe8b8c0, .05, .65, .3, .22);
    for (const z of [.4, -.4]) { organ("Solungaç", 0xe8a0b0, .45, 1.2, .18, .45, .1, z); organ("Solungaç kalbi", 0x9a2a4a, .6, .85, .14, .14, .14, z); }
    organ("Sistemik kalp", 0xc83a3a, .45, .95, .2, .2); organ("Mide", 0xd89a5a, .6, 1.6, .35, .3); organ("Mürekkep kesesi", 0x24182a, .15, 1.75, .22, .35);
    return g;
  },
} as typeof organel3b);
Object.assign(bilgiler, {
  "S-tabaka (dış protein kılıf)": "Birçok arkede hücreyi saran protein tabakasıdır; arke duvarında peptidoglikan yoktur.", "Arkellum (arke kamçısı)": "Hareket sağlar; bakteri kamçısından yapıca farklıdır.",
  "Çenek (kotiledon)": "Embriyoya besin sağlar.", "Trake elemanı (ölü hücre)": "Olgunlaşınca ölür ve boru gibi su taşır.", "Kalburlu boru elemanı": "Çekirdeksiz canlı hücredir; şeker taşır.", "Arkadaş hücresi": "Kalburlu borunun metabolik işlerini destekler.",
  "Salyangoz (koklea)": "Ses titreşimlerini sinir sinyaline çevirir.", "Östaki borusu": "Orta kulak basıncını dengeler.", "Epidermis (üst deri)": "Koruyucu dış katmandır.", "Dermis (alt deri)": "Damar, sinir ve bezleri taşır.",
  "Kitap akciğeri": "Yaprak gibi katmanlı solunum organıdır.", "Hortum (probosis)": "Nektar emmeye yarar.", "Solungaç kalbi": "Kanı solungaçtan geçirir.", "Mürekkep kesesi": "Kaçarken mürekkep püskürtmeye yarar.",
});
