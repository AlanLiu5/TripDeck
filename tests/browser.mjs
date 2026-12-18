import { chromium } from "playwright";
import fs from "node:fs/promises";
import JSZip from "jszip";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const page = await browser.newPage({
    viewport: { width: 1300, height: 850 },
  });
  page.on("pageerror", (e) => console.error(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") console.error(m.text().slice(0, 220));
  });
  await fs.mkdir("test-output", { recursive: true });
  const mode = process.argv[2] || "preview";
  assert(["mock", "preview", "real"].includes(mode));
  const host = mode !== "preview";
  await page.goto(
    host
      ? "http://localhost:" + (mode === "mock" ? 5182 : 5181) + "/"
      : "http://127.0.0.1:4173/",
  );
  const ui = host ? page.frameLocator("iframe#app") : page;
  const get = (id) => ui.locator("#" + id);
  await get("prompt").waitFor({ timeout: 10000 });
  assert(!(await get("page").isVisible()));
  if (host) assert(!(await page.locator("header").isVisible()));
  for (const width of [375, 1280]) {
    await page.setViewportSize({ width, height: 810 });
    await page.waitForTimeout(600);
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    assert(
      await get("prompt").evaluate(
        (e) =>
          e.ownerDocument.documentElement.scrollWidth <=
          e.ownerDocument.defaultView.innerWidth,
      ),
    );
    await page.screenshot({
      path: "test-output/" + mode + "-home-" + width + ".png",
    });
  }
  await get("example").click();
  if (host) {
    await get("status")
      .filter({ hasText: "已连接" })
      .waitFor({ timeout: 10000 });
    if (mode === "real")
      await get("prompt").fill(
        "两个人从墨尔本出发去悉尼玩3天，预算一共人民币8000元，想看歌剧院和海边，行程轻松。",
      );
    await get("generate").click();
    await page.waitForTimeout(500);
    console.log("after click", await get("notice").textContent());
    await get("notice")
      .filter({ hasText: /已生成|失败/ })
      .waitFor({ timeout: 140000 });
    console.log(await get("notice").textContent());
    assert.equal(
      await get("origin").textContent(),
      mode === "mock" ? "模拟结果" : "Anna AI 生成",
    );
    console.log(await get("title").textContent());
    if (mode === "real") {
      await get("prompt").fill(
        "把第二天改成适合雨天的室内行程，其他安排保留。",
      );
      await get("generate").click();
      await get("notice")
        .filter({ hasText: /已生成|失败/ })
        .waitFor({ timeout: 140000 });
      console.log("adjust:", await get("notice").textContent());
      assert.match(await get("notice").textContent(), /已生成/);
      await ui.locator("#strip button").nth(3).click();
      await get("page").screenshot({ path: "test-output/real-rain.png" });
      await ui.locator("#strip button").first().click();
    }
    await get("page").screenshot({
      path: "test-output/" + mode + "-cover.png",
    });
    await get("next").click();
    await get("page").screenshot({
      path: "test-output/" + mode + "-route.png",
    });
    await ui.locator("#strip button").last().click();
    await get("page").screenshot({
      path: "test-output/" + mode + "-budget.png",
    });
    if (mode === "mock")
      assert.equal(await get("title").textContent(), "关西五日假期");
  } else {
    await get("resume").click();
    await page.screenshot({ path: "test-output/home.png" });
    await get("next").click();
    await get("next").click();
    await get("edit").click();
    await ui.locator("#inputs input").nth(1).fill("鸭川漫步");
    await get("save").click();
    await get("undo").click();
    await get("edit").click();
    assert.equal(
      await ui.locator("#inputs input").nth(1).inputValue(),
      "鸭川边的初见",
    );
    await ui.locator("#inputs input").nth(1).fill("鸭川漫步");
    await get("save").click();
    await page.reload();
    await get("resume").click();
    await get("origin").filter({ hasText: "本次会话草稿" }).waitFor();
    await get("next").click();
    await get("next").click();
    await ui.locator("#themes button").nth(1).click();
    await get("play").click();
    await get("forward").click();
    await get("exit").click();
    await get("prev").click();
    await page.screenshot({ path: "test-output/day.png" });
    await page
      .context()
      .grantPermissions(["clipboard-read", "clipboard-write"]);
    await get("copy").click();
    await get("toast")
      .filter({ hasText: "行程已复制" })
      .waitFor({ timeout: 3000 });
    assert(
      (await page.evaluate(() => navigator.clipboard.readText())).includes(
        "鸭川漫步",
      ),
    );
    await page.setViewportSize({ width: 375, height: 810 });
    assert(await page.evaluate(() => document.body.scrollWidth <= innerWidth));
    await page.screenshot({ path: "test-output/mobile.png", fullPage: true });
  }
  const n = await ui.locator("#strip button").count();
  for (const type of ["pptx", "docx", "pdf"]) {
    await get("export").click();
    const [file] = await Promise.all([
      page.waitForEvent("download", { timeout: 12000 }),
      ui.locator("[data-type=" + type + "]").click(),
    ]);
    const path = "test-output/" + mode + "." + type;
    await file.saveAs(path);
    const data = await fs.readFile(path);
    console.log(path, data.length, n);
    if (type === "pdf") {
      assert.equal(data.toString("latin1").match(/\/Type \/Page\b/g).length, n);
      continue;
    }
    const zip = await JSZip.loadAsync(data);
    if (type === "pptx")
      assert.equal(zip.file(/^ppt\/slides\/slide\d+.xml$/).length, n);
    const xml = await zip
      .file(type === "pptx" ? "ppt/slides/slide3.xml" : "word/document.xml")
      .async("string");
    assert(xml.includes(host ? "上午" : "鸭川漫步"));
  }
} finally {
  await browser.close();
}
