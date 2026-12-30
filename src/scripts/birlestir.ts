// Aynı görünümlü parçaları tek çizimde toplar (telefonda hız için)
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export function birlestir(kok: THREE.Group) {
  kok.updateMatrixWorld(true);
  const ters = kok.matrixWorld.clone().invert(), gruplar = new Map<string, THREE.Mesh[]>();
  kok.traverse((o) => {
    if (!(o instanceof THREE.Mesh) || o instanceof THREE.InstancedMesh) return;
    for (let u = o.parent; u && u !== kok; u = u.parent) if (u.userData.hareket) return;
    const m = o.material as THREE.MeshPhysicalMaterial;
    if (m.transparent) return;
    const anahtar = `${m.color.getHex()}-${m.bumpScale}-${o.castShadow}`;
    gruplar.set(anahtar, [...(gruplar.get(anahtar) ?? []), o]);
  });
  for (const parcalar of gruplar.values()) {
    if (parcalar.length < 2) continue;
    const geolar = parcalar.map((o) => (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(ters.clone().multiply(o.matrixWorld)));
    const tek = mergeGeometries(geolar);
    geolar.forEach((g) => g.dispose());
    if (!tek) continue;
    const yeni = new THREE.Mesh(tek, parcalar[0].material);
    yeni.castShadow = parcalar[0].castShadow; yeni.receiveShadow = true;
    parcalar.forEach((o, i) => { o.removeFromParent(); o.geometry.dispose(); if (i) (o.material as THREE.Material).dispose(); });
    kok.add(yeni);
  }
}
