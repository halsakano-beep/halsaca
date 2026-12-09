# アーテック提案パック　導入手順

営業提案に使う3本と、その3本が呼び出す検算スキルをひとまとめにしたもの。
**4本とも入れないと、検算の手順で止まるか「未検算」のまま納品される。**

## 入っているスキル（skills/ の zip を1本ずつアップロード）

| スキル | 役割 | 依存 |
|---|---|---|
| artec-url-proposal | 企業URL → 初回営業メールの下書き | kensan-agent / Driveコネクタ |
| artec-product-proposal | 商品詳細Excel＋画像 → 提案書pptx＋一覧Excel | kensan-agent / pptx / xlsx / Drive資材 |
| tvoem-proposal | 局・店のキャラ/ロゴを合成した名入れ提案書 | kensan-agent / pptx / Drive資材 / Chrome拡張 |
| kensan-agent | 数字の出力を別エージェントで原本と照合 | （なし） |

## 導入チェックリスト（上から順に）

### 1. 設定（Settings → 機能 / Capabilities）
- [ ] **コード実行とファイル作成** を ON（これが OFF だとスキルは全部動かない）
- [ ] **スキル** で、標準の **pptx** と **xlsx** が ON になっている（最初からあるので、入れ直しは不要）
- [ ] `skills/` の zip を4本アップロードして ON

### 2. コネクタ（Settings → コネクタ）
- [ ] **Google Drive** を接続（商品詳細Excel・資材を読む）

### 3. Driveの共有（管理者に依頼）
- [ ] 「【Claude】提案書自動生成」フォルダの閲覧権限（`_スキル資材`・商品詳細Excel・商品画像フォルダ）
- [ ] `出力\<自分の名前>\` フォルダを作る（書き込み権限）

### 4. 実行環境（product-proposal・TVOEM を使う人）
- [ ] Claude デスクトップアプリ（Cowork）で使う。Web版だけでは Drive資材の取り込みと納品ができない
- [ ] TVOEM を使う人は Chrome拡張（Claude in Chrome）を入れる（素材のダウンロードに使う）

## 動作確認（導入後に1回）
1. 「kensan-agent を使って」と打って、スキルが認識されるか確かめる
2. artec-url-proposal に適当な企業URLを1つ渡す。最初に担当者情報を聞かれ、下書きの最後に検算結果が付けば OK

## よくある詰まり
- **「未検算」と出る** → kensan-agent が入っていないか、OFF になっている
- **資材フォルダが読めない、と止まる** → 手順3の共有がまだ
- **pptx が作れない** → 手順1のコード実行が OFF か、pptx スキルが OFF
- 「アーティファクトのスキル（artifact-emulator）」はこのパックには要らない（画面確認用の別物で、標準で入っている）
