import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export function kur(kutu: HTMLElement) {
  const cizer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  cizer.setPixelRatio(Math.min(devicePixelRatio, 2));
  cizer.toneMapping = THREE.ACESFilmicToneMapping;
  Object.assign(cizer.domElement.style, { position: "absolute", inset: "0", width: "100%", height: "100%" });
  cizer.domElement.setAttribute("aria-label", "Kesit görünümlü hayvan hücresi modeli");
  kutu.replaceChildren(cizer.domElement);

  const sahne = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(35, 1, 0.1, 50), hucre = new THREE.Group();
  sahne.add(hucre, new THREE.HemisphereLight(0xcfe8ff, 0x101830, 1.4));
  const isik = (renk: number, guc: number, x: number, y: number, z: number) => { const l = new THREE.DirectionalLight(renk, guc); l.position.set(x, y, z); sahne.add(l); };
  isik(0xffffff, 2.2, 3, 4, 6); isik(0x8b6cff, 2, -5, -2, 1);

  const mad = (color: number, opacity = 1) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.35, clearcoat: 0.6, transparent: opacity < 1, opacity, side: THREE.DoubleSide, depthWrite: opacity === 1 });
  const ekle = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, ust: THREE.Object3D = hucre) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); ust.add(o); return o; };
  const kure = (r: number) => new THREE.SphereGeometry(r, 32, 24);
  const yarim = (r: number) => new THREE.SphereGeometry(r, 64, 40, Math.PI, Math.PI);
  const yay = (r: number, t: number, a: number) => new THREE.TorusGeometry(r, t, 10, 64, a);

  // Hücre zarı ve sitoplazma (ön yarı kesilmiş)
  ekle(yarim(2.3), mad(0x1f7f8c, 0.55));
  ekle(new THREE.CircleGeometry(2.3, 72), mad(0x2aa79b, 0.14), 0, 0, -0.35);
  ekle(yay(2.3, 0.055, Math.PI * 2), mad(0x5ee0c8));
  // Çekirdek ve çekirdekçik
  const cek = new THREE.Group(); cek.position.set(-0.15, -0.05, 0); hucre.add(cek);
  ekle(yarim(0.82), mad(0x5b3fb0), 0, 0, 0, cek);
  ekle(new THREE.CircleGeometry(0.8, 48), mad(0x7a5fd0), 0, 0, -0.06, cek);
  ekle(yay(0.82, 0.04, Math.PI * 2), mad(0xc9b8ff), 0, 0, 0, cek);
  ekle(kure(0.27), mad(0x32206e), 0.2, 0.15, 0, cek);
  // Granüllü ER ve ribozomlar
  const nokta = kure(0.028), ribo = mad(0xd8f3ff);
  [1.02, 1.17, 1.32].forEach((r, i) => {
    const bas = 2.2 + i * 0.25, boy = 2.5 - i * 0.3;
    ekle(yay(r, 0.05, boy), mad(0x4f9fe0), -0.15, -0.05, 0).rotation.z = bas;
    for (let a = bas; a < bas + boy; a += 0.17) ekle(nokta, ribo, -0.15 + Math.cos(a) * r, -0.05 + Math.sin(a) * r, 0.07);
  });
  // Mitokondriler: dış zar ve krista kıvrımları
  [[-1.3, 1.15, 0.7], [1.35, -1.05, 0.5], [-0.55, -1.7, -0.15]].forEach(([x, y, d]) => {
    const g = new THREE.Group(); g.position.set(x, y, 0.05); g.rotation.z = d; hucre.add(g);
    const dis = ekle(new THREE.CapsuleGeometry(0.23, 0.45, 8, 24), mad(0xc8623f, 0.7), 0, 0, 0, g); dis.rotation.z = Math.PI / 2; dis.scale.z = 0.6;
    const yol = new THREE.CatmullRomCurve3(Array.from({ length: 11 }, (_, i) => new THREE.Vector3(-0.35 + i * 0.07, i % 2 ? 0.14 : -0.14, 0.14)));
    ekle(new THREE.TubeGeometry(yol, 80, 0.025, 8), mad(0xffc09a), 0, 0, 0, g);
  });
  // Golgi aygıtı ve kesecikleri
  for (let i = 0; i < 5; i++) { const o = ekle(yay(0.4 + i * 0.13, 0.05, 1.5), mad(0xe7c46a), 0.55, 0.45, 0.05); o.rotation.z = 0.05; }
  [[1.62, 1.12, 0.09], [0.95, 1.55, 0.07], [1.8, 0.75, 0.06]].forEach(([x, y, r]) => ekle(kure(r), mad(0xf2d98c), x, y, 0.05));
  // Lizozomlar ve sentriyoller
  [[-1.75, -0.35, 0.17], [0.55, -1.55, 0.13], [1.8, 0.05, 0.11]].forEach(([x, y, r]) => ekle(kure(r), mad(0x5ee0a0), x, y, 0));
  const sil = new THREE.CylinderGeometry(0.08, 0.08, 0.34, 9);
  ekle(sil, mad(0xf08fb0), 0.95, -0.35, 0.1).rotation.z = 0.4; ekle(sil, mad(0xf08fb0), 1.16, -0.53, 0.1).rotation.z = -1.17;
  // Çevredeki moleküler parçacıklar
  const p = new Float32Array(420).map(() => (Math.random() - 0.5) * 7);
  const toz = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(p, 3)), new THREE.PointsMaterial({ color: 0x8fdccf, size: 0.025, transparent: true, opacity: 0.6 }));
  sahne.add(toz);

  // Işık yansımaları için stüdyo ortamı ve yüzey dokusu
  sahne.environment = new THREE.PMREMGenerator(cizer).fromScene(new RoomEnvironment(), 0.04).texture;
  sahne.environmentIntensity = 0.45;
  const tuval = document.createElement("canvas"); tuval.width = tuval.height = 256;
  const k = tuval.getContext("2d")!; k.fillStyle = "#777"; k.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) { k.fillStyle = `hsl(0 0% ${30 + Math.random() * 55}%)`; k.beginPath(); k.arc(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 3, 0, 7); k.fill(); }
  const kabarti = new THREE.CanvasTexture(tuval); kabarti.wrapS = kabarti.wrapT = THREE.RepeatWrapping; kabarti.repeat.set(3, 2);
  hucre.traverse((o) => { if (o instanceof THREE.Mesh) { const m = o.material as THREE.MeshPhysicalMaterial; m.bumpMap = kabarti; m.bumpScale = 1.6; } });
  const serp = (adet: number, r: number, renk: number, yer: (i: number) => [number, number, number], ust: THREE.Object3D = hucre) => {
    const m = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 10, 8), mad(renk), adet), n = new THREE.Object3D();
    for (let i = 0; i < adet; i++) { n.position.set(...yer(i)); n.updateMatrix(); m.setMatrixAt(i, n.matrix); }
    ust.add(m);
  };
  // Zar: kesit kenarında iki sıra fosfolipit başı, dış yüzeyde protein kabartıları
  [2.23, 2.37].forEach((r) => serp(190, 0.036, 0x9ff5e2, (i) => [Math.cos(i / 30.24) * r, Math.sin(i / 30.24) * r, 0.02]));
  const kubbe = (r: number): [number, number, number] => { const z = -Math.random(), a = Math.random() * 6.283, s = Math.sqrt(1 - z * z) * r; return [Math.cos(a) * s, Math.sin(a) * s, z * r]; };
  serp(700, 0.028, 0x3fb8ae, () => kubbe(2.27));
  // Sitoplazma: serbest ribozomlar ve kesecikler; çekirdek porları
  const rast = (): [number, number, number] => { const a = Math.random() * 6.283, r = 1.4 + Math.random() * 0.7; return [Math.cos(a) * r, Math.sin(a) * r, -0.3 + Math.random() * 0.45]; };
  serp(260, 0.018, 0xbfe9ff, rast); serp(34, 0.05, 0x7fd6c4, rast);
  serp(80, 0.035, 0xe0d4ff, () => kubbe(0.83), cek);
  // Hücre iskeleti iplikleri
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * 6.283, q = (r: number, b: number) => new THREE.Vector3(Math.cos(a + b) * r, Math.sin(a + b) * r, -0.3 - Math.random() * 0.3);
    ekle(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([q(0.85, 0), q(1.5, 0.25), q(2.2, 0.1)]), 40, 0.008, 6), mad(0x86c9e8, 0.45));
  }
  const az = matchMedia("(prefers-reduced-motion: reduce)");
  let hx = 0, hy = 0, sx = 0, sy = 0, sur: number | null = null, gorunur = false, kare = 0;
  function ciz(t = 0) {
    const oynat = !az.matches;
    hucre.rotation.y += (sx + hx + (oynat ? Math.sin(t / 3000) * 0.08 : 0) - hucre.rotation.y) * (oynat ? 0.06 : 1);
    hucre.rotation.x += (sy + hy - hucre.rotation.x) * (oynat ? 0.06 : 1);
    if (oynat) toz.rotation.y = t / 30000;
    cizer.render(sahne, kamera);
    if (oynat && gorunur) kare = requestAnimationFrame(ciz);
  }
  const yenile = () => { cancelAnimationFrame(kare); if (gorunur) kare = requestAnimationFrame(ciz); };
  new ResizeObserver(() => {
    const g = kutu.clientWidth, y = kutu.clientHeight;
    if (!g || !y) return;
    cizer.setSize(g, y, false); kamera.aspect = g / y; kamera.position.z = 8.2 / Math.min(1, g / y); kamera.updateProjectionMatrix(); yenile();
  }).observe(kutu);
  new IntersectionObserver(([e]) => { gorunur = e.isIntersecting; yenile(); }).observe(kutu);
  kutu.addEventListener("pointerdown", (e) => { if (e.target === cizer.domElement) sur = e.clientX; });
  addEventListener("pointerup", () => (sur = null));
  kutu.addEventListener("pointermove", (e) => {
    const r = kutu.getBoundingClientRect();
    if (sur !== null) { sx = Math.max(-0.7, Math.min(0.7, sx + (e.clientX - sur) * 0.006)); sur = e.clientX; }
    else if (!az.matches) { hx = ((e.clientX - r.left) / r.width - 0.5) * 0.2; hy = ((e.clientY - r.top) / r.height - 0.5) * 0.15; }
    if (az.matches) yenile();
  });
  az.addEventListener("change", yenile);
}
