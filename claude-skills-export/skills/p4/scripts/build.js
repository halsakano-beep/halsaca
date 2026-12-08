// ============================================================
//  陽の様式 (You no Yoshiki) — P4-styled deck builder
//  使い方:  1) 下の CONTENT を書き換える
//           2) node build.js
//  原則:    黄色が場（支配色）。黒は刃物＝斜めの平行四辺形バンド。
//           強調は「黒地に黄文字」の反転ハイライトで入れる。
//           全面黒の反転（attention）はデッキに一枚だけ。
// ============================================================

const CONTENT = {
  fileName: "deck.pptx",
  footerLabel: "YOU NO YOSHIKI",   // 各ページ左下の小さなラベル
  cover: {
    kicker: "GENERATIVE AI  ·  KICKOFF",
    // title は行の配列。hot に入れた文字列だけ反転ハイライトになる（1箇所推奨）
    titleLines: ["Google AIは、", "{hot}で何が変わったか。"],
    hot: "この1ヶ月",
    band: "Gemini / NotebookLM / スプレッドシート ── 現場で使えるものだけを。",
    credit: "2026.07   坂野 陽貴",
  },
  // 章扉は配列。節ごとに増やせる
  dividers: [
    { no: "01", tag: "SECTION", title: ["まず、", "何が起きたのか。"] },
  ],
  // 本文A：3ステップ型
  steps: {
    kicker: "HOW TO",
    title: "始め方は、三手で足りる。",
    items: [
      ["01", "開く", "ブラウザでアクセスするだけ。インストールは要らない。"],
      ["02", "渡す", "資料と文脈を先に渡す。曖昧な問いには曖昧な答えが返る。"],
      ["03", "確かめる", "出てきたものは全部下書き。事実は自分の目で確かめる。"],
    ],
  },
  // 本文B：BEFORE → AFTER 比較型
  compare: {
    kicker: "BEFORE / AFTER",
    title: "作業は、こう変わる。",
    before: { head: "BEFORE", body: "議事録を聞き直しながら手で起こす。資料の要約に半日。配布物のデザインは外注待ち。" },
    after:  { head: "AFTER",  body: "録音を渡せば骨子まで出る。要約は数分、そこから先の「判断」に時間を使える。" },
  },
  // ATTENTION：全面黒の反転。デッキに一枚だけ（規律の反転）
  attention: {
    label: "ATTENTION",
    titleLines: ["機密は、", "渡さない。"],
    body: "社外のAIに、社内の秘密と個人情報は入れない。この線だけは最初に引く。",
  },
  closing: {
    quote: ["道具は揃った。", "あとは、使う側の番。"],
    cite: "— まず一つ、今日の業務で試すこと",
  },
};

// ── design tokens（通常は触らない） ──────────────────────
const YELLOW = "FFD500";   // 場（支配色）
const BLACK  = "111111";   // 刃物（バンド・強調）
const DGRAY  = "3A3A3A";   // 黄地の上の補助テキスト
const WHITE  = "FFFFFF";   // 黒バンド上のテキスト
const HEAD   = "Makinas 4 Flat";   // 見出し（無ければBIZ UDPGothicで代替可）
const BODY   = "BIZ UDPGothic";    // 本文
const W = 13.33, H = 7.5;
const MX = 0.6;

const pptxgen = require("pptxgenjs");
const p = new pptxgen();
p.layout = "LAYOUT_WIDE";
p.title = "陽の様式";
let PAGE = 0;

// 左下ラベル＋右下ページ番号。onBlack=true で色反転
function footer(s, onBlack) {
  PAGE += 1;
  const c = onBlack ? YELLOW : BLACK;
  s.addText(CONTENT.footerLabel, { x: 0.55, y: H - 0.5, w: 5, h: 0.3, margin: 0,
    fontFace: HEAD, fontSize: 9, color: c, charSpacing: 2 });
  s.addText(String(PAGE).padStart(2, "0"), { x: W - 1.1, y: H - 0.52, w: 0.6, h: 0.32,
    margin: 0, align: "right", fontFace: HEAD, fontSize: 11, color: c, bold: true });
}

// 黒の斜めバンド（平行四辺形）＝このスキルのsignatureモチーフ
function band(s, opts) {
  s.addShape(p.ShapeType.parallelogram, {
    fill: { color: BLACK }, line: { type: "none" }, ...opts,
  });
}

// titleLines の "{hot}" を反転ハイライト（黒地×黄文字）に展開する
function hotLines(lines, hot) {
  return lines.map((line, i) => {
    const runs = [];
    const parts = line.split("{hot}");
    parts.forEach((t, j) => {
      if (t) runs.push({ text: t, options: {} });
      if (j < parts.length - 1 && hot)
        runs.push({ text: hot, options: { color: YELLOW, highlight: BLACK } });
    });
    if (i < lines.length - 1 && runs.length) runs[runs.length - 1].options.breakLine = true;
    return runs;
  }).flat();
}

function cover(c) {
  const s = p.addSlide(); s.background = { color: YELLOW };
  // 右上を横切る細い黒バンド（装飾・運動感）
  band(s, { x: 8.6, y: -0.6, w: 6.2, h: 1.5, rotate: -8 });
  s.addText(c.kicker, { x: MX, y: 1.0, w: 10, h: 0.4, margin: 0,
    fontFace: HEAD, fontSize: 14, color: DGRAY, charSpacing: 3, bold: true });
  s.addText(hotLines(c.titleLines, c.hot), { x: MX, y: 1.7, w: 12.2, h: 3.0, margin: 0,
    fontFace: HEAD, fontSize: 54, color: BLACK, bold: true, lineSpacingMultiple: 1.15, valign: "top" });
  // 黒バンドの中にサブコピー（白文字）
  band(s, { x: 0.35, y: 5.15, w: 12.3, h: 0.85 });
  s.addText(c.band, { x: 0.85, y: 5.15, w: 11.4, h: 0.85, margin: 0, valign: "middle",
    fontFace: BODY, fontSize: 15, color: WHITE, bold: true });
  s.addText(c.credit, { x: MX, y: 6.35, w: 8, h: 0.4, margin: 0,
    fontFace: BODY, fontSize: 13, color: BLACK, bold: true });
  footer(s, false);
}

function divider(d) {
  const s = p.addSlide(); s.background = { color: YELLOW };
  // 画面を斜めに走る太い黒バンド。その中に番号
  band(s, { x: -1.2, y: 2.3, w: 17, h: 1.7, rotate: -6 });
  s.addText(d.no, { x: 1.0, y: 2.3, w: 3.4, h: 1.7, margin: 0, rotate: -6,
    fontFace: HEAD, fontSize: 64, color: YELLOW, bold: true, valign: "middle" });
  s.addText(d.tag, { x: 4.4, y: 2.42, w: 6, h: 1.5, margin: 0, rotate: -6,
    fontFace: HEAD, fontSize: 18, color: WHITE, charSpacing: 4, valign: "middle" });
  s.addText(d.title.map((t, i) => ({ text: t, options: i < d.title.length - 1 ? { breakLine: true } : {} })),
    { x: MX, y: 4.5, w: 12, h: 2.0, margin: 0,
      fontFace: HEAD, fontSize: 44, color: BLACK, bold: true, lineSpacingMultiple: 1.15 });
  footer(s, false);
}

function stepsThree(st) {
  const s = p.addSlide(); s.background = { color: YELLOW };
  s.addText(st.kicker, { x: MX, y: 0.75, w: 8, h: 0.35, margin: 0,
    fontFace: HEAD, fontSize: 13, color: DGRAY, charSpacing: 3, bold: true });
  s.addText(st.title, { x: MX, y: 1.2, w: 12, h: 0.9, margin: 0,
    fontFace: HEAD, fontSize: 34, color: BLACK, bold: true });
  const cw = 3.85, gap = 0.3, cy = 2.6, ch = 3.6;
  st.items.forEach((it, i) => {
    const x = MX + i * (cw + gap);
    // 各カード上辺に小さな黒の斜め片
    band(s, { x: x, y: cy - 0.12, w: 1.1, h: 0.22, rotate: -8 });
    s.addShape(p.ShapeType.rect, { x, y: cy + 0.25, w: cw, h: ch,
      fill: { color: WHITE }, line: { color: BLACK, width: 1.5 } });
    s.addText(it[0], { x: x + 0.35, y: cy + 0.55, w: 2, h: 0.9, margin: 0,
      fontFace: HEAD, fontSize: 44, color: BLACK, bold: true });
    s.addText(it[1], { x: x + 0.35, y: cy + 1.55, w: cw - 0.7, h: 0.6, margin: 0,
      fontFace: HEAD, fontSize: 24, color: BLACK, bold: true });
    s.addText(it[2], { x: x + 0.35, y: cy + 2.2, w: cw - 0.7, h: 1.4, margin: 0,
      fontFace: BODY, fontSize: 13.5, color: DGRAY, lineSpacingMultiple: 1.55 });
  });
  footer(s, false);
}

function compareBA(c) {
  const s = p.addSlide(); s.background = { color: YELLOW };
  s.addText(c.kicker, { x: MX, y: 0.75, w: 8, h: 0.35, margin: 0,
    fontFace: HEAD, fontSize: 13, color: DGRAY, charSpacing: 3, bold: true });
  s.addText(c.title, { x: MX, y: 1.2, w: 12, h: 0.9, margin: 0,
    fontFace: HEAD, fontSize: 34, color: BLACK, bold: true });
  // BEFORE：白カード（沈む側）
  s.addShape(p.ShapeType.rect, { x: MX, y: 2.6, w: 5.6, h: 3.6,
    fill: { color: WHITE }, line: { color: BLACK, width: 1.5 } });
  s.addText(c.before.head, { x: MX + 0.4, y: 2.95, w: 4.8, h: 0.5, margin: 0,
    fontFace: HEAD, fontSize: 20, color: DGRAY, charSpacing: 3, bold: true });
  s.addText(c.before.body, { x: MX + 0.4, y: 3.6, w: 4.8, h: 2.3, margin: 0,
    fontFace: BODY, fontSize: 14.5, color: DGRAY, lineSpacingMultiple: 1.6 });
  // 中央の矢印（黒の斜め片）
  band(s, { x: 6.35, y: 4.2, w: 0.85, h: 0.4, rotate: -8 });
  // AFTER：黒カード（勝つ側＝反転）
  s.addShape(p.ShapeType.rect, { x: 7.35, y: 2.6, w: 5.6, h: 3.6,
    fill: { color: BLACK }, line: { type: "none" } });
  s.addText(c.after.head, { x: 7.75, y: 2.95, w: 4.8, h: 0.5, margin: 0,
    fontFace: HEAD, fontSize: 20, color: YELLOW, charSpacing: 3, bold: true });
  s.addText(c.after.body, { x: 7.75, y: 3.6, w: 4.8, h: 2.3, margin: 0,
    fontFace: BODY, fontSize: 14.5, color: WHITE, lineSpacingMultiple: 1.6 });
  footer(s, false);
}

// 全面黒の反転。デッキに一枚だけ。
function attention(a) {
  const s = p.addSlide(); s.background = { color: BLACK };
  // 黄色の斜めバンドにラベル
  s.addShape(p.ShapeType.parallelogram, { x: -0.4, y: 1.1, w: 5.0, h: 0.75, rotate: -6,
    fill: { color: YELLOW }, line: { type: "none" } });
  s.addText(a.label, { x: 0.5, y: 1.1, w: 3.6, h: 0.75, margin: 0, rotate: -6,
    fontFace: HEAD, fontSize: 22, color: BLACK, bold: true, charSpacing: 5, valign: "middle" });
  s.addText(a.titleLines.map((t, i) => ({ text: t, options: i < a.titleLines.length - 1 ? { breakLine: true } : {} })),
    { x: MX, y: 2.5, w: 12.2, h: 2.6, margin: 0,
      fontFace: HEAD, fontSize: 60, color: YELLOW, bold: true, lineSpacingMultiple: 1.15 });
  s.addText(a.body, { x: MX, y: 5.5, w: 11.5, h: 0.9, margin: 0,
    fontFace: BODY, fontSize: 16, color: WHITE, lineSpacingMultiple: 1.5 });
  footer(s, true);
}

function closing(c) {
  const s = p.addSlide(); s.background = { color: YELLOW };
  band(s, { x: 8.9, y: 6.4, w: 6.2, h: 1.5, rotate: -8 });
  s.addText(c.quote.map((t, i) => ({ text: t, options: i < c.quote.length - 1 ? { breakLine: true } : {} })),
    { x: MX, y: 2.6, w: 12.2, h: 2.2, margin: 0,
      fontFace: HEAD, fontSize: 48, color: BLACK, bold: true, lineSpacingMultiple: 1.2 });
  band(s, { x: MX, y: 5.15, w: 0.55, h: 0.16, rotate: -8 });
  s.addText(c.cite, { x: MX + 0.78, y: 5.02, w: 11, h: 0.5, margin: 0,
    fontFace: BODY, fontSize: 15, color: DGRAY, valign: "middle", bold: true });
  footer(s, false);
}

// ── 組み立て（順序の入れ替え・関数の再呼び出しで増減可） ──
cover(CONTENT.cover);
CONTENT.dividers.forEach(divider);
stepsThree(CONTENT.steps);
compareBA(CONTENT.compare);
attention(CONTENT.attention);
closing(CONTENT.closing);

p.writeFile({ fileName: CONTENT.fileName }).then(f => console.log("written:", f));
