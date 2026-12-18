import { twilight } from "./twilight.js";
import {
  createIcons,
  Send,
  Orbit,
  Lightbulb,
  Layers,
  Copy,
  Download,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  PencilLine,
  Undo2,
  Sparkles,
  X,
} from "lucide";
import {
  check,
  limits,
  sample,
  example,
  fields,
  labels,
  plain,
} from "./plan.js";
import { connect, runDirect } from "./anna.js";
import { slide, titles, pad, themes } from "./slides.js";
import { download } from "./export.js";
createIcons({
  icons: {
    Send,
    Orbit,
    Lightbulb,
    Layers,
    Copy,
    Download,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Maximize2,
    PencilLine,
    Undo2,
    Sparkles,
    X,
  },
});
const $ = (id) => document.getElementById(id);
let plan = sample,
  theme = 0,
  index = 0,
  slides = [],
  anna,
  modify = false,
  timer,
  busy = false;
const past = [];
const cacheKey = "tripdeck-lyk:session:1";
function remember() {
  past.push({ plan, index, origin: $("origin").textContent });
  if (past.length > 10) past.shift();
}
$("undo").onclick = () => {
  if (busy || !past.length) return;
  const prev = past.pop();
  plan = prev.plan;
  index = prev.index;
  $("origin").textContent = prev.origin;
  draw();
  toast("已撤销上一次行程修改");
};
function restore() {
  try {
    const state = JSON.parse(sessionStorage.getItem(cacheKey));
    if (state && Number.isInteger(state.theme) && themes[state.theme]) {
      plan = check(state.plan);
      theme = state.theme;
      $("origin").textContent = "本次会话草稿";
    }
  } catch {
    /* Storage may be unavailable in an embedded view. */
  }
}
function toast(s) {
  clearTimeout(timer);
  $("toast").textContent = s;
  $("toast").hidden = false;
  timer = setTimeout(() => ($("toast").hidden = true), 3300);
}
function show(i) {
  index = Math.max(0, Math.min(i, slides.length - 1));
  $("page").src = $("viewer").querySelector("img").src = slides[index].image;
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    $("page").animate(
      [
        { opacity: 0.6, transform: "scale(.994)" },
        { opacity: 1, transform: "scale(1)" },
      ],
      { duration: 240 },
    );
  $("count").textContent = pad(index + 1) + " / " + pad(slides.length);
  $("label").textContent = titles(plan)[index];
  $("prev").disabled = $("back").disabled = !index;
  $("next").disabled = $("forward").disabled = index === slides.length - 1;
  const strip = $("strip");
  Array.from(strip.children).forEach((b, j) =>
    b.classList.toggle("active", j === index),
  );
  const b = strip.children[index];
  if (
    b.offsetLeft < strip.scrollLeft ||
    b.offsetLeft + b.offsetWidth > strip.scrollLeft + strip.clientWidth
  )
    strip.scrollLeft = b.offsetLeft - strip.clientWidth / 2 + b.offsetWidth / 2;
}
function draw() {
  $("title").textContent = plan.title;
  $("themeName").textContent = themes[theme][0];
  $("details").textContent =
    plan.days.length +
    " 天  ·  " +
    plan.people +
    " 人  ·  ¥" +
    plan.budget.toLocaleString("zh-CN");

  const names = titles(plan);
  slides = names.map((_, i) => slide(plan, i, theme));
  $("strip").replaceChildren(
    ...slides.map((s, j) => {
      const b = document.createElement("button"),
        img = new Image();
      img.src = s.image;
      img.alt = names[j];
      b.append(img, pad(j + 1) + "  " + names[j]);
      b.title = names[j];
      b.onclick = () => show(j);
      return b;
    }),
  );
  Array.from($("themes").children).forEach((b, j) =>
    b.classList.toggle("active", j === theme),
  );
  show(index);
  $("undo").disabled = busy || !past.length;
  try {
    if (plan !== sample)
      sessionStorage.setItem(cacheKey, JSON.stringify({ plan, theme }));
    else sessionStorage.removeItem(cacheKey);
  } catch {
    /* Keep the in-memory deck usable. */
  }
}
themes.forEach(([name], j) => {
  const b = document.createElement("button"),
    img = new Image();
  img.src = slide(sample, 0, j).bg;
  img.alt = "";
  b.append(img, name);
  b.onclick = () => {
    theme = j;
    draw();
  };
  $("themes").append(b);
});
$("prev").onclick = $("back").onclick = () => show(index - 1);
$("next").onclick = $("forward").onclick = () => show(index + 1);
$("play").onclick = $("page").onclick = () => $("viewer").showModal();
$("exit").onclick = () => $("viewer").close();
document.addEventListener("keydown", (e) => {
  if (
    document.body.classList.contains("landing") ||
    $("dialog").open ||
    e.target.matches("textarea,input")
  )
    return;
  if (e.key === "ArrowLeft") show(index - 1);
  if (e.key === "ArrowRight") show(index + 1);
  if (e.key === "Escape") menu(false);
});
function menu(open) {
  $("types").hidden = !open;
  $("export").setAttribute("aria-expanded", String(open));
}
$("export").onclick = () => menu($("types").hidden);
document.addEventListener("click", (e) => {
  if (!e.target.closest(".menu")) menu(false);
});
$("types").onclick = async (e) => {
  const type = e.target.closest("button")?.dataset.type;
  if (!type) return;
  menu(false);
  $("export").disabled = true;
  try {
    await download(type, plan, slides);
    toast("已请求下载 " + type.toUpperCase() + "，请查看浏览器下载列表");
  } catch (e) {
    toast("导出失败：" + e.message);
  } finally {
    $("export").disabled = false;
  }
};
$("copy").onclick = async () => {
  const text = plain(plan);
  try {
    await navigator.clipboard.writeText(text);
    toast("行程已复制");
  } catch {
    $("dialogTitle").textContent = "请手动复制行程";
    const area = document.createElement("textarea");
    area.readOnly = true;
    area.value = text;
    area.rows = 16;
    $("inputs").replaceChildren(area);
    $("save").hidden = true;
    $("error").textContent = "";
    $("dialog").showModal();
    area.select();
  }
};
$("close").onclick = () => $("dialog").close();
$("edit").onclick = () => {
  const draft = structuredClone(plan),
    updates = [];
  $("dialogTitle").textContent = "编辑 · " + titles(plan)[index];
  $("inputs").replaceChildren();
  $("save").hidden = false;
  $("error").textContent = "";
  function add(name, obj, key, max) {
    const l = document.createElement("label"),
      numeric = typeof obj[key] === "number";
    const el = document.createElement(max > 44 ? "textarea" : "input");
    if (numeric) {
      el.type = "number";
      el.min = key === "people" || key === "budget" ? 1 : 0;
      el.max = max;
    } else el.maxLength = max;
    el.required = true;
    el.value = obj[key];
    l.append(name, el);
    $("inputs").append(l);
    updates.push(
      () => (obj[key] = numeric ? Number(el.value) : el.value.trim()),
    );
  }
  if (index === 0) {
    add("主标题", draft, "title", 36);
    add("副标题", draft, "subtitle", 140);
  } else if (index === 1)
    draft.days.forEach((d, i) => {
      add("D" + (i + 1) + " 城市", d, 0, limits[0]);
      add("主题", d, 1, limits[1]);
    });
  else if (index === slides.length - 1) {
    labels.forEach((l, i) => add(l + "（元）", draft.costs, i, 99999999));
    add("备注", draft, "tips", 260);
  } else fields.forEach((l, j) => add(l, draft.days[index - 2], j, limits[j]));
  if (index < 2 || index === slides.length - 1) {
    add("人数", draft, "people", 99);
    add("总预算（元）", draft, "budget", 99999999);
  }
  $("form").onsubmit = (e) => {
    e.preventDefault();
    try {
      updates.forEach((fn) => fn());
      check(draft);
      remember();
      plan = draft;
      $("origin").textContent = "已编辑";
      draw();
      $("dialog").close();
    } catch (err) {
      $("error").textContent = err.message;
    }
  };
  $("dialog").showModal();
};
const prompt = $("prompt"),
  adjust = "把第二天改成适合雨天的室内行程，其他安排保留。";
const drafts = ["", ""];
const sky = $("sky").getContext("2d");
sky.scale(1.5, 1.5);
twilight(sky, true);
const ideas = [
  "两个人秋天去京都赏枫 4 天，预算 9000 元，喜欢寺院、抹茶和安静的小巷。",
  "两个人从墨尔本出发去悉尼玩3天，预算一共人民币8000元，想看歌剧院和海边，行程轻松。",
  "一个人去巴黎玩 5 天，预算 12000 元，想逛美术馆、书店和当地市集。",
];
Array.from($("ideas").children).forEach(
  (b, i) =>
    (b.onclick = () => {
      prompt.value = ideas[i];
      prompt.oninput();
      prompt.focus();
    }),
);
function enterEditor() {
  document.body.classList.remove("landing");
  $("resume").textContent = "继续编辑";
  show(index);
  window.scrollTo(0, 0);
}
$("resume").onclick = () => {
  enterEditor();
  switchMode(1);
};
$("home").onclick = () => {
  if (busy) return;
  document.body.classList.add("landing");
  switchMode(0);
  $("notice").textContent = anna
    ? "支持 1–14 天 · 金额按人民币估算"
    : "本地预览 · 可通过右上角查看示例";
  window.scrollTo(0, 0);
  prompt.focus({ preventScroll: true });
};
let ticker, cancelWait;
document
  .querySelectorAll(".cancel")
  .forEach((b) => (b.onclick = () => cancelWait?.()));
prompt.onkeydown = (e) => {
  if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
    e.preventDefault();
    $("generate").click();
  }
};
prompt.oninput = () => {
  $("length").textContent = prompt.value.length + " / 1200";
  drafts[+modify] = prompt.value;
};
$("example").onclick = () => {
  prompt.value = modify ? adjust : example;
  prompt.oninput();
};
const tabs = Array.from($("tabs").children);
function switchMode(j) {
  modify = !!j;
  tabs.forEach((el, k) => el.classList.toggle("active", k === j));
  prompt.value = drafts[j];
  prompt.placeholder = modify ? adjust : example;
  prompt.oninput();
  $("generate").querySelector("span").textContent = modify
    ? "更新旅行 PPT"
    : "生成旅行 PPT";
}
tabs.forEach((el, j) => (el.onclick = () => switchMode(j)));
function lock(v) {
  busy = v;
  const landing = document.body.classList.contains("landing");
  $("loading").hidden = !v || landing;
  $("journey").hidden = !v || !landing;
  $("resume").disabled = v;
  clearInterval(ticker);
  if (v && landing) {
    const t = Date.now();
    const tick = () =>
      ($("elapsed").textContent =
        "Anna 正在生成行程与预算 · " +
        Math.floor((Date.now() - t) / 1000) +
        " 秒");
    tick();
    ticker = setInterval(tick, 1000);
  }

  $("undo").disabled = v || !past.length;
  [
    prompt,
    ...tabs,
    ...$("ideas").children,
    $("example"),
    $("edit"),
    $("generate"),
  ].forEach((el) => (el.disabled = v));
}
$("generate").onclick = async () => {
  if (busy) return;
  if (!anna) {
    $("notice").textContent =
      "AI 生成需要在 Anna 中打开。这里可编辑示例、切换主题并导出文件。";
    return;
  }
  if (!prompt.value.trim()) {
    $("notice").textContent = "请先填写旅行需求，或选择下方的灵感示例。";
    prompt.focus();
    return;
  }
  lock(true);
  $("notice").textContent = "Anna 正在规划路线和预算，请稍候…";
  const request = modify
    ? "原行程：" + JSON.stringify(plan) + " 修改要求：" + prompt.value
    : prompt.value;
  let timeout,
    mock = false;
  try {
    const result = await Promise.race([
      new Promise((resolve) => {
        cancelWait = () => resolve(null);
      }),
      runDirect(anna, request, (model) => {
        mock = model === "mock";
      }),
      new Promise(
        (_, reject) =>
          (timeout = setTimeout(
            () => reject(Error("等待超时，请稍后重试。")),
            120000,
          )),
      ),
    ]);
    if (result === null) {
      $("notice").textContent = "已停止等待。Anna 可能仍会完成本次请求。";
      return;
    }
    remember();
    plan = result;
    index = 0;
    draw();
    enterEditor();
    if (matchMedia("(max-width:790px)").matches)
      $("page").scrollIntoView({ block: "center" });
    $("origin").textContent = mock ? "模拟结果" : "Anna AI 生成";
    $("notice").textContent = "已生成。费用为估算，请核实交通与开放时间。";
    drafts[1] = "";
    switchMode(1);
  } catch (err) {
    $("notice").textContent =
      "生成失败，原稿已保留。" + String(err.message || err).slice(0, 180);
  } finally {
    cancelWait = null;
    clearTimeout(timeout);
    lock(false);
  }
};
restore();
if (plan !== sample) $("resume").textContent = "继续编辑";
switchMode(0);
draw();
async function start() {
  if (window.parent !== window) {
    try {
      anna = await connect();
      $("status").textContent =
        location.port === "5182" ? "模拟环境已连接" : "Anna 已连接";
      $("notice").textContent = "支持 1–14 天 · 金额按人民币估算";
      return;
    } catch {
      $("status").textContent = "Anna 连接失败";
    }
  } else $("status").textContent = "本地预览";
  $("notice").textContent = "当前可编辑和导出示例。AI 生成需连接 Anna。";
}
start();
