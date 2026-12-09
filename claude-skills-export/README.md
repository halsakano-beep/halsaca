# Claude スキル移植パッケージ

自作スキル 18 本を、別アカウント（claude.ai / Claude Code）へ移すためのパッケージ。
Anthropic 標準スキル（pptx・docx・xlsx・pdf など）は移植先にも最初からあるので含めていない。

## 中身

```
skills/        … スキル本体・個人版（各フォルダ = SKILL.md + 付属ファイル）
skills-team/   … チーム配布版（署名・名乗りを使う人ごとに切り替える）
dist/*.zip     … claude.ai アップロード用・個人版（1スキル = 1zip）
dist/team/*.zip … claude.ai アップロード用・チーム版
dist/packs/*.zip … 移植パック（依存スキル込み＋導入手順 SETUP.md）
packs/         … 移植パックの導入手順の原本
dist/all-skills.zip … 全部入り（持ち運び用）
install.sh     … Claude Code 用インストーラ
build-zips.sh  … skills/ を編集したあと dist/ を作り直す
```

## 移植手順

### A. claude.ai（Web / デスクトップ / Cowork）
1. 移植先アカウントで **設定 → 機能（Capabilities）→ スキル** を開く
2. 「スキルをアップロード」から `dist/<スキル名>.zip` を 1 本ずつ選ぶ
3. トグルを ON にする

※ `all-skills.zip` はアップロード用ではない（1zip = 1スキルが前提）。

### B. Claude Code
```bash
git clone <このリポジトリ> && cd claude-skills-export
./install.sh              # 全部
./install.sh p3 p4 p5     # 一部だけ
```
`~/.claude/skills/` にコピーされる。同名スキルがあればスキップする（上書きしない）。
プロジェクト単位で使うなら `CLAUDE_SKILLS_DIR=./.claude/skills ./install.sh`。

## 収録スキル

| 系統 | スキル |
|---|---|
| アーテック営業 | artec-sales-list / artec-url-proposal / artec-product-proposal / tvoem-proposal / juyohin-outreach / payment-reminder |
| 社内連絡・定型 | lineworks-morning-schedule / sansan-lineworks-notify / sansan-bulk-tag-by-company / store-merch-report-request |
| 事務・検算 | receipt-expense-entry / kensan-agent |
| スライド様式 | p3（蒼）/ p4（陽）/ p5（緋）/ athleteworks-slide |
| 画像・販促 | flyer-prompt-maker / tshirt-mockup |

## 移植パック（dist/packs/）

依存するスキルをまとめて入れるための束。展開して `SETUP.md` の順に進める。

- **artec-proposal-pack**：artec-url-proposal / artec-product-proposal / tvoem-proposal ＋ 依存の kensan-agent（すべてチーム版）。
  標準の pptx・xlsx は移植先に最初からあるので入れていない（ON になっているかだけ確認）。

## チーム版（skills-team/）

個人版との違い：
- **artec-url-proposal**：名乗り・署名を `{氏名}` などの差し込みにした。最初に担当者情報を一度だけ聞き、メモリにあれば聞き直さない。空欄は「【要記入】」で出す。
- **artec-product-proposal**：個人情報は元から無い。始める前の確認を足した（Drive資材の権限、Cowork、仕様メモのあるClaudeプロジェクトに入っていない場合の扱い）。保存先を `出力\<担当者名>\` に分けた。
- **tvoem-proposal**：「坂野さんの指示」を「担当者の指示」に置き換えた。始める前の確認を足した（Drive資材フォルダの権限があるか、Coworkで使っているか、担当者ごとの出力フォルダ）。

チーム版もスキル名は個人版と同じ。同じアカウントに両方を入れないこと。
組織で配るなら、組織管理者が「組織スキル」として `dist/team/*.zip` を登録するのが早い。

## 移植時の注意

- **個人情報が入っている**：`artec-url-proposal`（署名の電話・メール）、`payment-reminder`（部署アドレス）。
  artec-url-proposal を他人に渡すときは `dist/team/` 版を使う。payment-reminder のチーム版は未作成。
- **前提環境**：p3/p4/p5 は claude.ai 標準の pptx スキル（`/mnt/skills/public/pptx/...`）と
  `/mnt/user-data/outputs/` を前提にしている。Claude Code で使う場合は出力先の読み替えが要る。
- **コネクタ依存**：Sansan・LINE WORKS 系はスキル単体では動かない。移植先でも同じコネクタ接続が必要。
- 元データの書き出し日：2026-12-08
