import { test } from "node:test";
import assert from "node:assert/strict";
import { createStore } from "../js/storage.js";
import { DEFAULT_TEMPLATE, newTemplate } from "../js/templates.js";

function memBackend() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
    _m: m,
  };
}
const throwing = {
  getItem() { throw new Error("SecurityError"); },
  setItem() { throw new Error("QuotaExceededError"); },
  removeItem() { throw new Error("SecurityError"); },
};

test("defaults when empty", () => {
  const s = createStore(memBackend());
  assert.deepEqual(s.loadSettings(), { apiKey: "", effort: "low", templateId: "default" });
  assert.deepEqual(s.loadTemplates(), [DEFAULT_TEMPLATE]);
  assert.deepEqual(s.loadDraft(), { client: "", purpose: "", transcript: "", title: "", memo: "" });
});

test("round-trips settings, templates and draft", () => {
  const b = memBackend();
  const s = createStore(b);
  const ts = [DEFAULT_TEMPLATE, newTemplate("定期訪問")];
  assert.equal(s.saveSettings({ apiKey: "k", effort: "high", templateId: ts[1].id }), true);
  assert.equal(s.saveTemplates(ts), true);
  const d = { client: "A社", purpose: "提案", transcript: "あ", title: "t", memo: "m" };
  assert.equal(s.saveDraft(d), true);
  const s2 = createStore(b);
  assert.deepEqual(s2.loadSettings(), { apiKey: "k", effort: "high", templateId: ts[1].id });
  assert.deepEqual(s2.loadTemplates(), ts);
  assert.deepEqual(s2.loadDraft(), d);
  s2.clearDraft();
  assert.equal(s2.loadDraft().transcript, "");
  assert.ok(b._m.has("gijiroku.settings") && b._m.has("gijiroku.templates"));
});

test("throwing backend never throws out and reports false", () => {
  const s = createStore(throwing);
  assert.deepEqual(s.loadSettings().effort, "low");
  assert.equal(s.saveSettings({ apiKey: "k", effort: "low", templateId: "default" }), false);
  assert.equal(s.saveDraft({ client: "", purpose: "", transcript: "x", title: "", memo: "" }), false);
  assert.doesNotThrow(() => s.clearDraft());
  assert.deepEqual(s.loadTemplates(), [DEFAULT_TEMPLATE]);
});

test("corrupt stored templates fall back to default", () => {
  const b = memBackend();
  b.setItem("gijiroku.templates", "{broken");
  b.setItem("gijiroku.settings", "nope");
  const s = createStore(b);
  assert.deepEqual(s.loadTemplates(), [DEFAULT_TEMPLATE]);
  assert.equal(s.loadSettings().effort, "low");
});

test("default templates returned by loadTemplates are editable copies", () => {
  const s = createStore(memBackend());
  const [t] = s.loadTemplates();
  assert.doesNotThrow(() => { t.name = "変更"; t.sections.push({ heading: "追加", hint: "" }); t.sections[0].heading = "x"; });
  assert.equal(DEFAULT_TEMPLATE.name, "新規訪問");
  assert.equal(DEFAULT_TEMPLATE.sections.length, 6);
});
