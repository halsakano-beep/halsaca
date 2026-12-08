# スライドテンプレート集

各テンプレートはコアユーティリティ（SKILL.mdのfitImg/addFooter/addSlideTitle）を前提とする。

---

## 1. 表紙スライド

```javascript
{
  const s = pres.addSlide();
  s.background = { color: "FFFFFF" };
  // フッターバーのみ（ロゴなし）
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: H - 0.18, w: W, h: 0.18,
    fill: { color: BLUE }, line: { color: BLUE }
  });
  // 中央タイトル
  s.addText("会社名 / プレゼンタイトル", {
    x: 1, y: H / 2 - 0.9, w: W - 2, h: 1.2,
    fontSize: 54, bold: true, color: BLACK,
    fontFace: "Arial Black", align: "center", margin: 0
  });
  // タイトル直下のスカイブルー横線
  s.addShape(pres.shapes.RECTANGLE, {
    x: W * 0.1, y: H / 2 + 0.38, w: W * 0.8, h: 0.06,
    fill: { color: BLUE }, line: { color: BLUE }
  });
  // 右下に日付・氏名
  s.addText("2026年3月\n氏名", {
    x: W - 2.2, y: H - 1.1, w: 1.9, h: 0.8,
    fontSize: 13, bold: true, color: BLACK,
    fontFace: "Arial", align: "right", margin: 0
  });
}
```

---

## 2. インパクトスライド（大きな数字・キーワード）

```javascript
{
  const s = pres.addSlide();
  s.background = { color: "FFFFFF" };
  addFooter(s, "media/logo.png", 0.9084);  // ロゴのアスペクト比を指定
  // 上部サブテキスト
  s.addText("補足説明・文脈テキスト", {
    x: 0.5, y: 0.18, w: W - 1, h: 0.55,
    fontSize: 18, color: BLACK, fontFace: "Arial", margin: 0
  });
  s.addShape(pres.shapes.LINE, {
    x: 0.35, y: 0.78, w: W - 0.7, h: 0,
    line: { color: LGRAY, width: 0.8, dashType: "dash" }
  });
  // 中央に巨大テキスト
  s.addText("２人に１人", {
    x: 1, y: 1.4, w: W - 2, h: 3.2,
    fontSize: 108, bold: true, color: BLACK,
    fontFace: "Arial Black", align: "center", margin: 0
  });
  // 下部キャプション
  s.addText("「スポーツ障害（怪我）を経験」", {
    x: 1, y: 4.9, w: W - 2, h: 0.7,
    fontSize: 22, color: BLACK, fontFace: "Arial", align: "center", margin: 0
  });
}
```

---

## 3. コンテンツスライド（テキスト中心）

```javascript
{
  const s = pres.addSlide();
  s.background = { color: "FFFFFF" };
  addFooter(s, "media/logo.png", 0.9084);
  addSlideTitle(s, "スライドタイトル", 16);

  // 箇条書き
  const items = ["ポイント1", "ポイント2", "ポイント3"];
  s.addText(items.map((t, i) => ({
    text: t,
    options: { bullet: true, breakLine: i < items.length - 1, fontSize: 16, color: BLACK }
  })), { x: 0.5, y: 0.85, w: W - 1, h: 3.0, fontFace: "Arial", margin: 0 });

  // 本文テキスト（箇条書きなし）
  s.addText("本文テキストの内容をここに入力。", {
    x: 0.8, y: 1.5, w: W - 1.6, h: 1.0,
    fontSize: 18, color: BLACK, fontFace: "Arial", margin: 0
  });
}
```

---

## 4. 2カラム写真スライド

```javascript
{
  const s = pres.addSlide();
  s.background = { color: "FFFFFF" };
  addFooter(s, "media/logo.png", 0.9084);
  addSlideTitle(s, "スライドタイトル", 16);

  // 2枚の写真を均等に並べる
  const photoW = (W - 1.1) / 2;  // 余白0.35 + 間隔0.4 + 余白0.35
  const photoH = 4.5;
  const topY = 0.85;

  // ★アスペクト比は事前計測した値を使う
  const img1 = fitImg(1.333, 0.35, topY, photoW, photoH);
  s.addImage({ data: b64("media/photo1.jpg"), ...img1 });

  const img2 = fitImg(1.333, 0.35 + photoW + 0.4, topY, photoW, photoH);
  s.addImage({ data: b64("media/photo2.jpg"), ...img2 });
}
```

---

## 5. 左写真＋右テキストスライド（プロフィール等）

```javascript
{
  const s = pres.addSlide();
  s.background = { color: "FFFFFF" };
  addFooter(s, "media/logo.png", 0.9084);
  addSlideTitle(s, "自己紹介", 16);

  // 左：人物写真（縦長 ratio=1.15）
  const photo = fitImg(1.15, 0.35, 0.82, 3.0, 4.5);
  s.addImage({ data: b64("media/person.jpg"), ...photo });

  // 右：名前・肩書き
  s.addText("氏名", {
    x: 3.7, y: 0.82, w: 4.5, h: 0.8,
    fontSize: 28, bold: true, color: BLACK, fontFace: "Arial", margin: 0
  });
  s.addText("肩書き・役職", {
    x: 3.7, y: 1.75, w: 6.0, h: 0.6,
    fontSize: 16, color: BLACK, fontFace: "Arial", margin: 0
  });
  // ロゴ（右エリアに小さく）
  const logo = fitImg(0.9091, 3.7, 2.8, 1.5, 1.3);
  s.addImage({ data: b64("media/logo.png"), ...logo });
  // 経歴テキスト
  s.addText("経歴本文をここに入力。", {
    x: 3.7, y: 4.2, w: 7.6, h: 2.2,
    fontSize: 12, color: BLACK, fontFace: "Arial", margin: 0
  });
}
```

---

## 6. フルスクリーン画像スライド

```javascript
{
  const s = pres.addSlide();
  s.background = { color: "FFFFFF" };
  // fitImgでスライド全体に収める（余白なし）
  const img = fitImg(1.7917, 0, 0, W, H);  // 16:9画像の場合
  s.addImage({ data: b64("media/fullscreen.png"), ...img });
  // ※フッター・ロゴ不要（画像が全面を覆う）
}
```

---

## 7. ミッションスライド（強調メッセージ）

```javascript
{
  const s = pres.addSlide();
  s.background = { color: "FFFFFF" };
  addFooter(s, "media/logo.png", 0.9084);
  // 上部点線
  s.addShape(pres.shapes.LINE, {
    x: 0.35, y: 0.65, w: W - 0.7, h: 0,
    line: { color: LGRAY, width: 0.8, dashType: "dash" }
  });
  // MISSIONラベル（スカイブルー背景）
  s.addShape(pres.shapes.RECTANGLE, {
    x: 0.35, y: 1.1, w: 3.5, h: 0.9,
    fill: { color: BLUE }, line: { color: BLUE }
  });
  s.addText("MISSION", {
    x: 0.35, y: 1.1, w: 3.5, h: 0.9,
    fontSize: 28, bold: true, color: BLACK,
    fontFace: "Arial Black", align: "center", valign: "middle", margin: 0
  });
  // 中央メッセージ
  s.addText("メッセージ本文\n　　　サブメッセージ。", {
    x: 1.5, y: 2.8, w: W - 2.5, h: 2.0,
    fontSize: 32, bold: true, color: BLACK,
    fontFace: "Arial", align: "center", margin: 0
  });
}
```

---

## 8. 区切り・ロゴスライド

```javascript
{
  const s = pres.addSlide();
  s.background = { color: "FFFFFF" };
  addFooter(s, "media/logo.png", 0.9084);
  // 上部点線のみ
  s.addShape(pres.shapes.LINE, {
    x: 0.35, y: 0.65, w: W - 0.7, h: 0,
    line: { color: LGRAY, width: 0.8, dashType: "dash" }
  });
  // 中央に大きくロゴを配置
  const logo = fitImg(0.9091, W/2 - 2.0, 1.2, 4.0, 5.2);
  s.addImage({ data: b64("media/logo.png"), ...logo });
}
```

---

## アスペクト比早見表（よく使う画像）

| ファイル名 | 説明 | アスペクト比 |
|-----------|------|------------|
| logo.png / logo.jpg | Athlete Worksロゴ（縦長） | 0.9084 |
| person.jpg | 人物写真（縦長） | 1.15 |
| landscape.jpg | 横長写真・集合写真 | 1.333 |
| wide.jpg | ワイド写真 | 1.500 |
| ultrawide.png | インフォグラフィック等 | 1.792 |
| square.png | 正方形アイコン | 1.000 |

**実際の画像は必ずPillowで計測すること：**
```python
from PIL import Image
img = Image.open("image.jpg")
w, h = img.size
print(f"ratio = {round(w/h, 4)}")
```
