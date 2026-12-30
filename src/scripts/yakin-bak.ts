// Hücre laboratuvarından açılan ayrıntılı organel animasyonu (tam ekran pencere)
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mitokondriKur } from "./mitokondri-anim";
import { ribozomKur } from "./ribozom-anim";
import { peroksizomKur } from "./peroksizom-anim";
import { cekirdekKur, erKur, golgiKur } from "./organel-anim-3";
import { duvarKur } from "./organel-anim-3";
import { zarKur, kofulKur, lizozomKur, sentrozomKur, zarfKur, dnaKur, kamciKur, ribo70Kur } from "./organel-anim-4";
import { kloroplastKur } from "./kloroplast-anim";

export const YAKIN = {
  mito: mitokondriKur, ribozom: ribozomKur, peroksizom: peroksizomKur, zar: zarKur,
  cekirdek: cekirdekKur, cekirdekcik: cekirdekKur, ger: erKur, aer: erKur, golgi: golgiKur,
  duvar: duvarKur, koful: kofulKur, kloroplast: kloroplastKur, lizozom: lizozomKur, sentrozom: sentrozomKur,
} as const;

// Bakteride aynı kimlikler farklı yapıdadır
export const BAKTERI_YAKIN: Record<string, typeof zarfKur> = { kapsul: zarfKur, duvar: zarfKur, zar: zarfKur, nukleoid: dnaKur, plazmit: dnaKur, kamci: kamciKur, pilus: kamciKur, ribozom: ribo70Kur };

export function yakinBak(id: string, bakteri = false) {
  const kurucu = bakteri ? BAKTERI_YAKIN[id] : YAKIN[id as keyof typeof YAKIN];
  const pencere = document.createElement("dialog");
  pencere.style.cssText = "width:min(960px,96vw);max-height:94vh;overflow:auto;padding:12px;border:0;border-radius:16px;background:#0d1424;color:#eaf2ff";
  const kapat = document.createElement("button");
  kapat.type = "button"; kapat.textContent = "✕ Kapat"; kapat.onclick = () => pencere.close();
  const kutu = document.createElement("div");
  kutu.style.cssText = "position:relative";
  const cizer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  cizer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  cizer.toneMapping = THREE.ACESFilmicToneMapping;
  // etiketler yalnızca 3B görüntünün üstünde konumlanır
  const sahneKutu = document.createElement("div");
  sahneKutu.style.cssText = "position:relative;overflow:hidden;height:min(56vh,520px)";
  cizer.domElement.style.cssText = "width:100%;height:100%;display:block";
  sahneKutu.append(cizer.domElement);
  kutu.append(sahneKutu);
  pencere.append(kapat, kutu);
  document.body.append(pencere);
  pencere.showModal();

  const sahne = new THREE.Scene(), kamera = new THREE.PerspectiveCamera(42, 1, .1, 60);
  const kontrol = new OrbitControls(kamera, cizer.domElement);
  kontrol.enableDamping = true;
  const isik = new THREE.DirectionalLight(0xffffff, 2); isik.position.set(3, 4, 6);
  sahne.add(isik, new THREE.HemisphereLight(0xdcefff, 0x1a2238, .9));
  sahne.environment = new THREE.PMREMGenerator(cizer).fromScene(new RoomEnvironment(), .04).texture;
  sahne.environmentIntensity = .4;
  const mat = (color: number, opacity = 1) => new THREE.MeshPhysicalMaterial({ color, roughness: .4, clearcoat: .5, transparent: opacity < 1, opacity, depthWrite: opacity === 1, side: THREE.DoubleSide });
  const anim = kurucu(kutu, mat, kamera, kontrol);
  sahne.add(anim.grup);
  anim.etiketler.forEach(({ e }) => { e.style.cssText = "position:absolute;transform:translate(-50%,-50%);font-size:12px;padding:2px 6px;border-radius:6px;background:#000a;color:#fff;pointer-events:none;white-space:nowrap"; sahneKutu.append(e); });
  anim.setEtiketAcik(innerWidth >= 700);

  const v = new THREE.Vector3();
  let son = performance.now(), kare = 0;
  const ciz = (t: number) => {
    const G = sahneKutu.clientWidth, Y = sahneKutu.clientHeight;
    cizer.setSize(G, Y, false);
    kamera.aspect = G / Y; kamera.zoom = Math.min(1, G / Y / 1.35); kamera.updateProjectionMatrix();
    anim.guncelle(Math.min((t - son) / 1000, .05), t / 1000); son = t;
    kontrol.update();
    cizer.render(sahne, kamera);
    for (const { e, p } of anim.etiketler) {
      v.copy(p).applyMatrix4(anim.grup.matrixWorld).project(kamera);
      e.style.left = `${(v.x + 1) * 50}%`; e.style.top = `${(1 - v.y) * 50}%`;
    }
    kare = requestAnimationFrame(ciz);
  };
  kare = requestAnimationFrame(ciz);
  pencere.onclose = () => { cancelAnimationFrame(kare); anim.temizle(); kontrol.dispose(); cizer.dispose(); cizer.forceContextLoss(); pencere.remove(); };
}
