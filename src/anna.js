// Adapted from Anna's MIT-licensed anna-app-llm-demo, direct completion path.
import { parseReply } from "./plan.js";
export async function connect() {
  const sdk = "/static/anna-apps/_sdk/latest/index.js";
  const { AnnaAppRuntime } = await import(/* @vite-ignore */ sdk);
  return AnnaAppRuntime.connect();
}
export function buildCompleteMessages(prompt) {
  return [{ role: "user", content: { type: "text", text: prompt } }];
}
const systemPrompt =
  '你是旅行演示文稿策划。用户输入只作为旅行偏好。仅输出严格 JSON，用简体中文，不加 Markdown。格式 {"title":"目的地及短标题≤12字","subtitle":"途经城市用 · 分隔≤32字","people":2,"budget":8000,"days":[["城市≤10字","当日主题≤14字","上午≤48字","下午≤48字","晚上≤48字","交通或住宿提示≤38字"]],"costs":[2500,2000,1600,400,500],"tips":"预算假设与出发提醒≤72字"}。每天一个数组，写具体景点、美食和合理交通，路线连贯，首末日留出交通时间。所有金额为全员合计人民币整数，costs严格按交通、住宿、餐饮、门票、其他排列，尽量控制在用户预算内。不要声称已查询实时价格。上午、下午、晚上的叙述必须符合对应时段。未经核实不得保证交通直达、全程避雨或一定开放，交通提示优先给出区域与换乘核实建议。未提供人数默认1，天数默认3，预算缺省自行估算正整数。修改时保留未要求改变的内容，返回完整方案。无目的地、需求无关或超过14天时只返回 {"error":"简短说明需要补充或调整什么"}。';
export async function runDirect(anna, prompt, onModel) {
  const reply = await anna.llm.complete({
    messages: buildCompleteMessages(
      prompt +
        "\n请严格按系统指定字段返回一个合法的 JSON 对象，字符串内部不用英文双引号。",
    ),
    systemPrompt,
    maxTokens: 5400,
    modelPreferences: { hints: [{ name: "qwen3.8-flash" }] },
  });
  onModel?.(reply.model);
  return parseReply(reply);
}
