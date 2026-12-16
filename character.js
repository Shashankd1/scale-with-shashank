// 3D Shashank: a stylised "designer toy" figure built from primitives in Three.js.
// Interactions: looks at the pointer, drag to spin, tap for a reaction,
// and gestures the page can call: wave, nod, peek, hop, spin, point(on).
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js";

const host = document.getElementById("stage-canvas");
const stage = document.getElementById("stage");
if (host) {
  try {
    init();
  } catch (err) {
    console.warn("3D character unavailable:", err);
  }
}

function init() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 50);
  camera.position.set(0, 1.62, 8.3);
  camera.lookAt(0, 1.58, 0);

  // Lights: soft sky, warm key, brand-blue rim, a touch of orange from behind
  scene.add(new THREE.HemisphereLight(0xe6eeff, 0x2a2d32, 1.15));
  const key = new THREE.DirectionalLight(0xfff4ea, 2.3);
  key.position.set(2.5, 4, 4.5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x3b82f6, 3.2);
  rim.position.set(-3.5, 2.6, -2.5);
  scene.add(rim);
  const warm = new THREE.DirectionalLight(0xf97316, 1.1);
  warm.position.set(3.5, 1.2, -2.5);
  scene.add(warm);

  // ---------- Materials ----------
  const M = (color, roughness = 0.7, metalness = 0, extra = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
  const mat = {
    skin: M(0xa8693f, 0.55),
    hair: M(0x141010, 0.42),
    beard: M(0x1a1311, 0.85, 0, { side: THREE.DoubleSide }),
    jacket: M(0x1d1e21, 0.88),
    jacketIn: M(0x1d1e21, 0.88, 0, { side: THREE.DoubleSide }),
    cuff: M(0x141518, 0.9),
    tee: M(0x6b7482, 0.92),
    pants: M(0xd8b694, 0.86),
    pantsDark: M(0xc6a27e, 0.88),
    shoe: M(0xf4f4f1, 0.5),
    sole: M(0x17181a, 0.6),
    gold: M(0xd9ab52, 0.28, 1),
    chain: M(0xc9ccd2, 0.3, 1),
    lens: M(0x1b130f, 0.08, 0.75, { side: THREE.DoubleSide }),
    goldFlat: M(0xd9ab52, 0.28, 1, { side: THREE.DoubleSide }),
    eyeWhite: M(0xf7f3ee, 0.4),
    pupil: M(0x1a120d, 0.3),
    mouth: M(0x4a1b19, 0.7),
    teeth: M(0xfbfaf7, 0.35),
  };

  // ---------- Geometry helpers ----------
  const S = (r, w = 32, h = 24) => new THREE.SphereGeometry(r, w, h);
  const C = (r, len) => new THREE.CapsuleGeometry(r, len, 8, 20);
  const part = (geo, material, parent, p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0], order) => {
    const m = new THREE.Mesh(geo, material);
    m.position.set(...p);
    m.scale.set(...s);
    if (order) m.rotation.order = order;
    m.rotation.set(...r);
    parent.add(m);
    return m;
  };
  const group = (parent, p = [0, 0, 0]) => {
    const g = new THREE.Group();
    g.position.set(...p);
    parent.add(g);
    return g;
  };

  // ---------- Build the figure ----------
  const fig = group(scene); // turns toward the pointer / drag spin
  const body = group(fig); // hop + sway
  const hips = group(body, [0, 0.98, 0]);

  // Beige cargo pants
  part(S(0.3), mat.pants, hips, [0, 0.0, 0], [1.3, 0.6, 0.85]);
  const sides = [-1, 1];
  for (const s of sides) {
    part(C(0.165, 0.56), mat.pants, hips, [s * 0.185, -0.45, 0], [1, 1, 0.95]);
    part(new THREE.BoxGeometry(0.05, 0.17, 0.15), mat.pantsDark, hips, [s * 0.338, -0.5, 0.02]);
    // White sneakers
    const shoe = group(hips, [s * 0.19, -0.9, 0.06]);
    part(C(0.095, 0.2), mat.shoe, shoe, [0, 0, 0.02], [1.2, 0.9, 1], [Math.PI / 2, 0, 0]);
    part(C(0.1, 0.2), mat.sole, shoe, [0, -0.055, 0.02], [1.25, 0.32, 1.04], [Math.PI / 2, 0, 0]);
    part(S(0.06), mat.shoe, shoe, [0, 0.07, 0.06], [1.2, 0.6, 1.4]);
  }

  // Torso: grey tee under an open black zip jacket
  const spine = group(hips, [0, 0.06, 0]);
  part(C(0.29, 0.34), mat.tee, spine, [0, 0.36, 0], [1.25, 1, 0.85]);
  for (const s of sides) {
    part(C(0.3, 0.38), mat.jacket, spine, [s * 0.245, 0.35, -0.01], [0.74, 1.03, 0.93]);
  }
  part(
    new THREE.CylinderGeometry(0.17, 0.21, 0.17, 28, 1, true, 0.55, Math.PI * 2 - 1.1),
    mat.jacketIn, spine, [0, 0.86, -0.01]
  );
  part(new THREE.TorusGeometry(0.12, 0.007, 6, 40), mat.chain, spine, [0, 0.74, 0.14], [1, 1.25, 1], [1.2, 0, 0]);
  part(new THREE.CylinderGeometry(0.095, 0.105, 0.2, 20), mat.skin, spine, [0, 0.9, 0]);

  // Tee print
  const printCanvas = document.createElement("canvas");
  printCanvas.width = 512;
  printCanvas.height = 160;
  const printTex = new THREE.CanvasTexture(printCanvas);
  printTex.colorSpace = THREE.SRGBColorSpace;
  const drawPrint = () => {
    const ctx = printCanvas.getContext("2d");
    ctx.clearRect(0, 0, 512, 160);
    ctx.fillStyle = "rgba(255,255,255,0.88)";
    ctx.font = "800 104px Montserrat, 'Arial Black', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("SCALE", 256, 86);
    printTex.needsUpdate = true;
  };
  drawPrint();
  if (document.fonts && document.fonts.load) document.fonts.load("800 104px Montserrat").then(drawPrint).catch(() => {});
  part(
    new THREE.PlaneGeometry(0.24, 0.075),
    new THREE.MeshStandardMaterial({ map: printTex, transparent: true, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 }),
    spine, [0, 0.46, 0.249]
  );

  // Arms
  const arms = {};
  for (const s of sides) {
    const shoulder = group(spine, [s * 0.39, 0.7, 0]);
    part(S(0.13), mat.jacket, shoulder);
    part(C(0.105, 0.26), mat.jacket, shoulder, [0, -0.19, 0]);
    const elbow = group(shoulder, [0, -0.36, 0]);
    part(C(0.095, 0.24), mat.jacket, elbow, [0, -0.15, 0]);
    part(new THREE.TorusGeometry(0.085, 0.022, 8, 20), mat.cuff, elbow, [0, -0.3, 0], [1, 1, 1], [Math.PI / 2, 0, 0]);
    const hand = group(elbow, [0, -0.37, 0]);
    part(S(0.085), mat.skin, hand, [0, 0, 0], [0.85, 1.05, 0.62]);
    part(C(0.026, 0.05), mat.skin, hand, [-s * 0.06, 0.01, 0.035], [1, 1, 1], [0.3, 0, -s * 0.6]);
    const finger = part(C(0.022, 0.09), mat.skin, hand, [0, -0.12, 0.01]);
    finger.visible = false;
    arms[s < 0 ? "L" : "R"] = { shoulder, elbow, hand, finger };
  }

  // Head
  const headPivot = group(spine, [0, 0.95, 0]);
  const head = group(headPivot);
  part(S(0.4, 40, 32), mat.skin, head, [0, 0.36, 0], [0.95, 1.05, 0.97]);
  for (const s of sides) part(S(0.08), mat.skin, head, [s * 0.38, 0.34, -0.02], [0.5, 1, 0.8]);
  part(S(0.05), mat.skin, head, [0, 0.335, 0.39], [0.8, 1, 1.05]);

  // Beard, sideburns, moustache, smile
  part(new THREE.SphereGeometry(0.41, 40, 32, Math.PI / 2 - 1.95, 3.9, 1.82, Math.PI - 1.82), mat.beard, head, [0, 0.355, 0.005], [0.97, 1.04, 0.99]);
  part(S(0.15), mat.beard, head, [0, 0.07, 0.19], [1.2, 0.85, 0.85]);
  for (const s of sides) {
    part(C(0.03, 0.09), mat.beard, head, [s * 0.05, 0.258, 0.39], [1, 1, 1], [0, 0, s * 1.35]);
  }
  part(new THREE.CircleGeometry(0.08, 24, Math.PI, Math.PI), mat.mouth, head, [0, 0.222, 0.389]);
  part(new THREE.CircleGeometry(0.066, 24, Math.PI, Math.PI), mat.teeth, head, [0, 0.222, 0.392], [1, 0.38, 1]);

  // Eyes (hidden behind the aviators until he peeks)
  const pupils = [];
  for (const s of sides) {
    const eye = group(head, [s * 0.14, 0.44, 0.335]);
    part(S(0.055), mat.eyeWhite, eye, [0, 0, 0], [1, 0.9, 0.6]);
    pupils.push(part(S(0.03), mat.pupil, eye, [0, 0, 0.03], [1, 1, 0.5]));
  }
  const brows = group(head);
  for (const s of sides) part(C(0.02, 0.1), mat.hair, brows, [s * 0.14, 0.535, 0.36], [1, 1, 1], [0, 0, Math.PI / 2 - s * 0.1]);

  // Gold aviators
  const glasses = group(head, [0, 0.435, 0.418]);
  // Aviator teardrop (outer edge at +x); mirrored for the other side
  const aviator = new THREE.Shape();
  aviator.moveTo(-0.095, 0.07);
  aviator.bezierCurveTo(-0.02, 0.085, 0.07, 0.088, 0.105, 0.07);
  aviator.bezierCurveTo(0.13, 0.04, 0.125, -0.04, 0.085, -0.085);
  aviator.bezierCurveTo(0.05, -0.12, -0.04, -0.115, -0.075, -0.07);
  aviator.bezierCurveTo(-0.105, -0.035, -0.11, 0.04, -0.095, 0.07);
  const lensGeo = new THREE.ShapeGeometry(aviator, 24);
  for (const s of sides) {
    const lensGroup = group(glasses, [s * 0.135, 0, -0.02]);
    lensGroup.rotation.set(0, s * 0.3, 0);
    part(lensGeo, mat.goldFlat, lensGroup, [0, 0, -0.003], [s * 1.12, 1.1, 1]);
    part(lensGeo, mat.lens, lensGroup, [0, 0, 0.002], [s * 1.0, 1.0, 1]);
    part(new THREE.CylinderGeometry(0.006, 0.006, 0.38, 6), mat.gold, glasses, [s * 0.32, 0.04, -0.24], [1, 1, 1], [Math.PI / 2, -s * 0.36, 0], "YXZ");
  }
  part(new THREE.CylinderGeometry(0.007, 0.007, 0.11, 8), mat.gold, glasses, [0, 0.062, 0.01], [1, 1, 1], [0, 0, Math.PI / 2]);
  part(new THREE.TorusGeometry(0.03, 0.006, 6, 16, Math.PI), mat.gold, glasses, [0, 0.0, 0.015]);

  // Swept-back hair
  part(new THREE.SphereGeometry(0.415, 48, 24, 0, Math.PI * 2, 0, 1.12), mat.hair, head, [0, 0.36, -0.01], [0.96, 1.16, 0.99]);
  part(new THREE.SphereGeometry(0.418, 48, 24, Math.PI - 0.35, Math.PI + 0.7, 0.9, 1.15), mat.hair, head, [0, 0.36, -0.012], [0.96, 1.08, 0.99]);

  // Soft contact shadow
  const shadowCanvas = document.createElement("canvas");
  shadowCanvas.width = shadowCanvas.height = 128;
  const sctx = shadowCanvas.getContext("2d");
  const grad = sctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(0,0,0,0.55)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, 128, 128);
  const shadow = part(
    new THREE.PlaneGeometry(1.5, 1.5),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shadowCanvas), transparent: true, depthWrite: false }),
    scene, [0, 0.003, 0.05], [1, 0.45, 1], [-Math.PI / 2, 0, 0]
  );

  // ---------- Pose system ----------
  const JOINTS = ["rootY", "hop", "swayZ", "spineX", "spineY", "headX", "headY", "headZ",
    "aLz", "aLx", "aLy", "aLe", "aLex", "aRz", "aRx", "aRy", "aRe", "aRex",
    "glassY", "glassRX", "browY", "pupX", "pupY", "pointAmt"];
  const cur = Object.fromEntries(JOINTS.map((k) => [k, 0]));
  const gestures = [];
  let clock = 0;
  let pointTarget = 0;
  let dragSpin = 0;
  const look = { x: 0, y: 0, tx: 0, ty: 0, lastMove: -10 };

  const smooth = (x) => x * x * (3 - 2 * x);
  const env = (p, a, b) => smooth(Math.max(0, Math.min(1, p / a, (1 - p) / b)));
  const mix = (a, b, t) => a + (b - a) * t;
  const play = (fn, dur) => {
    gestures.push({ fn, t0: clock, dur });
    wake();
  };

  const api = {
    wave() {
      play((P, p, t) => {
        const e = env(p, 0.18, 0.22);
        P.aRz = mix(P.aRz, 2.6, e);
        P.aRx = mix(P.aRx, -0.2, e);
        P.aRe = mix(P.aRe, 0.35 + 0.45 * Math.sin(t * 13), e);
        P.headZ += -0.08 * e;
      }, 2.2);
    },
    nod() {
      play((P, p) => {
        P.headX += 0.22 * Math.sin(p * Math.PI * 3) * (1 - p);
      }, 0.9);
    },
    peek() {
      play((P, p) => {
        const e = env(p, 0.2, 0.25);
        P.glassY = -0.1 * e;
        P.glassRX = 0.3 * e;
        P.browY = 0.035 * e;
        P.headX += 0.14 * e;
        P.headZ += 0.1 * e;
      }, 1.9);
    },
    hop() {
      play((P, p) => {
        const j = p < 0.5 ? Math.sin(Math.PI * (p / 0.5)) : 0;
        P.hop = 0.24 * j;
        const e = Math.sin(Math.PI * p);
        P.aLz -= 0.6 * e;
        P.aRz += 0.6 * e;
      }, 0.9);
    },
    spin() {
      play((P, p) => {
        P.rootY += smooth(p) * Math.PI * 2;
      }, 1.1);
    },
    point(on) {
      pointTarget = on ? 1 : 0;
      wake();
    },
  };

  function basePose(P, dt) {
    const t = reduced ? 0 : clock;
    const breathe = Math.sin(t * 1.6);
    // idle look-around when the pointer has been still for a while
    if (clock - look.lastMove > 2.5 && !reduced) {
      look.tx = Math.sin(clock * 0.45) * 0.45;
      look.ty = Math.sin(clock * 0.31) * 0.15 - 0.05;
    }
    const k = 1 - Math.exp(-dt * 6);
    look.x += (look.tx - look.x) * k;
    look.y += (look.ty - look.y) * k;

    P.rootY = look.x * 0.25 + dragSpin;
    P.hop = 0;
    P.swayZ = 0.015 * Math.sin(t * 0.8);
    P.spineX = 0.02 * breathe;
    P.spineY = look.x * 0.12;
    P.headY = look.x * 0.45;
    P.headX = look.y * 0.25;
    P.headZ = 0;
    P.aLz = -0.12 - 0.02 * breathe;
    P.aRz = 0.12 + 0.02 * breathe;
    P.aLx = P.aRx = 0;
    P.aLy = P.aRy = 0;
    P.aLe = P.aRe = 0;
    P.aLex = P.aRex = -0.15;
    P.glassY = 0;
    P.glassRX = 0;
    P.browY = 0;
    P.pupX = look.x * 0.012;
    P.pupY = -look.y * 0.01;
  }

  function applyPoint(P) {
    const a = cur.pointAmt;
    P.pointAmt = pointTarget;
    if (a < 0.001) return;
    P.aLz = mix(P.aLz, -1.2, a);
    P.aLy = mix(P.aLy, 0.55, a);
    P.aLe = mix(P.aLe, -0.05, a);
    P.aLex = mix(P.aLex, 0, a);
    P.headY = mix(P.headY, -0.5, a);
    P.headX = mix(P.headX, 0.12, a);
    P.rootY = mix(P.rootY, -0.22 + dragSpin, a);
  }

  const target = {};
  function update(dt) {
    clock += dt;
    basePose(target, dt);
    for (let i = gestures.length - 1; i >= 0; i--) {
      const g = gestures[i];
      const p = (clock - g.t0) / g.dur;
      if (p >= 1) gestures.splice(i, 1);
      else g.fn(target, p, clock - g.t0);
    }
    applyPoint(target);
    if (!dragging) dragSpin *= Math.exp(-dt * 3);

    const k = 1 - Math.exp(-dt * 11);
    for (const j of JOINTS) {
      const kk = j === "hop" || j === "pointAmt" ? 1 - Math.exp(-dt * 18) : k;
      cur[j] += (target[j] - cur[j]) * kk;
    }

    fig.rotation.y = cur.rootY;
    body.position.y = cur.hop;
    body.rotation.z = cur.swayZ;
    spine.rotation.set(cur.spineX, cur.spineY, 0);
    spine.scale.y = reduced ? 1 : 1 + 0.012 * Math.sin(clock * 1.6);
    headPivot.rotation.set(cur.headX, cur.headY, cur.headZ);
    arms.L.shoulder.rotation.set(cur.aLx, cur.aLy, cur.aLz);
    arms.L.elbow.rotation.set(cur.aLex, 0, cur.aLe);
    arms.R.shoulder.rotation.set(cur.aRx, cur.aRy, cur.aRz);
    arms.R.elbow.rotation.set(cur.aRex, 0, cur.aRe);
    arms.L.finger.visible = cur.pointAmt > 0.5;
    glasses.position.y = 0.435 + cur.glassY;
    glasses.position.z = 0.418 + Math.abs(cur.glassY) * 0.3;
    glasses.rotation.x = cur.glassRX;
    brows.position.y = cur.browY;
    for (const p of pupils) p.position.set(cur.pupX, cur.pupY, 0.03);
    const lift = Math.min(cur.hop / 0.24, 1);
    shadow.scale.set(1 - 0.35 * lift, 0.45 * (1 - 0.35 * lift), 1);
    shadow.material.opacity = 1 - 0.5 * lift;
  }

  // ---------- Sizing, loop, visibility ----------
  function resize() {
    const w = host.clientWidth || 1;
    const h = host.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderOnce();
  }
  const renderOnce = () => renderer.render(scene, camera);

  let running = false;
  let visible = true;
  let last = 0;
  let idleFrames = 0;
  function frame(now) {
    if (!running) return;
    const dt = Math.min((now - last) / 1000 || 0.016, 0.05);
    last = now;
    update(dt);
    renderer.render(scene, camera);
    // With reduced motion, stop once everything has settled
    if (reduced && gestures.length === 0 && !dragging) {
      idleFrames++;
      if (idleFrames > 90) { running = false; return; }
    } else idleFrames = 0;
    requestAnimationFrame(frame);
  }
  function wake() {
    if (running || !visible || document.hidden) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }
  function sleep() { running = false; }

  new ResizeObserver(resize).observe(host);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      visible ? wake() : sleep();
    }).observe(host);
  }
  document.addEventListener("visibilitychange", () => (document.hidden ? sleep() : wake()));

  // ---------- Input: look, drag to spin, tap ----------
  window.addEventListener("pointermove", (e) => {
    if (reduced) return;
    const r = host.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height * 0.3;
    look.tx = Math.max(-1, Math.min(1, (e.clientX - cx) / (window.innerWidth / 2)));
    look.ty = Math.max(-1, Math.min(1, (e.clientY - cy) / (window.innerHeight / 2)));
    look.lastMove = clock;
  }, { passive: true });

  let dragging = false;
  let startX = 0;
  let lastX = 0;
  let moved = 0;
  host.addEventListener("pointerdown", (e) => {
    dragging = true;
    startX = lastX = e.clientX;
    moved = 0;
    host.setPointerCapture(e.pointerId);
    host.classList.add("is-dragging");
    wake();
  });
  host.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    moved = Math.max(moved, Math.abs(e.clientX - startX));
    dragSpin += dx * 0.012;
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    host.classList.remove("is-dragging");
    if (moved < 6) {
      const reactions = [api.peek, api.hop, api.spin, api.wave];
      reactions[Math.floor(Math.random() * reactions.length)]();
      host.dispatchEvent(new CustomEvent("sws:tap", { bubbles: true }));
    }
  };
  host.addEventListener("pointerup", endDrag);
  host.addEventListener("pointercancel", () => { dragging = false; host.classList.remove("is-dragging"); });
  host.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      api.peek();
      host.dispatchEvent(new CustomEvent("sws:tap", { bubbles: true }));
    }
  });

  resize();
  wake();
  stage.classList.add("is-3d");
  window.swsCharacter = api;
  window.dispatchEvent(new Event("sws:character-ready"));
}
