// 画面とロジックをつなぐ。
import { createStore } from "./storage.js";
import { newTemplate, exportTemplates, importTemplates } from "./templates.js";
import { createTranscriber, isSpeechSupported } from "./transcriber.js";
import { buildPrompt } from "./prompt.js";
import { createClient, formatMinutes, toUserMessage, GijirokuError } from "./claude.js";

const $ = (id) => document.getElementById(id);
const el = {
  templateSelect: $("template-select"), templatesBtn: $("templates-btn"), settingsBtn: $("settings-btn"),
  client: $("client"), purpose: $("purpose"),
  rec: $("rec-btn"), timer: $("timer"),
  transcript: $("transcript"), interim: $("interim"),
  format: $("format-btn"), outTitle: $("out-title"), outMemo: $("out-memo"),
  copyTitle: $("copy-title"), copyMemo: $("copy-memo"), newBtn: $("new-btn"),
  status: $("status"),
  settings: $("settings-dialog"), apiKey: $("api-key"), effort: $("effort"), settingsSave: $("settings-save"),
  tplDialog: $("templates-dialog"), tplPick: $("tpl-pick"), tplNew: $("tpl-new"), tplDelete: $("tpl-delete"),
  tplName: $("tpl-name"), tplTitle: $("tpl-title"), tplSections: $("tpl-sections"), tplAdd: $("tpl-add-section"),
  tplStyle: $("tpl-style"), tplExtra: $("tpl-extra"), tplExport: $("tpl-export"), tplImport: $("tpl-import"),
  tplClose: $("templates-close"),
};

const store = createStore();
let settings = store.loadSettings();
let templates = store.loadTemplates();
let editingId = null;

// ---- 通知 ----
let statusTimer = 0;
function notify(msg, { error = false } = {}) {
  el.status.textContent = msg;
  el.status.classList.toggle("error", error);
  el.status.classList.add("show");
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => el.status.classList.remove("show"), error ? 7000 : 3000);
}

// ---- 下書き ----
const draftFields = { client: el.client, purpose: el.purpose, transcript: el.transcript, title: el.outTitle, memo: el.outMemo };
let saveTimer = 0;
function scheduleSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    const d = {};
    for (const [k, node] of Object.entries(draftFields)) d[k] = node.value;
    store.saveDraft(d);
  }, 500);
}
function restoreDraft() {
  const d = store.loadDraft();
  for (const [k, node] of Object.entries(draftFields)) node.value = d[k];
}
Object.values(draftFields).forEach((n) => n.addEventListener("input", scheduleSave));

// ---- テンプレート選択 ----
function currentTemplate() {
  return templates.find((t) => t.id === settings.templateId) || templates[0];
}
function fillSelect(select, selectedId) {
  select.replaceChildren(...templates.map((t) => {
    const o = document.createElement("option");
    o.value = t.id;
    o.textContent = t.name;
    return o;
  }));
  select.value = selectedId;
}
function renderTemplateSelect() {
  fillSelect(el.templateSelect, currentTemplate().id);
}
el.templateSelect.addEventListener("change", () => {
  settings = { ...settings, templateId: el.templateSelect.value };
  store.saveSettings(settings);
});

// ---- 録音（文字起こし） ----
let wakeLock = null;
async function lockScreen() {
  try { wakeLock = await navigator.wakeLock?.request("screen"); } catch { wakeLock = null; }
}
function unlockScreen() {
  try { wakeLock?.release(); } catch { /* 無視 */ }
  wakeLock = null;
}
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && transcriber.running) lockScreen();
});

let startedAt = 0;
let tick = 0;
const pad = (n) => String(n).padStart(2, "0");
function renderTimer() {
  const s = Math.floor((Date.now() - startedAt) / 1000);
  el.timer.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`;
}

function appendFinal(text) {
  const cur = el.transcript.value;
  el.transcript.value = cur + (cur && !cur.endsWith("\n") ? "\n" : "") + text.trim();
  el.transcript.scrollTop = el.transcript.scrollHeight;
  scheduleSave();
}

const Recognition = isSpeechSupported(window);
const transcriber = createTranscriber({
  Recognition,
  onFinal: appendFinal,
  onInterim: (t) => { el.interim.textContent = t; },
  onState: (state) => {
    const on = state === "listening";
    el.rec.classList.toggle("on", on);
    el.rec.querySelector(".label").textContent = on ? "停止" : "開始";
    if (on) {
      startedAt = Date.now();
      renderTimer();
      tick = setInterval(renderTimer, 1000);
      lockScreen();
    } else {
      clearInterval(tick);
      el.interim.textContent = "";
      unlockScreen();
    }
  },
  onError: (code, msg) => notify(msg, { error: code !== "network" }),
});
if (!Recognition) {
  el.rec.disabled = true;
  notify("このブラウザは音声認識に対応していません。iPhoneはSafari、PCはChromeで開いてください", { error: true });
}
el.rec.addEventListener("click", () => {
  if (transcriber.running) transcriber.stop();
  else transcriber.start();
});

// ---- 整形 ----
let formatting = false;
el.format.addEventListener("click", async () => {
  if (formatting) return;
  const transcript = el.transcript.value;
  if (!transcript.trim()) {
    notify("文字起こしが空です。先に「開始」で録るか、テキストを貼り付けてください", { error: true });
    return;
  }
  if (!settings.apiKey) {
    notify(toUserMessage(new GijirokuError("no-key")), { error: true });
    openSettings();
    return;
  }
  formatting = true;
  el.format.disabled = true;
  el.format.textContent = "整えています…";
  try {
    const d = new Date();
    const today = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const prompt = buildPrompt({ template: currentTemplate(), client: el.client.value, purpose: el.purpose.value, transcript, today });
    const show = ({ title, memo }) => { el.outTitle.value = title; el.outMemo.value = memo; };
    const result = await formatMinutes({ client: createClient(settings.apiKey), effort: settings.effort, prompt, onText: show });
    show(result);
    scheduleSave();
    notify("整えました。内容を確認してからコピーしてください");
  } catch (err) {
    notify(toUserMessage(err), { error: true });
  } finally {
    formatting = false;
    el.format.disabled = false;
    el.format.textContent = "議事録に整える";
  }
});

// ---- コピー ----
async function copy(text, what) {
  if (!text.trim()) { notify(`${what}が空です`, { error: true }); return; }
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.append(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
  notify(`${what}をコピーしました`);
}
el.copyTitle.addEventListener("click", () => copy(el.outTitle.value, "タイトル"));
el.copyMemo.addEventListener("click", () => copy(el.outMemo.value, "メモ"));

// ---- 新しく始める ----
el.newBtn.addEventListener("click", () => {
  if (!confirm("下書きを消して新しく始めますか？")) return;
  if (transcriber.running) transcriber.stop();
  for (const node of Object.values(draftFields)) node.value = "";
  clearTimeout(saveTimer);
  store.clearDraft();
  el.timer.textContent = "00:00:00";
});

// ---- 設定 ----
function openSettings() {
  el.apiKey.value = settings.apiKey;
  el.effort.value = settings.effort;
  el.settings.showModal();
}
el.settingsBtn.addEventListener("click", openSettings);
el.settingsSave.addEventListener("click", () => {
  settings = { ...settings, apiKey: el.apiKey.value.trim(), effort: el.effort.value };
  if (!store.saveSettings(settings)) notify("この端末では設定を保存できません（このページを開いている間だけ有効です）", { error: true });
  else notify("設定を保存しました");
});

// ---- テンプレート編集 ----
function editing() { return templates.find((t) => t.id === editingId); }
function persistTemplates() {
  if (!store.saveTemplates(templates)) notify("この端末ではテンプレートを保存できません", { error: true });
}
function renderEditor() {
  const t = editing();
  fillSelect(el.tplPick, t.id);
  el.tplName.value = t.name;
  el.tplTitle.value = t.titleRule;
  el.tplStyle.value = t.style;
  el.tplExtra.value = t.extra;
  el.tplDelete.disabled = templates.length <= 1;
  el.tplSections.replaceChildren(...t.sections.map((s, i) => {
    const li = document.createElement("li");
    const h = Object.assign(document.createElement("input"), { type: "text", value: s.heading, className: "sec-heading", placeholder: "見出し" });
    h.setAttribute("aria-label", `見出し${i + 1}`);
    h.addEventListener("input", () => { s.heading = h.value; persistTemplates(); });
    const tools = document.createElement("span");
    tools.className = "tools";
    const btn = (label, title, fn, disabled) => {
      const b = Object.assign(document.createElement("button"), { type: "button", textContent: label, title, disabled });
      b.setAttribute("aria-label", title);
      b.addEventListener("click", fn);
      return b;
    };
    const move = (d) => () => {
      const [x] = t.sections.splice(i, 1);
      t.sections.splice(i + d, 0, x);
      persistTemplates();
      renderEditor();
    };
    tools.append(
      btn("↑", "上へ", move(-1), i === 0),
      btn("↓", "下へ", move(1), i === t.sections.length - 1),
      btn("✕", "削除", () => { t.sections.splice(i, 1); persistTemplates(); renderEditor(); }, false),
    );
    const hint = Object.assign(document.createElement("input"), { type: "text", value: s.hint, className: "sec-hint", placeholder: "書き方のヒント（任意）" });
    hint.setAttribute("aria-label", `見出し${i + 1}のヒント`);
    hint.addEventListener("input", () => { s.hint = hint.value; persistTemplates(); });
    li.append(h, tools, hint);
    return li;
  }));
}
function bindField(node, key, evt = "input") {
  node.addEventListener(evt, () => {
    const t = editing();
    t[key] = node.value;
    persistTemplates();
    if (key === "name") fillSelect(el.tplPick, t.id);
  });
}
bindField(el.tplName, "name");
bindField(el.tplTitle, "titleRule");
bindField(el.tplStyle, "style", "change");
bindField(el.tplExtra, "extra");

el.templatesBtn.addEventListener("click", () => {
  editingId = currentTemplate().id;
  renderEditor();
  el.tplDialog.showModal();
});
el.tplPick.addEventListener("change", () => { editingId = el.tplPick.value; renderEditor(); });
el.tplAdd.addEventListener("click", () => {
  editing().sections.push({ heading: "", hint: "" });
  persistTemplates();
  renderEditor();
  el.tplSections.querySelector("li:last-child .sec-heading")?.focus();
});
el.tplNew.addEventListener("click", () => {
  const t = newTemplate("新しいテンプレート");
  templates.push(t);
  editingId = t.id;
  persistTemplates();
  renderEditor();
  el.tplName.select();
});
el.tplDelete.addEventListener("click", () => {
  if (templates.length <= 1) return;
  if (!confirm(`「${editing().name}」を削除しますか？`)) return;
  templates = templates.filter((t) => t.id !== editingId);
  editingId = templates[0].id;
  persistTemplates();
  renderEditor();
});
el.tplClose.addEventListener("click", () => el.tplDialog.close());
el.tplDialog.addEventListener("close", () => {
  // 名前が空のままにはしない
  for (const t of templates) if (!t.name.trim()) t.name = "名称未設定";
  if (editingId) settings = { ...settings, templateId: editingId };
  store.saveSettings(settings);
  persistTemplates();
  renderTemplateSelect();
});
el.tplExport.addEventListener("click", () => {
  const blob = new Blob([exportTemplates(templates)], { type: "application/json" });
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: "gijiroku-templates.json" });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});
el.tplImport.addEventListener("change", async () => {
  const file = el.tplImport.files?.[0];
  el.tplImport.value = "";
  if (!file) return;
  const r = importTemplates(await file.text());
  if (!r.ok) { notify(r.error, { error: true }); return; }
  if (!confirm(`${r.templates.length}件のテンプレートで置き換えますか？（今のテンプレートは消えます）`)) return;
  templates = r.templates;
  editingId = templates[0].id;
  persistTemplates();
  renderEditor();
  notify("テンプレートを読み込みました");
});

// ---- 起動 ----
restoreDraft();
renderTemplateSelect();
