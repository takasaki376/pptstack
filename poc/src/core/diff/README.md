# PoC11 属性差分・三者比較

T01-006の合成データ専用。Windows PowerShell 5.1の標準ZIP/XML処理、Node.js標準ライブラリ、PowerPoint COMを試用する。本番同期仕様・正式技術採用ではない。外部依存の導入・情報送信・ExecutionPolicy変更は行わない。

## 構成

- `../snapshots/package.ps1`：固定した要求JSONに従うパッケージ読取/別コピー作成。原本へ書かない。
- `../snapshots/xml.mjs`：合成OOXML用の限定読取。DTD/ENTITY宣言を拒否するが、一般XMLライブラリの代替として採用しない。
- `../snapshots/normalize.mjs`：論理ID/属性の正規化。表・グラフはそれぞれ1属性とし、変更前後の中身を保持する。
- `compare.mjs`：属性差分・三者分類のみ。保護パッチは適用しない。
- `prepare*.mjs`：固定FX04から独立正解と合成入力を準備。既存出力を拒否する。初回の準備専用で、既存runへ再実行しない。
- `evaluate.mjs`：既存の抽出結果を読み、新しい出力タグに再評価を保存する。

## 検証

```text
node --test poc/tests/diff/compare.test.mjs
node --test poc/tests/identity/resolve.test.mjs
node poc/src/core/diff/evaluate.mjs poc/runs/RUN-PoC11-20261208/PoC11 review-new-tag
```

既存の出力タグを再利用しない。最終採用は`final-004`。入力セット・操作正解は`poc/expected/FX05/diff/`と`poc/fixtures/FX05/three-way/manifest.json`を参照する。再評価はPowerPoint起動不要。XMLの再抽出やPPTX作成は`package.ps1 -RequestFile <要求JSON>`、ネイティブ確認は`native.ps1 -RequestFile <要求JSON> -ResultFile <新規結果JSON>`で行う。環境の承認規則に従って実行する。

ネイティブ確認は既存PowerPointプロセスがあれば接続せず停止する。所有した空アプリだけQuitし、利用者の資料やプロセスを一括終了しない。自動再開封/画像化と通常UI編集の人手確認を区別する。

## 母数・正解・制約

30変更は独立パッケージ30件、期待属性は31件（前後順入替で2要素）。無変更10件はコピー3、ZIP順/日時2、文書更新日時1、PowerPoint保存2、再開封2。競合/境界8件と既存の通常UI編集9件は別母集団で、30/10に足さない。正解は差分実行前の操作台帳に固定し、検出結果を正解へ転記しない。段落配置の初回無変更入力は履歴を保持してv0.2へ修正した。

表現の完全な意味同値化ではない。正規化・未対応の全一覧は`poc/expected/FX05/diff/normalization-rules.json`。特に埋込Excelのセル/数式・チャートキャッシュとの整合、テーマ継承、アニメーション等を検証済みにしない。未対応を含む任意資料での安全同期を保証しない。未知要素へのスライド単位検知＋人手対応は代替案として残すが、実装済みの成功に数えない。

UUID/物理アンカーの矛盾・欠落・重複と未確認の由来は停止する。パーツ座標をページ上の絶対座標と混同しない。複製親の自動推定やUUIDの自動修復を行わない。

PPTX・画像・生証跡はGit除外・ローカル保管。既存の保管/削除条件を継承し、T01-007用の固定B/P/Dを上書きしない。
