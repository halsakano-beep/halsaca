import { test } from "node:test";
import assert from "node:assert/strict";
import { buildPrompt, parseOutput } from "../js/prompt.js";
import { DEFAULT_TEMPLATE } from "../js/templates.js";

const base = { template: DEFAULT_TEMPLATE, client: "○○株式会社", purpose: "新規提案", transcript: "えー、来週までに見積もりを出します", today: "2026-11-28" };

test("system carries the five fixed rules", () => {
  const { system } = buildPrompt(base);
  assert.match(system, /書かない/);
  assert.match(system, /（要確認）/);
  assert.match(system, /話者/);
  assert.match(system, /つなぎ言葉/);
  assert.match(system, /固有名詞/);
  assert.match(system, /「なし」/);
  assert.match(system, /タイトル：/);
  assert.match(system, /^---$/m);
});

test("user carries meta, ordered headings, hint, extra, transcript", () => {
  const t = { ...DEFAULT_TEMPLATE, extra: "アーテックは略さない" };
  const { user } = buildPrompt({ ...base, template: t });
  for (const s of ["○○株式会社", "新規提案", "2026-11-28", "{相手先} ご訪問（{目的}）", "誰が／いつまでに", "アーテックは略さない", base.transcript]) {
    assert.ok(user.includes(s), s);
  }
  const idx = DEFAULT_TEMPLATE.sections.map((s) => user.indexOf("■" + s.heading));
  assert.ok(idx.every((i) => i >= 0));
  assert.deepEqual([...idx].sort((a, b) => a - b), idx);
});

test("style switches wording", () => {
  const all = (p) => p.system + p.user;
  const b = all(buildPrompt(base));
  assert.match(b, /箇条書き/);
  assert.match(b, /体言止め/);
  const d = all(buildPrompt({ ...base, template: { ...DEFAULT_TEMPLATE, style: "desu" } }));
  assert.match(d, /です・ます/);
});

test("empty client/purpose are marked unspecified", () => {
  const { user } = buildPrompt({ ...base, client: "", purpose: "" });
  assert.match(user, /相手先：（未入力）/);
});

test("parseOutput full", () => {
  assert.deepEqual(parseOutput("タイトル：A社 ご訪問\n---\n■目的\n・提案\n"), { title: "A社 ご訪問", memo: "■目的\n・提案" });
});
test("parseOutput partial before separator", () => {
  assert.deepEqual(parseOutput("タイトル：A社 ご"), { title: "A社 ご", memo: "" });
});
test("parseOutput half-width colon and leading blank", () => {
  assert.deepEqual(parseOutput("\nタイトル: B社\n---\nx"), { title: "B社", memo: "x" });
});
test("parseOutput without title line", () => {
  assert.deepEqual(parseOutput("■目的\n・なし"), { title: "", memo: "■目的\n・なし" });
});
