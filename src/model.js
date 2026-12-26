import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
export function dumbbell(el, mobile) {
  const renderer = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(36, 1, 0.1, 50);
  cam.position.z = 10;
  const gen = new T.PMREMGenerator(renderer),
    room = new RoomEnvironment();
  scene.environment = gen.fromScene(room, 0.045).texture;
  room.dispose();
  gen.dispose();
  const group = new T.Group();
  scene.add(group);
  const mat = (color, metalness, roughness) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const rubber = mat(0x212222, 0.23, 0.55),
    rim = mat(0x414242, 0.58, 0.38),
    steel = mat(0xbabdbf, 0.96, 0.21),
    lime = mat(0xc7f500, 0.29, 0.31);
  function add(geo, material, x) {
    const obj = new T.Mesh(geo, material);
    obj.position.x = x;
    obj.rotation.z = -Math.PI / 2;
    group.add(obj);
    return obj;
  }
  function cylinder(x, r, h, material, segments = 48) {
    return add(new T.CylinderGeometry(r, r, h, segments), material, x);
  }
  cylinder(0, 0.157, 3.45, steel);
  for (let i = -19; i <= 19; i++) cylinder(i * 0.048, 0.164, 0.019, rim, 20);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#191b1a";
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = "#d4ff00";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(256, 256, 235, 0, Math.PI * 2);
  ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = "#d4ff00";
  ctx.font = "bold 72px Arial";
  ctx.fillText("FLEX", 256, 156);
  ctx.fillStyle = "#f6f6ee";
  ctx.font = "bold 170px Arial";
  ctx.fillText("20", 256, 330);
  ctx.font = "bold 48px Arial";
  ctx.fillText("KG", 256, 405);
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  const badge = new T.MeshStandardMaterial({ map: tex, roughness: 0.6 });
  for (let d of [-1, 1]) {
    cylinder(d * 1.06, 0.21, 0.28, steel);
    cylinder(d * 1.19, 0.33, 0.17, rim);
    cylinder(d * 1.3, 0.53, 0.18, steel);
    const pts = [
      [0, 1.29],
      [0.88, 1.29],
      [0.98, 1.32],
      [1.05, 1.39],
      [1.07, 1.47],
      [1.07, 2.22],
      [1.05, 2.29],
      [0.99, 2.36],
      [0.9, 2.4],
      [0, 2.4],
    ].map(([r, y]) => new T.Vector2(r, y));
    const head = add(new T.LatheGeometry(pts, mobile ? 12 : 24), rubber, 0);
    head.rotation.z = (-d * Math.PI) / 2;
    for (let offset of [1.53, 2.14])
      cylinder(d * offset, 1.076, 0.035, rim, mobile ? 12 : 24);
    cylinder(d * 1.84, 1.077, 0.057, lime, mobile ? 12 : 24);
    cylinder(d * 2.41, 0.83, 0.04, rim);
    const end = add(new T.CircleGeometry(0.79, 48), badge, d * 2.44);
    end.rotation.set(0, (d * Math.PI) / 2, 0);
  }
  const key = new T.DirectionalLight(0xffffff, 3.5);
  key.position.set(2, 6, 3);
  scene.add(key);
  const back = new T.DirectionalLight(0xd4ff65, 3);
  back.position.set(-3, 2, -4);
  scene.add(back);
  renderer.setSize(mobile ? 390 : 720, mobile ? 390 : 720, false);
  el.replaceChildren(renderer.domElement);
  return (angle, turn) => {
    group.rotation.set(0.18 * Math.sin(turn), turn, angle, "ZYX");
    renderer.render(scene, cam);
  };
}
