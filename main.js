import * as T from "three";
import { office, worker } from "./office.js";
const $ = (s) => document.querySelector(s);
const canvas = $("canvas"),
  renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(2, devicePixelRatio));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
const scene = new T.Scene(),
  cam = new T.OrthographicCamera(-10, 10, 8, -8, 0.1, 100);
scene.add(office, new T.HemisphereLight(0xfffaff, 0xb6bcff, 1.75));
const sun = new T.DirectionalLight(0xffead5, 2.05);
sun.position.set(5, 11, 6);
sun.castShadow = true;
Object.assign(sun.shadow.camera, {
  left: -10,
  right: 10,
  top: 10,
  bottom: -10,
});
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.normalBias = 0.018;
sun.shadow.bias = -0.00025;
sun.shadow.radius = 3;
scene.add(sun);
for (let x of [-4, 0, 4]) {
  const light = new T.PointLight(x ? 0x72baff : 0xaa69ff, 9, 5);
  light.position.set(x, 2.8, -3.65);
  scene.add(light);
}
const agents = [
  ["Nova", "产品经理", "#bc93ff", "梳理工作台需求", "思考中", 36, 3240],
  ["Byte", "前端开发", "#52b8ff", "构建任务列表组件", "编程中", 67, 8360],
  ["Mochi", "视觉设计", "#ff9864", "设计新手引导插画", "设计中", 45, 5160],
  ["Pixel", "测试工程师", "#50deae", "等待组件提交", "空闲", 0, 1820],
].map(([name, role, color, task, state, percent, tokens], i) => {
  const w = worker(
    i % 2 ? 0.15 : -3.89,
    i < 2 ? -1.95 : 1.73,
    Number("0x" + color.slice(1)),
    i,
  );
  w.bot.name = name;
  const start = w.start,
    a = [-2.42, -0.75, 2.42, 0.75][i];
  const end = new T.Vector3(
    4.36 + 1.76 * Math.cos(a),
    0.1,
    0.78 + 1.76 * Math.sin(a),
  );
  const route = [
    start,
    new T.Vector3(start.x, 0, start.z - 0.99),
    new T.Vector3(2.2, 0, start.z - 0.99),
  ];
  if (i % 2)
    route.push(
      new T.Vector3(2.3, 0, i < 2 ? -1.32 : 2.74),
      new T.Vector3(end.x, 0.1, i < 2 ? -1.32 : 2.74),
    );
  route.push(end);
  const path = new T.CurvePath();
  for (let j = 1; j < route.length; j++)
    path.add(new T.LineCurve3(route[j - 1], route[j]));
  const label = document.createElement("button"),
    dock = document.createElement("button");
  label.style.setProperty("--c", color);
  dock.style.setProperty("--c", color);
  label.onclick = dock.onclick = () => select(i);
  $("#labels").append(label);
  $("footer").append(dock);
  return {
    ...w,
    name,
    role,
    color,
    task,
    state,
    percent,
    tokens,
    path,
    a,
    label,
    dock,
  };
});
function icon(d) {
  return (
    '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    d +
    '"/></svg>'
  );
}
function portrait(c) {
  return (
    '<svg width="40" height="40" viewBox="0 0 40 40" fill="' +
    c +
    '"><rect width="40" height="40" rx="11" opacity=".14"/><path d="M19 6h2v6h-2z"/><circle cx="20" cy="7" r="2.4"/><rect x="5" y="11" width="30" height="22" rx="8"/><rect x="8" y="15" width="24" height="15" rx="6" fill="#142033"/><path stroke="#d2ffff" stroke-width="3" stroke-linecap="round" d="M15 21v4m10-4v4"/></svg>'
  );
}
const live = new URLSearchParams(location.search).has("live");
const escapeText = (s) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
let feedStatus = "连接中";
let paused = false,
  meeting = false,
  travel = 0,
  selected = -1,
  elapsed = 0,
  count = 12;
async function sync() {
  if (!paused) {
    try {
      const res = await fetch("./agents.json", {
        cache: "no-store",
        signal: AbortSignal.timeout(4000),
      });
      const data = await res.json();
      const rows = agents.map((w) => data.agents[w.name]);
      const valid = (n) => Number.isSafeInteger(n) && n >= 0;
      if (
        !valid(data.completed) ||
        !rows.every(
          (r) =>
            typeof r?.task === "string" &&
            typeof r.state === "string" &&
            Number.isFinite(r.percent) &&
            r.percent >= 0 &&
            r.percent <= 100 &&
            valid(r.tokens),
        )
      )
        throw Error();
      if (!paused) {
        count = data.completed;
        rows.forEach(({ task, state, percent, tokens }, i) =>
          Object.assign(agents[i], {
            task: escapeText(task.slice(0, 150)),
            state: escapeText(state.slice(0, 8)),
            percent,
            tokens,
          }),
        );
        feedStatus = "本地数据";
      }
    } catch {
      feedStatus = "数据未更新";
    }
    refresh();
  }
  setTimeout(sync, 2000);
}
function refresh() {
  $("#pause").innerHTML = icon(paused ? "M6 4l13 8-13 8z" : "M8 5v14M16 5v14");
  $("#pause").title = paused ? "继续" : "暂停";
  $("small").textContent = paused ? "已暂停" : live ? feedStatus : "模拟运行";
  $("#meeting").innerHTML =
    icon(
      "M15 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2 M12 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0 M16 4q6 3 0 6m2 5q4 1 4 6",
    ) + (meeting ? "结束会议" : live ? "演示会议" : "召集会议");
  agents.forEach(({ label, dock, name, color, state, role }, i) => {
    const status = meeting
      ? travel === 1
        ? "会议中"
        : "前往会议"
      : travel
        ? "返回工位"
        : state;
    label.innerHTML = "<i></i>" + name + (status === "思考中" ? " ···" : "");
    dock.innerHTML =
      portrait(color) +
      "<span>" +
      name +
      '<em><i style="--c:' +
      (status === "空闲" ? "#8a96ab" : meeting ? "#ab92ff" : "#49dbad") +
      '"></i>' +
      status +
      "</em></span>";
    dock.title = role;
  });
  const panel = $("aside"),
    w = agents[selected];
  panel.hidden = !w;
  if (w) {
    panel.innerHTML =
      '<button title="关闭">×</button>' +
      portrait(w.color) +
      "<h2>" +
      w.name +
      " · " +
      w.role +
      "</h2><p>当前任务</p>" +
      w.task +
      '<p>任务进度　<span></span></p><progress max="100"></progress><p>累计 Token　<b></b></p><button>分配模拟任务</button>';
    panel.firstChild.onclick = () => select(-1);
    if (live) panel.lastChild.hidden = true;
    panel.lastChild.onclick = () => {
      const s = prompt("输入模拟任务名称，将替换当前任务", w.task);
      if (s?.trim()) {
        w.task = s
          .trim()
          .slice(0, 80)
          .replaceAll("&", "&amp;")
          .replaceAll("<", "&lt;");
        w.state = "执行中";
        w.percent = 0;
        refresh();
      }
    };
  }
  numbers();
}
function numbers() {
  const stat = (k, v) => "<div>" + k + "<b>" + v + "</b></div>";
  $("#stats").innerHTML =
    stat(
      "工作中",
      (!live && (meeting || travel)
        ? 4
        : agents.filter((w) => w.state !== "空闲").length) + " / 4",
    ) +
    stat("已完成", count) +
    stat(
      "Token 用量",
      agents.reduce((s, w) => s + w.tokens, 0).toLocaleString("en-US"),
    );
  const w = agents[selected];
  if (w) {
    $("progress").value = w.percent;
    $("aside span").textContent = Math.floor(w.percent) + "%";
    $("aside b").textContent = w.tokens.toLocaleString();
  }
}
function select(i) {
  selected = i;
  refresh();
}
$("#pause").onclick = () => {
  paused = !paused;
  refresh();
};
$("#meeting").onclick = () => {
  meeting = !meeting;
  paused = false;
  select(-1);
};
$("#home").innerHTML = icon("M3 10l9-7 9 7v11H3z M10 21v-7h4v7");
$("#full").innerHTML = icon("M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5");
$("#full").onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen();
let yaw = 0.48,
  pitch = 0.59,
  zoom = 1,
  width,
  height;
function resize() {
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  renderer.setSize(width, height, false);
  const h = Math.max(13.55, (18.35 * height) / width) / zoom;
  Object.assign(cam, {
    top: h / 2,
    bottom: -h / 2,
    left: (-h * width) / height / 2,
    right: (h * width) / height / 2,
  });
  cam.updateProjectionMatrix();
}
function scale(k) {
  zoom = T.MathUtils.clamp(zoom * k, 0.65, 2.5);
  resize();
}
$("#plus").onclick = () => scale(1.15);
$("#minus").onclick = () => scale(1 / 1.15);
$("#home").onclick = () => {
  yaw = 0.48;
  pitch = 0.59;
  zoom = 1;
  resize();
};
window.onresize = resize;
canvas.onwheel = (e) => scale(Math.exp(-e.deltaY * 0.001));
let drag;
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  drag = [e.clientX, e.clientY, yaw, pitch];
};
canvas.onpointermove = (e) => {
  if (drag) {
    yaw = T.MathUtils.clamp(
      drag[2] - (e.clientX - drag[0]) * 0.006,
      -1.12,
      1.46,
    );
    pitch = T.MathUtils.clamp(
      drag[3] + (e.clientY - drag[1]) * 0.006,
      0.23,
      1.44,
    );
  }
};
canvas.onpointercancel = () => (drag = null);
canvas.onpointerup = (e) => {
  if (drag && Math.hypot(e.clientX - drag[0], e.clientY - drag[1]) < 5) {
    const ray = new T.Raycaster();
    ray.setFromCamera(
      { x: (e.offsetX / width) * 2 - 1, y: 1 - (e.offsetY / height) * 2 },
      cam,
    );
    const hit = ray.intersectObjects(agents.map((w) => w.bot))[0];
    select(
      agents.findIndex(
        (w) =>
          hit && (hit.object.parent === w.bot || hit.object.parent === w.head),
      ),
    );
  }
  drag = null;
};
window.onkeydown = (e) => {
  if (e.key === "Escape") select(-1);
};
if (live) {
  count = 0;
  agents.forEach((w) =>
    Object.assign(w, {
      state: "空闲",
      task: "等待数据",
      percent: 0,
      tokens: 0,
    }),
  );
  sync();
}
resize();
refresh();
let last = 0,
  second = -1;
function frame(t) {
  requestAnimationFrame(frame);
  if (t - last < 30) return;
  const dt = paused ? 0 : Math.min(0.1, (t - last) / 1000);
  last = t;
  elapsed += dt;
  const old = travel;
  travel = T.MathUtils.clamp(travel + ((meeting ? 1 : -1) * dt) / 4, 0, 1);
  if (old !== travel && (travel === 0 || travel === 1)) refresh();
  cam.position.set(
    30 * Math.sin(yaw),
    30 * Math.tan(pitch) + 1.29,
    30 * Math.cos(yaw),
  );
  cam.lookAt(0, 1.29, 0);
  cam.updateMatrixWorld();
  agents.forEach((w, i) => {
    const u = (elapsed + i) * 3,
      walk = travel > 0 && travel < 1,
      active = w.state !== "空闲";
    w.bot.position.copy(w.path.getPoint(travel));
    w.bot.rotation.y = travel === 1 ? -w.a - Math.PI / 2 : walk ? 0 : 0.32;
    w.bot.position.y += walk ? 0.14 * Math.abs(Math.sin(u * 4)) : 0;
    w.head.rotation.z = 0.05 * Math.sin(u) * (active ? 1 : 0.3);
    w.head.position.y = 1.94 + 0.035 * Math.sin(u);
    w.eyes.forEach((m) => (m.scale.y = elapsed % 4 > 3.86 ? 0.08 : 1));
    w.arms.forEach(
      (m, j) =>
        (m.rotation.x =
          travel || !active ? 0.85 : 0.14 + 0.19 * Math.sin(u * 5 + j * 3)),
    );
    const v = w.bot.position.clone();
    v.y += 2.91;
    v.project(cam);
    w.label.style.left = ((1 + v.x) * width) / 2 + "px";
    w.label.style.top = ((1 - v.y) * height) / 2 + "px";
    if (!live && !travel && !meeting && active) {
      w.percent += dt * (0.43 + i * 0.08);
      if (w.percent >= 100) {
        count++;
        w.percent = 100;
        w.state = "空闲";
        refresh();
      }
    }
  });
  if (Math.floor(elapsed) !== second) {
    second = Math.floor(elapsed);
    if (!live && !meeting && !travel)
      agents.forEach((w) => {
        if (w.state !== "空闲") w.tokens += Math.floor(Math.random() * 25 + 8);
      });
    numbers();
  }
  $("time").textContent = new Date().toTimeString().slice(0, 8);
  renderer.render(scene, cam);
}
requestAnimationFrame(frame);
window.exportOffice = async () => {
  const { GLTFExporter } =
    await import("three/addons/exporters/GLTFExporter.js");
  const data = await new GLTFExporter().parseAsync(office, { binary: true });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data]));
  a.download = "Orbit.glb";
  a.click();
};
