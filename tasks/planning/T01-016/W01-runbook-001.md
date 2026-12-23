# W01 Codex引継ぎ実行手順001

2026-12-20。利用者がT01-016の残作業をCodexへ直接指定したため、Devin作成/委託部分はCodexが担当する。元契約のAC・母数・判定は維持。旧run/失敗/設計を保全する。

## 確認した入力と修正設計

- W01-review-003、設計002、旧smoke-003/002、停止時code snapshotを入力とする。
- 直接確認：S001はSpaceWithin=0、正常2行重なり、frame=null、実PPTXの高さ29.0813pt対指定80pt。フォントのszが局所runへ書かれず継承しているため、XML抽出器は明示値と継承/不明を区別する。
- 段落単位(LineRuleWithin)を先に、数値(SpaceWithin)を後に設定する。全文/書式設定後にAutoSize=0と指定矩形を再設定し読戻す。公式根拠：https://learn.microsoft.com/en-us/office/vba/api/powerpoint.paragraphformat.spacewithin 、https://learn.microsoft.com/en-us/office/vba/api/powerpoint.paragraphformat.linerulewithin 、https://learn.microsoft.com/en-us/office/vba/api/powerpoint.textframe.autosize 。主実験へ推測展開せず、2件で実証する。
- Read-Frameを実際に観測へ含める。末尾改行の無条件trimを止め、全文の改行を保持する。新生成物の実height/行間/文字/画像を検査する。
- XMLのフォント既定値は出所を記録し、解決不能を18ptと仮定しない。COM実値と局所XML値の検査を区別する。
- PNG実bytes/hashとIHDR寸法を検査。画像能力は既存固定policyで実行し、不成立ならunsupportedを記録する。閾値を緩めない。S001のみ適用、S002を画像未実施扱いで一律不合格にしない。

## 作成ファイル

| パス | 内容 |
|---|---|
| poc/runs/RUN-PoC15-20261220-001/PoC15/input/ | 独立期待値・画像policy・修正前コードの固定コピー |
| poc/src/core/text-overflow/run-smoke.mjs | Nodeの一括入口。実行順/元終了コード/stdout/stderr/hash・出力衝突/外側POWERPNT確認を記録 |
| poc/src/adapters/text-overflow/check-environment.ps1 | 起動しない事前確認、構文検査、POWERPNT一覧、環境値 |
| poc/src/adapters/text-overflow/generate-case.ps1 | 既存の局所修正。旧物はinput/previous-codeへ保全済み |
| poc/src/adapters/text-overflow/inspect.ps1 | frame/段落/全文字とIDの実観測 |
| poc/src/core/text-overflow/pptx-text.mjs | 保存XMLのfont継承/出所観測 |
| poc/src/core/text-overflow/verify-smoke.mjs | 実体検査、適用画像ケースと非適用を区別 |
| poc/tests/text-overflow/saved-artifacts.test.mjs | 実PPTXコピーを変異させ、抽出/検査の正常対と拒否経路を確認 |
| 新run/S001/、S002/ | 各PPTX・PNG・COM/XML/生成/終了結果。既存なら停止、新番号へ |

## コピー実行コマンド

cwdは `C:\Users\takas\llmPlugin\pptstack`、外側はPowerShell。長い-Commandは使わない。インストール/ExecutionPolicy変更/既存PowerPoint接続/killは禁止。

1. 旧コード保全、新attempt作成（実施済みとなるのは出力を確認してから）。

```powershell
node tasks/planning/T01-016/resume-codex.mjs
```

2. 局所実装後、構文・既存正常/異常テスト（実在する全testファイルをNodeの保存入口が列挙、globのshell差を避ける）。

```powershell
node poc/src/core/text-overflow/run-smoke.mjs --preflight-only
```

3. 最小2件の生成→保存→閉じる→再開封→観測/PNG→所有アプリ終了→XML解析→画像能力→集約。実装後に入口が全引数を固定して実行する。

```powershell
node poc/src/core/text-overflow/run-smoke.mjs
```

期待：S001 normal、S002 frame_overflow、両方保存全文/矩形/18pt/単一行間を維持。S001が可読2行、S002の文字境界下端が枠下端を超過しslide内。画像候補は固定policyで成立/不成立を別記。rootのスモーク成功を画像方式全体の正式採用へ読み替えない。

失敗時：stepのstdout/stderr/元終了コードをrun/logsへ保存して停止。旧runと今回の途中成果は削除しない。次の起動は既存POWERPNT0を確認。再実行は新run番号と新WorkFile、コード/期待値版を保全する。

## 自己レビュー

今回の担当変更は利用者指示によるもの。重要仕様・要件・暫定閾値は変えない。事前期待は旧固定値を数値変更せずrun_dirのみ新runへ対応。画像方式の未成立は記録して主評価前の別設計課題とする。手順書の実在スクリプト/CLI引数との一致を一括入口のpreflightで確認し、実行前の不備を主実験で発見する流れにしない。
