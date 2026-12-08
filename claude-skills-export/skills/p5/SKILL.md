---
name: "p5"
description: "P5風「緋の様式」で.pptxを作る。赤×黒×白、傾いた帯と切り貼り文字。「P5で」「緋の様式」「赤いやつで」、課題提起・現状打破の提案で発動。"
---

# P5 — 緋の様式 (Hi no Yoshiki)

ペルソナ5のメニューUIを分解して、プレゼンに翻案したデザインシステム。
P3「蒼の様式」・P4「陽の様式」に続く三つ目。キャラクター・ロゴ・ゲーム画面そのものは持ち込まず、**配色・角度・切り貼りという文法だけ**を抽出してある。

## 三様式の使い分け

| 様式 | 構造 | 向く場面 |
|---|---|---|
| P3 蒼 | 冷たい場に、一点の熱 | 静かな提案・研修・社内資料 |
| P4 陽 | 熱い場に、黒の刃 | キックオフ・現場研修・販促 |
| **P5 緋** | **赤い場を、黒が裂き、白が切り抜く** | **課題提起・現状打破・変革提案・コンペ** |

緋は「挑発」の器。前提を疑う、建前を剥がす、という話の時に使う。穏やかな報告や事務連絡には使わない（様式が内容に勝ってしまう）。

## 核心：赤は場、黒は影、白は切り抜き

- **赤（`E50914`）は場**。表紙・章扉・締めの地。
- **黒（`0A0A0A`）は影**。尖ったシャード（多角形）で場を裂く。本文スライドは黒地にして可読性を取る。
- **白（`FFFFFF`）は切り抜き**。紙片タグ・切り貼り文字の箱・予告状の地。面として広く使わない。
- **ラベル・帯・タグは必ず傾ける**（-3°〜-10°）。水平な矩形で強調すると凡庸になる。
- **ただし読ませる本文は水平**。全部傾けると読めない。傾きは「声」、本文は「中身」。

### 二つの規律（ここが様式の命）
1. **切り貼り文字（ransom）は一画面一発**。焦点の一語・一行だけ。表紙の `hot` と予告状の `title` だけに使い、本文スライドでは使わない。撒いた瞬間ただの装飾になる。
2. **白地の予告状（callingCard）はデッキに一枚だけ**。P3のマゼンタ一発、P4の黒反転一枚に対応する反転。デッキで最も言いたい宣言に使う。

## デザイントークン

| 役割 | 値 | 備考 |
|---|---|---|
| 場 | RED `#E50914` | 表紙・章扉・締め |
| 影 | BLACK `#0A0A0A` | シャード・帯・本文スライドの地 |
| 切り抜き | WHITE `#FFFFFF` | 紙片・ransomの箱・予告状 |
| 黒地の補助テキスト | ASH `#B8B8B8` | 「沈む側」の本文 |

### 書体
- **見出し・本文＝BIZ UDPGothic（太字）**：Windows標準で確実。
- **数字・ラテン＝Arial Black**：番号・キッカー・フッター。
- **切り貼り文字＝游明朝／BIZ UDPGothic／Arial Black／游ゴシック を1文字ずつ巡回**。書体の不揃いが切り貼りの質感を作る。
> Linuxのビルド環境ではNoto代替で描画されるため、書体の混在はPDFプレビューでは見えない。PowerPointで開くと混ざる。Macで配る場合は游明朝/游ゴシックは残り、BIZ UDPGothicが代替される。

### モチーフ
- 尖った黒シャード（custGeomの多角形）。四角い帯ではなく、刃こぼれした破片として置く。
- 傾いた紙片タグ（背景色つきテキストを回転）。
- 切り貼り文字：1文字ずつ箱・色・書体・角度・大きさ・上下位置を揺らす（決定論的なので毎回同じ形になる）。
- メニュー型リスト：互い違いにずれる平行四辺形のバー。選択中の一本だけ赤く太る。
- **動きは入れない**。運動感は角度とシャードで出す。

## 6つのスライド原型

1. **cover（表紙・赤）** — 白の導入行＋切り貼りの `hot` 一行。黒帯にサブコピー。
2. **divider（章扉・赤）** — 画面を裂く太い黒帯に白の巨大番号、白紙片のタグ。
3. **menuStack（メニュー・黒）** — 3〜4本のずれたバー。`focal` の一本だけ赤＋白枠で前に出る。
4. **compareSplit（分断比較・黒｜赤）** — 白い亀裂で画面を割る。左＝いま（沈む・ASH）、右＝これから（赤地・白太字）。
5. **callingCard（予告状・白）** — デッキに一枚だけ。赤枠、黒シャード、全文切り貼りのタイトル、宣言文、署名。
6. **closing（締め・赤）** — 白の引用、黒紙片の問い。

## 作り方（ワークフロー）

下の `build.js` をそのまま作業ディレクトリに書き出して使う（背景画像は不要。全部図形）。

```bash
mkdir -p /home/claude/work && cd /home/claude/work
# 1) 下記 build.js をこのディレクトリに保存
# 2) 冒頭の CONTENT を依頼内容に書き換える
#    - cover.hot：切り貼りになる一行（8字前後まで。長いと右端で切れる）
#    - menu.focal：赤く立てる項目のindex（0始まり）。items は3〜4本
#    - callingCard.title：10字前後まで。デッキに一枚だけ
#    - dividers は配列。節を増やすなら要素を足す
#    - fileName / footerLabel を案件に合わせる
export NODE_PATH=$(npm root -g)
node build.js
# 3) QA：PDF化して目視
soffice --headless --convert-to pdf deck.pptx
pdftoppm -jpeg -r 60 deck.pdf s   # s-N.jpg を確認
#    チェック：ransomが右端で切れていないか／予告状が一枚だけか／本文が傾いていないか
# 4) /mnt/user-data/outputs/ に置いて渡す
```

### 内容を作るときのトーン
- 緋は「予告」の文体。短く、言い切りで、少し挑発的に（「〜を頂戴する」「〜を盗みにいく」）。
- 各スライドで「裂く一点」を先に決める＝表紙の `hot`、メニューの `focal`、比較の「これから」、予告状の一枚。
- 坂野文体に寄せる場合は、締め（closing）の `cite` だけ問いで開いて余白を残す。挑発で始め、問いで終える。

## 拡張のヒント
- スライドを増やす：末尾で原型関数を追加で呼ぶ。menuStack は5本以上にせず、二枚に分ける。
- 長い `hot` / `title`：ransom の `size` を下げる（表紙66→54、予告状58→48）。1文字の箱幅は `size/72*1.18` インチ。
- **やってはいけないこと**：切り貼り文字を本文スライドに使う／予告状を複数置く／黄色・マゼンタ・青など第四色を足す／グラデーションを入れる／本文を傾ける／キャラクターやロゴ、ゲーム画面の再現を入れる。

## build.js

```javascript
// ============================================================
//  緋の様式 (Hi no Yoshiki) — P5-styled deck builder
//  使い方:  1) 下の CONTENT を書き換える
//           2) node build.js
//  原則:    赤は場、黒は影、白は切り抜き。
//           ラベル・帯・タグは必ず傾ける。読ませる本文だけは水平。
//           切り貼り文字（ransom）は一画面一発、焦点の一語だけ。
//           白地の「予告状」(callingCard) はデッキに一枚だけ。
// ============================================================

const CONTENT = {
  fileName: "deck.pptx",
  footerLabel: "HI NO YOSHIKI",
  cover: {
    kicker: "PROPOSAL  ·  2026",
    lead: ["その「いつものやり方」、"],   // 白の見出し（行の配列）
    hot: "盗みにいく。",                   // 切り貼り文字になる一行（短く。8字前後まで）
    band: "現状を疑うところから始める、三つの提案。",
    credit: "2026.10   坂野 陽貴",
  },
  dividers: [
    { no: "01", tag: "SECTION", title: ["見えているのに、", "誰も触れない場所。"] },
  ],
  // 本文A：メニュー型（3〜4項目）。focal の一本だけが赤く立つ
  menu: {
    kicker: "TARGETS",
    title: "狙うのは、この三つ。",
    focal: 1,
    items: [
      ["01", "惰性の会議", "決めない会議が、週に何時間あるか。"],
      ["02", "属人化した見積", "あの人がいないと出せない数字。"],
      ["03", "読まれない資料", "作った側しか開かないファイル。"],
    ],
  },
  // 本文B：分断型の比較（左＝いま／右＝これから）
  compare: {
    kicker: "BEFORE / AFTER",
    title: "仮面の下で、何が変わるか。",
    before: { head: "いま", body: "前例と根回しで決まる。誰も間違っていないが、誰も動いていない。" },
    after:  { head: "これから", body: "数字と現場の声で決める。間違えたら、翌週に直せばいい。" },
  },
  // 予告状：白地の反転。デッキに一枚だけ（規律の反転）
  callingCard: {
    label: "CALLING CARD",
    title: "その前提、頂戴する。",     // 全文が切り貼り文字になる（10字前後まで）
    body: "来期の見積業務から、属人化をひとつ外します。止めたいなら、いまのうちに。",
    sign: "— 法人事業部",
  },
  closing: {
    quote: ["奪われる前に、", "自分で手放す。"],
    cite: "— では、どこから始めましょうか。",
  },
};

// ── design tokens（通常は触らない） ──────────────────────
const RED   = "E50914";   // 場（支配色）
const BLACK = "0A0A0A";   // 影（シャード・帯・本文の地）
const WHITE = "FFFFFF";   // 切り抜き（紙片・予告状）
const ASH   = "B8B8B8";   // 黒地の補助テキスト
const HEAD  = "BIZ UDPGothic";   // 見出し（太字で使う）
const BODY  = "BIZ UDPGothic";   // 本文
const LAT   = "Arial Black";     // 数字・ラテン
const RANSOM_FACES = ["游明朝", "BIZ UDPGothic", "Arial Black", "游ゴシック"];
const W = 13.33, H = 7.5, MX = 0.6;

const pptxgen = require("pptxgenjs");
const p = new pptxgen();
p.layout = "LAYOUT_WIDE";
p.title = "緋の様式";
let PAGE = 0;

// ── 部品 ─────────────────────────────────────────────
function footer(s, field) {
  PAGE += 1;
  const fy = field === "white" ? H - 1.0 : H - 0.5, fx = field === "white" ? 0.8 : 0.55;
  const lab = field === "black" ? ASH : BLACK;
  const num = field === "red" ? WHITE : RED;
  s.addText(CONTENT.footerLabel, { x: fx, y: fy, w: 5, h: 0.3, margin: 0,
    fontFace: LAT, fontSize: 8, color: lab, charSpacing: 3 });
  s.addText(String(PAGE).padStart(2, "0"), { x: W - (field === "white" ? 3.0 : 1.2), y: fy - 0.1, w: 0.7, h: 0.4,
    margin: 0, align: "right", fontFace: LAT, fontSize: 16, color: num, italic: true });
}

// 尖った多角形（シャード）。pts は 0〜1 の正規化座標
function shard(s, x, y, w, h, pts, color) {
  s.addShape(p.ShapeType.custGeom, { x, y, w, h,
    fill: { color }, line: { type: "none" },
    points: pts.map(([px, py]) => ({ x: px * w, y: py * h })).concat([{ close: true }]) });
}

// 傾いた紙片タグ（背景色つきテキスト）
function tag(s, text, x, y, w, h, o = {}) {
  s.addText(text, { x, y, w, h, margin: [0, 8, 0, 8], valign: "middle",
    fontFace: o.face || LAT, fontSize: o.size || 13, bold: true, charSpacing: o.cs ?? 3,
    color: o.color || WHITE, fill: { color: o.fill || BLACK }, rotate: o.rotate ?? -6,
    align: o.align || "left" });
}

// 切り貼り文字。1文字ずつ箱・書体・角度・大きさを揺らす
function ransom(s, str, x, y, size, field) {
  const PAL = field === "white"
    ? [[BLACK, WHITE], [RED, WHITE], [WHITE, BLACK, true], [BLACK, RED]]
    : [[WHITE, BLACK], [BLACK, WHITE], [WHITE, RED], [BLACK, RED]];
  const ROT = [-8, 5, -4, 9, -10, 4, -3, 7];
  const SC  = [1.0, 0.88, 1.08, 0.94, 1.04, 0.9];
  const DY  = [0, 0.08, -0.06, 0.04, -0.03, 0.07];
  let cx = x;
  [...str].forEach((ch, i) => {
    const sz = size * SC[i % SC.length];
    const bw = sz / 72 * 1.18, bh = sz / 72 * 1.3;
    if (ch === " " || ch === "　") { cx += bw * 0.5; return; }
    const [fill, color, framed] = PAL[(i * 3 + 1) % PAL.length];
    s.addText(ch, { x: cx, y: y + DY[i % DY.length] + (size / 72 * 1.3 - bh) / 2, w: bw, h: bh,
      margin: 0, align: "center", valign: "middle",
      fontFace: RANSOM_FACES[(i * 5 + 2) % RANSOM_FACES.length], fontSize: sz, bold: true,
      color, fill: { color: fill }, rotate: ROT[i % ROT.length],
      line: framed ? { color: BLACK, width: 1.5 } : undefined });
    cx += bw * 0.98;
  });
}

const lines = (arr) => arr.map((t, i) => ({ text: t, options: i < arr.length - 1 ? { breakLine: true } : {} }));

// ── 6つの原型 ─────────────────────────────────────────
function cover(c) {
  const s = p.addSlide(); s.background = { color: RED };
  shard(s, 7.6, 3.9, 5.73, 3.6, [[0.35, 0], [1, 0.12], [1, 1], [0, 1], [0.22, 0.55]], BLACK);
  shard(s, 9.2, 0, 4.13, 1.6, [[0.2, 0], [1, 0], [1, 0.7], [0.55, 1]], BLACK);
  shard(s, 9.1, 3.35, 4.23, 0.55, [[0, 1], [1, 0], [1, 0.4], [0.06, 1]], WHITE);
  tag(s, c.kicker, MX, 0.9, 4.2, 0.45, { size: 12 });
  s.addText(lines(c.lead), { x: MX, y: 1.75, w: 12, h: 1.2, margin: 0, valign: "bottom",
    fontFace: HEAD, fontSize: 40, bold: true, color: WHITE });
  ransom(s, c.hot, MX + 0.1, 3.15, 66, "red");
  tag(s, c.band, 0.35, 5.25, 7.6, 0.7, { face: BODY, size: 15, cs: 0, rotate: -3 });
  s.addText(c.credit, { x: MX, y: 6.3, w: 7, h: 0.4, margin: 0,
    fontFace: BODY, fontSize: 13, bold: true, color: BLACK });
  footer(s, "red");
}

function divider(d) {
  const s = p.addSlide(); s.background = { color: RED };
  s.addShape(p.ShapeType.parallelogram, { x: -1.5, y: 1.4, w: 17, h: 2.4, rotate: -9,
    fill: { color: BLACK }, line: { type: "none" } });
  s.addText(d.no, { x: 1.0, y: 1.25, w: 4.2, h: 2.4, margin: 0, rotate: -9, valign: "middle",
    fontFace: LAT, fontSize: 110, color: WHITE, italic: true });
  tag(s, d.tag, 5.3, 2.1, 2.6, 0.55, { fill: WHITE, color: RED, size: 18, rotate: -9 });
  s.addText(lines(d.title), { x: MX, y: 4.35, w: 12, h: 2.1, margin: 0,
    fontFace: HEAD, fontSize: 42, bold: true, color: WHITE, lineSpacingMultiple: 1.1 });
  footer(s, "red");
}

function menuStack(m) {
  const s = p.addSlide(); s.background = { color: BLACK };
  shard(s, 10.6, 0, 2.73, 7.5, [[0.55, 0], [1, 0], [1, 1], [0, 1]], RED);
  tag(s, m.kicker, MX, 0.7, 2.6, 0.42, { fill: RED, size: 12 });
  s.addText(m.title, { x: MX, y: 1.25, w: 10, h: 0.9, margin: 0,
    fontFace: HEAD, fontSize: 34, bold: true, color: WHITE });
  const n = m.items.length, top = 2.55, step = n > 3 ? 1.05 : 1.3;
  m.items.forEach((it, i) => {
    const hot = i === m.focal;
    const x = MX + i * 0.45, y = top + i * step;
    const w = hot ? 10.4 : 9.8, h = hot ? 1.05 : 0.88;
    s.addShape(p.ShapeType.parallelogram, { x, y, w, h, rotate: -3,
      fill: { color: hot ? RED : WHITE }, line: hot ? { color: WHITE, width: 2.5 } : { type: "none" } });
    s.addText(it[0], { x: x + 0.45, y, w: 1.1, h, margin: 0, valign: "middle", rotate: -3,
      fontFace: LAT, fontSize: hot ? 30 : 24, italic: true, color: hot ? WHITE : RED });
    s.addText([
      { text: it[1], options: { fontFace: HEAD, fontSize: hot ? 23 : 19, bold: true, breakLine: false } },
      { text: "　" + it[2], options: { fontFace: BODY, fontSize: hot ? 14 : 12.5 } },
    ], { x: x + 1.6, y, w: w - 2.2, h, margin: 0, valign: "middle", rotate: -3,
      color: hot ? WHITE : BLACK });
  });
  footer(s, "black");
}

function compareSplit(c) {
  const s = p.addSlide(); s.background = { color: BLACK };
  shard(s, 6.2, 0, 7.13, 7.5, [[0.12, 0], [1, 0], [1, 1], [0, 1]], RED);
  shard(s, 6.05, 0, 1.15, 7.5, [[0.78, 0], [1, 0], [0.18, 1], [0, 1]], WHITE);
  tag(s, c.kicker, MX, 0.7, 3.2, 0.42, { fill: RED, size: 12 });
  s.addText(c.title, { x: MX, y: 1.25, w: 6, h: 1.4, margin: 0, valign: "top",
    fontFace: HEAD, fontSize: 30, bold: true, color: WHITE });
  tag(s, c.before.head, MX, 2.95, 2.4, 0.7, { fill: WHITE, color: BLACK, face: HEAD, size: 24, cs: 2 });
  s.addText(c.before.body, { x: MX, y: 3.95, w: 4.9, h: 2.6, margin: 0, valign: "top",
    fontFace: BODY, fontSize: 19, color: ASH, lineSpacingMultiple: 1.6 });
  tag(s, c.after.head, 7.6, 2.95, 3.0, 0.7, { fill: BLACK, color: WHITE, face: HEAD, size: 24, cs: 2 });
  s.addText(c.after.body, { x: 7.6, y: 3.95, w: 5.0, h: 2.6, margin: 0, valign: "top",
    fontFace: BODY, fontSize: 20, bold: true, color: WHITE, lineSpacingMultiple: 1.6 });
  footer(s, "black");
}

// 予告状：白地の反転。デッキに一枚だけ。
function callingCard(k) {
  const s = p.addSlide(); s.background = { color: WHITE };
  s.addShape(p.ShapeType.rect, { x: 0.3, y: 0.3, w: W - 0.6, h: H - 0.6,
    fill: { type: "none" }, line: { color: RED, width: 6 } });
  shard(s, 0, 0, 2.6, 1.7, [[0, 0], [1, 0], [0.15, 0.6], [0, 1]], BLACK);
  shard(s, 10.6, 5.6, 2.73, 1.9, [[1, 0], [1, 1], [0, 1], [0.7, 0.45]], BLACK);
  tag(s, k.label, 1.4, 1.15, 3.6, 0.5, { size: 16, cs: 5 });
  ransom(s, k.title, 1.0, 2.25, 58, "white");
  s.addText(k.body, { x: 1.1, y: 4.25, w: 10.4, h: 1.2, margin: 0, valign: "top",
    fontFace: BODY, fontSize: 18, bold: true, color: BLACK, lineSpacingMultiple: 1.55 });
  s.addText(k.sign, { x: 6.5, y: 5.65, w: 4.2, h: 0.5, margin: 0, align: "right",
    fontFace: HEAD, fontSize: 16, bold: true, color: RED });
  footer(s, "white");
}

function closing(c) {
  const s = p.addSlide(); s.background = { color: RED };
  shard(s, 8.4, 0, 4.93, 3.0, [[0.3, 0], [1, 0], [1, 1], [0.6, 0.55]], BLACK);
  shard(s, 0, 6.3, 5.5, 1.2, [[0, 0.3], [1, 1], [0, 1]], BLACK);
  s.addText(lines(c.quote), { x: MX, y: 2.3, w: 11, h: 2.4, margin: 0, valign: "middle",
    fontFace: HEAD, fontSize: 50, bold: true, color: WHITE, lineSpacingMultiple: 1.15 });
  tag(s, c.cite, MX, 5.0, 7.2, 0.6, { face: BODY, size: 16, cs: 0, rotate: -4 });
  footer(s, "red");
}

// ── 組み立て（順序の入れ替え・関数の再呼び出しで増減可） ──
cover(CONTENT.cover);
CONTENT.dividers.forEach(divider);
menuStack(CONTENT.menu);
compareSplit(CONTENT.compare);
callingCard(CONTENT.callingCard);
closing(CONTENT.closing);

p.writeFile({ fileName: CONTENT.fileName }).then(f => console.log("written:", f));
```