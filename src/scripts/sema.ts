import * as THREE from "three";
import { sema } from "../data/sema";
type Mat = (renk: number) => THREE.Material;
export function semaKur(id: string, mat: Mat) {
  const g = new THREE.Group(), kure = new THREE.SphereGeometry(1, 28, 20);
  for (const satir of sema[id].split(";")) {
    const [ham, renk, sekil] = satir.split(","), [tip, ...n] = sekil.split(" "), v = n.map(Number);
    for (const yon of ham.endsWith("*") ? [1, -1] : [1]) {
      const ekle = (geo: THREE.BufferGeometry, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, mat(parseInt(renk, 16))); o.name = ham.replace("*", ""); o.position.set(x * yon, y, z); g.add(o); return o; };
      if (tip === "s") ekle(kure, v[0], v[1], v[2]).scale.set(v[3], v[4], v[5]);
      else if (tip === "d") ekle(new THREE.CylinderGeometry(v[0], v[0], .1, 64), v[1], v[2], v[3]).rotation.x = Math.PI / 2;
      else if (tip === "h") for (let i = 0; i < v[0]; i++) { const a = (i / v[0]) * 6.283; ekle(kure, (v[4] ?? 0) + Math.cos(a) * v[1], (v[5] ?? 0) + Math.sin(a) * (v[6] ?? v[1]), v[3]).scale.setScalar(v[2]); }
      else { const p: THREE.Vector3[] = []; for (let i = 1; i < v.length; i += 3) p.push(new THREE.Vector3(v[i] * yon, v[i + 1], v[i + 2])); ekle(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), p.length * 14, v[0], 12)).position.x = 0; }
    }
  }
  return g;
}
