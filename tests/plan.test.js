import { test } from "node:test";
import assert from "node:assert/strict";
import { check, parseReply, sample, plain, sum } from "../src/plan.js";
import { runDirect } from "../src/anna.js";
import { titles } from "../src/slides.js";
test("same plan across all pages and text", () => {
  assert.equal(titles(check(sample)).length, 8);
  assert.equal(sum(sample), 11400);
  assert.match(plain(sample), /11,400/);
  assert.match(plain(sample), /DAY 5/);
});
test("fail closed on missing, oversized or malformed data", () => {
  for (const patch of [
    { days: [] },
    { costs: [1] },
    { title: " " },
    { people: -1 },
    { days: Array(15).fill(sample.days[0]) },
    { budget: 1.2 },
    { tips: "x".repeat(101) },
  ])
    assert.throws(() => check({ ...sample, ...patch }));
  assert.throws(() => parseReply({ stopReason: "maxTokens" }), /截断/);
  assert.throws(
    () => parseReply({ content: { text: '{"error":"请输入目的地"}' } }),
    /请输入目的地/,
  );
});
test("single SDK request and fenced JSON", async () => {
  let calls = 0;
  const anna = {
    llm: {
      complete: async (req) => {
        calls++;
        assert.match(req.messages[0].content.text, /关西五日/);
        return {
          content: { text: "~~~json\n" + JSON.stringify(sample) + "\n~~~" },
        };
      },
    },
  };
  assert.deepEqual(await runDirect(anna, "关西五日"), sample);
  assert.equal(calls, 1);
});
test("recover a trailing comma without bypassing schema checks", () => {
  const text = JSON.stringify(sample).slice(0, -1) + ",}";
  assert.deepEqual(parseReply({ content: [{ type: "text", text }] }), sample);
  assert.throws(() => parseReply({ content: { text: '{"days":[],}' } }));
});
