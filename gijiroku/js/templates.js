// テンプレート（議事録の型）の定義と、書き出し・読み込み・検証。

export const DEFAULT_TEMPLATE = Object.freeze({
  id: "default",
  name: "新規訪問",
  titleRule: "{相手先} ご訪問（{目的}）",
  sections: Object.freeze([
    Object.freeze({ heading: "目的", hint: "" }),
    Object.freeze({ heading: "先方の状況・課題", hint: "" }),
    Object.freeze({ heading: "こちらの提案", hint: "" }),
    Object.freeze({ heading: "先方の反応", hint: "" }),
    Object.freeze({ heading: "決定事項", hint: "" }),
    Object.freeze({ heading: "次回アクション", hint: "誰が／いつまでに を必ず書く" }),
  ]),
  style: "bullet",
  extra: "",
});

const STYLES = ["bullet", "desu"];

export function makeId() {
  return "t" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function clone(t) {
  return { ...t, sections: t.sections.map((s) => ({ ...s })) };
}

export function newTemplate(name) {
  return { ...clone(DEFAULT_TEMPLATE), id: makeId(), name };
}

export function validateTemplates(data) {
  if (!Array.isArray(data)) return { ok: false, error: "テンプレートの形式が正しくありません（一覧になっていません）" };
  if (data.length === 0) return { ok: false, error: "テンプレートが1件も含まれていません" };
  const seen = new Set();
  const out = [];
  for (const [i, t] of data.entries()) {
    const n = i + 1;
    if (!t || typeof t !== "object") return { ok: false, error: `${n}件目のテンプレートが読み取れません` };
    if (typeof t.name !== "string" || !t.name.trim()) return { ok: false, error: `${n}件目のテンプレートに名前がありません` };
    if (!Array.isArray(t.sections) || !t.sections.every((s) => s && typeof s.heading === "string")) {
      return { ok: false, error: `「${t.name}」の見出しの形式が正しくありません` };
    }
    if (!STYLES.includes(t.style)) return { ok: false, error: `「${t.name}」の文体の指定が正しくありません` };
    let id = typeof t.id === "string" && t.id ? t.id : makeId();
    while (seen.has(id)) id = makeId();
    seen.add(id);
    out.push({
      id,
      name: t.name,
      titleRule: typeof t.titleRule === "string" ? t.titleRule : "",
      sections: t.sections.map((s) => ({ heading: s.heading, hint: typeof s.hint === "string" ? s.hint : "" })),
      style: t.style,
      extra: typeof t.extra === "string" ? t.extra : "",
    });
  }
  return { ok: true, templates: out };
}

export function exportTemplates(ts) {
  return JSON.stringify(ts, null, 2);
}

export function importTemplates(json) {
  let data;
  try {
    data = JSON.parse(json);
  } catch {
    return { ok: false, error: "ファイルを読み取れませんでした（JSONの形式が壊れています）" };
  }
  return validateTemplates(data);
}
