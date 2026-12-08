// ============================================================
//  蒼の様式 (Ao no Yoshiki) — P3R-styled deck builder
//  使い方:  1) node scripts/bg.py で背景を生成
//           2) 下の CONTENT を書き換える
//           3) node scripts/build.js
//  原則:    差し色（マゼンタ）は一画面に一発だけ。
//           focal の番号で「熱を持つ要素」を選ぶ。残りは青に沈める。
// ============================================================

const CONTENT = {
  fileName: "deck.pptx",
  cover: {
    kicker: "GENERATIVE AI  ·  ONBOARDING",
    title: "問いを、道具にわたす。",
    sub: "— A FIELD GUIDE FOR NEWCOMERS",
  },
  // 章扉は配列。節ごとに増やせる
  dividers: [
    { ghost: "01", tag: "SECTION 01", title: ["そもそも、", "何をする道具か。"] },
  ],
  // 本文2カラム。hot=左段で熱を持たせる一語（差し色）。不要なら hot:"" に
  body: {
    kicker: "CONTEXT",
    title: "答えをくれる箱、ではない。",
    leftHead: "生成AIは、こちらの問いを受けて、ありうる言葉を編み直して返してくる。正しさを保証する装置ではなく、",
    hot: "考えを広げる相手",
    leftTail: "に近い。",
    right: "だから、丸ごと預けると足をすくわれる。任せる部分と、自分の手で握っておく部分を、使う前に分けておきたい。",
  },
  // 2x2リスト。focal=熱を持たせる項目index（最優先のひとつ）
  list: {
    kicker: "MINDSET",
    title: "使う前に、置いておきたい四つの構え。",
    focal: 0,
    items: [
      ["01", "機密は渡さない", "社外の道具に、社内の秘密を入れない。線を最初に引く。"],
      ["02", "鵜呑みにしない", "事実は自分で確かめる。確かめるまでは、ぜんぶ下書き。"],
      ["03", "問いを具体に", "曖昧な問いには、曖昧な答えが返る。場面と狙いを渡す。"],
      ["04", "痕跡を残す", "どう作ったかを、後から自分で辿れるようにしておく。"],
    ],
  },
  // 3カード。focal=選択中の一枚index（SYSTEM選択の構造）
  cards: {
    kicker: "PROMPT",
    title: "伝え方には、骨組みがある。",
    focal: 0,
    items: [
      ["01", "役割", "だれとして答えてほしいかを、先に決めておく。"],
      ["02", "文脈", "何のための、どんな場面かを、惜しまず渡す。"],
      ["03", "注文", "形・量・かたさ。仕上がりを具体的に指定する。"],
    ],
  },
  closing: {
    quote: ["うまく使う人は、たぶん、", "よく問える人だ。"],
    cite: "— 道具は、問いの解像度しか映さない",
  },
};

// ── design tokens（通常は触らない） ──────────────────────
const PAPER = "EAF0FB", ASH = "C8D4E8", ASH_DIM = "7689A8";
const MAGENTA = "FF2E6F", INK = "0B0E18";
const SLATE = "3A5A96", PANEL = "13284E", LINE = "2A4670";
const MIN = "游明朝", GOT = "游ゴシック", LAT = "Bahnschrift";
const BG_MAIN = "bg_main.jpg", BG_CONT = "bg_content.jpg";
const MX = 0.85;

const pptxgen = require("pptxgenjs");
const p = new pptxgen();
p.layout = "LAYOUT_WIDE";
p.title = "蒼の様式";

// 沈んだキッカー（差し色は使わない）
function kicker(s, txt, y) {
  s.addShape(p.shapes.LINE, { x: MX, y: y + 0.11, w: 0.42, h: 0, line: { color: SLATE, width: 1.25 } });
  s.addText(txt, { x: MX + 0.55, y: y - 0.07, w: 7, h: 0.4, margin: 0,
    fontFace: LAT, fontSize: 13, color: ASH_DIM, charSpacing: 4, valign: "middle" });
}

function cover(c) {
  const s = p.addSlide(); s.background = { path: BG_MAIN };
  s.addShape(p.shapes.RECTANGLE, { x: MX, y: 4.6, w: 0.52, h: 0.14, rotate: -7, fill: { color: MAGENTA } });
  s.addText(c.kicker, { x: MX + 0.72, y: 4.48, w: 8, h: 0.4, margin: 0,
    fontFace: LAT, fontSize: 13, color: ASH_DIM, charSpacing: 4, valign: "middle" });
  s.addText(c.title, { x: MX, y: 4.85, w: 11.6, h: 1.3, margin: 0,
    fontFace: MIN, fontSize: 56, bold: true, color: PAPER, valign: "middle" });
  s.addText(c.sub, { x: MX, y: 6.15, w: 11, h: 0.4, margin: 0, fontFace: LAT, fontSize: 15, color: ASH_DIM, charSpacing: 3 });
}

function divider(d) {
  const s = p.addSlide(); s.background = { path: BG_MAIN };
  s.addText(d.ghost, { x: 6.8, y: 1.4, w: 6.0, h: 4.6, margin: 0,
    fontFace: LAT, fontSize: 300, color: "16336B", align: "right", valign: "middle" });
  s.addShape(p.shapes.RECTANGLE, { x: 0.82, y: 2.74, w: 2.62, h: 0.56, rotate: -7, fill: { color: MAGENTA } });
  s.addText(d.tag, { x: 0.82, y: 2.74, w: 2.62, h: 0.56, rotate: -7, margin: 0,
    fontFace: LAT, fontSize: 18, bold: true, color: INK, align: "center", valign: "middle", charSpacing: 3 });
  s.addText(d.title.map((t, i) => ({ text: t, options: i < d.title.length - 1 ? { breakLine: true } : {} })),
    { x: MX, y: 3.75, w: 8.5, h: 1.8, margin: 0, fontFace: MIN, fontSize: 48, bold: true, color: PAPER, lineSpacingMultiple: 1.18 });
}

function bodyTwoCol(b) {
  const s = p.addSlide(); s.background = { path: BG_CONT };
  kicker(s, b.kicker, 0.85);
  s.addText(b.title, { x: MX, y: 1.3, w: 11.6, h: 0.9, margin: 0, fontFace: MIN, fontSize: 36, bold: true, color: PAPER, valign: "middle" });
  const left = [{ text: b.leftHead }];
  if (b.hot) left.push({ text: b.hot, options: { color: MAGENTA, bold: true } });
  if (b.leftTail) left.push({ text: b.leftTail });
  s.addText(left, { x: MX, y: 2.7, w: 5.5, h: 3.2, margin: 0, fontFace: GOT, fontSize: 16, color: ASH, lineSpacingMultiple: 1.7, valign: "top" });
  s.addText(b.right, { x: 7.0, y: 2.7, w: 5.4, h: 3.2, margin: 0, fontFace: GOT, fontSize: 16, color: ASH, lineSpacingMultiple: 1.7, valign: "top" });
  s.addShape(p.shapes.LINE, { x: 6.45, y: 2.8, w: 0, h: 2.7, line: { color: LINE, width: 1 } });
}

function listFour(l) {
  const s = p.addSlide(); s.background = { path: BG_CONT };
  kicker(s, l.kicker, 0.85);
  s.addText(l.title, { x: MX, y: 1.3, w: 11.6, h: 0.9, margin: 0, fontFace: MIN, fontSize: 32, bold: true, color: PAPER, valign: "middle" });
  const colX = [MX, 7.0], rowY = [2.65, 4.85];
  l.items.forEach((it, i) => {
    const focal = i === l.focal;
    const x = colX[i % 2], y = rowY[Math.floor(i / 2)];
    s.addText(it[0], { x, y, w: 1.0, h: 0.8, margin: 0, fontFace: LAT, fontSize: 40, color: focal ? MAGENTA : ASH_DIM, valign: "top" });
    s.addText(it[1], { x: x + 1.05, y: y + 0.02, w: 4.3, h: 0.5, margin: 0, fontFace: GOT, fontSize: 18, bold: true, color: focal ? MAGENTA : PAPER });
    s.addText(it[2], { x: x + 1.05, y: y + 0.55, w: 4.4, h: 1.2, margin: 0, fontFace: GOT, fontSize: 13.5, color: ASH_DIM, lineSpacingMultiple: 1.5 });
  });
}

function cardsThree(cd) {
  const s = p.addSlide(); s.background = { path: BG_CONT };
  kicker(s, cd.kicker, 0.85);
  s.addText(cd.title, { x: MX, y: 1.3, w: 11.6, h: 0.9, margin: 0, fontFace: MIN, fontSize: 32, bold: true, color: PAPER, valign: "middle" });
  const cw = 3.7, gap = 0.35, cy = 2.75, ch = 3.4;
  cd.items.forEach((c, i) => {
    const focal = i === cd.focal;
    const x = MX + i * (cw + gap);
    s.addShape(p.shapes.RECTANGLE, { x, y: cy, w: cw, h: ch, fill: { color: PANEL, transparency: 30 }, line: { color: focal ? MAGENTA : LINE, width: 1 } });
    s.addShape(p.shapes.RECTANGLE, { x, y: cy, w: cw, h: focal ? 0.06 : 0.03, fill: { color: focal ? MAGENTA : SLATE } });
    s.addText(c[0], { x: x + 0.4, y: cy + 0.4, w: 2, h: 0.8, margin: 0, fontFace: LAT, fontSize: 40, color: focal ? MAGENTA : ASH_DIM });
    s.addText(c[1], { x: x + 0.4, y: cy + 1.35, w: cw - 0.8, h: 0.6, margin: 0, fontFace: MIN, fontSize: 24, bold: true, color: PAPER });
    s.addText(c[2], { x: x + 0.4, y: cy + 2.0, w: cw - 0.8, h: 1.2, margin: 0, fontFace: GOT, fontSize: 13.5, color: ASH_DIM, lineSpacingMultiple: 1.6 });
  });
}

function closing(c) {
  const s = p.addSlide(); s.background = { path: BG_MAIN };
  s.addText("\u201C", { x: MX - 0.15, y: 1.1, w: 3, h: 2, margin: 0, fontFace: LAT, fontSize: 200, color: "264477", valign: "top" });
  s.addText(c.quote.map((t, i) => ({ text: t, options: i < c.quote.length - 1 ? { breakLine: true } : {} })),
    { x: MX, y: 3.0, w: 11.5, h: 2.0, margin: 0, fontFace: MIN, fontSize: 44, bold: true, color: PAPER, lineSpacingMultiple: 1.3 });
  s.addShape(p.shapes.RECTANGLE, { x: MX, y: 5.18, w: 0.55, h: 0.14, rotate: -7, fill: { color: MAGENTA } });
  s.addText(c.cite, { x: MX + 0.78, y: 5.06, w: 11, h: 0.5, margin: 0, fontFace: GOT, fontSize: 15, color: ASH_DIM, valign: "middle" });
}

// ── 組み立て（順序の入れ替え・関数の再呼び出しで増減可） ──
cover(CONTENT.cover);
CONTENT.dividers.forEach(divider);
bodyTwoCol(CONTENT.body);
listFour(CONTENT.list);
cardsThree(CONTENT.cards);
closing(CONTENT.closing);

p.writeFile({ fileName: CONTENT.fileName }).then(f => console.log("written:", f));
