// Bakteri hücresinin kesitli 3B modeli
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { yakinBak } from "./yakin-bak";
import { proteinGeo } from "./anim-arac";

export function kur(kutu: HTMLElement) {
  const bolum = kutu.closest("#bakteri")!;
  const tuval = kutu.querySelector("canvas")!;
  const cizer = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, alpha: true });
  cizer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  cizer.toneMapping = THREE.ACESFilmicToneMapping;
  cizer.localClippingEnabled = true;
  const sahne = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(38, 1, .1, 60);
  kamera.position.set(0, .8, 11);
  sahne.environment = new THREE.PMREMGenerator(cizer).fromScene(new RoomEnvironment(), .04).texture;
  sahne.environmentIntensity = .45;
  const isik = new THREE.DirectionalLight(0xffffff, 1.8); isik.position.set(3, 5, 6);
  sahne.add(isik, new THREE.HemisphereLight(0xdcefff, 0x14202e, .8));
  const kontrol = new OrbitControls(kamera, tuval);
  kontrol.enableZoom = false; kontrol.enablePan = false; kontrol.enableDamping = true;
  const model = new THREE.Group(); model.position.x = -1.05; sahne.add(model);

  const kesit = [new THREE.Plane(new THREE.Vector3(0, 0, -1), .05)];
  const mal = (color: number, kes = false, opacity = 1) => new THREE.MeshPhysicalMaterial({ color, roughness: .35, clearcoat: .6, side: THREE.DoubleSide, clippingPlanes: kes ? kesit : null, transparent: opacity < 1, opacity, depthWrite: opacity === 1 });
  const parcalar: Record<string, THREE.Group> = {};
  const grup = (id: string) => (parcalar[id] ??= model.add(new THREE.Group()).children.at(-1) as THREE.Group);
  const koy = (id: string, g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.userData.id = id; grup(id).add(o); return o; };
  const boru = (id: string, n: THREE.Vector3[], r: number, m: THREE.Material, kapali = false) => koy(id, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(n, kapali), n.length * 6, r, 8, kapali), m);
  const V = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);

  // Zarf katmanları: her biri arka yarısı kalan kapsül biçimli kabuk + kesit kenarı
  for (const [id, r, renk, op] of [["kapsul", 1.85, 0x4dd0e1, .28], ["duvar", 1.6, 0xffb74d, 1], ["zar", 1.42, 0x64b5f6, 1]] as const) {
    koy(id, new THREE.CapsuleGeometry(r, 3.6, 24, 64), mal(renk, true, op)).rotation.z = Math.PI / 2;
    const yol: THREE.Vector3[] = [];
    for (let i = 0; i <= 80; i++) { const a = (i / 80) * Math.PI * 2; yol.push(V(Math.cos(a) * r + (Math.cos(a) > 0 ? 1.8 : -1.8), Math.sin(a) * r)); }
    boru(id, yol, id === "kapsul" ? .045 : .085, mal(renk), true);
  }
  const rast = (i: number, k: number) => (Math.sin(i * k) * 43758.5453) % 1;
  // kapsül biçimli yüzeyin arka yarısında eşit aralıklı noktalar
  const yuzey = (i: number, n: number, r: number) => {
    const u = (i + .5) / n, x = -1.8 - r + u * (3.6 + 2 * r), a = Math.PI + ((i * .618034) % 1) * Math.PI;
    const uc = Math.max(0, Math.abs(x) - 1.8), h = Math.sqrt(Math.max(0, r * r - uc * uc));
    return V(x, Math.cos(a) * h, Math.sin(a) * h);
  };
  const serp = (id: string, geo: THREE.BufferGeometry, m: THREE.Material, n: number, r: number, olcek: number, don = false) => {
    const im = new THREE.InstancedMesh(geo, m, n), o = new THREE.Object3D();
    for (let i = 0; i < n; i++) { o.position.copy(yuzey(i, n, r)); o.scale.setScalar(olcek); if (don) o.rotation.set(rast(i, 12.9), rast(i, 78.2), rast(i, 37.7)); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
    im.userData.id = id; grup(id).add(im);
  };
  const tane = new THREE.IcosahedronGeometry(1, 1);
  serp("zar", tane, mal(0x8ec5f4, true), 2600, 1.43, .048);
  serp("duvar", new THREE.TorusGeometry(1, .22, 4, 6), mal(0xf0c27a, true), 900, 1.62, .1, true);
  serp("kapsul", new THREE.CylinderGeometry(.12, .02, 2.6, 4), mal(0x80deea, true, .5), 1400, 1.86, .09, true);
  for (let i = 0; i < 46; i++) { const q = yuzey(i, 46, 1.42); koy("zar", proteinGeo(i), mal(0x4f7fc0, true), q.x, q.y, q.z).scale.setScalar(.1); }
  koy("sitoplazma", new THREE.CapsuleGeometry(1.33, 3.6, 16, 48), mal(0x1f4e5f, true)).rotation.z = Math.PI / 2;

  // Nükleoid: kıvrılmış halkasal DNA
  const eksen = new THREE.CatmullRomCurve3(Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * Math.PI * 2; return V(Math.cos(a) * (1.3 + .38 * Math.sin(a * 7)) - .3, Math.sin(a) * (.55 + .27 * Math.cos(a * 11)), .2 + .25 * Math.sin(a * 13)); }), true);
  const catilar = eksen.computeFrenetFrames(900, true);
  for (const [faz, renk] of [[0, 0xff80ab], [Math.PI, 0x80d8ff]]) {
    const yol = Array.from({ length: 900 }, (_, i) => { const q = eksen.getPointAt(i / 900), a = i * .55 + faz; return q.addScaledVector(catilar.normals[i], Math.cos(a) * .065).addScaledVector(catilar.binormals[i], Math.sin(a) * .065); });
    koy("nukleoid", new THREE.TubeGeometry(new THREE.CatmullRomCurve3(yol, true), 1800, .022, 6, true), mal(renk));
  }
  for (const [x, y] of [[1.7, -.6], [-2.1, .55]]) koy("plazmit", new THREE.TorusGeometry(.26, .06, 12, 40), mal(0xffeb3b), x, y, .25);
  const buyukB = proteinGeo(2), kucukB = proteinGeo(7), mb = mal(0x9c89d9), mk = mal(0xd9a066);
  for (let i = 0; i < 80; i++) {
    const x = ((i * .618) % 1) * 5.6 - 2.8, y = ((i * .414) % 1) * 2.3 - 1.15;
    if (Math.abs(x + .3) < 1.7 && Math.abs(y) < .75) continue;
    const z = .08 + (i % 3) * .1;
    koy("ribozom", buyukB, mb, x, y, z).scale.set(.11, .095, .09);
    koy("ribozom", kucukB, mk, x + .04, y - .1, z).scale.set(.095, .055, .07);
  }
  // sitoplazmadaki protein yoğunluğu: sabit, mat ve küçük tanecikler
  const ince = new THREE.InstancedMesh(tane, mal(0x4e8a96, true), 1400), o = new THREE.Object3D();
  for (let i = 0; i < 1400; i++) { o.position.set(rast(i, 12.99) * 3, rast(i, 78.23) * 1.2, -.5 + rast(i, 39.43) * .4); o.scale.set(.045, .03, .035); o.rotation.set(i, i * 2, i * 3); o.updateMatrix(); ince.setMatrixAt(i, o.matrix); }
  ince.userData.id = "sitoplazma"; grup("sitoplazma").add(ince);
  const kamci = Array.from({ length: 60 }, (_, i) => { const u = i / 59 * 3.2; return V(3.6 + u, Math.sin(u * 4) * Math.min(.4, u * .5), Math.cos(u * 4) * Math.min(.4, u * .5)); });
  const pervane = boru("kamci", kamci, .085, mal(0xd98c6a));
  for (const [x, r] of [[3.18, .2], [3.36, .27], [3.55, .2]]) koy("kamci", new THREE.CylinderGeometry(r, r, .09, 24), mal(0x8d6e9f), x, 0, 0).rotation.z = Math.PI / 2;
  for (let i = 0; i < 26; i++) {
    const ust = i % 2 ? 1 : -1, x = -3 + (i >> 1) * .5;
    const y = Math.sqrt(1.7 ** 2 - Math.max(0, Math.abs(x) - 1.8) ** 2);
    boru("pilus", [V(x, ust * y, -.2), V(x - .08, ust * (y + .45), -.25), V(x - .2, ust * (y + .75), -.2)], .025, mal(0xcfd8dc));
  }

  for (let i = 0; i < 70; i++) { const a = i * 2.4, x = -2.6 + (i % 24) * .23; boru("fimbria", [V(x, Math.sin(a) * 1.55, Math.cos(a) * -1.5), V(x + .05, Math.sin(a) * 1.9, Math.cos(a) * -1.85)], .012, mal(0xb0bec5)); }
  if ((kutu as any).al) { cizer.forceContextLoss(); return (kutu as any).al(model, parcalar); }
  const yerler: Record<string, THREE.Vector3> = { fimbria: V(1.2, -1.95), kapsul: V(-2.6, 1.85), duvar: V(.2, 1.6), zar: V(1.9, -1.42), nukleoid: V(-.3, .5, .4), plazmit: V(1.7, -.6, .3), ribozom: V(2.6, .5, .3), kamci: V(5.3, .6), pilus: V(-2, -2.3) };
  const dugmeler = [...bolum.querySelectorAll<HTMLButtonElement>("[data-parca]")];
  const adlar = dugmeler.map((b) => { const e = document.createElement("span"); e.textContent = b.textContent; kutu.append(e); return { e, id: b.dataset.parca! }; });
  // seçilen yapıya kamerayla yaklaş, sonra aynı kutuda moleküler animasyonu aç
  const genel = kamera.position.clone(), merkez = new THREE.Vector3();
  let gecis: { p: THREE.Vector3; h: THREE.Vector3 } | null = null, kapat: (() => void) | null = null, zaman = 0;
  const don = () => { kapat = null; secili = ""; gecis = { p: genel, h: merkez }; dugmeler.forEach((d) => d.setAttribute("aria-pressed", "false")); };
  let secili = "";
  const sec = (id: string) => {
    const b = dugmeler.find((d) => d.dataset.parca === id);
    if (!b) return;
    secili = id;
    dugmeler.forEach((d) => d.setAttribute("aria-pressed", String(d === b)));
    bolum.querySelector("article h3")!.textContent = b.textContent;
    bolum.querySelector("article p")!.textContent = b.dataset.bilgi!;
    clearTimeout(zaman); kapat?.(); kapat = null;
    const h = model.localToWorld(yerler[id].clone());
    gecis = { h, p: h.clone().add(new THREE.Vector3(0, .2, 4.2)) };
    zaman = window.setTimeout(() => (kapat = yakinBak(id, true, kutu, don)), 900);
  };
  dugmeler.forEach((b) => (b.onclick = () => sec(b.dataset.parca!)));
  const isin = new THREE.Raycaster();
  let bas = [0, 0];
  tuval.onpointerdown = (o) => (bas = [o.clientX, o.clientY]);
  tuval.onpointerup = (o) => {
    if (Math.hypot(o.clientX - bas[0], o.clientY - bas[1]) > 6) return;
    const k = tuval.getBoundingClientRect();
    isin.setFromCamera(new THREE.Vector2(((o.clientX - k.left) / k.width) * 2 - 1, 1 - ((o.clientY - k.top) / k.height) * 2), kamera);
    // kesilip görünmeyen yüzeyleri ve sitoplazmayı atla
    const h = isin.intersectObject(model, true).find((i) => i.object.userData.id !== "sitoplazma" && i.object.userData.id !== "kapsul" && i.point.z <= .55);
    if (h) sec(h.object.userData.id);
  };

  const v = new THREE.Vector3();
  const dur = matchMedia("(prefers-reduced-motion: reduce)").matches;
  cizer.setAnimationLoop((ms) => {
    const t = dur ? 0 : ms / 1000;
    pervane.rotation.x = t * 5;
    parcalar.nukleoid.rotation.x = Math.sin(t * .5) * .09;
    parcalar.plazmit.children.forEach((c, i) => c.rotation.set(Math.sin(t * .7 + i) * .5, t * .4 + i, 0));
    parcalar.ribozom.children.forEach((c, i) => (c.rotation.z = Math.sin(t * 1.2 + (i >> 1)) * .25));
    parcalar.pilus.children.forEach((c, i) => (c.rotation.x = Math.sin(t * 1.6 + i * .5) * .05));
    model.rotation.z = Math.sin(t * .35) * .025; model.position.y = Math.sin(t * .6) * .07;
    const G = kutu.clientWidth, Y = kutu.clientHeight;
    if (!G) return;
    cizer.setSize(G, Y, false);
    kamera.aspect = G / Y; kamera.zoom = Math.min(1.1, G / Y / 1.6); kamera.updateProjectionMatrix();
    if (gecis) {
      kamera.position.lerp(gecis.p, .08); kontrol.target.lerp(gecis.h, .08);
      if (kamera.position.distanceTo(gecis.p) < .02) gecis = null;
    }
    kontrol.update();
    if (kapat) return; // animasyon açıkken arkadaki hücreyi çizme
    for (const [id, g] of Object.entries(parcalar)) g.scale.setScalar(id === secili && id !== "kapsul" && id !== "kamci" ? 1.04 : 1);
    cizer.render(sahne, kamera);
    for (const { e, id } of adlar) {
      e.hidden = G < 600 && id !== secili;
      v.copy(yerler[id]).applyMatrix4(model.matrixWorld).project(kamera);
      e.style.left = `${(v.x + 1) * 50}%`; e.style.top = `${(1 - v.y) * 50}%`;
    }
  });
}
