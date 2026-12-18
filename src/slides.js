import { stats, heading, fields, labels, sum, money } from "./plan.js";
import { twilight } from "./twilight.js";
export const themes = [
  [
    "暮光湖畔",
    "#17192c",
    "#f3f0ff",
    "#b8a2ff",
    "#373953",
    "#908ed9",
    "#b8b4fa",
  ],
  [
    "山野手记",
    "#f7f4e6",
    "#143e40",
    "#ed663c",
    "#aed1bf",
    "#609a87",
    "#276b61",
  ],
  ["日落橘", "#fff1dc", "#562e37", "#ef652c", "#f6bc76", "#d77952", "#993e3d"],
  ["海湾蓝", "#eff5fb", "#152f54", "#e5943b", "#aecfeb", "#638ec2", "#345886"],
];
export const pad = (i) => String(i).padStart(2, "0");
export const titles = (p) => [
  "封面",
  "路线概览",
  ...p.days.map((d, i) => "D" + (i + 1) + " " + d[0]),
  "旅行预算",
];
function landscape(c, t) {
  const [, paper, ink, sun, mist, hill, forest] = t;
  function path(color, d) {
    c.fillStyle = color;
    c.fill(new Path2D(d));
  }
  function dot(x, y, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
  }
  const sky = c.createLinearGradient(0, 0, 0, 560);
  sky.addColorStop(0, mist);
  sky.addColorStop(1, paper);
  c.fillStyle = sky;
  c.fillRect(0, 0, 1280, 720);
  const fade = c.createLinearGradient(0, 0, 950, 0);
  fade.addColorStop(0, paper);
  fade.addColorStop(0.49, paper + "e8");
  fade.addColorStop(1, paper + "00");
  c.fillStyle = fade;
  c.fillRect(0, 0, 1280, 710);
  dot(969, 220, 126, sun);
  for (const [x, y, w] of [
    [790, 170, 155],
    [1040, 244, 240],
    [634, 278, 180],
    [1120, 106, 130],
  ]) {
    c.save();
    c.translate(x, y);
    c.scale(w / 200, 0.7);
    path(paper, "M0 0 Q35 -6 78 -7 Q104 -40 145 -8 L200 0 Z");
    c.restore();
  }
  path(
    mist,
    "M0 479 L250 440 L340 456 L700 370 L760 395 L1000 283 L1280 330 V720 H0Z",
  );
  path(
    hill,
    "M486 492 Q712 426 901 268 L960 268 Q1080 378 1280 422 V660 H486Z",
  );
  path(
    paper,
    "M775 365 L901 268 L960 268 L1073 352 L999 320 L1009 348 L955 310 L942 339 L917 311 L853 362 L869 325Z",
  );
  path(forest, "M1280 299 Q1221 329 1130 389 T794 495 H1280Z");
  path(mist, "M0 486 H1280 V720 H0Z");
  for (let i = 0; i < 46; i++) {
    c.fillStyle = i % 3 ? paper : hill;
    c.fillRect(630 + ((i * 137) % 680), 493 + i * 4, ((i * 41) % 102) + 10, 2);
  }
  path(hill, "M0 436 Q260 439 403 490 L750 532 H0Z");
  path(forest, "M0 456 Q207 481 384 563 L781 621 L0 690Z");
  path(
    ink,
    "M0 551 Q190 566 270 619 Q390 678 672 690 Q990 671 1280 505 V720 H0Z",
  );
  function tree(x, y, s) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    path(
      ink,
      "M-3 0 L-3 -24 H-25 L-10 -52 H-20 L-7 -75 H-14 L0 -110 L14 -75 H7 L20 -52 H10 L25 -24 H3 V0Z",
    );
    c.restore();
  }
  for (let i = 0; i < 32; i++) {
    tree(i * 11, 570 + i * 3, 0.25 + ((i * 31) % 19) / 23);
    tree(1290 - i * 13, 536 + i * 5, 0.35 + ((i * 13) % 21) / 17);
  }
  for (const [x, y, k] of [
    [720, 145, 1],
    [660, 116, 0.65],
    [771, 102, 0.48],
  ]) {
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    path(ink, "M-28 -8 Q-8 -9 0 1 Q9 -13 30 -14 Q8 -8 0 9 Q-8 -4 -28 -8");
    c.restore();
  }
  // A sail and its reflection
  path(ink, "M804 560 H871 L856 571 H816Z M839 553 V494 L806 553Z");
  path(paper, "M843 501 V553 H869Z");
  path(sun, "M811 577 H862 L837 581Z");
}
export function slide(p, i, theme) {
  const t = themes[theme],
    [, paper, ink, accent, mist, hill, forest] = t;
  const canvas = document.createElement("canvas");
  canvas.width = 1920;
  canvas.height = 1080;
  const c = canvas.getContext("2d");
  c.scale(1.5, 1.5);
  const blocks = [];
  function box(x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function text(s, x, y, w, h, size, color = ink, bold = false, serif = false) {
    let lines = [];
    for (;;) {
      c.font =
        (bold ? "bold " : "") +
        size +
        "px " +
        (serif ? '"Songti SC",serif' : '"PingFang SC",sans-serif');
      lines = [""];
      for (const ch of String(s).replace(/\s+/g, " ")) {
        if (c.measureText(lines.at(-1) + ch).width > w) lines.push("");
        lines[lines.length - 1] += ch;
      }
      if (lines.length * size * 1.25 <= h || size <= 10) break;
      size--;
    }
    blocks.push({
      s: lines.join("\n"),
      x,
      y,
      w,
      h,
      size,
      color,
      bold,
      serif,
      font: c.font,
    });
  }
  box(0, 0, 1280, 720, paper);
  if (i === 0) {
    if (theme === 0) {
      twilight(c);
      text(
        "T R I P D E C K     /     V O Y A G E    S E R I E S",
        80,
        67,
        840,
        46,
        19,
        ink,
        true,
      );
      text(p.title, 72, 195, 773, 167, 107, ink, true);
      text(p.subtitle, 82, 382, 741, 95, 36, ink);
      text(stats(p), 82, 612, 830, 57, 27, ink, true);
      text("01    /    " + pad(p.days.length + 3), 1054, 612, 160, 57, 23, ink);
    } else {
      landscape(c, t);
      box(76, 99, 55, 5, accent);
      text(
        "T R I P D E C K     /     T R A V E L   J O U R N A L",
        76,
        116,
        620,
        40,
        19,
        ink,
        true,
      );
      text(p.title, 68, 161, 690, 148, 110, ink, true, true);
      text(p.subtitle, 78, 311, 626, 68, 36);
      text(stats(p), 78, 385, 605, 44, 27, ink, true);
    }
  } else {
    box(0, 0, 18, 720, accent);
    text(
      "T R I P D E C K     /     " +
        (i === 1
          ? "R O U T E"
          : i === p.days.length + 2
            ? "B U D G E T"
            : "D A Y   " + pad(i - 1)),
      75,
      40,
      760,
      40,
      21,
      forest,
      true,
    );
    text(
      pad(i + 1) + "   /   " + pad(p.days.length + 3),
      1092,
      40,
      160,
      40,
      21,
      forest,
    );
    text(
      i === 1
        ? "旅程一览"
        : i === p.days.length + 2
          ? "旅行预算"
          : heading(p.days[i - 2]),
      72,
      98,
      1140,
      95,
      64,
      ink,
      true,
      true,
    );
    box(75, 214, 1130, 2, mist);
    if (i === 1) {
      const rows =
        p.days.length > 7 ? Math.ceil(p.days.length / 2) : p.days.length;
      const step = Math.min(85, 390 / rows),
        w = p.days.length > 7 ? 560 : 1120;
      p.days.forEach((d, j) => {
        const x = 76 + Math.floor(j / rows) * 570,
          y = 235 + (j % rows) * step;
        text("D" + pad(j + 1), x, y, 100, step, 26, forest, true);
        text(heading(d), x + 105, y, w - 120, step, 33, ink, true);
      });
      text(stats(p), 76, 635, 1110, 54, 26, forest, true);
    } else if (i === p.days.length + 2) {
      const total = sum(p);
      labels.forEach((l, j) => {
        const y = 241 + j * 66;
        text(l, 76, y, 100, 50, 30, ink, true);
        box(210, y + 14, 475, 22, mist);
        box(
          210,
          y + 14,
          (475 * p.costs[j]) / Math.max(1, ...p.costs),
          22,
          forest,
        );
        text(money(p.costs[j]), 713, y, 186, 50, 26);
      });
      box(910, 244, 294, 303, ink);
      text("预计合计 · 人民币", 932, 272, 255, 50, 23, paper);
      text(money(total), 932, 337, 249, 75, 49, paper, true);
      text(
        (total > p.budget ? "超出预算 " : "预算结余 ") +
          money(Math.abs(p.budget - total)),
        932,
        448,
        250,
        53,
        24,
        paper,
      );
      text(p.tips, 76, 589, 1120, 96, 26);
    } else {
      const d = p.days[i - 2];
      d.slice(2, 5).forEach((s, j) => {
        const y = 230 + j * 120;
        box(76, y + 34, 96, 49, forest);
        text(fields[j + 2], 96, y + 34, 71, 49, 27, paper, true);
        text(s, 212, y, 990, 116, 31);
      });
      box(76, 605, 1129, 2, mist);
      text(d[5], 76, 618, 1120, 75, 25, forest, true);
    }
  }
  // Background and editable type stay separate for PowerPoint.
  const bg = canvas.toDataURL("image/jpeg", 0.94);
  for (const b of blocks) {
    c.font = b.font;
    c.fillStyle = b.color;
    c.textBaseline = "middle";
    const lines = b.s.split("\n");
    lines.forEach((line, j) =>
      c.fillText(
        line,
        b.x,
        b.y + b.h / 2 + (j - (lines.length - 1) / 2) * b.size * 1.25,
      ),
    );
  }
  return { bg, blocks, image: canvas.toDataURL("image/jpeg", 0.94) };
}
