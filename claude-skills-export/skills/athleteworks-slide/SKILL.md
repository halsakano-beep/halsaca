---
name: athleteworks-slide
description: |
  アスリートワークス（Athlete Works）社のブランドスタイルに準拠したPowerPointスライドを作成するスキル。
  以下のキーワードで必ず発動すること：
  「アスリートワークスのスタイルで」「Athlete Worksの様式で」「このスライドの様式で作って」
  「同じデザインで」「ブランドに合わせたスライド」「会社スタイルのスライド」
  A4横型・ロゴ入り・スカイブルーアクセントのスライドを作成する場合は常にこのスキルを使うこと。
---

# Athlete Works スライド作成スキル

アスリートワークス社のブランドガイドラインに沿ったA4横型スライドをpptxgenjsで生成する。

---

## クイックリファレンス

| 項目 | 仕様 |
|------|------|
| サイズ | A4横型 11.69" × 8.27" |
| 背景色 | 白 `FFFFFF` |
| テキスト色 | 黒 `111111` |
| アクセントカラー | スカイブルー `87CEEB` |
| セパレーター | 点線 `CCCCCC` |
| フォント | Arial / Arial Black |

---

## セットアップ

```bash
# pptxgenjsがなければインストール
npm install -g pptxgenjs

# 画像はPPTXから抽出済みの場合
python3 -c "
import zipfile, os
os.makedirs('media', exist_ok=True)
with zipfile.ZipFile('source.pptx', 'r') as z:
    for f in z.namelist():
        if f.startswith('ppt/media/'):
            fname = os.path.basename(f)
            open(f'media/{fname}', 'wb').write(z.read(f))
            print(fname)
"
```

---

## コアユーティリティ（全スライド共通）

```javascript
const pptxgen = require("pptxgenjs");
const fs = require("fs");
const path = require("path");

const pres = new pptxgen();
const W = 11.69;  // A4横型 幅（インチ）
const H = 8.27;   // A4横型 高さ（インチ）
pres.defineLayout({ name: "A4_LANDSCAPE", width: W, height: H });
pres.layout = "A4_LANDSCAPE";

// カラー定数
const BLUE  = "87CEEB";   // スカイブルー（アクセント）
const BLACK = "111111";   // テキスト
const GRAY  = "888888";   // サブテキスト
const LGRAY = "CCCCCC";   // 点線・罫線

// 画像をbase64化
function b64(filepath) {
  const ext = path.extname(filepath).slice(1).toLowerCase();
  const mime = ext === "png" ? "image/png" : "image/jpeg";
  return mime + ";base64," + fs.readFileSync(filepath).toString("base64");
}

// ★重要: アスペクト比を保持したまま枠内にfitして中央配置
// boxX/Y/W/H = 配置したいボックスの座標とサイズ
// aspectRatio = 画像の幅÷高さ（事前に計測しておく）
function fitImg(aspectRatio, boxX, boxY, boxW, boxH) {
  let w, h;
  if (aspectRatio >= boxW / boxH) {
    w = boxW; h = w / aspectRatio;
  } else {
    h = boxH; w = h * aspectRatio;
  }
  return {
    x: boxX + (boxW - w) / 2,
    y: boxY + (boxH - h) / 2,
    w, h
  };
}
```

> **画像のアスペクト比を事前計測する方法：**
> ```python
> from PIL import Image
> img = Image.open("logo.png")
> w, h = img.size
> print(f"ratio = {w/h:.4f}")
> ```

---

## 共通要素：フッターとタイトル

```javascript
// フッター: スカイブルーバー + 左下ロゴ
function addFooter(slide, logoPath, logoRatio) {
  slide.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: H - 0.18, w: W, h: 0.18,
    fill: { color: BLUE }, line: { color: BLUE }
  });
  if (logoPath) {
    const logo = fitImg(logoRatio, 0.2, H - 0.78, 0.55, 0.55);
    slide.addImage({ data: b64(logoPath), ...logo });
  }
}

// スライドタイトル + 点線セパレーター
function addSlideTitle(slide, title, fontSize = 16) {
  slide.addText(title, {
    x: 0.35, y: 0.18, w: W - 0.7, h: 0.42,
    fontSize, color: BLACK, fontFace: "Arial", margin: 0
  });
  slide.addShape(pres.shapes.LINE, {
    x: 0.35, y: 0.65, w: W - 0.7, h: 0,
    line: { color: LGRAY, width: 0.8, dashType: "dash" }
  });
}
```

---

## スライドタイプ別テンプレート

詳細なテンプレートは `references/slide-templates.md` を参照。

| タイプ | 説明 |
|--------|------|
| 表紙 | 中央タイトル＋スカイブルー横線＋右下に日付・氏名 |
| インパクト | 大きな数字・キーワードを中央配置 |
| コンテンツ | タイトル＋点線＋本文・写真 |
| 2カラム写真 | 左右に写真を並べる |
| フルスクリーン | 画像1枚をスライド全面に配置 |
| ミッション | MISSIONラベル＋大きなメッセージ |
| 区切り | ロゴのみ・章の区切りに使用 |

---

## デザインルール（必ず遵守）

1. **アスペクト比は絶対に保持する** — `fitImg()` を常に使用。直接 `w`/`h` を指定して画像を引き伸ばしてはいけない
2. **フッターバーは全スライドに** — 表紙も含め全スライドの最下部にスカイブルーバー（高さ0.18"）
3. **ロゴは左下に** — フッターバーの直上、小さめに配置
4. **タイトル直下は点線セパレーター** — 表紙以外の全コンテンツスライドに適用
5. **色を勝手に増やさない** — BLUE / BLACK / GRAY / LGRAY の4色のみ使用
6. **ヘクスカラーに # をつけない** — pptxgenjsでは `"87CEEB"` が正しく `"#87CEEB"` は破損の原因

---

## ワークフロー

1. ユーザーから**スライドの内容・枚数・画像ファイル**を確認
2. 既存PPTXがある場合は画像を抽出（セットアップのコード参照）
3. 各画像のアスペクト比を計測
4. `references/slide-templates.md` のテンプレートを参考にJSコードを生成
5. `node build.js` で `.pptx` を生成
6. LibreOfficeでPDF→画像に変換してビジュアルQAを実施
7. アスペクト比の歪み・テキストはみ出し・ロゴ欠けがないか確認して修正

### QAコマンド

```bash
# PPTX → PDF → 画像
python scripts/office/soffice.py --headless --convert-to pdf output.pptx
pdftoppm -jpeg -r 120 output.pdf slide
ls slide-*.jpg
```
