// Ortak 3B organel animasyon arayüzü, aşama geçişi ve kamera yardımcısı
import * as THREE from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type Mat = (renk: number, saydam?: number, kabarti?: number) => THREE.Material;
export type Etiket = { e: HTMLSpanElement; p: THREE.Vector3; asama?: number | number[] };
export type Asama = { baslik: string; metin: string; cam: THREE.Vector3; hedef: THREE.Vector3 };
export const V = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);

export function sahneAraci(
  kutu: HTMLElement,
  kamera: THREE.PerspectiveCamera,
  kontrol: OrbitControls,
  asamalar: Asama[],
  tick: (asama: number, dt: number, zaman: number) => void
) {
  const grup = new THREE.Group();
  const etiketler: Etiket[] = [];
  const kure = new THREE.SphereGeometry(1, 18, 12);

  const ekle = (
    parent: THREE.Object3D,
    geo: THREE.BufferGeometry,
    m: THREE.Material,
    p: [number, number, number] = [0, 0, 0],
    s: number | [number, number, number] = 1
  ) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(p[0], p[1], p[2]);
    typeof s === "number" ? o.scale.setScalar(s) : o.scale.set(s[0], s[1], s[2]);
    parent.add(o);
    return o;
  };
  const boru = (n: THREE.Vector3[], k: number, m: THREE.Material, parent: THREE.Object3D = grup) =>
    ekle(parent, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(n), n.length * 10, k, 8), m);
  const mol = (renk: number, s = .06, geo: THREE.BufferGeometry = kure) =>
    ekle(grup, geo, new THREE.MeshBasicMaterial({ color: renk }), [0, 0, 0], s);
  const etiket = (yazi: string, x: number, y: number, z: number, isMol = false, asama?: number | number[]) => {
    const e = document.createElement("span");
    e.textContent = yazi;
    if (isMol) e.className = "mol";
    kutu.append(e);
    etiketler.push({ e, p: V(x, y, z), asama });
  };

  const adimYazi = document.createElement("p");
  adimYazi.className = "adim";
  kutu.append(adimYazi);

  const arac = kutu.querySelector(".arac3b")!;
  const dugme = (yazi: string) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = yazi;
    arac.append(b);
    return b;
  };
  const bOnce = dugme("◀ Önceki");
  const bOynat = dugme("Duraklat");
  const bSonra = dugme("Sonraki ▶");
  const bBasa = dugme("Başa al");

  const cubuk = document.createElement("progress");
  cubuk.max = 1; cubuk.style.cssText = "width:100%;height:4px;display:block";
  kutu.append(cubuk);
  const SURE = 7; // saniye: her aşamanın süresi
  let gecen = 0;
  let asama = 0, oynuyor = !matchMedia("(prefers-reduced-motion: reduce)").matches, etiketAcik = innerWidth >= 600;
  let camGecis: { basP: THREE.Vector3; basH: THREE.Vector3; t: number } | null = null;

  const etiketGuncelle = () => {
    for (const x of etiketler) {
      x.e.hidden = !etiketAcik || (Array.isArray(x.asama) ? !x.asama.includes(asama) : x.asama !== undefined && x.asama !== 0 && x.asama !== asama);
    }
  };
  const asamaSec = (yeni: number) => {
    asama = (yeni + asamalar.length) % asamalar.length;
    const a = asamalar[asama];
    gecen = 0; cubuk.value = 0;
    adimYazi.textContent = `${a.baslik}: ${a.metin}`;
    camGecis = { basP: kamera.position.clone(), basH: kontrol.target.clone(), t: performance.now() };
    etiketGuncelle();
  };

  bOnce.onclick = () => asamaSec(asama - 1);
  bSonra.onclick = () => asamaSec(asama + 1);
  bBasa.onclick = () => { oynuyor = true; bOynat.textContent = "Duraklat"; asamaSec(0); };
  bOynat.onclick = () => { oynuyor = !oynuyor; bOynat.textContent = oynuyor ? "Duraklat" : "Oynat"; };

  const baslat = () => { bOynat.textContent = oynuyor ? "Duraklat" : "Oynat"; asamaSec(0); };

  return {
    grup, etiketler, kure, ekle, boru, mol, etiket, baslat,
    setEtiketAcik: (acik: boolean) => { etiketAcik = acik; etiketGuncelle(); },
    guncelle: (dt: number, zaman: number) => {
      if (camGecis) {
        const k = Math.min((performance.now() - camGecis.t) / 650, 1), s = k * k * (3 - 2 * k);
        kamera.position.lerpVectors(camGecis.basP, asamalar[asama].cam, s);
        kontrol.target.lerpVectors(camGecis.basH, asamalar[asama].hedef, s);
        if (k === 1) camGecis = null;
      }
      if (!oynuyor) return;
      gecen += dt; cubuk.value = gecen / SURE;
      if (gecen >= SURE) asamaSec(asama + 1);
      tick(asama, dt, zaman);
    },
    temizle: () => {
      adimYazi.remove(); cubuk.remove(); bOnce.remove(); bOynat.remove(); bSonra.remove(); bBasa.remove();
      etiketler.forEach((x) => x.e.remove());
    },
  };
}

// Girintili çıkıntılı protein yüzeyi (boncuk yığını yerine tek pürüzsüz gövde)
export function proteinGeo(tohum = 1) {
  const g = new THREE.IcosahedronGeometry(1, 12);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const k = 1 + .13 * Math.sin(v.x * 4 + tohum) * Math.sin(v.y * 5 + tohum * 2) * Math.sin(v.z * 4) + .06 * Math.sin(v.x * 11 + v.y * 9 + v.z * 10);
    p.setXYZ(i, v.x * k, v.y * k, v.z * k);
  }
  g.computeVertexNormals();
  return g;
}
