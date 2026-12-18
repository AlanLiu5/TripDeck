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
export function check(p) {
  const str = (v, n) => typeof v === "string" && v.trim() && v.length <= n;
  const num = (v, max = 99999999) =>
    Number.isSafeInteger(v) && v >= 0 && v <= max;
  if (
    !str(p?.title, 16) ||
    !str(p.subtitle, 44) ||
    !str(p.tips, 100) ||
    !num(p.people, 99) ||
    !p.people ||
    !num(p.budget) ||
    !p.budget ||
    !Array.isArray(p.costs) ||
    p.costs.length !== 5 ||
    !p.costs.every((v) => num(v)) ||
    !Array.isArray(p.days) ||
    !p.days.length ||
    p.days.length > 14 ||
    !p.days.every(
      (d) =>
        Array.isArray(d) &&
        d.length === 6 &&
        d.every((v, i) => str(v, [12, 18, 65, 65, 65, 52][i])),
    )
  )
    throw Error("行程数据不完整或文字过长，请精简需求后重试。");
  return p;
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
  return check(p);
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
