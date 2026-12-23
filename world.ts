import * as T from "three";
export const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(68, 1, 0.04, 55);
scene.background = new T.Color(0x09120f);
scene.fog = new T.FogExp2(0x11221e, 0.078);
scene.add(camera, new T.HemisphereLight(0xb9d8ce, 0x525a48, 0.55));
export const lamp = new T.SpotLight(0xfff5de, 26, 16, 0.55, 0.72);
camera.add(lamp, lamp.target);
lamp.target.position.z = -1;
const cube = new T.BoxGeometry();
function box(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: number,
) {
  const m = new T.Mesh(cube, new T.MeshPhongMaterial({ color }));
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  scene.add(m);
  return m;
}
function sign(
  text: string,
  x: number,
  y: number,
  z: number,
  width: number,
  bg = "#99221b",
  angle = 0,
) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 144;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 144);
  ctx.fillStyle = "#fffde0";
  ctx.textAlign = "center";
  ctx.font = "900 98px Arial";
  ctx.fillText(text, 256, 106, 465);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  const m = new T.Mesh(
    new T.PlaneGeometry(width, width * 0.281),
    new T.MeshBasicMaterial({ map, side: T.DoubleSide }),
  );
  scene.add(m);
  m.position.set(x, y, z);
  m.rotation.y = angle;
  return m;
}
const floor = box(0, -0.1, 0, 20, 0.2, 18, 0x888d7c);
floor.material.shininess = 42;
floor.material.specular.set(0x797971);
box(0, 4.1, 0, 20, 0.2, 18, 0x666964);
for (let i = -10; i <= 10; i++) {
  box(i, 0.001, 0, 0.013, 0.003, 18, 0x323735);
  box(0, 0.001, i, 20, 0.003, 0.013, 0x323735);
  box(i, 3.98, 0, 0.035, 0.04, 18, 0x272925);
  box(0, 3.98, i, 20, 0.04, 0.035, 0x272925);
}
for (const s of [-1, 1]) {
  box(0, 2, s * 9, 20, 4, 0.2, 0x999788);
  box(s * 10, 2, 0, 0.2, 4, 18, 0x889083);
  box(0, 2.65, s * 8.87, 20, 0.48, 0.1, 0x931a14);
}
const red = new T.PointLight(0xff1c09, 45, 9);
red.position.set(0, 2, -7);
scene.add(red);
box(0, 1.24, -8.77, 3, 2.48, 0.16, 0x141a19);
for (const s of [-1, 1]) box(s * 0.71, 1.54, -8.66, 1.28, 1.5, 0.08, 0x343938);
sign("EXIT", 0, 2.78, -8.73, 1.72, "#e52910");
sign("EVERMART", 0, 2.68, 8.77, 3, "#941810", Math.PI);
export const lights = new T.Group();
scene.add(lights);
for (const x of [-5, 0, 5])
  for (const z of [-6, 0, 6]) {
    const l = new T.PointLight(0xcefff0, 21, 8);
    l.position.set(x, 3.36, z);
    lights.add(l);
    box(x, 3.8, z, 0.61, 0.14, 3.1, 0x333633);
    for (const a of [-0.15, 0.15]) {
      const tube = new T.Mesh(
        cube,
        new T.MeshBasicMaterial({ color: 0xe2ffef }),
      );
      tube.position.set(x + a, 3.7, z);
      tube.scale.set(0.115, 0.06, 3);
      lights.add(tube);
    }
  }
export const rows = [-7.2, -2.4, 2.4, 7.2];
const stock = new T.InstancedMesh(cube, new T.MeshLambertMaterial(), 20000);
let count = 0;
function add(
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: number,
) {
  stock.setMatrixAt(
    count,
    new T.Matrix4().makeScale(w, h, d).setPosition(x, y, z),
  );
  stock.setColorAt(count++, new T.Color(color));
}
for (const [i, x] of rows.entries()) {
  box(x, 1.08, 0, 1.1, 2.16, 10, 0x424840);
  sign(
    "0" + (i + 1) + "  /  " + ["BAKERY", "DAIRY", "PANTRY", "COFFEE"][i],
    x,
    1.95,
    5.02,
    1.09,
  );
  for (let j = 0; j < 6; j++) {
    const y = 0.14 + j * 0.4;
    add(x, y, 0, 1.56, 0.07, 10, 0xaaa897);
    for (const s of [-1, 1]) {
      add(x + s * 0.788, y, 0, 0.02, 0.05, 10, 0xb62715);
      let color = 0,
        h = 0;
      for (let k = 0; k < 46; k++) {
        const z = -4.84 + k * 0.215;
        if (k % 5 === 0) {
          color = [0xad3525, 0xe6d399, 0xc58628, 0x537675, 0x386044, 0x733831][
            Math.floor(Math.random() * 6)
          ];
          h = 0.19 + Math.random() * 0.14;
          add(x + s * 0.81, y, z, 0.02, 0.06, 0.16, 0xffecb9);
        }
        if (Math.random() < 0.09) continue;
        add(x + s * 0.66, y + 0.04 + h / 2, z, 0.2, h, 0.198, color);
        add(
          x + s * 0.765,
          y + 0.05 + h * 0.54,
          z,
          0.013,
          h * 0.24,
          0.16,
          0xe5d8ae,
        );
      }
    }
  }
}
stock.count = count;
scene.add(stock);
export const watcher = new T.Group();
scene.add(watcher);
const skin = new T.MeshPhongMaterial({ color: 0xbdb9a8, flatShading: true });
function limb(x: number, y: number, w: number, h: number, d: number, a = 0) {
  const m = new T.Mesh(new T.SphereGeometry(1, 10, 8), skin);
  m.position.set(x, y, 0);
  m.scale.set(w, h, d);
  m.rotation.z = a;
  watcher.add(m);
}
limb(0.04, 1.81, 0.127, 0.18, 0.135, -0.26);
limb(0, 1.61, 0.073, 0.13, 0.08);
limb(0, 1.37, 0.237, 0.3, 0.14);
limb(0, 1.1, 0.155, 0.23, 0.11);
limb(0, 0.94, 0.18, 0.15, 0.12);
for (const s of [-1, 1]) {
  limb(0.246 * s, 1.36, 0.066, 0.21, 0.072, 0.15 * s);
  limb(0.28 * s, 1.02, 0.05, 0.2, 0.054);
  limb(0.28 * s, 0.8, 0.04, 0.097, 0.051);
  limb(0.096 * s, 0.72, 0.09, 0.271, 0.102, 0.06 * s);
  limb(0.12 * s, 0.29, 0.063, 0.26, 0.071);
  limb(0.12 * s, 0.052, 0.072, 0.054, 0.146);
}
watcher.position.set(0.4, 0, -1);
const shadow = box(0.4, 0.008, -1, 0.58, 0.005, 0.38, 0x151912);
watcher.attach(shadow);
export const goods = ["Milk", "Bread", "Eggs", "Coffee"].map((name, i) => {
  const x = (i % 2 ? 1 : -1) * 1.26,
    z = 4 - i * 2.6;
  const m = box(x, 1.16, z, 0.28, 0.34, 0.27, 0xffce68);
  m.material.emissive.set(0x976216);
  const tag = sign(name, x, 1.56, z, 0.79, "#996517");
  return { name, m, tag };
});
box(0, 0.54, 8.39, 3, 1.08, 0.88, 0x81352a);
box(0, 1.3, 8.3, 0.75, 0.45, 0.46, 0x212824);
sign("CHECKOUT", 0, 1.83, 8, 2, "#235844", Math.PI);
