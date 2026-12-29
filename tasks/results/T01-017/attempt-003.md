# T01-017 実行結果 attempt-003

- 実行状態：完了
- タスク状態：DONE
- 再開/完了日時：2026-12-29T06:53:58.922Z（UTC）
- 指示書：実行時tasks/instructions/T01/T01-017.md → 現在tasks/finish/T01-017.md、版0.1、SHA256 053d86290bdf70fa284283c5d2069633df07f924f5d24c7a6c45c2cea48c59e2（移動のみ、本文不変）。
- 作業者/確認者：Codex単独。Devin/他エージェント0。通常操作は利用者が実施、最終実体/画面確認はCodex。
- 前提：T01-011 attempt003、T01-013 attempt005、T01-015 attempt003はDONE。必要決定なし。前回attempt002の必須人手待ちを解除。
- 入力版/hash：人手前snapshot003とcheckpoint002、今回W04-human-return-001/input-snapshot.json、received-manifest.json。前回からの相対パス表記変更は利用者依頼によるもので、生実験証跡の変更ではない。
- 出力：poc/reports/PoC16.md、戻り確認器poc/src/core/overlap/returned-review.mjs、結果本書・W04受入記録・台帳当該行/生成3一覧・完了指示書。

## 完了条件ごとの確認

|AC|検証・実測/母数|証跡|未確認|
|---|---|---|---|
|AC01|独立100組/許可35/重大10/修正10を事前固定、保存実体/全100画像/論理物理ID照合済み|W01/W02受入002、cases/全100索引、前回保存実体|なし|
|AC02|スモーク4受入後、100×2経路。主TP50/FP0/FN0/TN50、precision/recall100%、重大FN0/10、許可FP0/35、全正常FP0/50、unknown0。AABBは50/40/0/10|W02-main-001/bundle.json、metrics-main/aabb.json。今回保存実体から再検算|なし|
|AC03|修正10/10解消、新規本文干渉0、接続3/3/保護10/10。利用者の10編集/保存閉じる再開封/修復なし回答、20画面を回収。戻り20枚100要素比較で指定10文字列以外の差異0、前後接続6本/保護20要素維持|W03-corrections-002、W04-human-return-001の受領22ファイル/実体比較/全20画面直接確認|なし|
|AC04|定義5変異/評価18/修正実PPTX3/画像2/戻り実PPTX3と各正常対照、失敗分析/監査/報告/管理更新。Node13成功0失敗0skip|過去manifest003と最終004、W04回帰/変異結果|なし|

## 観測事実

受領PPTX SHA256 7b220fb7c84f9de68f8a33af9558ff3ef8c464b6b751172a5f376f27b78bbc9c。各after頁2〜20の指定対象へ「確認 C01」〜「確認 C10」が保存済み。全shapeのID/本文/書式/位置/回転/階層/Z/塗り/線、接続の物理/論理両IDとサイト、保護/非対象を比較した。文字編集によるrun分割・同一フォントのrun数だけは書式変更と区別し、異なるスタイルは許可しない。テキスト枠/段落書式も照合一致。

全20画面は通常PowerPoint編集画面。before欠陥、afterの可読/入力保持/接続、見出しとページ対応をCodexが直接確認。保存閉じる再開封は利用者の明示回答で確認し、実ファイルと画面を照合した。必要人手/画面/実体の未回収0。

旧失敗/基準/制約は[PoC16報告](../../../poc/reports/PoC16.md)とattempt001/002に保持。回収補助コードのAPI引数誤りと、PPTX内の複数文字runにより初回変異が未適用だった点も別記録。正しい実変異3件で拒否を検証し、失敗試行を成功件数へ加算していない。

## 判定・制約

全規定AC完了につきDONE。PoCの固定合成入力では提案基準達成、proposed_unapprovedのまま。技術正式採用/要件承認ではない。反復を含む100物理ペア、矩形/直線/局所groupの局所結果で、任意資料/未知shape/曲線/全矢印輪郭/他OS/他AIは未検証。時間/費用/トークン削減は未測定。第三者レビューではない。

## 台帳・監査・終了

本タスクだけDONE/latest_result本書。指示書をhash不変でtasks/finish/T01-017.mdへ移動し、instruction_path/contract_refを同期。check/generate/generate --checkと原本不変・他121タスク行不変・生証跡非追跡/除外・全bytes/hash/画像実寸/ID/回収22件を監査。最終索引はpoc/runs/RUN-PoC16-20261224-001/PoC16/evidence-manifest-004.json / code-manifest-004.json / audit-004.json。過去索引と旧結果は変更しない。

利用者の追加作業は不要。後続候補は台帳で前提を確認する段階であり、別タスクを実行していない。
