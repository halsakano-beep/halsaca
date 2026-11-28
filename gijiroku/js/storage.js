// 端末内（localStorage）への保存。使えない環境でも例外を外に出さない。
import { DEFAULT_TEMPLATE, validateTemplates } from "./templates.js";

const K = { settings: "gijiroku.settings", templates: "gijiroku.templates", draft: "gijiroku.draft" };
const EFFORTS = ["low", "medium", "high"];
const EMPTY_DRAFT = { client: "", purpose: "", transcript: "", title: "", memo: "" };

export function createStore(backend) {
  let b = backend;
  if (b === undefined) {
    try { b = globalThis.localStorage; } catch { b = null; }
  }
  const mem = new Map(); // backend が使えないときの、そのページ内だけの控え

  const read = (k) => {
    try {
      if (b) return b.getItem(k);
    } catch { /* 下へ */ }
    return mem.has(k) ? mem.get(k) : null;
  };
  const write = (k, v) => {
    mem.set(k, v);
    try {
      if (!b) return false;
      b.setItem(k, v);
      return true;
    } catch {
      return false;
    }
  };
  const readJSON = (k) => {
    const raw = read(k);
    if (raw == null) return null;
    try { return JSON.parse(raw); } catch { return null; }
  };

  return {
    loadSettings() {
      const s = readJSON(K.settings) || {};
      return {
        apiKey: typeof s.apiKey === "string" ? s.apiKey : "",
        effort: EFFORTS.includes(s.effort) ? s.effort : "low",
        templateId: typeof s.templateId === "string" && s.templateId ? s.templateId : "default",
      };
    },
    saveSettings(s) { return write(K.settings, JSON.stringify(s)); },

    loadTemplates() {
      const r = validateTemplates(readJSON(K.templates));
      return r.ok ? r.templates : validateTemplates([DEFAULT_TEMPLATE]).templates; // 凍結されていない複製を返す
    },
    saveTemplates(ts) { return write(K.templates, JSON.stringify(ts)); },

    loadDraft() {
      const d = readJSON(K.draft) || {};
      const out = { ...EMPTY_DRAFT };
      for (const key of Object.keys(EMPTY_DRAFT)) if (typeof d[key] === "string") out[key] = d[key];
      return out;
    },
    saveDraft(d) { return write(K.draft, JSON.stringify(d)); },
    clearDraft() {
      mem.delete(K.draft);
      try { if (b) b.removeItem(K.draft); } catch { /* 無視 */ }
    },
  };
}
