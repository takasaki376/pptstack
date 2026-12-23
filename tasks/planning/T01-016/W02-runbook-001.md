# W02 作業手順001（Codex直接担当）

cwd：C:\Users\takas\llmPlugin\pptstack、外側PowerShell。W01-review-004で最小生成/観測を受入。画像System.Drawing方式は不合格のまま残し、人手正解前の正式精度評価はしない。

## 固定ファイル/件数

W02-design-001の契約を用いる。run基点はpoc/runs/RUN-PoC15-20261220-001/PoC15/W02/。input/calibrate.json→calibrate/generation.jsonを先に保存し、校正文字列の保存再開封後境界から±1pt入力寸法を固定する。入力100件・意図100件はfixtures/FX08/text-cases.jsonとexpected/FX08/expected-intent.json、網羅表はexpected/FX08/coverage.json。

| step | コピー実行コマンド | 成功時の実体/判定 | 失敗時 |
|---|---|---|---|
| S01（実施済み） | `node poc/src/core/text-overflow/prepare-fixture.mjs init` | 校正入力とPS5 UTF8 BOMを用意。既存出力があれば上書きせず停止 | inputを保全 |
| S02（実施済み） | `node poc/src/core/text-overflow/run-fixture.mjs calibrate` | 専用baselineコピーの校正保存/再開封、18pt/単一行間、PID0。calibrate/source.pptxとgeneration.json | 主ケース作成前に停止 |
| S03 | `node poc/src/core/text-overflow/prepare-fixture.mjs cases` | 100件50/50、3分類と11必須特徴＋slide_boundary、校正hash、12prototype入力固定 | 入力不備で停止 |
| S04 | `node poc/src/core/text-overflow/run-fixture.mjs prototype` | 12領域の生成→保存→閉じる→再開封→観測→PNG、入力/コードhashと元終了コード | 未確認APIを主100へ展開しない |
| S05 | `node poc/src/core/text-overflow/audit-fixture.mjs prototype` | 12件のCOM/XML全文/方向/サイズ/行間/IDと3枚PNGが一致。Codexが3画像を確認 | 該当機能のみ差戻し、新番号に保全 |
| S06 | `node poc/src/core/text-overflow/run-fixture.mjs generate` | prototype受入後のみ。100領域・25枚source.pptxと25PNG、全保存後観測 | 主出力を保全して停止 |
| S07 | `node poc/src/core/text-overflow/audit-fixture.mjs generate` | 100ID/全文/設定/実PPTX/25PNG/hash/終了PID0を検査 | 正常/意図/人手正解を混同しない |

コマンドは各々元プロセスの終了コードで判断し、パイプ/echoで隠さない。run-fixture.mjsが全PS引数・stdout/stderr/実終了コードをW02/logsとphase-process.jsonへ保存。書込み/PowerPoint操作は直列、既存POWERPNTがあれば接続せず停止。インストール/実行ポリシー緩和/killは行わない。

## 配布前の別ステップ

S07受入後に保存実体からreview-mapping.json・専用review-edit.pptx・100回答フォーム/index.html・manual-checklist.mdを作成する。通常編集画面の取得可否を確認し、有効画面がなければ不足画像だけを依頼する。配布ファイル/画面/具体操作をCodexが確認後、人手100判定を回収して停止。人手前にW03へ進まない。

## 自己レビュー

校正は主100の出力から期待値を逆生成するものではない。意図ラベルは別台帳であり、人手確認欄は未回答。D/Nを見せず中立region IDを使う。正常例は全文維持、負例の文字欠落はsource_textとcreation_textを明示的に分けて実生成する。表とgroupは親ID/cell/子IDを保存。未導入フォントの実フォント名は不明と分ける。
