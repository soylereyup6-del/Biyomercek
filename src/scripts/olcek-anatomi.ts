import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import {
  createFlowSystem,
  ekle,
  glowTexture,
  mat,
  ten,
  type Context,
  type FlowTrack,
  type ScaleScene,
} from "./olcek-ortak";

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const glbCache: Record<string, Promise<THREE.Group>> = {};

export function loadAnatomiGLB(name: string): Promise<THREE.Group> {
  return (glbCache[name] ||= loader
    .loadAsync(`/anatomi/${name}.glb`)
    .then((g) => g.scene));
}

function nodePath(obj: THREE.Object3D): string {
  const names: string[] = [];
  let cur: THREE.Object3D | null = obj;
  while (cur) {
    if (cur.name) names.push(cur.name);
    cur = cur.parent;
  }
  return names.join(" ").toLowerCase();
}

// Accurate pulmonary vs systemic vessel classification (fixes pulmonary_vein bug!)
function vesselKind(path: string): "artery" | "vein" {
  if (/pulmonary_vein/.test(path)) return "artery"; // O2-rich from lungs to left atrium
  if (/pulmonary_art|pulmonary_trunk/.test(path)) return "vein"; // CO2-rich from right ventricle to lungs
  if (/vein|venous|vena|sinus/.test(path)) return "vein";
  return "artery";
}

function makeXrayMaterial(opacityBoost = 1, tint = 0x67e8f9) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    uniforms: {
      uFade: { value: 1 },
      uOpacity: { value: opacityBoost },
      uBaseColor: { value: new THREE.Color(0x164e63) },
      uRimColor: { value: new THREE.Color(tint) },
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
      uniform float uFade, uOpacity;
      uniform vec3 uBaseColor, uRimColor;
      varying vec3 vN, vV;
      void main() {
        float ndotv = abs(dot(normalize(vN), normalize(vV)));
        float f = pow(1.0 - ndotv, 1.9);
        vec3 col = mix(uBaseColor, uRimColor, f);
        float a = (0.045 + 0.56 * f) * uOpacity * uFade;
        gl_FragColor = vec4(col, a);
      }
    `,
  });
}

// Sample real vertex cloud of vucut.glb in its normalized coordinate space
// to place arm/leg vessels, lungs, brain glow, and pedestal accurately inside the silhouette.
function sampleBodyCenter(
  root: THREE.Object3D,
  yMin: number,
  yMax: number,
  xFilter: (x: number) => boolean
): THREE.Vector3 | null {
  root.updateWorldMatrix(true, true);
  const sum = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  let count = 0;
  root.traverse((o: any) => {
    if (!o.isMesh || !o.geometry?.attributes?.position) return;
    const pos = o.geometry.attributes.position;
    const m = o.matrixWorld;
    const step = Math.max(1, Math.floor(pos.count / 6000));
    for (let i = 0; i < pos.count; i += step) {
      tmp.fromBufferAttribute(pos, i).applyMatrix4(m);
      if (tmp.y >= yMin && tmp.y <= yMax && xFilter(tmp.x)) {
        sum.add(tmp);
        count++;
      }
    }
  });
  return count > 0 ? sum.multiplyScalar(1 / count) : null;
}

// Measure body width profile & create anatomically positioned limb vessels + lungs
function buildSupplementalCirculatory(
  vucutObj: THREE.Object3D,
  damarObj: THREE.Object3D,
  artMat: THREE.Material,
  veinMat: THREE.Material
) {
  const grp = new THREE.Group();
  const vBox = new THREE.Box3().setFromObject(vucutObj);
  const h = vBox.max.y - vBox.min.y;
  const cx = (vBox.min.x + vBox.max.x) * 0.5;
  const cz = (vBox.min.z + vBox.max.z) * 0.5;
  const fy = (f: number) => vBox.min.y + h * f; // 0 = feet, 1 = crown

  // Approximate shoulder/arm/leg centers from real vertices
  const shoulderY = fy(0.815);
  const elbowY = fy(0.625);
  const wristY = fy(0.49);
  const handY = fy(0.425);
  const pelvisY = fy(0.51);
  const thighY = fy(0.36);
  const kneeY = fy(0.245);
  const ankleY = fy(0.055);
  const footY = fy(0.015);
  const neckY = fy(0.86);
  const headY = fy(0.935);

  const flowTracks: FlowTrack[] = [];

  const getPt = (yNorm: number, side: number, isArm: boolean, fallbackX: number) => {
    const yc = fy(yNorm);
    const band = h * 0.025;
    const minAbsX = isArm ? h * 0.095 : h * 0.012;
    const pt = sampleBodyCenter(vucutObj, yc - band, yc + band, (x) =>
      side > 0 ? x > cx + minAbsX : x < cx - minAbsX
    );
    if (pt) return pt;
    return new THREE.Vector3(cx + side * fallbackX * h, yc, cz);
  };

  // Heart anchor (approx center of heart)
  const heartPos = new THREE.Vector3(cx + h * 0.015, fy(0.742), cz + h * 0.015);
  const dBox = new THREE.Box3().setFromObject(damarObj);
  const chestTopY = Math.min(fy(0.835), dBox.max.y);

  // Subtle translucent lung lobes flanking the heart (pulmonary loop clarity)
  const lungMat = new THREE.MeshPhysicalMaterial({
    color: 0xe68fa8,
    roughness: 0.6,
    metalness: 0.0,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    side: THREE.FrontSide,
    emissive: 0x5c1d35,
    emissiveIntensity: 0.25,
  });
  const lungs = new THREE.Group();
  for (const side of [-1, 1]) {
    const lobe = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 18), lungMat);
    lobe.scale.set(h * 0.052, h * 0.082, h * 0.048);
    lobe.position.set(cx + side * h * 0.052, fy(0.768), cz + h * 0.008);
    lobe.rotation.z = side * -0.14;
    lungs.add(lobe);
  }
  grp.add(lungs);

  // Trachea schematic stub for lung clarity
  const tracheaMat = mat(0xdbeafe, { opacity: 0.22, depthWrite: false });
  ekle(
    lungs,
    new THREE.CylinderGeometry(h * 0.008, h * 0.009, h * 0.065, 10),
    tracheaMat,
    [cx, fy(0.835), cz + h * 0.004]
  );

  // Helper to add paired parallel artery & vein tube + flow tracks
  const addVesselPair = (pts: THREE.Vector3[], rArt: number, rVein: number, offset: number, speed: number, count: number) => {
    const artPts = pts.map((p, i) => {
      const f = i / Math.max(1, pts.length - 1);
      return p.clone().add(new THREE.Vector3(-offset * (0.4 + 0.6 * f), 0, offset * 0.45));
    });
    const veinPts = pts.map((p, i) => {
      const f = i / Math.max(1, pts.length - 1);
      return p.clone().add(new THREE.Vector3(offset * (0.4 + 0.6 * f), 0, -offset * 0.45));
    });
    const cArt = new THREE.CatmullRomCurve3(artPts);
    const cVein = new THREE.CatmullRomCurve3(veinPts.reverse());
    ekle(grp, new THREE.TubeGeometry(cArt, 36, rArt, 8), artMat);
    ekle(grp, new THREE.TubeGeometry(cVein, 36, rVein, 8), veinMat);

    flowTracks.push({
      curve: cArt,
      speed,
      count,
      phase: 0,
      color: new THREE.Color(0xff5a5f),
      radius: rArt * 1.05,
    });
    flowTracks.push({
      curve: cVein,
      speed,
      count,
      phase: 0.5,
      color: new THREE.Color(0x60a5fa),
      radius: rVein * 1.05,
    });
  };

  const rMain = h * 0.0062;
  const rSmall = h * 0.0046;
  const off = h * 0.0062;

  // Head / Carotid-Jugular loops
  for (const side of [-1, 1]) {
    const base = new THREE.Vector3(cx + side * h * 0.018, fy(0.81), cz + h * 0.012);
    const neck = new THREE.Vector3(cx + side * h * 0.02, neckY, cz + h * 0.008);
    const head = new THREE.Vector3(cx + side * h * 0.024, headY, cz + h * 0.005);
    addVesselPair([base, neck, head], rSmall, rSmall * 1.08, off * 0.58, 0.42, 3);
  }

  // Arms: Subclavian -> Brachial -> Radial/Ulnar -> Hand
  for (const side of [-1, 1]) {
    const archStart = new THREE.Vector3(cx + side * h * 0.022, Math.min(fy(0.802), chestTopY), cz + h * 0.012);
    const shoulder = new THREE.Vector3(cx + side * h * 0.102, shoulderY, cz);
    const upper = getPt(0.72, side, true, 0.125);
    const elbow = getPt(0.625, side, true, 0.155);
    const forearm = getPt(0.55, side, true, 0.185);
    const wrist = getPt(0.49, side, true, 0.215);
    const hand = wrist.clone().lerp(new THREE.Vector3(wrist.x + side * h * 0.02, handY, wrist.z), 0.72);
    addVesselPair([archStart, shoulder, upper, elbow, forearm, wrist, hand], rSmall, rSmall * 1.05, off * 0.62, 0.34, 5);
  }

  // Legs: External Iliac -> Femoral -> Popliteal -> Tibial -> Foot (smoother pelvis transition)
  for (const side of [-1, 1]) {
    const iliac = new THREE.Vector3(cx + side * h * 0.028, pelvisY, cz + h * 0.008);
    const thigh = getPt(0.36, side, false, 0.056);
    const hip = iliac.clone().lerp(thigh, 0.38).add(new THREE.Vector3(side * h * 0.012, 0, 0));
    const knee = getPt(0.245, side, false, 0.052);
    const calf = getPt(0.145, side, false, 0.052);
    const ankle = getPt(0.055, side, false, 0.048);
    const foot = new THREE.Vector3(ankle.x, footY, ankle.z + h * 0.028);
    addVesselPair([iliac, hip, thigh, knee, calf, ankle, foot], rMain, rMain * 1.08, off * 0.72, 0.28, 7);
  }

  // Central Aorta & Vena Cava flow highways inside torso
  const aortaCurve = new THREE.CatmullRomCurve3([
    heartPos.clone().add(new THREE.Vector3(h * 0.004, h * 0.02, h * 0.006)),
    new THREE.Vector3(cx + h * 0.01, fy(0.795), cz + h * 0.002),
    new THREE.Vector3(cx + h * 0.006, fy(0.68), cz - h * 0.004),
    new THREE.Vector3(cx + h * 0.006, fy(0.54), cz - h * 0.002),
    new THREE.Vector3(cx + h * 0.026, pelvisY, cz + h * 0.006),
  ]);
  const cavaCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(cx - h * 0.018, pelvisY, cz),
    new THREE.Vector3(cx - h * 0.014, fy(0.62), cz + h * 0.004),
    new THREE.Vector3(cx - h * 0.018, fy(0.74), cz + h * 0.006),
    heartPos.clone().add(new THREE.Vector3(-h * 0.024, h * 0.008, h * 0.005)),
  ]);
  flowTracks.push(
    { curve: aortaCurve, speed: 0.48, count: 6, phase: 0, color: new THREE.Color(0xff6b6b), radius: h * 0.0065 },
    { curve: cavaCurve, speed: 0.42, count: 6, phase: 0.2, color: new THREE.Color(0x60a5fa), radius: h * 0.0065 }
  );

  // Pulmonary loop curves (Heart <-> Lungs!)
  for (const side of [-1, 1]) {
    const lungTarget = new THREE.Vector3(cx + side * h * 0.052, fy(0.77), cz + h * 0.008);
    // Pulmonary artery (blue: right heart -> lung)
    const pa = new THREE.CatmullRomCurve3([
      heartPos.clone().add(new THREE.Vector3(-h * 0.01, h * 0.014, h * 0.018)),
      new THREE.Vector3(cx + side * h * 0.025, fy(0.776), cz + h * 0.016),
      lungTarget.clone().add(new THREE.Vector3(0, h * 0.012, 0)),
    ]);
    // Pulmonary vein (red: lung -> left heart)
    const pv = new THREE.CatmullRomCurve3([
      lungTarget.clone().add(new THREE.Vector3(0, -h * 0.015, 0.004)),
      new THREE.Vector3(cx + side * h * 0.028, fy(0.752), cz + h * 0.014),
      heartPos.clone().add(new THREE.Vector3(h * 0.016, h * 0.004, h * 0.006)),
    ]);
    flowTracks.push(
      { curve: pa, speed: 0.65, count: 3, phase: 0, color: new THREE.Color(0x38bdf8), radius: h * 0.0055 },
      { curve: pv, speed: 0.65, count: 3, phase: 0.3, color: new THREE.Color(0xff5a5f), radius: h * 0.0055 }
    );
  }

  // Soft glowing brain accent inside head for organ system clarity
  const brainGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture(),
      color: 0xa78bfa,
      transparent: true,
      opacity: 0.25,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  brainGlow.position.set(cx, fy(0.945), cz);
  brainGlow.scale.setScalar(h * 0.085);
  grp.add(brainGlow);

  const flow = createFlowSystem(flowTracks);
  grp.add(flow.mesh);

  return { grp, lungs, flow, heartPos };
}

function makeHeartMaterials() {
  const leftMuscle = ten(0xb8353f, 1, 0, 0.55, { roughness: 0.5, clearcoat: 0.18, bump: true });
  const rightMuscle = ten(0x7c3458, 1, 0, 0.5, { roughness: 0.52, clearcoat: 0.16, bump: true });
  const septum = ten(0xa64e48, 1, 0, 0.42, { roughness: 0.58, clearcoat: 0.12, bump: true });
  const valve = ten(0xf0dfc8, 1, 0, 0.35, { roughness: 0.42, clearcoat: 0.16, bump: false });
  const art = ten(0xd9363f, 1, 0, 0.62, { roughness: 0.4, clearcoat: 0.24, bump: false });
  const vein = ten(0x366fd6, 1, 0, 0.62, { roughness: 0.4, clearcoat: 0.24, bump: false });
  return { leftMuscle, rightMuscle, septum, valve, art, vein, all: [leftMuscle, rightMuscle, septum, valve, art, vein] };
}

function colorHeartAndVessels(
  root: THREE.Object3D,
  mats: ReturnType<typeof makeHeartMaterials>,
  isVesselFile: boolean
) {
  root.traverse((o: any) => {
    if (!o.isMesh) return;
    const s = nodePath(o);
    if (isVesselFile) {
      o.material = vesselKind(s) === "vein" ? mats.vein : mats.art;
    } else if (/valve|chord|papillary/.test(s)) {
      o.material = mats.valve;
    } else if (/septum/.test(s)) {
      o.material = mats.septum;
    } else if (/right_/.test(s)) {
      o.material = mats.rightMuscle;
    } else {
      o.material = mats.leftMuscle;
    }
  });
}

// Keep only the heart's own great vessels & coronary vessels when showing standalone Heart
const HEART_VESSEL_RE =
  /ascending_aorta|aortic_arch|pulmonary_trunk|pulmonary_artery|pulmonary_vein|superior_vena_cava|coronary|cardiac_vein|anterior_descending|marginal|diagonal_branch|oblique_vein|posterior_vein/;

// Build shared anatomical assemblies for Levels 6, 7, 8
export function buildAnatomyScenes(ctx: Context): ScaleScene[] {
  const cutPlane = new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);

  // ---------- 6: ORGAN (Kalp + great vessels + coronaries + cutaway + flow) ----------
  const heartGroup = new THREE.Group();
  const heartPivot = new THREE.Group();
  heartGroup.add(heartPivot);
  const hMats = makeHeartMaterials();
  let heartFlow: ReturnType<typeof createFlowSystem> | null = null;
  let heartReady = false;

  Promise.all([loadAnatomiGLB("kalp"), loadAnatomiGLB("damar")])
    .then(([kalpRaw, damarRaw]) => {
      const kClone = kalpRaw.clone(true);
      colorHeartAndVessels(kClone, hMats, false);

      // Filter great vessels & coronary vessels aligned naturally with kalp.glb
      const dClone = damarRaw.clone(true);
      dClone.traverse((o: any) => {
        if (!o.isMesh) return;
        const s = nodePath(o);
        if (!HEART_VESSEL_RE.test(s)) {
          o.visible = false;
        } else {
          o.material = vesselKind(s) === "vein" ? hMats.vein : hMats.art;
        }
      });

      const combo = new THREE.Group();
      combo.add(kClone, dClone);

      // Center strictly on the heart geometry (so vessels sprout naturally out of the top!)
      const hBox = new THREE.Box3().setFromObject(kClone);
      const hSize = hBox.getSize(new THREE.Vector3());
      const hCenter = hBox.getCenter(new THREE.Vector3());
      const scale = 3.55 / Math.max(hSize.y, 1e-5);
      const inner = new THREE.Group();
      inner.add(combo);
      inner.position.copy(hCenter).negate();
      inner.position.y -= hSize.y * 0.14;
      const normalized = new THREE.Group();
      normalized.add(inner);
      normalized.scale.setScalar(scale);
      heartPivot.add(normalized);

      // Schematic chamber flow arrows visible during Cutaway ("Kesit görünümü")
      const fTracks: FlowTrack[] = [
        // Right atrium -> Right ventricle -> Pulmonary trunk (Blue)
        {
          curve: new THREE.CatmullRomCurve3([
            new THREE.Vector3(-0.78, 0.72, 0.1),
            new THREE.Vector3(-0.75, -0.35, 0.15),
            new THREE.Vector3(-0.18, 0.45, 0.25),
            new THREE.Vector3(0.05, 1.45, 0.15),
          ]),
          speed: 0.65,
          count: 7,
          phase: 0,
          color: new THREE.Color(0x38bdf8),
          radius: 0.065,
        },
        // Left atrium -> Left ventricle -> Aorta (Red)
        {
          curve: new THREE.CatmullRomCurve3([
            new THREE.Vector3(0.88, 0.52, 0.08),
            new THREE.Vector3(0.86, -0.68, 0.12),
            new THREE.Vector3(0.32, 0.32, 0.15),
            new THREE.Vector3(0.18, 1.65, 0.02),
          ]),
          speed: 0.65,
          count: 7,
          phase: 0.5,
          color: new THREE.Color(0xf43f5e),
          radius: 0.065,
        },
      ];
      heartFlow = createFlowSystem(fTracks);
      heartFlow.mesh.visible = false;
      heartPivot.add(heartFlow.mesh);

      heartReady = true;
      ctx.onAsyncReady(6);
      ctx.requestRender();
    })
    .catch(() => ctx.setStatus("Kalp modeli yüklenemedi."));

  // ---------- 7: ORGAN SİSTEMİ (Full X-ray human + real vessels + lungs + limb vessels + flow!) ----------
  const circGroup = new THREE.Group();
  const circPivot = new THREE.Group();
  circGroup.add(circPivot);
  const cMats = makeHeartMaterials();
  const circXray = makeXrayMaterial(0.85, 0x5eead4);
  let circSupp: ReturnType<typeof buildSupplementalCirculatory> | null = null;
  let circBodyMesh: THREE.Group | null = null;
  let circHeartMesh: THREE.Group | null = null;
  let circReady = false;

  // ---------- 8: ORGANİZMA (Sculpted full-body human + toggleable X-ray internal view) ----------
  const humanGroup = new THREE.Group();
  const humanPivot = new THREE.Group();
  humanGroup.add(humanPivot);
  const huMats = makeHeartMaterials();
  const humanXray = makeXrayMaterial(0.95, 0x67e8f9);
  const humanSculpt = new THREE.MeshPhysicalMaterial({
    color: 0x8ea6bf,
    roughness: 0.44,
    metalness: 0.12,
    clearcoat: 0.24,
    clearcoatRoughness: 0.42,
    sheen: 0.45,
    sheenColor: new THREE.Color(0x5eead4),
    transparent: true,
    opacity: 1,
    depthWrite: true,
  });
  let humanBodyMesh: THREE.Group | null = null;
  let humanInternals: THREE.Group | null = null;
  let humanSupp: ReturnType<typeof buildSupplementalCirculatory> | null = null;
  let humanHeartRef: THREE.Group | null = null;
  let humanReady = false;

  // Sleek pedestal disc + 1.7m reference ring under Human organism
  const pedestal = new THREE.Group();
  pedestal.position.y = -2.22;
  ekle(
    pedestal,
    new THREE.RingGeometry(0.9, 0.98, 64).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      color: 0x3fd0c9,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
    })
  );
  ekle(
    pedestal,
    new THREE.CircleGeometry(0.9, 64).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      color: 0x164e63,
      transparent: true,
      opacity: 0.16,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  // Subtle vertical height scale bar beside human (approx 1,7 m)
  const scaleRodMat = mat(0x3fd0c9, { opacity: 0.45 });
  ekle(pedestal, new THREE.CylinderGeometry(0.01, 0.01, 4.35, 8), scaleRodMat, [1.18, 2.175, 0]);
  ekle(pedestal, new THREE.BoxGeometry(0.16, 0.018, 0.018), scaleRodMat, [1.14, 4.35, 0]);
  ekle(pedestal, new THREE.BoxGeometry(0.16, 0.018, 0.018), scaleRodMat, [1.14, 0.01, 0]);
  humanGroup.add(pedestal);

  // Load all three core anatomy files once and assemble both scenes aligned accurately
  Promise.all([
    loadAnatomiGLB("vucut"),
    loadAnatomiGLB("damar"),
    loadAnatomiGLB("kalp"),
  ])
    .then(([vRaw, dRaw, kRaw]) => {
      // Compute single shared normalization from vucut.glb
      const vBox = new THREE.Box3().setFromObject(vRaw);
      const vSize = vBox.getSize(new THREE.Vector3());
      const vCenter = vBox.getCenter(new THREE.Vector3());
      const targetH = 4.35;
      const scale = targetH / Math.max(vSize.y, 1e-5);

      const makeAlignedAssembly = (
        skinMat: THREE.Material,
        mats: ReturnType<typeof makeHeartMaterials>
      ) => {
        const container = new THREE.Group();
        const inner = new THREE.Group();
        inner.position.copy(vCenter).negate();

        const v = vRaw.clone(true);
        v.traverse((o: any) => {
          if (!o.isMesh) return;
          o.material = skinMat;
          o.renderOrder = 4;
        });

        const d = dRaw.clone(true);
        colorHeartAndVessels(d, mats, true);

        const k = kRaw.clone(true);
        colorHeartAndVessels(k, mats, false);

        const supp = buildSupplementalCirculatory(vRaw, dRaw, mats.art, mats.vein);

        const internals = new THREE.Group();
        internals.add(d, k, supp.grp);

        inner.add(v, internals);
        container.add(inner);
        container.scale.setScalar(scale);
        return { container, v, k, internals, supp };
      };

      // Assemble Level 7 (Circulatory System)
      const cAsm = makeAlignedAssembly(circXray, cMats);
      circBodyMesh = cAsm.v;
      circHeartMesh = cAsm.k;
      circSupp = cAsm.supp;
      circPivot.add(cAsm.container);
      circReady = true;
      ctx.onAsyncReady(7);

      // Assemble Level 8 (Human Organism)
      const hAsm = makeAlignedAssembly(humanSculpt, huMats);
      humanBodyMesh = hAsm.v;
      humanInternals = hAsm.internals;
      humanHeartRef = hAsm.k;
      humanSupp = hAsm.supp;
      humanInternals.visible = false;
      humanPivot.add(hAsm.container);
      humanReady = true;
      ctx.onAsyncReady(8);

      ctx.requestRender();
    })
    .catch(() => ctx.setStatus("Anatomi modelleri yüklenemedi."));

  // Also add subtle pedestal beneath Circulatory full-body view
  const cPedestal = new THREE.Mesh(
    new THREE.RingGeometry(0.9, 0.96, 64).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      color: 0x3fd0c9,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
    })
  );
  cPedestal.position.y = -2.22;
  circGroup.add(cPedestal);

  // Smooth heart pulse curve (~72 bpm)
  const heartPulse = (t: number) => {
    const f = (t / 0.833) % 1;
    return 1 + 0.042 * Math.exp(-((f - 0.1) ** 2) * 260) + 0.025 * Math.exp(-((f - 0.3) ** 2) * 260);
  };

  let curCircZoom = 1;
  let curCircY = 0;

  return [
    // 6: Organ (Kalp)
    {
      group: heartGroup,
      bg: "radial-gradient(circle at 50% 45%, #3a1925, #060912 78%)",
      camDist: 8.6,
      autoRotate: 0.15,
      controls: [
        { id: "kesit", label: "Kesit görünümü", defaultOn: false },
        { id: "atis", label: "Kalp atışı", defaultOn: true },
      ],
      legend: [
        ["#d9363f", "Temiz kan (O₂ zengin)"],
        ["#366fd6", "Kirli kan (CO₂ zengin)"],
        ["#f0dfc8", "Kapakçıklar"],
      ],
      update(t, _dt, state) {
        if (!heartReady) return;
        const cut = !!state.kesit;
        for (const m of hMats.all) {
          m.clippingPlanes = cut ? [cutPlane] : [];
        }
        if (heartFlow) {
          heartFlow.mesh.visible = cut;
          if (cut) heartFlow.update(t);
        }
        const s = state.atis !== false && !ctx.az ? heartPulse(t) : 1;
        heartPivot.scale.setScalar(s);
      },
    },

    // 7: Organ sistemi (Dolaşım sistemi)
    {
      group: circGroup,
      bg: "radial-gradient(circle at 50% 45%, #12294a, #050812 78%)",
      camDist: 9.4,
      targetY: 0.05,
      autoRotate: 0.12,
      controls: [
        { id: "akis", label: "Kan akışı", defaultOn: true },
        { id: "akciger", label: "Akciğer odağı", defaultOn: false },
        { id: "siluet", label: "Vücut silueti", defaultOn: true },
      ],
      legend: [
        ["#e11d48", "Atardamar (O₂ zengin)"],
        ["#3b82f6", "Toplardamar (CO₂ zengin)"],
        ["#e68fa8", "Akciğerler (küçük dolaşım)"],
      ],
      update(t, dt, state) {
        if (!circReady) return;
        if (circBodyMesh) circBodyMesh.visible = state.siluet !== false;
        if (circSupp) {
          const flowOn = state.akis !== false;
          circSupp.flow.mesh.visible = flowOn;
          if (flowOn && !ctx.az) circSupp.flow.update(t);
          // Gentle breathing animation on lungs
          const breath = 1 + Math.sin(t * 1.45) * 0.045;
          circSupp.lungs.scale.set(breath, 1 + Math.sin(t * 1.45) * 0.025, breath);
        }
        if (circHeartMesh) {
          const p = heartPulse(t);
          circHeartMesh.scale.setScalar(1 + (p - 1) * 0.7);
        }
        // Smooth focus transition between Full Body & Pulmonary/Heart closeup
        const targetScale = state.akciger ? 2.45 : 1.0;
        const targetY = state.akciger ? -2.45 : 0.0;
        const lerpK = Math.min(1, dt * 4.5 || 0.15);
        curCircZoom += (targetScale - curCircZoom) * lerpK;
        curCircY += (targetY - curCircY) * lerpK;
        circPivot.scale.setScalar(curCircZoom);
        circPivot.position.y = curCircY;
        cPedestal.visible = !state.akciger;
      },
    },

    // 8: Organizma (İnsan)
    {
      group: humanGroup,
      bg: "radial-gradient(circle at 50% 42%, #1d3252, #060a14 80%)",
      camDist: 9.4,
      targetY: 0.05,
      autoRotate: 0.16,
      controls: [
        { id: "rontgen", label: "İç sistemler (Röntgen)", defaultOn: false },
      ],
      legend: [
        ["#8ea6bf", "İnsan vücudu (≈ 1,7 m)"],
        ["#e11d48", "Kalp ve atardamarlar"],
        ["#3b82f6", "Toplardamarlar"],
      ],
      update(t, _dt, state) {
        if (!humanReady) return;
        const xray = !!state.rontgen;
        if (humanBodyMesh) {
          humanBodyMesh.traverse((o: any) => {
            if (o.isMesh) o.material = xray ? humanXray : humanSculpt;
          });
        }
        if (humanInternals) {
          humanInternals.visible = xray;
          if (xray && humanSupp) {
            if (!ctx.az) humanSupp.flow.update(t);
            const breath = 1 + Math.sin(t * 1.45) * 0.04;
            humanSupp.lungs.scale.set(breath, 1 + Math.sin(t * 1.45) * 0.02, breath);
          }
        }
        if (humanHeartRef && xray) {
          const p = heartPulse(t);
          humanHeartRef.scale.setScalar(1 + (p - 1) * 0.65);
        }
      },
    },
  ];
}
