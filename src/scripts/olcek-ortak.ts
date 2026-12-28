import * as THREE from "three";

export type ScaleScene = {
  group: THREE.Group;
  update?: (t: number, dt: number, state: Record<string, boolean>) => void;
  bg?: string;
  camDist?: number;
  camY?: number;
  targetY?: number;
  autoRotate?: number;
  legend?: [string, string][];
  controls?: { id: string; label: string; defaultOn?: boolean }[];
};

export type Context = {
  requestRender: () => void;
  setStatus: (msg: string) => void;
  onAsyncReady: (idx: number) => void;
  az: boolean;
};

// Deterministic PRNG (Mulberry32) so composed scenes always look balanced
export function rng(seed: number) {
  let s = seed >>> 0;
  return (a = 0, b = 1) => {
    s += 0x6d2b79f5;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    const u = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    return a + u * (b - a);
  };
}

export const kure = new THREE.SphereGeometry(1, 24, 18);
export const kureInce = new THREE.SphereGeometry(1, 14, 10);
export const silindir = new THREE.CylinderGeometry(1, 1, 1, 20);
export const kutuGeo = new THREE.BoxGeometry(1, 1, 1);

export function mat(
  color: number,
  opts: {
    opacity?: number;
    roughness?: number;
    metalness?: number;
    emissive?: number;
    emissiveIntensity?: number;
    double?: boolean;
    depthWrite?: boolean;
  } = {}
) {
  const opacity = opts.opacity ?? 1;
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.45,
    metalness: opts.metalness ?? 0.06,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: opacity < 1,
    opacity,
    depthWrite: opts.depthWrite ?? opacity >= 0.99,
    side: opts.double ? THREE.DoubleSide : THREE.FrontSide,
  });
}

export function ekle(
  g: THREE.Object3D,
  geo: THREE.BufferGeometry,
  m: THREE.Material,
  p: [number, number, number] = [0, 0, 0],
  s: number | [number, number, number] = 1
) {
  const o = new THREE.Mesh(geo, m);
  o.position.set(p[0], p[1], p[2]);
  if (typeof s === "number") o.scale.setScalar(s);
  else o.scale.set(s[0], s[1], s[2]);
  g.add(o);
  return o;
}

export function bag(
  g: THREE.Object3D,
  a: THREE.Vector3,
  b: THREE.Vector3,
  m: THREE.Material,
  radius = 0.07
) {
  const dist = a.distanceTo(b);
  if (dist < 1e-4) return null;
  const mid = a.clone().add(b).multiplyScalar(0.5);
  const o = ekle(g, silindir, m, [mid.x, mid.y, mid.z], [radius, dist, radius]);
  o.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    b.clone().sub(a).normalize()
  );
  return o;
}

// Organic cellular bump texture (cached)
let _bumpTex: THREE.CanvasTexture | null = null;
export function organicBump() {
  if (_bumpTex) return _bumpTex;
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, 256, 256);
  const r = rng(42);
  for (let i = 0; i < 3400; i++) {
    const v = 55 + Math.floor(r(0, 150));
    ctx.fillStyle = `rgba(${v},${v},${v},0.48)`;
    ctx.beginPath();
    ctx.arc(r(0, 256), r(0, 256), r(1, 3.8), 0, Math.PI * 2);
    ctx.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  _bumpTex = t;
  return t;
}

// Soft radial glow sprite texture
let _glowTex: THREE.CanvasTexture | null = null;
export function glowTexture() {
  if (_glowTex) return _glowTex;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 64);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.28, "rgba(255,255,255,0.65)");
  grad.addColorStop(0.65, "rgba(255,255,255,0.14)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  _glowTex = new THREE.CanvasTexture(c);
  return _glowTex;
}

// Soft wispy cloud texture for Earth / atmosphere
export function cloudTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 512, 256);
  const r = rng(991);
  for (let i = 0; i < 240; i++) {
    const x = r(0, 512);
    const y = r(18, 238);
    const rad = r(10, 44);
    const g = ctx.createRadialGradient(x, y, rad * 0.1, x, y, rad);
    const a = r(0.08, 0.28);
    g.addColorStop(0, `rgba(255,255,255,${a})`);
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(r(1.3, 2.7), r(0.45, 0.85));
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

// Organic foliage cluster card texture (alphaTest) — never looks like translucent balls!
export function leafClusterMaterial(hueBase = 104, seed = 7) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d")!;
  const r = rng(seed);
  for (let i = 0; i < 165; i++) {
    const ang = r(0, Math.PI * 2);
    const d = Math.sqrt(r(0, 1)) * 98;
    const x = 128 + Math.cos(ang) * d;
    const y = 128 + Math.sin(ang) * d;
    const h = hueBase + r(-18, 16);
    const sat = r(36, 56);
    const lig = r(22, 43);
    ctx.fillStyle = `hsl(${h} ${sat}% ${lig}%)`;
    ctx.beginPath();
    ctx.ellipse(x, y, r(12, 22), r(7, 13), r(0, Math.PI * 2), 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({
    map: tex,
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    roughness: 0.86,
    metalness: 0.02,
  });
}

// Crossed planes geometry for lush tree canopies
export function crossedCanopyGeo() {
  const planes: THREE.PlaneGeometry[] = [];
  for (let i = 0; i < 3; i++) {
    const p = new THREE.PlaneGeometry(1, 1);
    p.rotateY((i * Math.PI) / 3);
    planes.push(p);
  }
  return mergeSimple(planes);
}

// Lightweight geometry merger (position, normal, uv)
export function mergeSimple(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  let vertCount = 0;
  let idxCount = 0;
  for (const g of geos) {
    vertCount += g.attributes.position.count;
    idxCount += g.index ? g.index.count : g.attributes.position.count;
  }
  const pos = new Float32Array(vertCount * 3);
  const nor = new Float32Array(vertCount * 3);
  const uv = new Float32Array(vertCount * 2);
  const idx = new Uint32Array(idxCount);
  let vOff = 0;
  let iOff = 0;
  for (const g of geos) {
    const p = g.attributes.position;
    const n = g.attributes.normal;
    const u = g.attributes.uv;
    pos.set(p.array as Float32Array, vOff * 3);
    if (n) nor.set(n.array as Float32Array, vOff * 3);
    if (u) uv.set(u.array as Float32Array, vOff * 2);
    if (g.index) {
      const a = g.index.array;
      for (let i = 0; i < a.length; i++) idx[iOff + i] = a[i] + vOff;
      iOff += a.length;
    } else {
      for (let i = 0; i < p.count; i++) idx[iOff + i] = vOff + i;
      iOff += p.count;
    }
    vOff += p.count;
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  out.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  out.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  return out;
}

// Organic wet tissue material with subtle Fresnel rim lighting
export function ten(
  renk: number,
  opacity = 1,
  cizgi = 0,
  parlak = 0.75,
  opts: { roughness?: number; clearcoat?: number; bump?: boolean; double?: boolean } = {}
) {
  const m = new THREE.MeshPhysicalMaterial({
    color: renk,
    roughness: opts.roughness ?? 0.44,
    metalness: 0.04,
    clearcoat: opts.clearcoat ?? 0.35,
    clearcoatRoughness: 0.38,
    sheen: 0.32,
    sheenColor: new THREE.Color(renk).offsetHSL(0, 0, 0.22),
    bumpMap: opts.bump === false ? null : organicBump(),
    bumpScale: 0.025,
    transparent: opacity < 1,
    opacity,
    depthWrite: opacity >= 0.99,
    side: opts.double === false ? THREE.FrontSide : THREE.DoubleSide,
  });
  m.onBeforeCompile = (s) => {
    s.vertexShader =
      "varying vec3 vy;\n" +
      s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vy = position;");
    s.fragmentShader =
      "varying vec3 vy;\n" +
      s.fragmentShader
        .replace(
          "#include <color_fragment>",
          cizgi
            ? `#include <color_fragment>\n diffuseColor.rgb *= .74 + .38 * smoothstep(-.22, .22, sin(vy.x * ${cizgi.toFixed(1)}));`
            : "#include <color_fragment>"
        )
        .replace(
          "#include <opaque_fragment>",
          `float kenar = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.5);\n outgoingLight += diffuse * kenar * ${(0.65 * parlak).toFixed(2)};\n #include <opaque_fragment>`
        );
  };
  m.customProgramCacheKey = () => `ten2-${cizgi}-${parlak}-${opts.bump === false ? 0 : 1}`;
  return m;
}

// Per-group opacity fade that safely isolates materials using WeakMap
const baseOpacity = new WeakMap<THREE.Material, { o: number; tr: boolean; dw: boolean }>();
export function setGroupFade(root: THREE.Object3D, k: number) {
  const clamped = Math.max(0, Math.min(1, k));
  root.traverse((obj: any) => {
    const mats: THREE.Material[] = Array.isArray(obj.material)
      ? obj.material
      : obj.material
      ? [obj.material]
      : [];
    for (const m of mats) {
      let base = baseOpacity.get(m);
      if (!base) {
        base = {
          o: (m as any).opacity ?? 1,
          tr: m.transparent,
          dw: m.depthWrite,
        };
        baseOpacity.set(m, base);
      }
      if ((m as THREE.ShaderMaterial).uniforms?.uFade) {
        (m as THREE.ShaderMaterial).uniforms.uFade.value = clamped;
      } else if ("opacity" in m) {
        const nextO = base.o * clamped;
        (m as any).opacity = nextO;
        if (clamped < 0.995) {
          m.transparent = true;
          if (base.dw && clamped < 0.6) m.depthWrite = false;
        } else {
          m.transparent = base.tr;
          m.depthWrite = base.dw;
        }
      }
    }
  });
}

// Create a soft procedural grass/soil canvas texture for dioramas
export function grassTexture(seed = 11, hue = 102) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d")!;
  const r = rng(seed);
  ctx.fillStyle = `hsl(${hue} 34% 28%)`;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4000; i++) {
    ctx.fillStyle = `hsl(${hue + r(-14, 14)} ${r(28, 48)}% ${r(20, 42)}%)`;
    const x = r(0, 256);
    const y = r(0, 256);
    ctx.fillRect(x, y, r(1.5, 4), r(1.5, 5));
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 3);
  return t;
}

// Create a stratified earth cross-section texture
export function soilStrataTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0.0, "#3b5e2e");
  g.addColorStop(0.11, "#4d3826");
  g.addColorStop(0.32, "#6c4e35");
  g.addColorStop(0.56, "#856a4f");
  g.addColorStop(0.78, "#6a6058");
  g.addColorStop(1.0, "#413d3c");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 128);
  const r = rng(303);
  for (let i = 0; i < 900; i++) {
    const y = r(12, 126);
    const w = r(2, 18);
    ctx.fillStyle =
      y < 45
        ? `rgba(40,26,16,${r(0.15, 0.45)})`
        : `rgba(${r(60, 150)},${r(55, 130)},${r(45, 110)},${r(0.12, 0.35)})`;
    ctx.fillRect(r(0, 256), y, w, r(1, 3.5));
  }
  // Subtle wavy sediment lines
  for (let s = 0; s < 5; s++) {
    ctx.strokeStyle = `rgba(30,22,18,0.28)`;
    ctx.lineWidth = r(1, 2.5);
    ctx.beginPath();
    const base = 24 + s * 22;
    for (let x = 0; x <= 256; x += 8) {
      const y = base + Math.sin(x * 0.05 + s * 1.4) * 4;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.ClampToEdgeWrapping;
  t.repeat.set(2, 1);
  return t;
}

// Create a reusable glowing pulse arrow/bead flow system along curves
export type FlowTrack = {
  curve: THREE.CatmullRomCurve3;
  speed: number;
  count: number;
  phase: number;
  color: THREE.Color;
  radius: number;
};

export function createFlowSystem(tracks: FlowTrack[]) {
  const total = tracks.reduce((s, tr) => s + tr.count, 0);
  const geo = new THREE.SphereGeometry(1, 10, 8);
  const m = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const inst = new THREE.InstancedMesh(geo, m, total);
  inst.renderOrder = 6;
  const dummy = new THREE.Object3D();
  const c = new THREE.Color();

  let offset = 0;
  for (const tr of tracks) {
    for (let i = 0; i < tr.count; i++) {
      c.copy(tr.color);
      inst.setColorAt(offset + i, c);
    }
    offset += tr.count;
  }
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true;

  const update = (t: number) => {
    let idx = 0;
    for (const tr of tracks) {
      for (let i = 0; i < tr.count; i++) {
        const u = ((t * tr.speed + i / tr.count + tr.phase) % 1 + 1) % 1;
        const p = tr.curve.getPointAt(u);
        const edgeFade = Math.min(1, Math.min(u, 1 - u) * 8);
        dummy.position.copy(p);
        dummy.scale.setScalar(tr.radius * (0.55 + 0.55 * edgeFade));
        dummy.updateMatrix();
        inst.setMatrixAt(idx++, dummy.matrix);
      }
    }
    inst.instanceMatrix.needsUpdate = true;
  };
  update(0);
  return { mesh: inst, update };
}

// Create a sleek dashed/animated arc line between two 3D points (gene flow, ecological interactions, cycles)
export function createArcCurve(
  a: THREE.Vector3,
  b: THREE.Vector3,
  height = 0.8
) {
  const mid = a.clone().add(b).multiplyScalar(0.5);
  mid.y += height;
  return new THREE.CatmullRomCurve3([a.clone(), mid, b.clone()]);
}

// Build a layered stylized tree (tapered trunk, branches, organic crossed leaf cards — grounded at y=0)
export function buildRealisticTree(
  parent: THREE.Object3D,
  x: number,
  y: number,
  z: number,
  scale: number,
  type: "deciduous" | "pine" = "deciduous",
  seed = 1,
  leafMat?: THREE.Material
) {
  const r = rng(seed);
  const g = new THREE.Group();
  g.position.set(x, y, z);

  const bark = mat(type === "pine" ? 0x5c422c : 0x6b4e36, { roughness: 0.96 });
  if (type === "pine") {
    const trunkH = scale * 1.15;
    ekle(g, new THREE.CylinderGeometry(scale * 0.04, scale * 0.1, trunkH, 8), bark, [0, trunkH * 0.5, 0]);
    const tiers = 5;
    for (let i = 0; i < tiers; i++) {
      const f = i / (tiers - 1);
      const cone = new THREE.ConeGeometry(
        scale * (0.56 - f * 0.34),
        scale * (0.52 - f * 0.08),
        11,
        2
      );
      const pos = cone.attributes.position;
      for (let vi = 0; vi < pos.count; vi++) {
        const vx = pos.getX(vi);
        const vy = pos.getY(vi);
        const vz = pos.getZ(vi);
        if (vy < 0.05) {
          const ang = Math.atan2(vz, vx);
          const jag = 1 + Math.sin(ang * 5 + i * 1.9) * 0.14 + Math.cos(ang * 3 + seed) * 0.09;
          pos.setXYZ(vi, vx * jag, vy - Math.sin(ang * 5 + i) * 0.03 * scale, vz * jag);
        }
      }
      cone.computeVertexNormals();
      const c = new THREE.Color(0x285a34).offsetHSL(r(-0.03, 0.03), r(-0.04, 0.05), f * 0.07);
      ekle(g, cone, mat(c.getHex(), { roughness: 0.9 }), [0, trunkH * 0.36 + f * scale * 0.84, 0]).rotation.y = r(0, 6);
    }
  } else {
    const trunkH = scale * 0.9;
    ekle(g, new THREE.CylinderGeometry(scale * 0.055, scale * 0.12, trunkH, 9), bark, [0, trunkH * 0.48, 0]);
    // Main branches
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + r(-0.3, 0.3);
      bag(
        g,
        new THREE.Vector3(0, trunkH * 0.65, 0),
        new THREE.Vector3(
          Math.cos(ang) * scale * 0.42,
          trunkH + scale * r(0.2, 0.38),
          Math.sin(ang) * scale * 0.42
        ),
        bark,
        scale * 0.04
      );
    }
    const fm = leafMat ?? leafClusterMaterial(106, seed);
    const geo = crossedCanopyGeo();
    for (let i = 0; i < 7; i++) {
      const ang = (i / 7) * Math.PI * 2 + r(-0.2, 0.2);
      const rad = i === 0 ? 0 : scale * r(0.24, 0.48);
      const hy = i === 0 ? trunkH + scale * 0.56 : trunkH + scale * r(0.24, 0.52);
      const card = ekle(
        g,
        geo,
        fm,
        [Math.cos(ang) * rad, hy, Math.sin(ang) * rad],
        scale * (i === 0 ? 0.78 : r(0.55, 0.74))
      );
      card.rotation.set(r(-0.22, 0.22), r(0, Math.PI), r(-0.2, 0.2));
    }
  }
  parent.add(g);
  return g;
}

// Center & normalize any Object3D so its height equals `targetHeight`
export function normalizeToHeight(obj: THREE.Object3D, targetHeight: number) {
  const box = new THREE.Box3().setFromObject(obj);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const scale = targetHeight / Math.max(size.y, 1e-5);
  const outer = new THREE.Group();
  const inner = new THREE.Group();
  inner.add(obj);
  inner.position.copy(center).negate();
  outer.add(inner);
  outer.scale.setScalar(scale);
  return outer;
}
