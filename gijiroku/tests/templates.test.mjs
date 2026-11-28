import { test } from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_TEMPLATE, newTemplate, validateTemplates, exportTemplates, importTemplates,
} from "../js/templates.js";

test("default template has the six headings in order", () => {
  assert.deepEqual(DEFAULT_TEMPLATE.sections.map((s) => s.heading),
    ["目的", "先方の状況・課題", "こちらの提案", "先方の反応", "決定事項", "次回アクション"]);
  assert.equal(DEFAULT_TEMPLATE.id, "default");
  assert.equal(DEFAULT_TEMPLATE.name, "新規訪問");
  assert.equal(DEFAULT_TEMPLATE.titleRule, "{相手先} ご訪問（{目的}）");
  assert.equal(DEFAULT_TEMPLATE.style, "bullet");
  assert.match(DEFAULT_TEMPLATE.sections[5].hint, /誰が／いつまでに/);
});

test("newTemplate deep-copies and gets a new id", () => {
  const t = newTemplate("定期訪問");
  assert.equal(t.name, "定期訪問");
  assert.notEqual(t.id, DEFAULT_TEMPLATE.id);
  t.sections[0].heading = "変更";
  t.sections.push({ heading: "追加", hint: "" });
  assert.equal(DEFAULT_TEMPLATE.sections[0].heading, "目的");
  assert.equal(DEFAULT_TEMPLATE.sections.length, 6);
});

test("export/import round-trips", () => {
  const r = importTemplates(exportTemplates([DEFAULT_TEMPLATE]));
  assert.equal(r.ok, true);
  assert.deepEqual(r.templates, [DEFAULT_TEMPLATE]);
});

test("invalid imports are rejected with a Japanese message", () => {
  for (const bad of ["{", "[]", '[{"name":1}]', '{"name":"x"}', '[{"name":"a","sections":"x","style":"bullet"}]',
    '[{"name":"a","sections":[],"style":"other"}]']) {
    const r = importTemplates(bad);
    assert.equal(r.ok, false, bad);
    assert.ok(typeof r.error === "string" && /[ぁ-んァ-ン一-龥]/.test(r.error), bad);
  }
});

test("validate fills missing optional fields and fixes duplicate ids", () => {
  const r = validateTemplates([
    { id: "a", name: "A", sections: [{ heading: "目的" }], style: "desu" },
    { id: "a", name: "B", sections: [], style: "bullet" },
    { name: "C", sections: [], style: "bullet" },
  ]);
  assert.equal(r.ok, true);
  assert.equal(r.templates[0].titleRule, "");
  assert.equal(r.templates[0].extra, "");
  assert.equal(r.templates[0].sections[0].hint, "");
  const ids = r.templates.map((t) => t.id);
  assert.equal(new Set(ids).size, 3);
  assert.ok(ids.every((id) => typeof id === "string" && id.length > 0));
});
