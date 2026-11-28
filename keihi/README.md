# スマート経費伝票メーカー

レシートを撮影 → AIが読み取り → 足りない項目だけ一問一答 → 経理提出用Excel（.xlsx）を出力するWebアプリ。
帳票は「出張経費明細書」「交通費出金伝票」「交際費申請・報告書」の3種類。

## ファイル

| ファイル | 用途 |
|---|---|
| `app.html` | 本体。Claude.ai の Artifact として公開しているもの（Claudeがレシートを読むのでAPIキー不要） |
| `index.html` | `app.html` から生成した単体版。GitHub Pages などにそのまま置ける |
| `build.py` | `app.html` → `index.html` の生成スクリプト（`python3 build.py`） |

## AI読取の切り替え

1. Claude.ai 上で開いた場合：Claude が読み取る（設定不要）
2. それ以外の場所：設定画面で自分の Gemini APIキーを入れると Gemini が読み取る（キーはブラウザ内にのみ保存）
3. どちらもない場合：手入力モード（各レシートの「編集」から入力）

`app.html` を編集したら `python3 build.py` で `index.html` を作り直す。
