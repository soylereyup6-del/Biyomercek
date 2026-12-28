import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import {
  buildRealisticTree,
  cloudTexture,
  createArcCurve,
  createFlowSystem,
  ekle,
  glowTexture,
  grassTexture,
  kure,
  kureInce,
  leafClusterMaterial,
  mat,
  normalizeToHeight,
  rng,
  soilStrataTexture,
  type Context,
  type FlowTrack,
  type ScaleScene,
} from "./olcek-ortak";
import { loadAnatomiGLB } from "./olcek-anatomi";

const texLoader = new THREE.TextureLoader();
const glbLoader = new GLTFLoader();

// ---------- 9: POPÜLASYON (Urban neighborhood plaza + diverse human figures + animated gene-flow network) ----------
function buildPopulation(ctx: Context): ScaleScene {
  const group = new THREE.Group();
  const r = rng(901);

  // Layered urban plaza base
  ekle(
    group,
    new THREE.CylinderGeometry(3.75, 3.9, 0.28, 48),
    mat(0x1f2a3d, { roughness: 0.9 }),
    [0, -1.62, 0]
  );
  ekle(
    group,
    new THREE.CylinderGeometry(3.7, 3.7, 0.06, 48),
    mat(0x334155, { roughness: 0.85 }),
    [0, -1.45, 0]
  );

  // Radial green park islands inside the neighborhood
  const grassTex = grassTexture(99, 108);
  const parkMat = mat(0xffffff, { roughness: 0.95 });
  parkMat.map = grassTex;
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + 0.4;
    const isl = ekle(
      group,
      new THREE.CylinderGeometry(0.95, 1.0, 0.08, 24),
      parkMat,
      [Math.cos(ang) * 1.65, -1.4, Math.sin(ang) * 1.65]
    );
    isl.scale.set(1.15, 1, 0.85);
  }
  // Central plaza circle
  ekle(
    group,
    new THREE.CylinderGeometry(0.75, 0.78, 0.09, 32),
    mat(0x475569, { roughness: 0.75 }),
    [0, -1.39, 0]
  );
  ekle(
    group,
    new THREE.RingGeometry(0.7, 0.75, 48).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0x3fd0c9, transparent: true, opacity: 0.5, side: THREE.DoubleSide }),
    [0, -1.33, 0]
  );
  // Sampling perimeter ring (≈ 1-5 km neighborhood scale)
  ekle(
    group,
    new THREE.RingGeometry(3.52, 3.58, 72).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: 0x5ee0a0, transparent: true, opacity: 0.35, side: THREE.DoubleSide }),
    [0, -1.4, 0]
  );

  // Low-rise stylized city buildings framing the back arc (gives clear "Bir kentteki insanlar" context!)
  const bldgMat = mat(0x28364f, { roughness: 0.65, metalness: 0.15 });
  const winMat = mat(0xfde68a, { emissive: 0xf59e0b, emissiveIntensity: 0.65, roughness: 0.3 });
  const bldgAngles = [-2.6, -2.25, -1.9, -1.55, -1.2, -0.85, -0.5, 2.7];
  for (let i = 0; i < bldgAngles.length; i++) {
    const a = bldgAngles[i];
    const rad = r(2.65, 3.05);
    const w = r(0.55, 0.85);
    const d = r(0.45, 0.68);
    const h = r(0.85, 1.95);
    const bx = Math.cos(a) * rad;
    const bz = Math.sin(a) * rad;
    const bGrp = new THREE.Group();
    bGrp.position.set(bx, -1.42, bz);
    bGrp.lookAt(0, -1.42, 0);
    ekle(bGrp, new THREE.BoxGeometry(w, h, d), bldgMat, [0, h * 0.5, 0]);
    // Roof ledge + small rooftop accent
    ekle(bGrp, new THREE.BoxGeometry(w + 0.06, 0.06, d + 0.06), mat(0x3b4d6e), [0, h + 0.03, 0]);
    if (i % 2 === 0) ekle(bGrp, new THREE.BoxGeometry(w * 0.32, 0.12, d * 0.32), mat(0x475569), [0, h + 0.12, 0]);
    // Glowing window grid on front face (facing plaza!)
    const cols = Math.max(2, Math.floor(w / 0.22));
    const rows = Math.max(2, Math.floor(h / 0.34));
    for (let rr = 0; rr < rows; rr++) {
      for (let cc = 0; cc < cols; cc++) {
        if (r() < 0.22) continue;
        ekle(
          bGrp,
          new THREE.PlaneGeometry(0.11, 0.14),
          winMat,
          [(cc - (cols - 1) * 0.5) * 0.19, 0.28 + rr * 0.3, d * 0.5 + 0.008]
        );
      }
    }
    group.add(bGrp);
  }

  // Park trees framing walkways
  const leafMat = leafClusterMaterial(112, 911);
  const treeCoords: [number, number, number][] = [
    [-1.75, 1.35, 0.62],
    [1.85, 1.15, 0.58],
    [-1.15, -1.7, 0.55],
    [1.25, -1.65, 0.6],
    [2.55, 0.35, 0.52],
    [-2.5, 0.25, 0.54],
  ];
  for (let i = 0; i < treeCoords.length; i++) {
    const [tx, tz, ts] = treeCoords[i];
    buildRealisticTree(group, tx, -1.39, tz, ts, i % 3 === 0 ? "pine" : "deciduous", 920 + i, leafMat);
  }

  // Warm streetlamps
  const lampMat = mat(0xfef08a, { emissive: 0xfde047, emissiveIntensity: 1.2 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.15;
    const lx = Math.cos(a) * 1.18;
    const lz = Math.sin(a) * 1.18;
    ekle(group, new THREE.CylinderGeometry(0.015, 0.022, 0.65, 6), mat(0x64748b), [lx, -1.08, lz]);
    ekle(group, kureInce, lampMat, [lx, -0.74, lz], 0.045);
  }

  // Diverse grounded human population using vucut-uzak.glb (natural urban palette)
  const palette = [0x4f7cac, 0xc87d55, 0x5c9b82, 0xa86b7a, 0x7c74a8, 0xd4a459, 0x6b8e9c, 0xb87662];
  const peoplePositions: THREE.Vector3[] = [];
  const peopleObjs: { obj: THREE.Object3D; basePos: THREE.Vector3; phase: number }[] = [];

  // Create natural social clusters (not a robotic square grid!)
  const clusterCenters: [number, number, number][] = [
    [0, 0.1, 8],
    [-1.4, 0.85, 7],
    [1.35, 0.75, 7],
    [-0.9, -0.95, 6],
    [0.95, -0.85, 6],
    [0, 1.95, 6],
  ];
  const coords: [number, number, number][] = [];
  for (const [cx, cz, cnt] of clusterCenters) {
    for (let i = 0; i < cnt; i++) {
      const a = r(0, Math.PI * 2);
      const d = r(0.18, 0.78);
      const px = cx + Math.cos(a) * d;
      const pz = cz + Math.sin(a) * d;
      if (Math.hypot(px, pz) < 3.1) {
        coords.push([px, pz, Math.atan2(cz - pz, cx - px) + r(-0.6, 0.6)]);
      }
    }
  }

  const netGroup = new THREE.Group();
  const tracks: FlowTrack[] = [];
  let flowSys: ReturnType<typeof createFlowSystem> | null = null;
  let ready = false;

  loadAnatomiGLB("vucut-uzak")
    .then((raw) => {
      const matCache = palette.map((c) => mat(c, { roughness: 0.55, metalness: 0.08 }));
      coords.forEach(([x, z, rot], idx) => {
        const clone = raw.clone(true);
        const m = matCache[idx % matCache.length];
        clone.traverse((o: any) => {
          if (o.isMesh) o.material = m;
        });
        const h = r(0.56, 0.7);
        const fig = normalizeToHeight(clone, h);
        fig.position.set(x, -1.42 + h * 0.5, z);
        fig.rotation.y = rot;
        group.add(fig);
        peoplePositions.push(new THREE.Vector3(x, -1.42 + h * 0.92, z));
        peopleObjs.push({ obj: fig, basePos: fig.position.clone(), phase: r(0, 6.28) });
      });

      // Gene-flow / social interaction pulsing arcs linking clusters
      const arcMat = new THREE.LineBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.38 });
      const links: [number, number][] = [];
      for (let i = 0; i < Math.min(20, peoplePositions.length); i++) {
        const a = Math.floor(r(0, peoplePositions.length));
        const b = Math.floor(r(0, peoplePositions.length));
        if (a !== b && peoplePositions[a].distanceTo(peoplePositions[b]) > 0.75) {
          links.push([a, b]);
          const curve = createArcCurve(peoplePositions[a], peoplePositions[b], r(0.55, 1.35));
          const pts = curve.getPoints(28);
          netGroup.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), arcMat));
          tracks.push({
            curve,
            speed: r(0.22, 0.42),
            count: 2,
            phase: r(0, 1),
            color: new THREE.Color(i % 2 ? 0x5eead4 : 0xa78bfa),
            radius: 0.055,
          });
        }
      }
      flowSys = createFlowSystem(tracks);
      netGroup.add(flowSys.mesh);
      group.add(netGroup);

      ready = true;
      ctx.onAsyncReady(9);
      ctx.requestRender();
    })
    .catch(() => ctx.setStatus("İnsan silueti yüklenemedi."));

  return {
    group,
    bg: "radial-gradient(circle at 50% 40%, #1d3054, #070b16 80%)",
    camDist: 9.2,
    autoRotate: 0.12,
    controls: [{ id: "genakisi", label: "Gen akışı ağı", defaultOn: true }],
    legend: [
      ["#38bdf8", "Aynı tür (Homo sapiens)"],
      ["#5eead4", "Gen alışverişi / etkileşim"],
    ],
    update(t, _dt, state) {
      if (!ready) return;
      const showNet = state.genakisi !== false;
      netGroup.visible = showNet;
      if (showNet && flowSys && !ctx.az) flowSys.update(t);
      if (!ctx.az) {
        for (const p of peopleObjs) {
          p.obj.position.y = p.basePos.y + Math.sin(t * 2.2 + p.phase) * 0.014;
        }
      }
    },
  };
}

// ---------- 10: KOMÜNİTE (Multi-species forest-meadow diorama: real Fox + Horse + Humans + Birds + Fungi + Stream + Interaction arcs!) ----------
function buildCommunity(ctx: Context): ScaleScene {
  const group = new THREE.Group();
  const r = rng(1001);

  // Layered soil + meadow diorama slab so NOTHING ever clips under the base
  const strataTex = soilStrataTexture();
  const slabSide = mat(0xffffff, { roughness: 0.96 });
  slabSide.map = strataTex;
  const grassTex = grassTexture(404, 102);
  const topGrass = mat(0xffffff, { roughness: 0.94 });
  topGrass.map = grassTex;
  ekle(group, new THREE.CylinderGeometry(3.65, 3.55, 0.55, 56), slabSide, [0, -1.78, 0]);
  ekle(group, new THREE.CylinderGeometry(3.66, 3.66, 0.08, 56), topGrass, [0, -1.48, 0]);

  const groundY = -1.44;

  // Gently curving stream cutting through the meadow
  const streamCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-3.3, groundY + 0.025, -1.1),
    new THREE.Vector3(-1.3, groundY + 0.025, -0.35),
    new THREE.Vector3(0.4, groundY + 0.025, 0.35),
    new THREE.Vector3(2.2, groundY + 0.025, 0.85),
    new THREE.Vector3(3.45, groundY + 0.025, 1.05),
  ]);
  const waterMat = mat(0x2d8bb8, {
    roughness: 0.14,
    metalness: 0.32,
    opacity: 0.88,
    emissive: 0x0b3550,
    emissiveIntensity: 0.25,
  });
  const streamMesh = ekle(group, new THREE.TubeGeometry(streamCurve, 48, 0.34, 8), waterMat);
  streamMesh.scale.set(1, 0.12, 1);
  streamMesh.position.y = groundY * (1 - 0.12) + 0.02;

  // Wooden footbridge over the stream
  const woodMat = mat(0x7c5838, { roughness: 0.92 });
  for (let i = -3; i <= 3; i++) {
    ekle(group, new THREE.BoxGeometry(0.11, 0.04, 0.62), woodMat, [0.25 + i * 0.13, groundY + 0.09, 0.28]).rotation.y = 0.32;
  }

  // Diverse trees: deciduous oak/beech + conifers (using alpha-cut leaf cluster cards — lush and natural!)
  const oakLeaf = leafClusterMaterial(102, 1011);
  const warmLeaf = leafClusterMaterial(78, 1012);
  const trees: [number, number, number, "deciduous" | "pine"][] = [
    [-2.2, -1.1, 1.25, "deciduous"],
    [-1.4, -2.15, 1.15, "pine"],
    [-0.35, -2.4, 0.95, "deciduous"],
    [1.15, -2.05, 1.25, "deciduous"],
    [2.25, -1.2, 1.1, "pine"],
    [2.45, -0.15, 0.85, "deciduous"],
    [-2.55, 0.85, 0.9, "pine"],
    [-1.75, 2.0, 0.8, "deciduous"],
  ];
  trees.forEach(([x, z, s, tp], i) => {
    buildRealisticTree(group, x, groundY, z, s, tp, 1030 + i, i % 3 === 1 ? warmLeaf : oakLeaf);
  });

  // Ground shrubs, mossy log, stones & wildflower patches
  const shrubMat = leafClusterMaterial(108, 1055);
  for (let i = 0; i < 16; i++) {
    const a = r(0, Math.PI * 2);
    const d = r(1.3, 3.1);
    const sx = Math.cos(a) * d;
    const sz = Math.sin(a) * d;
    const s = r(0.24, 0.42);
    const sh = ekle(group, new THREE.DodecahedronGeometry(s, 1), shrubMat, [sx, groundY + s * 0.45, sz]);
    sh.scale.set(1.25, 0.72, 1.15);
  }
  const rockMat = mat(0x6b7280, { roughness: 0.95 });
  for (let i = 0; i < 9; i++) {
    const a = r(0, Math.PI * 2);
    const d = r(0.5, 2.9);
    const s = r(0.1, 0.24);
    const rk = ekle(group, new THREE.DodecahedronGeometry(s, 0), rockMat, [Math.cos(a) * d, groundY + s * 0.35, Math.sin(a) * d]);
    rk.scale.set(1.3, 0.55, 1.0);
  }
  // Fallen mossy log
  const log = ekle(group, new THREE.CylinderGeometry(0.11, 0.13, 1.25, 10), mat(0x523925, { roughness: 1 }), [-1.6, groundY + 0.09, 1.25]);
  log.rotation.set(0, 0.55, Math.PI / 2);

  // Wildflowers
  const flCols = [0xfde047, 0xf472b6, 0xffffff, 0xc084fc];
  for (let i = 0; i < 28; i++) {
    const a = r(0, Math.PI * 2);
    const d = r(0.65, 3.15);
    ekle(
      group,
      kureInce,
      mat(flCols[i % flCols.length], { emissive: flCols[i % flCols.length], emissiveIntensity: 0.15 }),
      [Math.cos(a) * d, groundY + 0.06, Math.sin(a) * d],
      0.045
    );
  }

  // Decomposers: realistic clustered mushrooms near log and trees
  const mushPos = new THREE.Vector3(-1.35, groundY, 1.55);
  for (const [ox, oz, s] of [
    [0, 0, 1.0],
    [0.2, 0.14, 0.72],
    [-0.18, 0.18, 0.62],
    [2.05, 1.55, 0.85],
    [2.28, 1.72, 0.6],
  ]) {
    const mx = ox > 1 ? ox : mushPos.x + ox;
    const mz = ox > 1 ? oz : mushPos.z + oz;
    ekle(group, new THREE.CylinderGeometry(0.03 * s, 0.045 * s, 0.24 * s, 8), mat(0xf3ead8, { roughness: 0.8 }), [mx, groundY + 0.12 * s, mz]);
    ekle(group, new THREE.SphereGeometry(0.14 * s, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), mat(0xc94f3a, { roughness: 0.6 }), [mx, groundY + 0.21 * s, mz]);
  }

  // Animated birds circling overhead
  const birds: { grp: THREE.Group; lWing: THREE.Mesh; rWing: THREE.Mesh; rad: number; h: number; speed: number; phase: number }[] = [];
  const birdMat = mat(0x1e293b, { double: true });
  for (let i = 0; i < 6; i++) {
    const b = new THREE.Group();
    const wingGeo = new THREE.BoxGeometry(0.22, 0.015, 0.08);
    const lW = new THREE.Mesh(wingGeo, birdMat);
    lW.position.x = -0.11;
    const rW = new THREE.Mesh(wingGeo, birdMat);
    rW.position.x = 0.11;
    b.add(lW, rW);
    group.add(b);
    birds.push({ grp: b, lWing: lW, rWing: rW, rad: r(1.3, 2.7), h: r(0.95, 1.85), speed: r(0.45, 0.72), phase: (i / 6) * Math.PI * 2 });
  }

  // Subtle floating pollinators / fireflies
  const beeData = Array.from({ length: 18 }, () => ({
    a: r(0, 6.28),
    rad: r(0.8, 2.5),
    y: groundY + r(0.25, 0.9),
    sp: r(0.5, 1.2),
  }));
  const beeSprites = beeData.map(() => {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTexture(),
        color: 0xfef08a,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    sp.scale.setScalar(0.12);
    group.add(sp);
    return sp;
  });

  // Animated ecological species interaction arcs (toggleable "İlişki ağı")
  const webGroup = new THREE.Group();
  const webDefs: [THREE.Vector3, THREE.Vector3, number, number][] = [
    [new THREE.Vector3(-2.1, groundY + 0.8, -1.0), new THREE.Vector3(1.15, groundY + 0.65, 1.35), 0x5ee0a0, 1.25], // Bitki -> Otçul (At)
    [new THREE.Vector3(1.15, groundY + 0.65, 1.35), new THREE.Vector3(-0.75, groundY + 0.42, 0.95), 0xfbbf24, 0.85], // Hayvan etkileşimi
    [new THREE.Vector3(-2.1, groundY + 0.8, -1.0), new THREE.Vector3(-1.35, groundY + 0.25, 1.55), 0x38bdf8, 1.1], // Ortak yaşam / Ayrıştırıcı
    [new THREE.Vector3(0.25, groundY + 0.5, 1.8), new THREE.Vector3(1.15, groundY + 0.65, 1.35), 0xa78bfa, 0.8], // İnsan -> diğer türler
  ];
  const webTracks: FlowTrack[] = [];
  for (const [a, b, col, hArc] of webDefs) {
    const curve = createArcCurve(a, b, hArc);
    webGroup.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(curve.getPoints(30)),
        new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.48 })
      )
    );
    webTracks.push({ curve, speed: 0.35, count: 2, phase: 0, color: new THREE.Color(col), radius: 0.06 });
  }
  const webFlow = createFlowSystem(webTracks);
  webGroup.add(webFlow.mesh);
  group.add(webGroup);

  // Load real animated Fox.glb, Horse.glb & human observers!
  const mixers: THREE.AnimationMixer[] = [];
  let loadedCount = 0;
  const markLoaded = () => {
    loadedCount++;
    if (loadedCount >= 3) {
      ctx.onAsyncReady(10);
      ctx.requestRender();
    }
  };

  glbLoader
    .loadAsync("/modeller/Fox.glb")
    .then((gltf) => {
      const fox = gltf.scene;
      fox.traverse((o: any) => {
        if (o.isMesh && o.material) o.material.roughness = 0.72;
      });
      const norm = normalizeToHeight(fox, 0.52);
      norm.position.set(-0.75, groundY + 0.26, 0.95);
      norm.rotation.y = 0.95;
      group.add(norm);
      if (gltf.animations.length) {
        const mixer = new THREE.AnimationMixer(fox);
        const clip = gltf.animations.find((c) => /survey|walk/i.test(c.name)) ?? gltf.animations[0];
        mixer.clipAction(clip).play();
        mixers.push(mixer);
      }
      markLoaded();
    })
    .catch(markLoaded);

  glbLoader
    .loadAsync("/modeller/Horse.glb")
    .then((gltf) => {
      const horse = gltf.scene;
      horse.traverse((o: any) => {
        if (o.isMesh && o.material) o.material.roughness = 0.72;
      });
      const norm = normalizeToHeight(horse, 1.02);
      norm.position.set(1.15, groundY + 0.51, 1.35);
      norm.rotation.y = -2.25;
      group.add(norm);
      if (gltf.animations.length) {
        const mixer = new THREE.AnimationMixer(horse);
        mixer.clipAction(gltf.animations[0]).play();
        mixers.push(mixer);
      }
      markLoaded();
    })
    .catch(markLoaded);

  loadAnatomiGLB("vucut-uzak")
    .then((raw) => {
      const hues = [0x60a5fa, 0xfbbf24, 0xf472b6];
      const spots: [number, number, number][] = [
        [0.05, 1.78, 0.6],
        [0.48, 1.98, 2.5],
        [-0.35, 2.15, 1.1],
      ];
      spots.forEach(([x, z, rot], i) => {
        const clone = raw.clone(true);
        const m = mat(hues[i], { roughness: 0.55 });
        clone.traverse((o: any) => {
          if (o.isMesh) o.material = m;
        });
        const h = 0.68;
        const fig = normalizeToHeight(clone, h);
        fig.position.set(x, groundY + h * 0.5, z);
        fig.rotation.y = rot;
        group.add(fig);
      });
      markLoaded();
    })
    .catch(markLoaded);

  return {
    group,
    bg: "radial-gradient(circle at 50% 35%, #1d3a42, #070d14 82%)",
    camDist: 9.2,
    autoRotate: 0.1,
    controls: [{ id: "iliski", label: "İlişki ağı", defaultOn: true }],
    legend: [
      ["#5ee0a0", "Bitkiler (üretici)"],
      ["#fbbf24", "Hayvanlar (tüketici)"],
      ["#38bdf8", "Mantarlar (ayrıştırıcı)"],
    ],
    update(t, dt, state) {
      const showWeb = state.iliski !== false;
      webGroup.visible = showWeb;
      if (showWeb && !ctx.az) webFlow.update(t);
      if (!ctx.az) {
        for (const m of mixers) m.update(dt * 0.75);
        for (const b of birds) {
          const a = t * b.speed + b.phase;
          b.grp.position.set(Math.cos(a) * b.rad, b.h + Math.sin(t * 1.4 + b.phase) * 0.14, Math.sin(a) * b.rad);
          b.grp.rotation.y = -a;
          const flap = Math.sin(t * 11 + b.phase * 3) * 0.55;
          b.lWing.rotation.z = flap;
          b.rWing.rotation.z = -flap;
        }
        beeSprites.forEach((s, i) => {
          const d = beeData[i];
          const a = d.a + t * d.sp * 0.25;
          s.position.set(Math.cos(a) * d.rad, d.y + Math.sin(t * 2.4 + i) * 0.12, Math.sin(a) * d.rad);
        });
      }
    },
  };
}

// ---------- 11: EKOSİSTEM (Stratified watershed cutaway: mountain + forest + animated river/lake + village + sun/rain/cycles!) ----------
function buildEcosystem(): ScaleScene {
  const group = new THREE.Group();
  const r = rng(1101);

  // Stratified earth cutaway block (museum-grade geological slab!)
  const strataTex = soilStrataTexture();
  const strataMat = mat(0xffffff, { roughness: 0.96 });
  strataMat.map = strataTex;
  const grassTex = grassTexture(1107, 104);
  const landMat = mat(0xffffff, { roughness: 0.94 });
  landMat.map = grassTex;

  ekle(group, new THREE.CylinderGeometry(3.65, 3.55, 1.05, 56), strataMat, [0, -1.92, 0]);
  ekle(group, new THREE.CylinderGeometry(3.66, 3.66, 0.1, 56), landMat, [0, -1.38, 0]);
  const groundY = -1.33;

  // Embedded groundwater pocket visible in cutaway wall
  const gwMat = mat(0x2898d4, { opacity: 0.65, roughness: 0.2, emissive: 0x0b3a5e, emissiveIntensity: 0.35 });
  const gw = ekle(group, new THREE.CylinderGeometry(1.4, 1.35, 0.26, 28, 1, false, -0.4, 2.2), gwMat, [1.55, -2.02, 1.65]);
  gw.rotation.y = 0.7;

  // Mountain peaks with snow caps (back-left)
  const rockMat = mat(0x646e78, { roughness: 0.94 });
  const snowMat = mat(0xeef4fa, { roughness: 0.65 });
  const peaks: [number, number, number, number][] = [
    [-1.75, -1.55, 1.18, 2.35],
    [-0.55, -2.15, 0.92, 1.85],
    [-2.55, -0.75, 0.85, 1.48],
  ];
  for (const [px, pz, rad, h] of peaks) {
    ekle(group, new THREE.ConeGeometry(rad, h, 8), rockMat, [px, groundY + h * 0.5 - 0.05, pz]).rotation.y = r(0, 2);
    const capH = h * 0.36;
    ekle(group, new THREE.ConeGeometry(rad * 0.38, capH, 8), snowMat, [px, groundY + h - capH * 0.5 - 0.03, pz]);
  }

  // Animated shimmering lake (front-right) with normal map from /doga/su.jpg
  const suNorm = texLoader.load("/doga/su.jpg");
  suNorm.wrapS = suNorm.wrapT = THREE.RepeatWrapping;
  suNorm.repeat.set(3, 3);
  const lakeMat = new THREE.MeshStandardMaterial({
    color: 0x1d82b8,
    roughness: 0.12,
    metalness: 0.38,
    normalMap: suNorm,
    normalScale: new THREE.Vector2(0.7, 0.7),
    transparent: true,
    opacity: 0.88,
  });
  const lake = ekle(group, new THREE.CylinderGeometry(1.55, 1.5, 0.14, 36), lakeMat, [1.2, groundY + 0.03, 1.05]);
  lake.scale.set(1.12, 1, 0.85);
  // Sandy shoreline ring
  const shore = ekle(group, new THREE.RingGeometry(1.48, 1.72, 36).rotateX(-Math.PI / 2), mat(0xb8a37c, { roughness: 0.96 }), [1.2, groundY + 0.02, 1.05]);
  shore.scale.set(1.12, 1, 0.85);

  // Winding river feeding from mountain foot cleanly along ground into lake
  const riverCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.35, 0.22, -1.1),
    new THREE.Vector3(-0.75, 0.03, -0.38),
    new THREE.Vector3(0.05, 0.02, 0.24),
    new THREE.Vector3(0.68, 0.015, 0.72),
  ]);
  const riverMesh = ekle(group, new THREE.TubeGeometry(riverCurve, 36, 0.19, 8), lakeMat, [0, groundY + 0.01, 0]);
  riverMesh.scale.set(1, 0.22, 1);

  // Tiny fish silhouettes glinting inside lake
  const fishMat = mat(0xfdba74, { emissive: 0xea580c, emissiveIntensity: 0.3 });
  const fishes = Array.from({ length: 6 }, (_, i) => {
    const f = ekle(group, kureInce, fishMat, [1.2, groundY + 0.04, 1.05], [0.09, 0.03, 0.04]);
    return { f, phase: (i / 6) * Math.PI * 2, rad: r(0.35, 1.05) };
  });

  // Rich forest on slopes & plains
  const fLeaf = leafClusterMaterial(104, 1122);
  for (let i = 0; i < 18; i++) {
    const a = r(-0.6, 3.6);
    const d = r(1.3, 3.05);
    const tx = Math.cos(a) * d;
    const tz = Math.sin(a) * d;
    if (Math.hypot(tx - 1.2, tz - 1.05) < 1.85) continue;
    if (Math.hypot(tx + 1.75, tz + 1.55) < 1.15) continue;
    buildRealisticTree(group, tx, groundY, tz, r(0.45, 0.75), i % 2 ? "pine" : "deciduous", 1130 + i, fLeaf);
  }

  // Small human settlement patch (cottages + sunlit farm plots)
  const wallMat = mat(0xe2d6c3, { roughness: 0.85 });
  const roofMat = mat(0xb54b38, { roughness: 0.8 });
  const winMat = mat(0xfef08a, { emissive: 0xf59e0b, emissiveIntensity: 0.6 });
  const houses: [number, number, number][] = [
    [-0.95, 1.45, 0.2],
    [-1.4, 1.75, 0.7],
    [-0.6, 1.9, -0.3],
    [-1.75, 1.1, 0.5],
  ];
  for (const [hx, hz, ry] of houses) {
    const h = new THREE.Group();
    h.position.set(hx, groundY, hz);
    h.rotation.y = ry;
    ekle(h, new THREE.BoxGeometry(0.32, 0.24, 0.26), wallMat, [0, 0.12, 0]);
    ekle(h, new THREE.ConeGeometry(0.28, 0.22, 4), roofMat, [0, 0.34, 0]).rotation.y = Math.PI / 4;
    ekle(h, new THREE.PlaneGeometry(0.08, 0.08), winMat, [0, 0.14, 0.135]);
    group.add(h);
  }

  // Glowing Sun + soft diagonal sunlight rays
  const sunGroup = new THREE.Group();
  sunGroup.position.set(-2.35, 2.05, -0.6);
  ekle(
    sunGroup,
    kure,
    new THREE.MeshBasicMaterial({ color: 0xffe07d }),
    [0, 0, 0],
    0.42
  );
  const sunGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture(),
      color: 0xffd166,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  sunGlow.scale.setScalar(2.4);
  sunGroup.add(sunGlow);
  group.add(sunGroup);

  // Sculpted clouds floating above lake & mountains
  const cloudMat = mat(0xeef4fb, { roughness: 0.9, opacity: 0.9 });
  const clouds: THREE.Group[] = [];
  for (const [cx, cy, cz, cs] of [
    [1.15, 1.85, 0.25, 0.95],
    [-0.9, 1.92, -1.25, 0.8],
  ]) {
    const cl = new THREE.Group();
    cl.position.set(cx, cy, cz);
    for (const [ox, oy, oz, rr] of [
      [0, 0, 0, 0.38],
      [-0.36, -0.06, 0.05, 0.28],
      [0.36, -0.04, -0.04, 0.3],
      [0.14, 0.16, 0.02, 0.26],
      [-0.18, 0.12, -0.05, 0.24],
    ]) {
      ekle(cl, kureInce, cloudMat, [ox * cs, oy * cs, oz * cs], rr * cs);
    }
    group.add(cl);
    clouds.push(cl);
  }

  // Animated rain droplets under mountain cloud
  const rainDrops = Array.from({ length: 28 }, () => ({
    x: -0.9 + r(-0.55, 0.55),
    z: -1.25 + r(-0.4, 0.4),
    phase: r(0, 1),
  }));
  const rainMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.72 });
  const rainMeshes = rainDrops.map((d) => {
    const m = ekle(group, new THREE.CylinderGeometry(0.01, 0.01, 0.16, 4), rainMat, [d.x, 1, d.z]);
    return { m, d };
  });

  // Animated Biogeochemical Cycles (Energy flow, Water cycle, CO2/O2 gas exchange!)
  const cycleGroup = new THREE.Group();
  const cTracks: FlowTrack[] = [
    // Solar energy inflow (gold)
    {
      curve: createArcCurve(new THREE.Vector3(-2.1, 1.75, -0.4), new THREE.Vector3(-0.35, groundY + 0.8, 0.9), 0.2),
      speed: 0.55,
      count: 4,
      phase: 0,
      color: new THREE.Color(0xfde047),
      radius: 0.075,
    },
    {
      curve: createArcCurve(new THREE.Vector3(-2.1, 1.75, -0.4), new THREE.Vector3(1.1, groundY + 0.3, 1.0), 0.15),
      speed: 0.5,
      count: 3,
      phase: 0.3,
      color: new THREE.Color(0xfde047),
      radius: 0.065,
    },
    // Evaporation: Lake -> Cloud (sky blue)
    {
      curve: new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.25, groundY + 0.2, 0.95),
        new THREE.Vector3(1.4, 0.25, 0.55),
        new THREE.Vector3(1.18, 1.55, 0.25),
      ]),
      speed: 0.42,
      count: 5,
      phase: 0,
      color: new THREE.Color(0x38bdf8),
      radius: 0.07,
    },
    // Cloud advection: Lake cloud -> Mountain cloud
    {
      curve: createArcCurve(new THREE.Vector3(0.9, 1.85, 0.2), new THREE.Vector3(-0.65, 1.9, -1.1), 0.25),
      speed: 0.38,
      count: 4,
      phase: 0.2,
      color: new THREE.Color(0x7dd3fc),
      radius: 0.07,
    },
    // Carbon / O2 cycle between forest and atmosphere (emerald green)
    {
      curve: createArcCurve(new THREE.Vector3(-1.8, groundY + 1.0, 0.4), new THREE.Vector3(0.4, groundY + 1.15, 0.25), 0.9),
      speed: 0.36,
      count: 4,
      phase: 0.5,
      color: new THREE.Color(0x4ade80),
      radius: 0.065,
    },
  ];
  for (const tr of cTracks) {
    cycleGroup.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(tr.curve.getPoints(28)),
        new THREE.LineBasicMaterial({ color: tr.color, transparent: true, opacity: 0.32 })
      )
    );
  }
  const cycleFlow = createFlowSystem(cTracks);
  cycleGroup.add(cycleFlow.mesh);
  group.add(cycleGroup);

  return {
    group,
    bg: "radial-gradient(circle at 30% 25%, #26486b, #07101c 80%)",
    camDist: 9.4,
    autoRotate: 0.09,
    controls: [{ id: "dongu", label: "Madde ve enerji döngüsü", defaultOn: true }],
    legend: [
      ["#fde047", "Güneş enerjisi akışı"],
      ["#38bdf8", "Su döngüsü"],
      ["#4ade80", "Karbon / O₂ döngüsü"],
    ],
    update(t, dt, state) {
      const showCycles = state.dongu !== false;
      cycleGroup.visible = showCycles;
      if (showCycles) cycleFlow.update(t);
      suNorm.offset.x += dt * 0.05;
      suNorm.offset.y += dt * 0.03;
      sunGlow.scale.setScalar(2.3 + Math.sin(t * 2.0) * 0.16);
      clouds.forEach((c, i) => {
        c.position.y += Math.sin(t * 0.9 + i * 2.1) * 0.0008;
      });
      for (const rm of rainMeshes) {
        const u = (t * 0.9 + rm.d.phase) % 1;
        rm.m.position.y = 1.65 - u * (1.65 - groundY - 0.1);
      }
      for (const fi of fishes) {
        const a = t * 0.55 + fi.phase;
        fi.f.position.set(1.2 + Math.cos(a) * fi.rad * 0.9, groundY + 0.07, 1.05 + Math.sin(a) * fi.rad * 0.65);
        fi.f.rotation.y = -a;
      }
    },
  };
}

// ---------- 12: BİYOSFER (High-res Earth + swirling clouds + Fresnel biosphere rim + orbital arcs + starfield!) ----------
function buildBiosphere(ctx: Context): ScaleScene {
  const group = new THREE.Group();

  // Deep starfield surrounding the globe
  const starCount = 550;
  const sPos = new Float32Array(starCount * 3);
  const r = rng(1201);
  for (let i = 0; i < starCount; i++) {
    const dir = new THREE.Vector3(r(-1, 1), r(-1, 1), r(-1, 1)).normalize().multiplyScalar(r(5.2, 8.2));
    sPos[i * 3] = dir.x;
    sPos[i * 3 + 1] = dir.y;
    sPos[i * 3 + 2] = dir.z;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({ color: 0xe2e8f0, size: 0.055, transparent: true, opacity: 0.72, depthWrite: false })
  );
  group.add(stars);

  // Earth sphere
  const earthTex = texLoader.load("/dunya.jpg", () => ctx.requestRender());
  earthTex.colorSpace = THREE.SRGBColorSpace;
  const earthMat = new THREE.MeshStandardMaterial({
    map: earthTex,
    roughness: 0.72,
    metalness: 0.08,
  });
  const earth = ekle(group, new THREE.SphereGeometry(2.15, 64, 48), earthMat);
  earth.rotation.z = 0.22; // gentle axial tilt

  // Rotating cloud veil
  const cloudTex = cloudTexture();
  const clouds = ekle(
    group,
    new THREE.SphereGeometry(2.19, 48, 36),
    new THREE.MeshStandardMaterial({
      map: cloudTex,
      transparent: true,
      opacity: 0.52,
      roughness: 0.9,
      depthWrite: false,
    })
  );
  clouds.rotation.z = 0.22;

  // Luminous atmospheric Fresnel shell showing the ultra-thin biosphere envelope
  const atmoMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    uniforms: {
      uFade: { value: 1 },
      uPulse: { value: 1 },
    },
    vertexShader: `
      varying vec3 vN, vV;
      void main() {
        vN = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vV = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      uniform float uFade, uPulse;
      varying vec3 vN, vV;
      void main() {
        float rim = pow(clamp(0.72 - dot(normalize(vN), normalize(vV)), 0.0, 1.0), 2.8);
        vec3 col = mix(vec3(0.22, 0.78, 0.95), vec3(0.36, 0.95, 0.72), rim * 0.5);
        gl_FragColor = vec4(col, rim * 0.95 * uPulse * uFade);
      }
    `,
  });
  const atmo = ekle(group, new THREE.SphereGeometry(2.42, 48, 36), atmoMat);

  // Thin glowing biosphere belt + biome connection arcs (toggleable "Biyosfer kabuğu")
  const shellGroup = new THREE.Group();
  const ring1 = ekle(
    shellGroup,
    new THREE.TorusGeometry(2.26, 0.015, 10, 128),
    new THREE.MeshBasicMaterial({ color: 0x5ee0a0, transparent: true, opacity: 0.7 })
  );
  ring1.rotation.x = Math.PI / 2;
  const ring2 = ekle(
    shellGroup,
    new THREE.TorusGeometry(2.26, 0.01, 8, 128),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 })
  );
  ring2.rotation.set(Math.PI / 2 + 0.4, 0.2, 0);

  // Connected global ecosystem flow arcs
  const arcCoords: [[number, number], [number, number]][] = [
    [[0.4, 0.5], [1.1, 0.75]], // Anatolia/Europe <-> Asia
    [[-0.8, 0.3], [0.4, 0.5]], // Americas <-> Africa/Europe
    [[0.55, -0.35], [1.45, -0.45]], // Africa <-> Oceania
    [[-0.7, -0.2], [0.25, -0.15]], // Amazon <-> Congo
  ];
  const ll2v = (lat: number, lon: number, rad = 2.18) =>
    new THREE.Vector3(
      rad * Math.cos(lat) * Math.cos(lon),
      rad * Math.sin(lat),
      rad * Math.cos(lat) * Math.sin(lon)
    );
  const bTracks: FlowTrack[] = [];
  for (const [p1, p2] of arcCoords) {
    const a = ll2v(p1[1], p1[0]);
    const b = ll2v(p2[1], p2[0]);
    const mid = a.clone().add(b).multiplyScalar(0.5).normalize().multiplyScalar(2.75);
    const curve = new THREE.CatmullRomCurve3([a, mid, b]);
    shellGroup.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(curve.getPoints(32)),
        new THREE.LineBasicMaterial({ color: 0x5eead4, transparent: true, opacity: 0.48 })
      )
    );
    bTracks.push({ curve, speed: 0.32, count: 2, phase: r(0, 1), color: new THREE.Color(0x5ee0a0), radius: 0.055 });
  }
  const bFlow = createFlowSystem(bTracks);
  shellGroup.add(bFlow.mesh);
  earth.add(shellGroup);

  return {
    group,
    bg: "radial-gradient(circle at 50% 45%, #0d1f3a, #02040a 76%)",
    camDist: 8.8,
    autoRotate: 0.14,
    controls: [{ id: "kabuk", label: "Biyosfer kabuğu", defaultOn: true }],
    legend: [
      ["#38bdf8", "Hidrosfer ve atmosfer"],
      ["#5ee0a0", "Yaşam kuşağı (≈ 20 km ince kabuk)"],
    ],
    update(t, _dt, state) {
      const showShell = state.kabuk !== false;
      shellGroup.visible = showShell;
      atmo.visible = showShell;
      atmoMat.uniforms.uPulse.value = 0.88 + Math.sin(t * 1.4) * 0.12;
      if (showShell && !ctx.az) bFlow.update(t);
      if (!ctx.az) {
        clouds.rotation.y = t * 0.04;
        stars.rotation.y = -t * 0.015;
      }
    },
  };
}

export function buildEcologyScenes(ctx: Context): ScaleScene[] {
  return [buildPopulation(ctx), buildCommunity(ctx), buildEcosystem(), buildBiosphere(ctx)];
}
