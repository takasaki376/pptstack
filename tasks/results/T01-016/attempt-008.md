# T01-016 実行結果 attempt-008

- 実行状態：完了
- タスク状態：DONE
- 開始：2026-12-22T23:16:21.219Z／最終判定：2026-12-22T23:24:50.390Z（UTC）
- 作業者・最終確認者：Codex本人。利用者の残作業直接担当指示を適用。
- 指示書：tasks/instructions/T01/T01-016.md → tasks/finish/T01-016.md、版0.1、移動前後SHA256 a16a1be8c4e9bc9e055988bf74355d3178cd579385121fc0c04667774dcb22e9（不変を検査）。
- 前提：T01-011 attempt003、T01-012 attempt007、T01-013 attempt005の最新結果/証跡を既存開始スナップショットで確認し継承。正式採用の承認はなし。境界5の技術分類だけ利用者Aを明示記録。
- 入力/コード/実測hash：poc/runs/RUN-PoC15-20261220-001/PoC15/W04-final-002/evidence-manifest-001.json、code-manifest-001.json、functional-audit.json、audit-001.json。

| AC | 実施した確認 | 結果 | 証跡 |
|---|---|---|---|
| AC01 | 人手100/50:50/11特徴対・全版/実描画/元PPTX対応 | 規定完了。元保留は保存、Aで技術分類へ対応 | W03/input/acceptance.json・ground-truth.json・classification-authorization.json |
| AC02 | 3候補×100を保存実体/実PNGへ結合、分類/特徴/重大FNを独立再計算 | 規定完了。geometry/COM未達、imageは合成技術試験の提案基準充足 | W03/evaluation-001・image-main-001 |
| AC03 | 修正10の全文/18pt/ID/非対象、画像11part、利用者通常編集/保存再開封、Codex保存20枚/10語/after10通常表示 | 自動10/10・通常編集10/10、保存後不一致0 | W03/corrections-main-001・image-corrected-001・user-return-001/saved-file-audit.json・ui-001 |
| AC04 | 14正常/負例・3修正正常/実異常・実PNG小欠落/blank、代替/失敗分析、索引と管理CLI | 規定完了。最終全hash・Git・原本保持・正常/異常索引検証 | W03/validator-002・validator-corrections-001、poc/runs/RUN-PoC15-20261220-001/PoC15/W04-final-002 |

## 利用者回収と直接確認

Downloadsに2回答があり両方保全。初回はC05再開封欄null、後の(1)は10/10完備だったため採用し、利用者へ再回答を要求しなかった。回答者欄の空欄はそのまま保持し、現在の利用者チャットの完了報告と対応。保存PPTX hash 715e9398a0fb3e76afd48bbdad0beb1eb8699f4e4ad11db067f19761332c4e0d、20slide、指定10語が実際に変更、18pt/ID/配置/native table/group/splitと修正前/非対象不変。保存再開封=true/修復要求=false。全10のafter通常表示をCodexが自ら見て全文/変更語を確認。before10と現after10の対象/file/slide/view/hashをfunctional-auditに記録。

## 機能判定と制約

geometry50/5/0/45 precision90.91%、COM known50/10/0/35＋正常unknown5（known83.33%、保守的全10076.92%）、image50/0/0/50 precision/recall100%。重大本文FN各0。既知要求全文/同一PowerPoint/合成100に限定した技術実測で、実用的折り返し・任意資料・他OS/Officeの保証や正式技術採用ではない。提案精度/18pt下限の承認状態を変更しない。時間/トークン/費用削減は未測定。

旧失敗/全attempt/旧ユーザー物/全返却JSONを保全。手順逸脱・未取得の初期失敗コードsnapshotはattempt007の記録を継承。未知フォント実代替名は未同定。画面は対象本文の可読性確認に限定し、caption/thumbnailのPrintWindow残像を本文欠陥へ数えない。必須手作業・規定実験・必要実体の未回収なし。

## 管理更新

全ACを実体から再照合後、DONE/最新attempt008/finish指示書/contract_refを同期。check/generate/generate --checkと全存在/bytes/hash再計算を完了させて終了。ログはpoc/runs/RUN-PoC15-20261220-001/PoC15/W04-final-002/management-checks.json。変更範囲はPoC15専用成果、T01-016管理/指示書保管先と生成一覧。既存他タスク変更を保全、他121行の変更なし。commit/push/インストール/既存PowerPoint接続・一括終了なし。後続候補T01-017等は案内のみ、実行していない。

## 一時作業ファイルの整理（2026-12-24 利用者指示）

一回限りの補助スクリプトと実行用プロンプト/CLIログ/会話出力を、Git除外済みの `tmp/task-workfiles/` 配下へ移動した。元の相対パスの前へ `tmp/task-workfiles/` を付けると現在の所在になる。対応表・移動前後の一致確認用SHA256は `tmp/task-workfiles-move-001.json`。

- `tasks/planning/T01-016/*.mjs` → `tmp/task-workfiles/tasks/planning/T01-016/同名`
- `tasks/planning/T01-017/*.mjs` → `tmp/task-workfiles/tasks/planning/T01-017/同名`
- T01-017の `W01-plan-prompt-001.md` / `W01-plan-prompt-002.md` / `W01-plan-cli-001.log` / `W01-plan-cli-002.log` / `W01-plan-conversation-002.json` / `delegation-brief-checklist-001.md` も同じ規則で移動。

旧snapshot・hash索引・過去コマンドの元パスは実行当時の履歴として維持し、現在の所在は上記で解決する。正式な指示書・設計/レビュー・結果・PoC実装/テスト・保存済みrunは移動していない。移動したスクリプトは当時の内容を保持した作業用記録であり、再利用時は相対import/入出力パスと衝突を確認してから使う。タスク状態・PoC判定は変更しない。
