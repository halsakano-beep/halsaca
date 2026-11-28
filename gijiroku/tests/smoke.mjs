// ブラウザでの通し確認。音声認識はフェイク、Claude API は SSE を返すモックに差し替える。
// 実行: npm run smoke   （SHOT=path.png を付けると375px幅のスクリーンショットも撮る）
import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

// playwright はグローバルに入っている前提（ESM は NODE_PATH を見ないので require で読む）
const { chromium } = createRequire(import.meta.url)("playwright");

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml" };

const server = http.createServer(async (req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const file = path.join(ROOT, p === "/" ? "index.html" : p);
  if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
  try {
    const body = await readFile(file);
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" }).end(body);
  } catch { res.writeHead(404).end(); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const URL_ = `http://127.0.0.1:${server.address().port}/`;

function sse(texts) {
  const ev = (type, data) => `event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`;
  return ev("message_start", { message: { id: "msg_1", type: "message", role: "assistant", model: "claude-opus-5-5", content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 } } })
    + ev("content_block_start", { index: 0, content_block: { type: "text", text: "" } })
    + texts.map((t) => ev("content_block_delta", { index: 0, delta: { type: "text_delta", text: t } })).join("")
    + ev("content_block_stop", { index: 0 })
    + ev("message_delta", { delta: { stop_reason: "end_turn", stop_sequence: null }, usage: { output_tokens: 5 } })
    + ev("message_stop", {});
}

const FAKE_SPEECH = () => {
  class R {
    constructor() { window.__rec = this; window.__recCount = (window.__recCount || 0) + 1; }
    start() {}
    stop() { setTimeout(() => this.onend && this.onend(), 0); }
    abort() {}
    emitFinal(t) { this.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: t }], { isFinal: true })] }); }
  }
  window.webkitSpeechRecognition = R;
  window.SpeechRecognition = R;
};

const browser = await chromium.launch();
const failures = [];
async function step(name, fn) {
  try { await fn(); console.log("ok -", name); } catch (e) { failures.push(name); console.log("not ok -", name, "\n ", e.message); }
}

try {
  const ctx = await browser.newContext({ viewport: { width: 375, height: 812 } });
  await ctx.addInitScript(FAKE_SPEECH);
  const page = await ctx.newPage();
  page.setDefaultTimeout(5000);
  const apiCalls = [];
  const pageErrors = [];
  page.on("pageerror", (e) => pageErrors.push(e.message));
  await page.route("https://api.anthropic.com/**", async (route) => {
    const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "POST, OPTIONS" };
    if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
    apiCalls.push(JSON.parse(route.request().postData()));
    return route.fulfill({ status: 200, headers: { ...cors, "content-type": "text/event-stream" }, body: sse(["タイトル：A社 ご訪問", "（新規提案）\n---\n■目的\n", "・見積もり提出"]) });
  });
  page.on("dialog", (d) => d.accept());
  await page.goto(URL_);

  await step("empty transcript does not call the API", async () => {
    await page.click("#format-btn");
    await page.waitForFunction(() => /空/.test(document.querySelector("#status").textContent));
    assert.equal(apiCalls.length, 0);
  });

  await step("recording appends final text to the transcript", async () => {
    await page.fill("#client", "A社");
    await page.click("#rec-btn");
    await page.waitForFunction(() => window.__rec);
    await page.evaluate(() => window.__rec.emitFinal("来週までに見積もり"));
    await page.click("#rec-btn");
    await page.waitForFunction(() => /停止|開始/.test(document.querySelector("#rec-btn").textContent));
    assert.match(await page.inputValue("#transcript"), /来週までに見積もり/);
  });

  await step("formatting with a key fills title and memo", async () => {
    await page.click("#format-btn"); // キー未設定 → 設定が開く
    await page.waitForSelector("#settings-dialog[open]");
    await page.fill("#api-key", "sk-test");
    await page.click("#settings-save");
    await page.click("#format-btn");
    await page.waitForFunction(() => document.querySelector("#out-memo").value.includes("見積もり提出"));
    assert.equal(await page.inputValue("#out-title"), "A社 ご訪問（新規提案）");
    assert.equal(apiCalls.length, 1);
    assert.equal(apiCalls[0].model, "claude-opus-5-5");
    assert.equal(apiCalls[0].fallbacks, "default");
    assert.match(apiCalls[0].messages[0].content, /来週までに見積もり/);
  });

  await step("draft survives reload", async () => {
    await page.waitForTimeout(700);
    await page.reload();
    assert.match(await page.inputValue("#transcript"), /来週までに見積もり/);
    assert.equal(await page.inputValue("#out-title"), "A社 ご訪問（新規提案）");
    assert.equal(await page.inputValue("#client"), "A社");
  });

  await step("bad template import keeps existing templates", async () => {
    const before = await page.locator("#template-select option").count();
    await page.click("#templates-btn");
    await page.setInputFiles("#tpl-import", { name: "bad.json", mimeType: "application/json", buffer: Buffer.from("{broken") });
    await page.waitForFunction(() => /読み取れ|形式/.test(document.querySelector("#status").textContent));
    assert.equal(await page.locator("#template-select option").count(), before);
  });

  await step("template edits change the prompt", async () => {
    await page.fill("#tpl-name", "定期訪問");
    await page.click("#tpl-add-section");
    await page.locator(".sec-heading").last().fill("受注確度");
    await page.click("#templates-close");
    await page.waitForFunction(() => [...document.querySelectorAll("#template-select option")].some((o) => o.textContent === "定期訪問"));
    await page.click("#format-btn");
    await page.waitForFunction(() => document.querySelector("#out-memo").value.includes("見積もり提出"));
    assert.match(apiCalls.at(-1).messages[0].content, /■受注確度/);
  });

  await step("new-start clears the draft", async () => {
    await page.click("#new-btn");
    assert.equal(await page.inputValue("#transcript"), "");
    assert.equal(await page.inputValue("#out-memo"), "");
  });

  await step("no page errors", async () => assert.deepEqual(pageErrors, []));

  if (process.env.SHOT) {
    await page.fill("#client", "○○株式会社");
    await page.fill("#purpose", "新規提案");
    await page.fill("#transcript", "えー、今期は防災用品の入れ替えを考えていて、来週までに見積もりをお願いしたいです。");
    await page.fill("#out-title", "○○株式会社 ご訪問（新規提案）");
    await page.fill("#out-memo", "■目的\n・防災用品の入れ替え提案\n■次回アクション\n・自社：見積もり提出（来週まで）");
    await page.screenshot({ path: process.env.SHOT, fullPage: true });
    const dark = await browser.newContext({ viewport: { width: 375, height: 812 }, colorScheme: "dark" });
    await dark.addInitScript(FAKE_SPEECH);
    const dp = await dark.newPage();
    await dp.goto(URL_);
    await dp.screenshot({ path: process.env.SHOT.replace(/\.png$/, "-dark.png"), fullPage: true });
    await dp.click("#templates-btn");
    await dp.screenshot({ path: process.env.SHOT.replace(/\.png$/, "-tpl.png"), fullPage: true });
  }
} finally {
  await browser.close();
  server.close();
}
if (failures.length) { console.log(`\n${failures.length} failed`); process.exit(1); }
console.log("\nall smoke checks passed");
