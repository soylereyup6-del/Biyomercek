import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { yerel } from "./gorsel";
import { setGroupFade, type Context, type ScaleScene } from "./olcek-ortak";
import { buildMicroScenes } from "./olcek-mikro";
import { buildAnatomyScenes } from "./olcek-anatomi";
import { buildEcologyScenes } from "./olcek-ekoloji";

type LevelMeta = [string, string, string]; // [ad, wikiSlug, imgKindLabel]

const kutu = document.getElementById("olcek-sahne")!;
const ekran = kutu.querySelector<HTMLElement>(".ekran")!;
const tuval = kutu.querySelector<HTMLCanvasElement>("canvas")!;
const refKutu = kutu.querySelector<HTMLElement>(".gercek-kutu")!;
const durum = kutu.querySelector<HTMLElement>(".yukleniyor")!;
const kontrolBar = kutu.querySelector<HTMLElement>(".ek-kontroller")!;
const lejantBar = kutu.querySelector<HTMLElement>(".lejant")!;
const ipucu = kutu.querySelector<HTMLElement>(".ipucu")!;
const DUZEY = JSON.parse(kutu.dataset.duzeyler!) as LevelMeta[];
const az = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Renderer & scene setup
const renderer = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.localClippingEnabled = true;

const sahne = new THREE.Scene();
const kamera = new THREE.PerspectiveCamera(36, 1, 0.1, 80);
kamera.position.set(0, 0.6, 9);
kamera.lookAt(0, 0, 0);

// Balanced studio lighting (key + hemisphere + cool rim + subtle warm fill)
const keyLight = new THREE.DirectionalLight(0xfff4e2, 2.5);
keyLight.position.set(3.8, 5.6, 4.5);
const rimLight = new THREE.DirectionalLight(0x7c9bff, 1.6);
rimLight.position.set(-4.5, 2.2, -3.6);
const fillLight = new THREE.DirectionalLight(0x5eead4, 0.7);
fillLight.position.set(-3.0, -1.5, 4.0);
sahne.add(new THREE.HemisphereLight(0xdcebff, 0x162036, 1.45), keyLight, rimLight, fillLight);

const pmrem = new THREE.PMREMGenerator(renderer);
sahne.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
sahne.environmentIntensity = 0.42;

// State tracking
const readyFlags = new Array<boolean>(DUZEY.length).fill(false);
const built: (ScaleScene | undefined)[] = new Array(DUZEY.length);
const levelStates: Record<string, boolean>[] = Array.from({ length: DUZEY.length }, () => ({}));

let no = -1;
let eski = -1;
let yon = 1;
let gecis = 1;
let gecisBas = 0;
let rotY = 0;
let rotX = 0.12;
let zoomOffset = 0;
let camDistCur = 9;
let targetYCur = 0;
let surX: number | null = null;
let surY: number | null = null;
let draggedOnce = false;
let saat = 0;
let turBas = 0;
const TUR_SURE = 6000;

let gorunur = false;
let kare = 0;
let once = performance.now();

function scheduleRender() {
  if (gorunur && !kare) {
    kare = requestAnimationFrame(ciz);
  }
}

const ctx: Context = {
  requestRender: () => {
    if (az) renderFrame(performance.now());
    else scheduleRender();
  },
  setStatus: (msg) => {
    if (no >= 6 && no <= 10) durum.textContent = msg;
  },
  onAsyncReady: (idx) => {
    readyFlags[idx] = true;
    if (no === idx) durum.textContent = "";
    ctx.requestRender();
  },
  az,
};

// Lazily construct scene groups by family so initial load is blazing fast
let microBuilt: ScaleScene[] | null = null;
let anatBuilt: ScaleScene[] | null = null;
let ecoBuilt: ScaleScene[] | null = null;

function ensureScene(i: number): ScaleScene {
  if (built[i]) return built[i]!;
  if (i < 6) {
    if (!microBuilt) microBuilt = buildMicroScenes();
    built[i] = microBuilt[i];
    readyFlags[i] = true;
  } else if (i < 9) {
    if (!anatBuilt) anatBuilt = buildAnatomyScenes(ctx);
    built[i] = anatBuilt[i - 6];
  } else {
    if (!ecoBuilt) ecoBuilt = buildEcologyScenes(ctx);
    built[i] = ecoBuilt[i - 9];
    if (i >= 11) readyFlags[i] = true; // Ecosystem & Biosphere build synchronously!
  }
  const sc = built[i]!;
  sc.controls?.forEach((c) => {
    if (!(c.id in levelStates[i])) levelStates[i][c.id] = !!c.defaultOn;
  });
  sc.group.visible = false;
  sahne.add(sc.group);
  return sc;
}

// Render contextual buttons & legend for active level
function updateLevelOverlays(i: number, sc: ScaleScene) {
  kontrolBar.replaceChildren();
  if (sc.controls?.length) {
    for (const c of sc.controls) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = c.label;
      const active = !!levelStates[i][c.id];
      btn.setAttribute("aria-pressed", String(active));
      btn.onclick = () => {
        levelStates[i][c.id] = !levelStates[i][c.id];
        btn.setAttribute("aria-pressed", String(levelStates[i][c.id]));
        ctx.requestRender();
      };
      kontrolBar.appendChild(btn);
    }
    kontrolBar.hidden = false;
  } else {
    kontrolBar.hidden = true;
  }

  lejantBar.replaceChildren();
  if (sc.legend?.length) {
    for (const [color, label] of sc.legend) {
      const span = document.createElement("span");
      const dot = document.createElement("i");
      dot.style.background = color;
      span.append(dot, document.createTextNode(label));
      lejantBar.appendChild(span);
    }
    lejantBar.hidden = false;
  } else {
    lejantBar.hidden = true;
  }

  if (sc.bg) ekran.style.background = sc.bg;
}

// Reference photo card inside the RIGHT-hand info panel (never blocking 3D canvas!)
async function loadRefImage(idx: number) {
  const [, slug, label] = DUZEY[idx];
  refKutu.hidden = true;
  if (!slug) return;
  let res = await yerel(slug);
  if (!res) {
    try {
      const resp = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${slug}`);
      if (!resp.ok) return;
      const v = await resp.json();
      if (!v?.thumbnail?.source) return;
      res = [v.thumbnail.source, `https://en.wikipedia.org/wiki/${slug}`];
    } catch {
      return;
    }
  }
  if (no !== idx) return;
  const img = refKutu.querySelector("img")!;
  const cap = refKutu.querySelector(".ref-tur")!;
  const link = refKutu.querySelector("a")!;
  img.onload = () => {
    if (no === idx) refKutu.hidden = false;
  };
  img.src = res[0];
  img.alt = slug.replace(/_/g, " ");
  cap.textContent = label || "Referans görsel";
  link.href = res[1];
}

const kat = [...kutu.querySelectorAll<HTMLElement>(".kat")];
const adlar = [...kutu.querySelectorAll<HTMLButtonElement>("[data-i]")];
const noktalar = [...kutu.querySelectorAll(".nokta")];
const surgu = kutu.querySelector<HTMLInputElement>("input[type='range']")!;
const tur = kutu.querySelector<HTMLButtonElement>(".tur")!;

function sec(i: number) {
  i = (i + DUZEY.length) % DUZEY.length;
  if (i === no) return;

  // Hide previous eski if rapidly switching
  if (eski >= 0 && built[eski]) {
    built[eski]!.group.visible = false;
    setGroupFade(built[eski]!.group, 1);
  }

  yon = i > no ? 1 : -1;
  eski = no;
  no = i;
  rotY = i === 12 ? 0.5 : 0; // Start Earth facing Europe/Turkey/Africa
  rotX = i >= 9 && i <= 11 ? 0.28 : 0.08;
  zoomOffset = 0;

  gecisBas = performance.now();
  gecis = az || eski < 0 ? 1 : 0;

  const sc = ensureScene(i);
  sc.group.visible = true;
  if (gecis === 1) setGroupFade(sc.group, 1);

  kat.forEach((k, j) => (k.hidden = j !== i));
  adlar.forEach((b, j) => b.setAttribute("aria-pressed", String(j === i)));
  noktalar.forEach((n, j) => n.classList.toggle("on", j === i));
  surgu.value = String(i);

  durum.textContent = !readyFlags[i] && i >= 6 && i <= 10 ? "3B model yükleniyor…" : "";
  updateLevelOverlays(i, sc);
  loadRefImage(i);

  if (az) renderFrame(performance.now());
  else scheduleRender();
}

function durdur() {
  if (saat) clearInterval(saat);
  saat = 0;
  tur.textContent = "▶ Tur";
  tur.style.removeProperty("--tur-p");
}

tur.onclick = () => {
  if (saat) return durdur();
  tur.textContent = "❚❚ Durdur";
  turBas = performance.now();
  sec(no + 1);
  saat = window.setInterval(() => {
    turBas = performance.now();
    sec(no + 1);
  }, TUR_SURE);
};

adlar.forEach((b, i) => {
  b.onclick = () => {
    durdur();
    sec(i);
  };
});
kutu.querySelectorAll<HTMLButtonElement>("[data-yon]").forEach((b) => {
  b.onclick = () => {
    durdur();
    sec(no + Number(b.dataset.yon));
  };
});
surgu.addEventListener("input", () => {
  durdur();
  sec(Number(surgu.value));
});

kutu.tabIndex = 0;
kutu.addEventListener("keydown", (e) => {
  if ((e.target as Element).tagName === "INPUT") return;
  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    durdur();
    sec(no + (e.key === "ArrowRight" ? 1 : -1));
  } else if (e.key === " " && document.activeElement === kutu) {
    e.preventDefault();
    tur.click();
  }
});

// Smooth pointer drag (horizontal orbit + clamped vertical tilt)
tuval.addEventListener("pointerdown", (e) => {
  surX = e.clientX;
  surY = e.clientY;
  tuval.setPointerCapture(e.pointerId);
  if (!draggedOnce) {
    draggedOnce = true;
    ipucu.style.opacity = "0";
  }
});
tuval.addEventListener("pointermove", (e) => {
  if (surX === null || surY === null) return;
  const dx = e.clientX - surX;
  const dy = e.clientY - surY;
  rotY += dx * 0.009;
  rotX = Math.max(-0.42, Math.min(0.68, rotX + dy * 0.006));
  surX = e.clientX;
  surY = e.clientY;
  if (az) renderFrame(performance.now());
});
["pointerup", "pointercancel"].forEach((ev) => {
  tuval.addEventListener(ev, () => {
    surX = surY = null;
  });
});

// Gentle wheel zoom only when holding pointer inside canvas
tuval.addEventListener(
  "wheel",
  (e) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    zoomOffset = Math.max(-2.6, Math.min(3.4, zoomOffset + e.deltaY * 0.006));
    if (az) renderFrame(performance.now());
  },
  { passive: false }
);

function renderFrame(t: number) {
  const g = tuval.clientWidth;
  const y = tuval.clientHeight;
  if (!g || !y || no < 0) return;

  const dt = Math.min(0.05, Math.max(0, (t - once) / 1000));
  once = t;

  // Wall-clock transition duration (650ms) — immune to slow/throttled WebGL FPS!
  if (gecis < 1) {
    gecis = Math.min(1, (t - gecisBas) / 650);
  }
  const k = 1 - Math.pow(1 - gecis, 3);
  const yeni = ensureScene(no);

  if (!az && surX === null) {
    rotY += dt * (yeni.autoRotate ?? 0.14);
  }

  // Outgoing model shrinks/expands & fades cleanly
  if (eski >= 0 && built[eski]) {
    const oldSc = built[eski]!;
    if (gecis < 1) {
      oldSc.group.visible = true;
      oldSc.group.scale.setScalar(yon > 0 ? 1 - 0.72 * k : 1 + 1.45 * k);
      setGroupFade(oldSc.group, 1 - k);
    } else {
      oldSc.group.visible = false;
      oldSc.group.scale.setScalar(1);
      setGroupFade(oldSc.group, 1);
    }
  }

  // Incoming model zooms in crisply (never invisible on frame 1 even if shader compile lags)
  yeni.group.visible = true;
  const baseScale = yon > 0 ? 1.72 - 0.72 * k : 0.38 + 0.62 * k;
  yeni.group.scale.setScalar(baseScale);
  yeni.group.rotation.y = rotY;
  yeni.group.rotation.x = rotX;
  setGroupFade(yeni.group, gecis >= 1 ? 1 : 0.22 + 0.78 * k);

  // Per-level live animations
  if (yeni.update) yeni.update(t * 0.001, dt, levelStates[no]);

  // Smooth camera distance & aspect adjustment
  const pixelW = Math.floor(g * renderer.getPixelRatio());
  const pixelH = Math.floor(y * renderer.getPixelRatio());
  if (renderer.domElement.width !== pixelW || renderer.domElement.height !== pixelH) {
    renderer.setSize(g, y, false);
    kamera.aspect = g / y;
  }
  const aspectFactor = Math.min(1, (g / y) * 0.92);
  const desiredDist = ((yeni.camDist ?? 8.8) + zoomOffset) / Math.max(0.62, aspectFactor);
  const desiredTargetY = yeni.targetY ?? 0;
  camDistCur += (desiredDist - camDistCur) * Math.min(1, dt * 6 || 1);
  targetYCur += (desiredTargetY - targetYCur) * Math.min(1, dt * 6 || 1);
  kamera.position.set(0, targetYCur + 0.45, camDistCur);
  kamera.lookAt(0, targetYCur, 0);
  kamera.updateProjectionMatrix();

  // Tour progress visual indicator
  if (saat) {
    const p = Math.min(1, (t - turBas) / TUR_SURE);
    tur.style.setProperty("--tur-p", `${(p * 100).toFixed(1)}%`);
  }

  renderer.render(sahne, kamera);
}

function ciz(t = performance.now()) {
  kare = 0;
  renderFrame(t);
  if (gorunur && !az) {
    kare = requestAnimationFrame(ciz);
  }
}

new IntersectionObserver(
  ([e]) => {
    gorunur = e.isIntersecting;
    if (gorunur) {
      once = performance.now();
      if (no < 0) sec(0);
      else if (az) renderFrame(performance.now());
      else scheduleRender();
    } else {
      durdur();
      if (kare) {
        cancelAnimationFrame(kare);
        kare = 0;
      }
    }
  },
  { threshold: 0.05 }
).observe(kutu);

new ResizeObserver(() => {
  if (gorunur && no >= 0) {
    if (az) renderFrame(performance.now());
    else scheduleRender();
  }
}).observe(tuval);
