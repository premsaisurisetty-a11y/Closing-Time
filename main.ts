import { loadGhost } from "./ghost";
import * as T from "three";
import { camera, scene, goods, watcher, rows, lights, lamp } from "./world";
const el = (id: string) => document.getElementById(id)!;
const renderer = new T.WebGLRenderer(),
  canvas = renderer.domElement;
document.body.prepend(canvas);
let state = "intro",
  yaw = 0,
  pitch = 0,
  stage = 0,
  muted = false,
  flash = false,
  elapsed = 0;
const p = camera.position,
  w = watcher.position,
  keys = new Set<string>();
let dirty = true;
let animateGhost: Awaited<ReturnType<typeof loadGhost>> | undefined;
loadGhost()
  .then((update) => {
    animateGhost = update;
    dirty = true;
  })
  .catch((error) => console.warn("Using fallback mannequin", error));
goods.forEach((g) => (g.tag.visible = g.m.visible = false));
function resize() {
  dirty = true;
  renderer.setPixelRatio(Math.min(1, 1100 / innerWidth));
  const a = innerWidth / innerHeight;
  renderer.setSize(innerWidth, innerHeight, false);
  camera.clearViewOffset();
  camera.aspect = a;
  if (state === "intro")
    camera.setViewOffset(
      innerWidth,
      innerHeight,
      -innerWidth * 0.18,
      0,
      innerWidth,
      innerHeight,
    );
  camera.updateProjectionMatrix();
}
onresize = resize;
resize();
p.set(0, 1.48, 3.3);
let audio: AudioContext, gain: GainNode;
function tone(freq: number, time: number) {
  if (!audio) return;
  const o = audio.createOscillator(),
    g = audio.createGain();
  o.frequency.value = freq;
  o.connect(g);
  g.connect(gain);
  g.gain.setValueAtTime(0.24, audio.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + time);
  o.start();
  o.stop(audio.currentTime + time);
}
el("sound").onclick = () => {
  muted = !muted;
  el("sound").textContent = "▂▅▇　 AUDIO " + (muted ? "OFF" : "ON");
  if (gain) gain.gain.value = muted ? 0 : 0.3;
};
el("help").onclick = () => {
  el("keys").hidden = !el("keys").hidden;
};
function stop(result: string) {
  if (state !== "playing") return;
  state = result;
  document.exitPointerLock?.();
  keys.clear();
  forget();
  el("hud").hidden = true;
  el("menu").hidden = false;
  el("shade").hidden = false;
  el("label").textContent =
    result === "pause"
      ? "PAUSED"
      : result === "lost"
        ? "CUSTOMER ADDED"
        : "EXIT  /  12:01 AM";
  el("story").textContent =
    result === "pause"
      ? "The store can wait."
      : result === "lost"
        ? "Tomorrow, you’ll be on display."
        : "You escaped. The receipt reads “ONE CUSTOMER RETURNED”.";
  el("play").textContent = result === "pause" ? "▶　 RESUME" : "▶　 PLAY AGAIN";
  tone(result === "lost" ? 48 : 330, 1);
}
el("pause").onclick = () => stop("pause");
onblur = () => stop("pause");
document.onpointerlockchange = () => {
  if (!document.pointerLockElement) stop("pause");
};
function updateList() {
  el("list").innerText =
    stage === 0
      ? "11:55 PM  /  SHOPPING\n" +
        goods.map((g) => (g.m.visible ? "□ " : "✓ ") + g.name).join("\n")
      : stage === 1
        ? "12:00 AM  /  BLACKOUT\nReturn to checkout\nKeep the Watcher in sight"
        : "12:01 AM  /  OVERRIDE\nReach the red EXIT\nAvoid touching the Watcher";
}
el("play").onclick = () => {
  if (!audio) {
    audio = new AudioContext();
    gain = audio.createGain();
    gain.connect(audio.destination);
    gain.gain.value = muted ? 0 : 0.3;
    const hum = audio.createOscillator();
    hum.frequency.value = 55;
    const low = audio.createGain();
    low.gain.value = 0.08;
    hum.connect(low);
    low.connect(gain);
    hum.start();
  }
  audio.resume();
  if (state !== "pause") {
    p.set(0, 1.55, 6.6);
    yaw = pitch = stage = elapsed = 0;
    flash = false;
    lights.visible = true;
    watcher.visible = false;
    goods.forEach((g) => (g.tag.visible = g.m.visible = true));
  }
  state = "playing";
  resize();
  updateList();
  el("menu").hidden = el("shade").hidden = el("keys").hidden = true;
  el("hud").hidden = false;
  if (matchMedia("(pointer:fine)").matches)
    canvas.requestPointerLock?.()?.catch(() => {});
};
function look(x: number, y: number) {
  yaw -= x * 0.003;
  pitch = T.MathUtils.clamp(pitch - y * 0.003, -1.17, 1.17);
}
onmousemove = (e) => {
  if (state === "playing" && (document.pointerLockElement || e.buttons))
    look(e.movementX, e.movementY);
};
let walkX = 0,
  walkY = 0;
const fingers = new Map<number, { x: number; y: number; left: boolean }>();
function forget() {
  fingers.clear();
  walkX = walkY = 0;
}
el("hud").onpointerdown = (e) => {
  if (e.pointerType === "mouse" || e.target instanceof HTMLButtonElement)
    return;
  fingers.set(e.pointerId, {
    x: e.clientX,
    y: e.clientY,
    left: e.clientX < innerWidth / 2,
  });
};
onpointermove = (e) => {
  const f = fingers.get(e.pointerId);
  if (!f) return;
  const x = e.clientX - f.x,
    y = e.clientY - f.y;
  if (f.left) {
    walkX = x / 40;
    walkY = y / 40;
  } else {
    look(x * 1.6, y * 1.6);
    f.x = e.clientX;
    f.y = e.clientY;
  }
};
onpointerup = onpointercancel = (e) => {
  if (fingers.get(e.pointerId)?.left) walkX = walkY = 0;
  fingers.delete(e.pointerId);
};
const dist = (q: T.Vector3) => Math.hypot(q.x - p.x, q.z - p.z);
function blocked(x: number, z: number) {
  return (
    Math.abs(x) > 9.56 ||
    Math.abs(z) > 8.55 ||
    (z > 7.62 && Math.abs(x) < 1.83) ||
    (Math.abs(z) < 5.31 && rows.some((r) => Math.abs(r - x) < 1.12))
  );
}
function clear(a: T.Vector3, b: T.Vector3) {
  const n = Math.ceil(a.distanceTo(b) * 12);
  for (let i = 1; i < n; i++)
    if (blocked(a.x + ((b.x - a.x) * i) / n, a.z + ((b.z - a.z) * i) / n))
      return false;
  return true;
}
function interact(use = false) {
  const g = goods.find(
    (g) => g.m.visible && dist(g.m.position) < 1.86 && clear(p, g.m.position),
  );
  if (g) {
    if (use) {
      g.m.visible = g.tag.visible = false;
      tone(720, 0.18);
      if (goods.every((g) => !g.m.visible)) {
        stage = 1;
        lights.visible = false;
        flash = true;
        watcher.visible = true;
        w.set(0.88, 0, -7);
        watcher.lookAt(p.x, 0, p.z);
        tone(73, 2);
      }
      updateList();
    }
    return "[E]  Take " + g.name;
  }
  if (Math.abs(p.x) < 1.9 && p.z > 6 && stage === 1) {
    if (use) {
      stage = 2;
      lights.visible = true;
      tone(880, 0.4);
      updateList();
    }
    return "ONE CUSTOMER  /  [E] Reject purchase";
  }
  if (Math.abs(p.x) < 1.6 && p.z < -6.7) {
    if (stage !== 2) return "LOCKED  /  CHECKOUT INCOMPLETE";
    if (use) stop("won");
    return "[E]  Leave Evermart";
  }
  return "";
}
el("light").onclick = () => (flash = !flash);
el("use").onclick = () => interact(true);
onkeydown = (e) => {
  if (state !== "playing" || e.repeat) return;
  keys.add(e.code);
  if (e.code === "KeyE") interact(true);
  if (e.code === "KeyF") flash = !flash;
  if (e.code === "Escape" || e.code === "KeyP") stop("pause");
};
onkeyup = (e) => keys.delete(e.code);
function chase(dt: number) {
  if (dist(w) < 0.74) return stop("lost");
  camera.updateMatrixWorld();
  const seen = w.clone().setY(1.45).project(camera);
  if (
    Math.abs(seen.x) < 1 &&
    Math.abs(seen.y) < 1 &&
    seen.z < 1 &&
    seen.z > 0 &&
    clear(w, p)
  )
    return;
  const target = p.clone().setY(0);
  if (!clear(w, p)) {
    const end =
      Math.abs(w.z) > 5.4 ? Math.sign(w.z) * 6 : Math.sign(w.z + p.z || 1) * 6;
    if (Math.abs(w.z) < 5.41) target.set(w.x, 0, end);
    else target.set(p.x, 0, end);
  }
  const next = w.clone().add(
    target
      .sub(w)
      .normalize()
      .multiplyScalar(dt * (stage === 1 ? 0.92 : 1.28)),
  );
  if (!blocked(next.x, next.z) && !next.equals(w)) {
    watcher.lookAt(next);
    animateGhost?.advance(w.distanceTo(next));
    w.copy(next);
  }
  if (dist(w) < 0.74) stop("lost");
}
let last = performance.now();
renderer.setAnimationLoop((now) => {
  const dt = Math.min((now - last) / 1000, 0.09);
  last = now;
  if (state === "playing") {
    const axis = (a: string, b: string) => +keys.has(a) - +keys.has(b);
    yaw += axis("ArrowLeft", "ArrowRight") * dt * 2;
    camera.rotation.set(pitch, yaw, 0, "YXZ");
    const v = new T.Vector3(
      axis("KeyD", "KeyA") + walkX,
      0,
      axis("KeyS", "KeyW") + walkY,
    )
      .clampLength(0, 1)
      .applyAxisAngle(new T.Vector3(0, 1, 0), yaw)
      .multiplyScalar(dt * 3.35);
    if (!blocked(p.x + v.x, p.z)) p.x += v.x;
    if (!blocked(p.x, p.z + v.z)) p.z += v.z;
    goods.forEach((g) => g.tag.quaternion.copy(camera.quaternion));
    if (stage) {
      chase(dt);
      elapsed += dt;
      if (elapsed > Math.min(1.6, dist(w) * 0.18)) {
        tone(84, 0.2);
        elapsed = 0;
      }
    }
    el("hint").textContent =
      interact() || (stage && dist(w) < 3 ? "IT’S CLOSE" : "");
  }
  if (state === "intro" && animateGhost) {
    animateGhost.intro(dt);
    dirty = true;
  }
  if (state !== "playing" && !dirty) return;
  dirty = false;
  lamp.visible = flash;
  renderer.render(scene, camera);
});
