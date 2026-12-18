import { jsonrepair } from "jsonrepair";
export const example =
  "两个人去日本关西玩 5 天，预算 12000 元。想逛京都的小巷、去奈良看鹿，最后在大阪吃美食，节奏轻松一点。";
export const sample = {
  title: "关西漫游记",
  subtitle: "京都 · 奈良 · 大阪",
  people: 2,
  budget: 12000,
  days: [
    [
      "京都",
      "鸭川边的初见",
      "抵达关西机场，搭乘特急前往京都站，寄存行李。",
      "从祇园漫步到花见小路，在町屋咖啡馆稍作休息。",
      "沿鸭川散步，到先斗町尝一顿京都家常菜。",
      "住四条河原町附近，方便步行。",
    ],
    [
      "京都",
      "东山的石板路",
      "沿清水坂上行，趁早参观清水寺的木造舞台。",
      "顺着三年坂、二年坂逛陶器店，品尝抹茶甜点。",
      "黄昏到八坂神社看灯笼，步行回祇园。",
      "石板路坡度较大，穿舒适的鞋。",
    ],
    [
      "奈良",
      "林间遇见小鹿",
      "搭近铁到奈良站，从兴福寺一路走进奈良公园。",
      "前往东大寺参观大佛殿，在若草山脚休息。",
      "逛奈良町的老街，傍晚乘近铁去大阪难波。",
      "行李可寄存在车站，注意取件时间。",
    ],
    [
      "大阪",
      "市井烟火气",
      "到黑门市场尝玉子烧和烤海鲜。",
      "在心斋桥购物，沿街步行到美国村。",
      "看道顿堀河畔霓虹，尝大阪烧和章鱼烧。",
      "住难波附近，方便次日去机场。",
    ],
    [
      "大阪",
      "向港湾告别",
      "在难波附近吃早餐，退房后寄存行李。",
      "按航班时间安排临空城购物或直接前往机场。",
      "预留值机和安检时间，搭机返程。",
      "提前核对航站楼及机场列车时刻。",
    ],
  ],
  costs: [4200, 3200, 2100, 1100, 800],
  tips: "出发前核对车次、营业时间和预约要求。费用为两人合计估算，含往返交通。",
};
export const labels = ["交通", "住宿", "餐饮", "门票", "其他"];
export const fields = ["城市", "当日主题", "上午", "下午", "晚上", "出行提示"];
export const sum = (p) => p.costs.reduce((a, b) => a + b, 0);
export const money = (n) => "¥" + n.toLocaleString("zh-CN");
export const stats = (p) =>
  p.days.length + " 天  /  " + p.people + " 人  /  预算 " + money(p.budget);
export const heading = (d) => d[0] + " · " + d[1];
export const limits = [30, 42, 180, 180, 180, 140];
export function check(p) {
  const str = (v, n) => typeof v === "string" && v.trim() && v.length <= n;
  const num = (v, max = 99999999) =>
    Number.isSafeInteger(v) && v >= 0 && v <= max;
  if (!str(p?.title, 36) || !str(p.subtitle, 140))
    throw Error("请检查标题（最多 36 字）及路线副标题（最多 140 字）。");
  if (!str(p.tips, 260)) throw Error("预算备注须为 1–260 字。");
  if (!num(p.people, 99) || !p.people)
    throw Error("请指定 1–99 人的出行人数。");
  if (!num(p.budget) || !p.budget)
    throw Error("总预算应为正整数，请用人民币元填写。");
  if (
    !Array.isArray(p.costs) ||
    p.costs.length !== 5 ||
    !p.costs.every((v) => num(v))
  )
    throw Error("请检查五项费用，金额须为非负整数。");
  if (!Array.isArray(p.days) || !p.days.length || p.days.length > 14)
    throw Error("行程须为 1–14 天。");
  p.days.forEach((d, i) => {
    if (!Array.isArray(d) || d.length !== 6)
      throw Error("第 " + (i + 1) + " 天的安排不完整。");
    fields.forEach((f, j) => {
      if (!str(d[j], limits[j]))
        throw Error(
          "第 " + (i + 1) + " 天的" + f + "须为 1–" + limits[j] + " 字。",
        );
    });
  });
  return p;
}
// Accept common equivalent LLM shapes without inventing any missing activity or price.
function clean(v) {
  return typeof v === "string" ? v.replace(/\s+/g, " ").trim() : v;
}
function amount(v) {
  if (typeof v !== "string") return v;
  const value = v
    .trim()
    .replace(/^(?:CNY|RMB|[¥￥])\s*/i, "")
    .replace(/\s*元$/, "");
  return /^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.0+)?$/.test(value)
    ? Number(value.replaceAll(",", ""))
    : v;
}
const dayKeys = [
  ["city", "城市"],
  ["title", "theme", "主题", "当日主题"],
  ["morning", "上午"],
  ["afternoon", "下午"],
  ["evening", "night", "晚上"],
  ["tip", "tips", "note", "交通或住宿提示", "出行提示"],
];
function normalizeDay(d, i) {
  if (
    Array.isArray(d) &&
    d.length === 7 &&
    [String(i + 1), "day" + (i + 1), "第" + (i + 1) + "天"].includes(
      String(d[0]).toLowerCase().replace(/\s/g, ""),
    )
  )
    d = d.slice(1);
  if (!Array.isArray(d) && d && typeof d === "object")
    d = dayKeys.map((keys) => keys.map((k) => d[k]).find(Boolean));
  if (!Array.isArray(d) || d.length < 5 || d.length > 6)
    throw Error("第 " + (i + 1) + " 天的安排格式异常，请重新生成。");
  const result = d.map(clean);
  if (!result[5]) result[5] = "出发前请确认当日交通和开放时间。";
  return result;
}
function normalize(p) {
  if (!p || typeof p !== "object") throw Error("未收到有效的旅行方案。");
  const rawDays = p.days ?? p.itinerary;
  if (!Array.isArray(rawDays) || !rawDays.length || rawDays.length > 14)
    throw Error("请提供 1–14 天的行程需求。");
  const days = rawDays.map(normalizeDay);
  let costs = p.costs;
  if (costs && !Array.isArray(costs) && typeof costs === "object")
    costs = [
      ["transport", "transportation"],
      ["accommodation", "hotel"],
      ["food", "meals"],
      ["tickets", "attractions"],
      ["other", "others"],
    ].map(
      (keys, i) =>
        costs[labels[i]] ?? keys.map((k) => costs[k]).find((x) => x != null),
    );
  if (!Array.isArray(costs) || costs.length !== 5)
    throw Error("缺少完整的五项费用估算，请重新生成。");
  const people =
    typeof p.people === "string"
      ? Number(p.people.replace(/\s*人$/, ""))
      : p.people;
  return {
    title: clean(p.title),
    subtitle:
      clean(p.subtitle) || [...new Set(days.map((d) => d[0]))].join(" · "),
    budget: amount(p.budget),
    people,
    days,
    costs: costs.map(amount),
    tips:
      clean(Array.isArray(p.tips) ? p.tips.join(" ") : p.tips) ||
      "费用仅供参考，请在预订前核对价格。",
  };
}

export function parseReply(r) {
  if (r.stopReason === "maxTokens")
    throw Error("输出被截断，请缩短行程后重试。");
  const s =
    typeof r.content === "string"
      ? r.content
      : Array.isArray(r.content)
        ? r.content.map((x) => x.text || "").join("")
        : r.content?.text || "";
  const json = s.slice(s.indexOf("{"), s.lastIndexOf("}") + 1);
  let p;
  try {
    try {
      p = JSON.parse(json);
    } catch {
      p = JSON.parse(jsonrepair(json));
    }
  } catch {
    throw Error("未收到有效行程，请补充目的地、人数和天数。");
  }
  if (typeof p?.error === "string") throw Error(p.error.slice(0, 120));
  return check(normalize(p));
}
export function plain(p) {
  return [
    p.title,
    p.subtitle,
    stats(p),
    "",
    ...p.days.flatMap((d, i) => [
      "DAY " + (i + 1) + "   " + heading(d),
      ...d.slice(2).map((s, j) => fields[j + 2] + "　" + s),
      "",
    ]),
    "费用估算（人民币，所有人合计）",
    ...labels.map((l, i) => l + "　" + money(p.costs[i])),
    "预计总额　" + money(sum(p)),
    p.tips,
  ].join("\n");
}
