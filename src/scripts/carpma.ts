// Asteroit çarpması: yaklaşan kaya + iz, parlama, şok dalgası, ateş topu, enkaz ve krater.
// Her şey Dünya'ya bağlıdır (yarıçap 2), küre dönerken krater de döner.
import * as THREE from "three";

const leke = (ic: string, dis: string, puruz = false) => {
  const c = document.createElement("canvas"); c.width = c.height = 128; const k = c.getContext("2d")!;
  for (let i = 0; i < (puruz ? 40 : 1); i++) {
    const x = puruz ? 64 + (Math.random() - .5) * 56 : 64, y = puruz ? 64 + (Math.random() - .5) * 56 : 64, r = puruz ? 14 + Math.random() * 18 : 62;
    const g = k.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, ic); g.addColorStop(1, dis); k.fillStyle = g; k.fillRect(0, 0, 128, 128);
  }
  return new THREE.CanvasTexture(c);
};

export function carpmaKur(dunya: THREE.Object3D) {
  const isik = leke("rgba(255,255,255,1)", "rgba(255,255,255,0)"), bulut = leke("rgba(255,255,255,.55)", "rgba(255,255,255,0)", true);
  const spr = (map: THREE.Texture, ekle = true) => new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, blending: ekle ? THREE.AdditiveBlending : THREE.NormalBlending }));
  const kayaGeo = new THREE.IcosahedronGeometry(1, 4), p = kayaGeo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.multiplyScalar(1 + .28 * Math.sin(v.x * 3.3 + v.y * 2.1) * Math.cos(v.z * 2.9) + .1 * Math.sin(v.x * 9 + v.z * 8) * Math.sin(v.y * 11)); p.setXYZ(i, v.x, v.y * .8, v.z); }
  kayaGeo.computeVertexNormals();

  const yap = () => {
    const g = new THREE.Group(); dunya.add(g);
    const ekle = <T extends THREE.Object3D>(o: T) => (g.add(o), o);
    const kaya = ekle(new THREE.Mesh(kayaGeo, new THREE.MeshStandardMaterial({ color: 0x3b332d, roughness: 1, emissive: 0xff5a10, emissiveIntensity: .25, flatShading: true })));
    const bas = ekle(spr(isik));
    const duman = Array.from({ length: 22 }, () => ekle(spr(bulut, false))), alev = Array.from({ length: 14 }, () => ekle(spr(bulut)));
    const parla = ekle(spr(isik)), top = Array.from({ length: 26 }, () => ({ s: ekle(spr(bulut)), a: Math.random() * 6.3, u: Math.random(), h: Math.random() }));
    const halka = ekle(new THREE.Mesh(new THREE.TorusGeometry(1, .018, 6, 96), new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
    const krater = ekle(new THREE.Mesh(new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ map: leke("rgba(255,170,60,1)", "rgba(120,10,0,0)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })));
    const N = 90, hiz = Float32Array.from({ length: N * 3 }, () => Math.random()), enkaz = ekle(new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3)), new THREE.PointsMaterial({ color: 0xffa24a, size: .035, transparent: true, depthWrite: false })));
    enkaz.frustumCulled = false;
    return { g, kaya, bas, duman, alev, parla, top, halka, krater, enkaz, hiz };
  };
  const havuz = Array.from({ length: 4 }, yap);
  const Z = new THREE.Vector3(0, 0, 1), yan = new THREE.Vector3(), t1 = new THREE.Vector3(), t2 = new THREE.Vector3(), yol = new THREE.Vector3();

  // n: çarpma noktası (Dünya'ya göre birim vektör), faz: 0..1 döngü, boy: büyüklük. Dönen değer sarsıntı şiddeti.
  return (i: number, n: THREE.Vector3 | null, faz: number, boy: number) => {
    const e = havuz[i]; e.g.visible = !!n;
    if (!n) return 0;
    yan.set(0, 1, 0).cross(n).normalize(); t1.copy(yan); t2.copy(n).cross(t1);
    const gelis = yol.copy(n).addScaledVector(yan, .25).addScaledVector(t1.set(0, 1, 0), .85).normalize(); t1.copy(yan);
    const INIS = .38, yak = Math.min(1, faz / INIS), c = Math.max(0, (faz - INIS) / (1 - INIS)), uzak = (1 - yak) * 4.2;
    const ucuyor = faz < INIS;
    e.kaya.visible = e.bas.visible = ucuyor;
    e.kaya.position.copy(n).multiplyScalar(2).addScaledVector(gelis, uzak); e.kaya.scale.setScalar(.085 * boy); e.kaya.rotation.set(faz * 14, faz * 9, 0);
    e.bas.position.copy(e.kaya.position).addScaledVector(gelis, -.06 * boy); e.bas.scale.setScalar(.45 * boy * (.6 + yak)); e.bas.material.color.setRGB(1, .55, .22); e.bas.material.opacity = .3 + .6 * yak;
    const iz = (l: THREE.Sprite[], uzun: number, ciz: (s: THREE.Sprite, k: number) => void) => l.forEach((s, j) => {
      const k = (j + .5) / l.length; s.visible = ucuyor || c < .3;
      s.position.copy(n).multiplyScalar(2).addScaledVector(gelis, uzak + k * uzun * boy + .05);
      s.position.addScaledVector(t2, Math.sin(j * 7.3 + faz * 30) * .035 * k * boy); ciz(s, k);
    });
    iz(e.duman, 2.2, (s, k) => { s.scale.setScalar((.12 + k * .42) * boy); s.material.color.setRGB(.42, .38, .36); s.material.opacity = .5 * (1 - k) * (1 - c * 3.3); });
    iz(e.alev, .75, (s, k) => { s.scale.setScalar((.24 - k * .17) * boy); s.material.color.setRGB(1, .8 - k * .6, .4 - k * .38); s.material.opacity = ucuyor ? (1 - k) * .95 : 0; });

    const vurdu = !ucuyor;
    e.parla.visible = e.halka.visible = e.krater.visible = e.enkaz.visible = vurdu; e.top.forEach((x) => (x.s.visible = vurdu));
    if (!vurdu) return 0;
    const flas = Math.max(0, 1 - c * 7);
    e.parla.position.copy(n).multiplyScalar(2.12); e.parla.scale.setScalar((.3 + c * 6) * boy); e.parla.material.color.setRGB(1, .92, .75); e.parla.material.opacity = flas;
    const aci = Math.min(1.25, Math.pow(c, .6) * 1.1 * boy);
    e.halka.position.copy(n).multiplyScalar(2.025 * Math.cos(aci)); e.halka.quaternion.setFromUnitVectors(Z, n); e.halka.scale.setScalar(Math.max(.001, 2.025 * Math.sin(aci))); e.halka.material.opacity = (1 - c) * .85;
    e.top.forEach((x) => {
      const buyu = 1 - Math.pow(1 - Math.min(1, c * 1.8), 3), r = x.u * .42 * buyu * boy;
      x.s.position.copy(n).multiplyScalar(2.03 + x.h * .6 * buyu * boy).addScaledVector(t1, Math.cos(x.a) * r).addScaledVector(t2, Math.sin(x.a) * r);
      x.s.scale.setScalar((.1 + .38 * buyu) * boy);
      const soguma = Math.min(1, c * 2.2 + x.u * .25);
      x.s.material.blending = soguma < .65 ? THREE.AdditiveBlending : THREE.NormalBlending;
      if (soguma < .65) x.s.material.color.setRGB(1, .85 - soguma, .45 - soguma * .6); else x.s.material.color.setRGB(.28, .22, .2);
      x.s.material.opacity = Math.max(0, 1 - c) * .85;
    });
    e.krater.position.copy(n).multiplyScalar(2.012); e.krater.quaternion.setFromUnitVectors(Z, n); e.krater.scale.setScalar((.1 + .16 * Math.min(1, c * 5)) * boy); e.krater.material.opacity = Math.max(0, 1 - c * c);
    const q = e.enkaz.geometry.attributes.position, s = Math.min(1, c * 1.4);
    for (let j = 0; j < q.count; j++) {
      const a = e.hiz[j * 3] * 6.283, ileri = (.15 + e.hiz[j * 3 + 1] * .8) * boy, yuk = (.3 + e.hiz[j * 3 + 2]) * boy;
      v.copy(n).addScaledVector(t1, (Math.cos(a) * ileri * s) / 2).addScaledVector(t2, (Math.sin(a) * ileri * s) / 2).normalize().multiplyScalar(2.02 + yuk * 2.4 * s * (1 - s));
      q.setXYZ(j, v.x, v.y, v.z);
    }
    q.needsUpdate = true; (e.enkaz.material as THREE.PointsMaterial).opacity = 1 - c;
    return Math.max(0, 1 - c * 4);
  };
}
