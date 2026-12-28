import * as T from "three";
import veri from "../data/kita.json";
const AD = ["Afrika", "Güney Amerika", "Kuzey Amerika", "Avrupa", "Asya", "Hindistan", "Avustralya", "Antarktika"];
const RENK = [0xc9a25a, 0x6fae58, 0xb8835a, 0x8a9cc8, 0x9aa860, 0xe07a5a, 0xd8b04a, 0xe4eef2];
const kutu = document.getElementById("dunya")!;
const cizer = new T.WebGLRenderer({ antialias: true, alpha: true });
cizer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
kutu.appendChild(cizer.domElement);
const sahne = new T.Scene(), kamera = new T.PerspectiveCamera(35, 1, 0.1, 50), kure = new T.Group();
const gunes = new T.DirectionalLight(0xfff2dd, 2.4);
gunes.position.set(-3, 2, 4);
sahne.add(kure, gunes, new T.HemisphereLight(0xbcd8ff, 0x101828, 0.9));

const nokta = (lon: number, lat: number, r = 1) => {
  const a = T.MathUtils.degToRad(lat), o = T.MathUtils.degToRad(lon);
  return new T.Vector3(Math.cos(a) * Math.cos(o) * r, Math.sin(a) * r, -Math.cos(a) * Math.sin(o) * r);
};
// gürültülü yüzey dokusu
function doku(alt: string, lekeler: string[], adet: number) {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 512;
  const k = c.getContext("2d")!;
  k.fillStyle = alt; k.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < adet; i++) {
    const x = (i * 389.7) % 1024, y = (i * 211.3 + (i % 7) * 31) % 512, r = 6 + ((i * 53) % 46);
    const g = k.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, lekeler[i % lekeler.length]); g.addColorStop(1, "transparent");
    k.fillStyle = g; k.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
const top = (r: number, m: T.Material) => { const o = new T.Mesh(new T.SphereGeometry(r, 96, 64), m); kure.add(o); return o; };
top(0.995, new T.MeshBasicMaterial({ map: doku("#1a0603", ["#ff7a1f88", "#ffcf5a66", "#3a0f05"], 900) }));
const okyanus = new T.MeshStandardMaterial({ map: doku("#0e3a62", ["#145a86aa", "#0a2c4caa", "#1b6d8c66"], 500), roughness: 0.45, metalness: 0.15, transparent: true });
top(1, okyanus);
const hava = new T.ShaderMaterial({
  uniforms: { renk: { value: new T.Color() } }, transparent: true, side: T.BackSide, blending: T.AdditiveBlending, depthWrite: false,
  vertexShader: "varying vec3 n; void main(){ n = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
  fragmentShader: "uniform vec3 renk; varying vec3 n; void main(){ float s = pow(clamp(-n.z*2.2,0.0,1.0),2.0); gl_FragColor = vec4(renk, s); }",
});
sahne.add(new T.Mesh(new T.SphereGeometry(1.12, 64, 48), hava));

// Kıta parçaları: bugünkü şekil bir kez kurulur, levha dönüşüyle taşınır
const kitalar = new T.Group();
kure.add(kitalar);
const parcalar = veri.l.map((l, i) => {
  let halka = l.r.map(([x, y]) => new T.Vector2(x, y));
  const uclar = T.ShapeUtils.triangulateShape(halka, []).map((u) => u.map((j) => halka[j]));
  const poz: number[] = [], r = 1.006 + (i % 9) * 0.0002;
  const bol = (a: T.Vector2, b: T.Vector2, c: T.Vector2, d: number) => {
    const s = [a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)], en = Math.max(...s);
    if (en > 6 && d < 8) {
      const [p, q, z] = s[0] === en ? [a, b, c] : s[1] === en ? [b, c, a] : [c, a, b], orta = p.clone().add(q).multiplyScalar(0.5);
      bol(p, orta, z, d + 1); bol(orta, q, z, d + 1);
    } else for (const p of [a, b, c]) poz.push(...nokta(p.x, p.y, r).toArray());
  };
  uclar.forEach(([a, b, c]) => bol(a, b, c, 0));
  const g = new T.BufferGeometry().setAttribute("position", new T.Float32BufferAttribute(poz, 3));
  const n = g.attributes.position.clone();
  g.setAttribute("normal", n);
  const o = new T.Mesh(g, new T.MeshStandardMaterial({ color: RENK[l.c], roughness: 0.9, side: T.DoubleSide }));
  const kiyi = new T.LineLoop(new T.BufferGeometry().setFromPoints(l.r.map(([x, y]) => nokta(x, y, r + 0.001))), new T.LineBasicMaterial({ color: 0x1c2a22 }));
  o.add(kiyi);
  kitalar.add(o);
  return { o, l };
});
const etiketler = AD.map((ad, c) => {
  const k = document.createElement("canvas"); k.width = 256; k.height = 48;
  const x = k.getContext("2d")!;
  x.font = "600 28px Inter, sans-serif"; x.textAlign = "center"; x.lineWidth = 5; x.strokeStyle = "#06101c"; x.fillStyle = "#fff";
  x.strokeText(ad, 128, 34); x.fillText(ad, 128, 34);
  const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(k), depthTest: false }));
  s.scale.set(0.42, 0.08, 1);
  kitalar.add(s);
  const en = parcalar.filter((p) => p.l.c === c).sort((a, b) => b.l.r.length - a.l.r.length)[0];
  const merkez = en.l.r.reduce((t, [a, b]) => t.add(nokta(a, b)), new T.Vector3()).normalize().multiplyScalar(1.05);
  return { s, pid: en.l.p, merkez };
});
const dq = veri.q as Record<string, number[][]>;
const qa = new T.Quaternion(), qb = new T.Quaternion();
function donus(pid: number, yas: number) {
  const f = Math.min(yas, 750) / 10, i = Math.min(Math.floor(f), 74), d = dq[pid];
  return qa.fromArray(d[i]).slerp(qb.fromArray(d[i + 1]), f - i);
}

const yazi = document.getElementById("yas")!, not = document.getElementById("not")!;
const kaydir = document.getElementById("kaydir") as HTMLInputElement, dugme = document.getElementById("oynat")!;
const bolumler = [...document.querySelectorAll<HTMLElement>("section[data-bas]")];
let hedef = 4540, yas = 4540, elle: number | null = null, oynuyor = false;
function kaydirmadan() {
  const orta = innerHeight * 0.6;
  hedef = 4540;
  for (const b of bolumler) {
    const r = b.getBoundingClientRect();
    if (r.top > orta) break;
    hedef = T.MathUtils.lerp(+b.dataset.bas!, +b.dataset.bit!, T.MathUtils.clamp((orta - r.top) / r.height, 0, 1));
  }
}
addEventListener("scroll", () => { elle = null; oynuyor = false; kaydirmadan(); }, { passive: true });
kaydir.addEventListener("input", () => { oynuyor = false; elle = 750 - +kaydir.value; });
dugme.addEventListener("click", () => { oynuyor = !oynuyor; if (oynuyor) { elle = 750; yas = 750; } });
(document.getElementById("atla") as HTMLSelectElement).addEventListener("change", (e) => document.getElementById((e.target as HTMLSelectElement).value)!.scrollIntoView({ behavior: "smooth" }));

let sur = false, sonX = 0, sonY = 0, ry = -1.9, rx = 0.15;
kutu.addEventListener("pointerdown", (e) => { sur = true; sonX = e.clientX; sonY = e.clientY; });
addEventListener("pointerup", () => (sur = false));
addEventListener("pointermove", (e) => { if (!sur) return; ry += (e.clientX - sonX) * 0.006; rx = T.MathUtils.clamp(rx + (e.clientY - sonY) * 0.004, -1.2, 1.2); sonX = e.clientX; sonY = e.clientY; });
new ResizeObserver(() => { cizer.setSize(kutu.clientWidth, kutu.clientHeight); kamera.aspect = kutu.clientWidth / kutu.clientHeight; kamera.position.z = Math.max(4.2, 3.6 / kamera.aspect); kamera.updateProjectionMatrix(); }).observe(kutu);

const sakin = matchMedia("(prefers-reduced-motion: reduce)").matches;
let once = 0;
cizer.setAnimationLoop((ms) => {
  const fark = Math.min(0.05, (ms - once) / 1000);
  once = ms;
  if (oynuyor) { elle = Math.max(0, elle! - fark * 30); if (!elle) oynuyor = false; }
  dugme.textContent = oynuyor ? "⏸ Durdur" : "▶ Kıtaların hareketini oynat";
  const h = elle ?? hedef;
  yas = sakin || oynuyor ? h : T.MathUtils.lerp(yas, h, 0.07);
  if (!oynuyor) kaydir.value = String(750 - Math.min(750, yas));
  yazi.textContent = yas < 0.5 ? "Günümüz" : yas >= 1000 ? `${(yas / 1000).toLocaleString("tr", { maximumFractionDigits: 2 })} milyar yıl önce` : `${Math.round(yas)} milyon yıl önce`;
  not.textContent = yas > 4400 ? "Temsili: erimiş yüzey" : yas > 750 ? "Temsili okyanus: bu kadar eski kıta konumları gösterilmiyor" : yas > 540 ? "Kıta konumları belirsizliği yüksek" : yas > 300 && yas < 345 ? "Pangea bir araya geliyor" : yas <= 300 && yas > 195 ? "Pangea" : yas <= 195 && yas > 60 ? "Pangea parçalanıyor" : yas <= 60 && yas > 35 ? "Hindistan Asya’ya yaklaşıp çarpışıyor" : "";
  okyanus.opacity = T.MathUtils.clamp((4480 - yas) / 250, 0, 1);
  kitalar.visible = yas <= 760;
  parcalar.forEach(({ o, l }) => { o.quaternion.copy(donus(l.p, yas)); o.visible = yas <= l.b; });
  etiketler.forEach(({ s, pid, merkez }) => {
    s.position.copy(merkez).applyQuaternion(donus(pid, yas));
    s.visible = s.position.clone().applyQuaternion(kure.quaternion).z > 0.55;
  });
  // atmosfer: erken kızıl, metanlı turuncu, oksijenden sonra mavi
  hava.uniforms.renk.value.set(yas > 4000 ? 0xff6a2a : yas > 2400 ? 0xd9a05a : 0x4aa8ff);
  if (!sur && !sakin) ry += fark * 0.03;
  kure.rotation.set(rx, ry, 0);
  cizer.render(sahne, kamera);
});
kaydirmadan();
