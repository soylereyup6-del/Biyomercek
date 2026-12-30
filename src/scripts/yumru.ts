import * as THREE from "three";
// Proteinler için pürüzlü, organik yüzey
export function yumru(guc = .13) {
  const g = new THREE.SphereGeometry(1, 72, 48), p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    v.multiplyScalar(1 + guc * Math.sin(v.x * 5 + v.y * 3) * Math.sin(v.y * 6 - v.z * 4) + guc * .5 * Math.sin(v.z * 11 + v.x * 9) * Math.sin(v.y * 10));
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}
