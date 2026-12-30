// Ortak 3B organel animasyon arayüzü, aşama geçişi ve kamera yardımcısı
import * as THREE from "three";
import type { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export type Mat = (renk: number, saydam?: number, kabarti?: number) => THREE.Material;
export type Etiket = { e: HTMLSpanElement; p: THREE.Vector3; asama?: number };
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
  const etiket = (yazi: string, x: number, y: number, z: number, isMol = false, asama?: number) => {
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

  let asama = 0, oynuyor = true, etiketAcik = innerWidth >= 600;
  let camGecis: { basP: THREE.Vector3; basH: THREE.Vector3; t: number } | null = null;

  const etiketGuncelle = () => {
    for (const x of etiketler) {
      x.e.hidden = !etiketAcik || (x.asama !== undefined && x.asama !== 0 && x.asama !== asama);
    }
  };
  const asamaSec = (yeni: number) => {
    asama = (yeni + asamalar.length) % asamalar.length;
    const a = asamalar[asama];
    adimYazi.textContent = `${a.baslik}: ${a.metin}`;
    camGecis = { basP: kamera.position.clone(), basH: kontrol.target.clone(), t: performance.now() };
    etiketGuncelle();
  };

  bOnce.onclick = () => asamaSec(asama - 1);
  bSonra.onclick = () => asamaSec(asama + 1);
  bBasa.onclick = () => { oynuyor = true; bOynat.textContent = "Duraklat"; asamaSec(0); };
  bOynat.onclick = () => { oynuyor = !oynuyor; bOynat.textContent = oynuyor ? "Duraklat" : "Oynat"; };

  const baslat = () => asamaSec(0);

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
      if (oynuyor) tick(asama, dt, zaman);
    },
    temizle: () => {
      adimYazi.remove(); bOnce.remove(); bOynat.remove(); bSonra.remove(); bBasa.remove();
      etiketler.forEach((x) => x.e.remove());
    },
  };
}
