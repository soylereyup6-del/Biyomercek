import * as THREE from "three";
import {
  bag,
  createFlowSystem,
  ekle,
  glowTexture,
  kure,
  kureInce,
  mat,
  rng,
  ten,
  type ScaleScene,
} from "./olcek-ortak";

// 0: Carbon Atom (C) — schematic orbitals + animated electrons + quantum probability cloud
function buildAtom(): ScaleScene {
  const group = new THREE.Group();
  const r = rng(101);

  // Nucleus: 6 protons + 6 neutrons gently vibrating
  const nucleus = new THREE.Group();
  const pMat = mat(0xf46b6b, { roughness: 0.3, emissive: 0x551218, emissiveIntensity: 0.4 });
  const nMat = mat(0x88a4e0, { roughness: 0.35, emissive: 0x162448, emissiveIntensity: 0.3 });
  for (let i = 0; i < 12; i++) {
    const theta = r(0, Math.PI * 2);
    const phi = Math.acos(r(-1, 1));
    const rad = i === 0 ? 0 : r(0.14, 0.32);
    const pos: [number, number, number] = [
      Math.sin(phi) * Math.cos(theta) * rad,
      Math.sin(phi) * Math.sin(theta) * rad,
      Math.cos(phi) * rad,
    ];
    ekle(nucleus, kure, i % 2 ? pMat : nMat, pos, 0.19);
  }
  const coreGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture(),
      color: 0xff9b7f,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  coreGlow.scale.setScalar(1.8);
  nucleus.add(coreGlow);
  group.add(nucleus);

  // Schematic electron shells (1s: 2e⁻, 2s/2p: 4e⁻)
  const orbiters: { pivot: THREE.Group; speed: number; angle0: number }[] = [];
  const eMat = mat(0x8efcf0, {
    emissive: 0x3fd0c9,
    emissiveIntensity: 1.1,
    roughness: 0.15,
  });
  const eGlowMat = new THREE.SpriteMaterial({
    map: glowTexture(),
    color: 0x5eead4,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const shells: [number, number, number, number, number][] = [
    [1.15, 2, 0.42, 0.2, 1.8],
    [2.15, 4, -0.55, 0.65, 1.05],
  ];
  for (const [R, count, tiltX, tiltZ, speed] of shells) {
    const ringPivot = new THREE.Group();
    ringPivot.rotation.set(tiltX, 0, tiltZ);
    ekle(
      ringPivot,
      new THREE.TorusGeometry(R, 0.014, 10, 128),
      mat(0x3fd0c9, { opacity: 0.38, emissive: 0x165e5d, emissiveIntensity: 0.6 })
    );
    for (let i = 0; i < count; i++) {
      const a0 = (i / count) * Math.PI * 2;
      const eGroup = new THREE.Group();
      eGroup.position.set(Math.cos(a0) * R, Math.sin(a0) * R, 0);
      ekle(eGroup, kureInce, eMat, [0, 0, 0], 0.115);
      const gl = new THREE.Sprite(eGlowMat);
      gl.scale.setScalar(0.65);
      eGroup.add(gl);
      const pivot = new THREE.Group();
      pivot.add(eGroup);
      ringPivot.add(pivot);
      orbiters.push({ pivot, speed: speed * (i % 2 ? 1 : -1) * (count === 2 ? 1 : 0.85), angle0: 0 });
    }
    group.add(ringPivot);
  }
  // Keep outer electrons spaced nicely in same direction
  for (const o of orbiters) o.speed = Math.abs(o.speed);

  // Subtle translucent quantum probability cloud
  const count = 900;
  const pts = new Float32Array(count * 3);
  const cols = new Float32Array(count * 3);
  const c1 = new THREE.Color(0x3fd0c9);
  const c2 = new THREE.Color(0xa78bfa);
  for (let i = 0; i < count; i++) {
    const rad = i < 300 ? r(0.6, 1.35) : r(1.5, 2.55);
    const dir = new THREE.Vector3(r(-1, 1), r(-1, 1), r(-1, 1)).normalize().multiplyScalar(rad);
    pts[i * 3] = dir.x;
    pts[i * 3 + 1] = dir.y;
    pts[i * 3 + 2] = dir.z;
    const mix = c1.clone().lerp(c2, i < 300 ? 0.15 : 0.65);
    cols[i * 3] = mix.r;
    cols[i * 3 + 1] = mix.g;
    cols[i * 3 + 2] = mix.b;
  }
  const cloudGeo = new THREE.BufferGeometry();
  cloudGeo.setAttribute("position", new THREE.BufferAttribute(pts, 3));
  cloudGeo.setAttribute("color", new THREE.BufferAttribute(cols, 3));
  const cloud = new THREE.Points(
    cloudGeo,
    new THREE.PointsMaterial({
      size: 0.04,
      vertexColors: true,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  group.add(cloud);

  return {
    group,
    bg: "radial-gradient(circle at 50% 45%, #19264e, #060914 78%)",
    camDist: 8.6,
    autoRotate: 0.14,
    legend: [
      ["#f46b6b", "Proton (6)"],
      ["#88a4e0", "Nötron (6)"],
      ["#5eead4", "Elektron (6 · şematik)"],
    ],
    update(t) {
      orbiters.forEach((o, i) => {
        o.pivot.rotation.z = t * o.speed * (i < 2 ? 1 : 0.72);
      });
      nucleus.position.y = Math.sin(t * 2.2) * 0.025;
      coreGlow.scale.setScalar(1.75 + Math.sin(t * 3.1) * 0.14);
      cloud.rotation.y = -t * 0.06;
    },
  };
}

// 1: Glucose molecule (α-D-Glucose, C₆H₁₂O₆) — puckered pyranose chair ring
function buildGlucose(): ScaleScene {
  const group = new THREE.Group();
  const cMat = mat(0x4b5563, { roughness: 0.28, metalness: 0.15 });
  const oMat = mat(0xef4444, { roughness: 0.25, metalness: 0.1, emissive: 0x450a0a, emissiveIntensity: 0.28 });
  const hMat = mat(0xf1f5f9, { roughness: 0.22, metalness: 0.05 });
  const bMat = mat(0x94a3b8, { roughness: 0.35, metalness: 0.25 });

  // Soft molecular aura halo
  const aura = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture(),
      color: 0x3fd0c9,
      transparent: true,
      opacity: 0.2,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  aura.scale.setScalar(6.5);
  group.add(aura);

  const ringPts = Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(a) * 1.25, i % 2 ? 0.28 : -0.28, Math.sin(a) * 1.25);
  });

  ringPts.forEach((v, i) => {
    const isRingO = i === 0;
    ekle(group, kure, isRingO ? oMat : cMat, [v.x, v.y, v.z], isRingO ? 0.36 : 0.34);
    bag(group, v, ringPts[(i + 1) % 6], bMat, 0.075);
    if (isRingO) return;

    const out = v.clone().setY(0).normalize();
    const sgn = i % 2 ? 1 : -1;
    const hPos = v.clone().add(new THREE.Vector3(0, sgn * 0.72, 0));
    bag(group, v, hPos, bMat, 0.05);
    ekle(group, kureInce, hMat, [hPos.x, hPos.y, hPos.z], 0.19);

    if (i === 5) {
      // C6 -CH2OH side arm
      const c6 = v.clone().addScaledVector(out, 0.92).add(new THREE.Vector3(0, 0.38, 0));
      ekle(group, kure, cMat, [c6.x, c6.y, c6.z], 0.31);
      bag(group, v, c6, bMat, 0.065);
      for (const s of [-0.52, 0.52]) {
        const hh = c6.clone().add(new THREE.Vector3(0, s, 0.36));
        bag(group, c6, hh, bMat, 0.045);
        ekle(group, kureInce, hMat, [hh.x, hh.y, hh.z], 0.16);
      }
      const o6 = c6.clone().addScaledVector(out, 0.76);
      bag(group, c6, o6, bMat, 0.055);
      ekle(group, kure, oMat, [o6.x, o6.y, o6.z], 0.29);
      const ho = o6.clone().addScaledVector(out, 0.48).add(new THREE.Vector3(0, -0.22, 0));
      bag(group, o6, ho, bMat, 0.04);
      ekle(group, kureInce, hMat, [ho.x, ho.y, ho.z], 0.16);
    } else {
      const oPos = v.clone().addScaledVector(out, 0.88).add(new THREE.Vector3(0, -sgn * 0.18, 0));
      bag(group, v, oPos, bMat, 0.055);
      ekle(group, kure, oMat, [oPos.x, oPos.y, oPos.z], 0.29);
      const ho = oPos.clone().addScaledVector(out, 0.48);
      bag(group, oPos, ho, bMat, 0.04);
      ekle(group, kureInce, hMat, [ho.x, ho.y, ho.z], 0.16);
    }
  });

  // Slight presentation tilt
  group.rotation.x = 0.28;

  return {
    group,
    bg: "radial-gradient(circle at 50% 45%, #162a4a, #060914 78%)",
    camDist: 8.8,
    autoRotate: 0.26,
    legend: [
      ["#6b7280", "Karbon (6)"],
      ["#ef4444", "Oksijen (6)"],
      ["#f1f5f9", "Hidrojen (12)"],
    ],
    update(t) {
      group.rotation.z = Math.sin(t * 0.7) * 0.08;
      aura.scale.setScalar(6.2 + Math.sin(t * 1.9) * 0.3);
    },
  };
}

// 2: DNA double helix — accurate major/minor groove offset (~2.4 rad), smooth sugar-phosphate ribbons, H-bonds
function buildDNA(): ScaleScene {
  const group = new THREE.Group();
  const baseMats = [
    mat(0xff9f43, { roughness: 0.32, emissive: 0x5c2e04, emissiveIntensity: 0.25 }), // A
    mat(0x5aa9ff, { roughness: 0.32, emissive: 0x0a2f5c, emissiveIntensity: 0.25 }), // T
    mat(0x5ee0a0, { roughness: 0.32, emissive: 0x0c4a2e, emissiveIntensity: 0.25 }), // G
    mat(0xc084fc, { roughness: 0.32, emissive: 0x3b1866, emissiveIntensity: 0.25 }), // C
  ];
  const s1Mat = mat(0x3fd0c9, { roughness: 0.26, metalness: 0.15, emissive: 0x0f5150, emissiveIntensity: 0.4 });
  const s2Mat = mat(0xa78bfa, { roughness: 0.26, metalness: 0.15, emissive: 0x2e1f6e, emissiveIntensity: 0.4 });
  const hBondMat = mat(0xe2e8f0, { opacity: 0.65 });

  const ptsA: THREE.Vector3[] = [];
  const ptsB: THREE.Vector3[] = [];
  const steps = 32;
  const height = 5.4;
  const r = rng(202);
  const grooveOffset = 2.38; // creates realistic major & minor grooves!

  for (let i = 0; i < steps; i++) {
    const u = i / (steps - 1);
    const angle = u * Math.PI * 2 * 2.5;
    const y = (u - 0.5) * height;
    const a = new THREE.Vector3(Math.cos(angle) * 1.05, y, Math.sin(angle) * 1.05);
    const b = new THREE.Vector3(
      Math.cos(angle + grooveOffset) * 1.05,
      y,
      Math.sin(angle + grooveOffset) * 1.05
    );
    ptsA.push(a);
    ptsB.push(b);

    const pair = r() < 0.5 ? 0 : 2;
    const flip = r() < 0.5 ? 0 : 1;
    const mid = a.clone().lerp(b, 0.5);
    const leftStop = a.clone().lerp(mid, 0.88);
    const rightStop = b.clone().lerp(mid, 0.88);

    bag(group, a, leftStop, baseMats[pair + flip], 0.052);
    bag(group, b, rightStop, baseMats[pair + (1 - flip)], 0.052);

    // Subtle hydrogen bonds dots between base pairs
    const nBonds = pair === 0 ? 2 : 3;
    for (let h = 0; h < nBonds; h++) {
      const f = (h + 1) / (nBonds + 1);
      const hp = leftStop.clone().lerp(rightStop, f);
      ekle(group, kureInce, hBondMat, [hp.x, hp.y, hp.z], 0.032);
    }

    // Sugar-phosphate node accents
    ekle(group, kureInce, s1Mat, [a.x, a.y, a.z], 0.11);
    ekle(group, kureInce, s2Mat, [b.x, b.y, b.z], 0.11);
  }

  const curveA = new THREE.CatmullRomCurve3(ptsA);
  const curveB = new THREE.CatmullRomCurve3(ptsB);
  ekle(group, new THREE.TubeGeometry(curveA, 140, 0.075, 14), s1Mat);
  ekle(group, new THREE.TubeGeometry(curveB, 140, 0.075, 14), s2Mat);

  // Subtle travelling shimmer along the two backbones
  const flow = createFlowSystem([
    { curve: curveA, speed: 0.16, count: 14, phase: 0, color: new THREE.Color(0x99f6e4), radius: 0.07 },
    { curve: curveB, speed: -0.16, count: 14, phase: 0.5, color: new THREE.Color(0xddd6fe), radius: 0.07 },
  ]);
  group.add(flow.mesh);
  group.rotation.z = 0.22;

  return {
    group,
    bg: "radial-gradient(circle at 50% 45%, #1d1f4f, #060814 78%)",
    camDist: 8.8,
    autoRotate: 0.34,
    legend: [
      ["#ff9f43", "A – T bağı"],
      ["#5ee0a0", "G – C bağı"],
      ["#3fd0c9", "Şeker-fosfat omurgası"],
    ],
    update(t) {
      flow.update(t);
    },
  };
}

// 3: Mitochondrion — cutaway outer membrane, folded inner cristae, mtDNA, floating ATP sparkles
function buildMitochondria(): ScaleScene {
  const group = new THREE.Group();
  const r = rng(303);

  // Outer smooth cutaway shell
  const outer = ekle(
    group,
    new THREE.SphereGeometry(1, 64, 48, Math.PI, Math.PI),
    ten(0xc95f3c, 1, 0, 0.85),
    [0, 0, 0],
    [2.75, 1.4, 1.4]
  );
  outer.renderOrder = 1;

  // Inner matrix floor / lining
  ekle(
    group,
    new THREE.SphereGeometry(1, 48, 36, Math.PI, Math.PI),
    ten(0xf5c39c, 1, 0, 0.35, { bump: false }),
    [0, 0, 0],
    [2.56, 1.24, 1.24]
  );

  // Cutaway rim highlight ring
  const rim = ekle(
    group,
    new THREE.TorusGeometry(1, 0.045, 12, 72),
    ten(0xef8c5a, 1, 0, 0.5, { bump: false }),
    [0, 0, 0],
    [2.65, 1.32, 1]
  );
  rim.rotation.x = 0;

  // Sculpted folded cristae
  const cristaMat = ten(0xe87b4e, 1, 0, 0.5);
  for (let i = 0; i < 11; i++) {
    const x = -2.05 + i * 0.41;
    const maxH = 1.1 * Math.sqrt(Math.max(0.05, 1 - (x / 2.52) ** 2));
    const sgn = i % 2 ? 1 : -1;
    const pts: THREE.Vector3[] = [];
    for (let j = 0; j < 7; j++) {
      const f = j / 6;
      pts.push(
        new THREE.Vector3(
          x + Math.sin(f * Math.PI * 1.4 + i) * 0.1,
          sgn * maxH * (1 - f * 1.35),
          -0.25 + Math.sin(f * Math.PI) * 0.55
        )
      );
    }
    ekle(group, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 42, 0.105, 12), cristaMat);
  }

  // Circular mtDNA ring
  const mtDNA = ekle(
    group,
    new THREE.TorusKnotGeometry(0.24, 0.022, 96, 8, 2, 3),
    mat(0x5eead4, { emissive: 0x115e59, emissiveIntensity: 0.75 }),
    [0.58, -0.1, 0.55]
  );
  mtDNA.rotation.x = 0.5;

  // Ribosomes
  const riboMat = mat(0xfef08a, { roughness: 0.4 });
  for (let i = 0; i < 65; i++) {
    const x = r(-2.0, 2.0);
    const lim = Math.sqrt(Math.max(0.05, 1 - (x / 2.35) ** 2));
    ekle(group, kureInce, riboMat, [x, r(-0.75 * lim, 0.75 * lim), r(-0.1, 0.65)], 0.036);
  }

  // Animated golden ATP energy sparks pulsing upward out of the cristae
  const atpCount = 36;
  const atpData = Array.from({ length: atpCount }, () => ({
    x: r(-1.9, 1.9),
    y0: r(-0.5, 0.5),
    z: r(0.15, 0.85),
    speed: r(0.45, 0.9),
    phase: r(0, 6.28),
  }));
  const atpGroup = new THREE.Group();
  const atpSpriteMat = new THREE.SpriteMaterial({
    map: glowTexture(),
    color: 0xfde047,
    transparent: true,
    opacity: 0.88,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const atpSprites = atpData.map(() => {
    const s = new THREE.Sprite(atpSpriteMat);
    s.scale.setScalar(0.18);
    atpGroup.add(s);
    return s;
  });
  group.add(atpGroup);
  group.rotation.y = 0.2;

  return {
    group,
    bg: "radial-gradient(circle at 50% 45%, #3a1f28, #070812 78%)",
    camDist: 8.6,
    autoRotate: 0.16,
    legend: [
      ["#e87b4e", "İç zar kıvrımları (krista)"],
      ["#5eead4", "mtDNA"],
      ["#fde047", "ATP üretimi"],
    ],
    update(t) {
      mtDNA.rotation.z = t * 0.45;
      atpSprites.forEach((s, i) => {
        const d = atpData[i];
        const cyc = ((t * d.speed * 0.5 + d.phase) % 1 + 1) % 1;
        s.position.set(d.x + Math.sin(t * 1.6 + d.phase) * 0.12, d.y0 + cyc * 1.15, d.z);
        const pulse = Math.sin(cyc * Math.PI);
        s.scale.setScalar(0.12 + pulse * 0.16);
      });
    },
  };
}

// Helper for branched striated cardiac muscle cell (cardiomyocyte)
function addCardiomyocyte(
  parent: THREE.Object3D,
  pts: [number, number, number][],
  R: number,
  detailed: boolean,
  r: (a?: number, b?: number) => number
) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const shell = ekle(
    parent,
    new THREE.TubeGeometry(curve, 110, R, 32),
    ten(0xc4505b, detailed ? 0.22 : 0.92, 24, detailed ? 0.95 : 0.65)
  );
  if (detailed) shell.renderOrder = 3;

  // Golden intercalated discs at both ends
  const discMat = mat(0xf6c992, {
    roughness: 0.35,
    emissive: 0x7c4612,
    emissiveIntensity: 0.35,
  });
  for (const u of [0, 1]) {
    const p = curve.getPoint(u);
    const o = ekle(parent, new THREE.CylinderGeometry(R * 1.03, R * 1.03, 0.08, 32), discMat, [p.x, p.y, p.z]);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), curve.getTangent(u));
  }

  const len = curve.getLength();
  if (!detailed) {
    const np = curve.getPoint(r(0.35, 0.65)).add(new THREE.Vector3(0, 0, R * 0.72));
    ekle(parent, kureInce, mat(0x6d4ac2, { roughness: 0.35 }), [np.x, np.y, np.z], [R * 0.72, R * 0.38, R * 0.38]);
    return curve;
  }

  // Striated myofibrils packed inside the cell
  const fibMat = ten(0xd96169, 1, 30, 0.55);
  for (let i = 0; i < 8; i++) {
    const a = Math.PI * 0.72 + (i / 7) * Math.PI * 1.56;
    const altPts = Array.from({ length: 9 }, (_, j) =>
      curve.getPoint(j / 8).add(new THREE.Vector3(0, Math.sin(a) * R * 0.62, Math.cos(a) * R * 0.62))
    );
    ekle(parent, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(altPts), 64, R * 0.125, 10), fibMat);
  }

  // Packed mitochondria
  const mitoMat = mat(0xf59e0b, { roughness: 0.35, emissive: 0x4d2a03, emissiveIntensity: 0.25 });
  for (let i = 0; i < Math.floor(len * 7); i++) {
    const a = r(0, Math.PI * 2);
    const p = curve.getPoint(r(0.05, 0.95)).add(new THREE.Vector3(0, Math.sin(a) * R * 0.44, Math.cos(a) * R * 0.44));
    const m = ekle(parent, new THREE.CapsuleGeometry(R * 0.07, R * 0.15, 4, 10), mitoMat, [p.x, p.y, p.z]);
    m.rotation.z = Math.PI / 2 + r(-0.18, 0.18);
  }

  // Central nucleus + nucleolus
  if (len > 4) {
    const nc = curve.getPoint(0.46);
    ekle(parent, kure, ten(0x7c53cf, 0.92, 0, 0.6), [nc.x, nc.y, nc.z], [R * 0.7, R * 0.38, R * 0.38]);
    ekle(parent, kureInce, mat(0x2e1766), [nc.x + 0.18, nc.y + 0.04, nc.z + R * 0.3], R * 0.13);
  }
  return curve;
}

// 4: Cardiac muscle cell — rhythmic spontaneous contraction + electric action potential pulse
function buildHeartCell(): ScaleScene {
  const group = new THREE.Group();
  const r = rng(404);
  const c1 = addCardiomyocyte(
    group,
    [
      [-3.1, 0, 0],
      [-1.0, 0.06, 0],
      [1.0, -0.04, 0],
      [3.1, 0.12, 0],
    ],
    0.92,
    true,
    r
  );
  const c2 = addCardiomyocyte(
    group,
    [
      [0.2, 0.48, 0],
      [1.25, 1.25, 0],
      [2.65, 1.78, 0],
    ],
    0.54,
    true,
    r
  );

  // Electric action potential wave pulsing along the cell
  const pulse = createFlowSystem([
    { curve: c1, speed: 0.95, count: 6, phase: 0, color: new THREE.Color(0x5eead4), radius: 0.095 },
    { curve: c2, speed: 1.05, count: 3, phase: 0.45, color: new THREE.Color(0x5eead4), radius: 0.08 },
  ]);
  group.add(pulse.mesh);

  return {
    group,
    bg: "radial-gradient(circle at 50% 45%, #3d1d2d, #070812 78%)",
    camDist: 8.8,
    autoRotate: 0.12,
    legend: [
      ["#d96169", "Miyofibriller (sarkomer)"],
      ["#f59e0b", "Mitokondri"],
      ["#f6c992", "İnterkalar disk"],
      ["#5eead4", "Elektrik uyarısı"],
    ],
    update(t) {
      // Spontaneous cardiomyocyte contraction (~70 bpm)
      const f = (t / 0.857) % 1;
      const beat = Math.exp(-((f - 0.16) ** 2) * 140);
      group.scale.set(1 - beat * 0.06, 1 + beat * 0.045, 1 + beat * 0.045);
      pulse.update(t);
    },
  };
}

// 5: Cardiac muscle tissue — branching network + coordinated impulse wave + flowing red blood cells in capillaries
function buildHeartTissue(): ScaleScene {
  const group = new THREE.Group();
  const r = rng(505);
  const pulseCurves: THREE.CatmullRomCurve3[] = [];
  const capCurves: THREE.CatmullRomCurve3[] = [];

  for (let s = -2; s <= 2; s++) {
    for (const z of [-0.75, 0.05]) {
      const y = s * 0.78 + (z < 0 ? 0.36 : 0);
      const c = addCardiomyocyte(
        group,
        [
          [-3.2, y, z],
          [-1.0, y + r(-0.14, 0.14), z],
          [1.0, y + r(-0.14, 0.14), z],
          [3.2, y, z],
        ],
        0.34,
        false,
        r
      );
      if (z > 0) pulseCurves.push(c);
      if (s < 2) {
        addCardiomyocyte(
          group,
          [
            [r(-1.9, 0.9), y, z],
            [r(-0.3, 0.7) + 0.65, y + 0.78, z],
          ],
          0.19,
          false,
          r
        );
      }
    }
  }

  // Capillaries weaving across fibers
  const capMat = ten(0xe04f5c, 0.34, 0, 0.5, { bump: false });
  for (const y of [-1.15, 0.42, 1.28]) {
    const yol = new THREE.CatmullRomCurve3(
      Array.from(
        { length: 8 },
        (_, i) => new THREE.Vector3(-3.35 + i * 0.96, y + Math.sin(i * 1.55) * 0.16, 0.46)
      )
    );
    ekle(group, new THREE.TubeGeometry(yol, 80, 0.1, 12), capMat);
    capCurves.push(yol);
  }

  // Animated biconcave red blood cells flowing through the capillaries
  const rbcGeo = new THREE.TorusGeometry(0.052, 0.032, 8, 16);
  const rbcMat = mat(0xdc2626, { roughness: 0.25, emissive: 0x450a0a, emissiveIntensity: 0.25 });
  const rbcList: { mesh: THREE.Mesh; curve: THREE.CatmullRomCurve3; phase: number; speed: number }[] = [];
  for (const c of capCurves) {
    for (let i = 0; i < 8; i++) {
      const m = new THREE.Mesh(rbcGeo, rbcMat);
      group.add(m);
      rbcList.push({ mesh: m, curve: c, phase: i / 8, speed: 0.22 });
    }
  }

  // Coordinated electrical wave propagating left -> right
  const impulse = createFlowSystem(
    pulseCurves.map((c, idx) => ({
      curve: c,
      speed: 0.85,
      count: 4,
      phase: idx * 0.04,
      color: new THREE.Color(0x5eead4),
      radius: 0.062,
    }))
  );
  group.add(impulse.mesh);

  return {
    group,
    bg: "radial-gradient(circle at 50% 45%, #381826, #070812 78%)",
    camDist: 9.0,
    autoRotate: 0.1,
    legend: [
      ["#f6c992", "İnterkalar diskler"],
      ["#dc2626", "Kılcalda alyuvarlar"],
      ["#5eead4", "Eşgüdümlü uyarı dalgası"],
    ],
    update(t) {
      for (const b of rbcList) {
        const u = ((t * b.speed + b.phase) % 1 + 1) % 1;
        b.mesh.position.copy(b.curve.getPointAt(u));
        b.mesh.rotation.set(t * 1.4 + b.phase * 6, t * 0.9, 0);
      }
      impulse.update(t);
      const f = (t / 0.857) % 1;
      const beat = Math.exp(-((f - 0.2) ** 2) * 120);
      group.scale.set(1 - beat * 0.04, 1 + beat * 0.028, 1);
    },
  };
}

export function buildMicroScenes(): ScaleScene[] {
  return [
    buildAtom(),
    buildGlucose(),
    buildDNA(),
    buildMitochondria(),
    buildHeartCell(),
    buildHeartTissue(),
  ];
}
