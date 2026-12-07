# タスク実行の入口

全体方針はdocs/planning/task-management-policy.md、現在の一覧はtask-index.yaml。利用者が指定したinstructions/<分類>/<ID>.mdの1件だけを実行する。

## 正本

- 台帳：ID・名称・分類・種別・依存・必要決定・detail_level・status・instruction_path・latest_result。
- detailed：指示書の最初のJSON task-contractが目的・入力・出力・要件・ACの正本。台帳のcontract_refを解決する。
- outline：台帳内のpurpose/outputs/requirements/completionを概要正本として使う。指示書未作成で実行不可。
- task-index.md/dependencies.mdとdocs/traceability.mdは正本から生成する。独立して手編集しない。
- 実行結果はresults/<ID>/attempt-NNN.md、決定はdecisions/、課題はissues/へ。実測の詳細はpoc/runs等へリンクする。

初期キットはdetailed13、outline89、statusは全件TODO。書かれた指示の存在は実行・機能合格・承認を意味しない。

## 状態と開始

TODO→IN_PROGRESS→DONEが通常。重要承認がそのタスク完了条件ならREVIEW。必須入力/環境不足はBLOCKED。廃止はCANCELLED。
READYは保存せず、detailed・前提DONE・必要承認・入力/結果/環境条件を満たす場合に算出する。現在は環境・保存先等をまだ検査していないためREADY確定はしない。

observesは未完了も含む結果参照であり一律DONEを要求しない。required_decisionsは承認待ちのゲート。PoC不合格でも実験・分析・必要代替が完了した実行タスクはDONEになり得るが、未実施や必須人手未確認をDONEで隠さない。

## 初期運用

T00-001でAGENTSを導入し結果を手作業で記録する。T00-002と003は001後に進められる。T00-004のツールができるまで、台帳該当行と生成一覧の状態表示を手作業で整合させ、導入前という記録を残す。初期の閲覧物を原本として二重管理する方式に変えない。ツール導入後は再生成して照合する。

依存や必要決定の変更は管理方針に従う。現時点の指示書を使う限り、102件のID/目的を振り直さない。

## 読む範囲

毎回全資料を読み直す必要はない。共通AGENTS、該当指示書、台帳行、指定入力と前提最新結果・必要決定から始め、追加の根拠が必要ならその参照先を読む。原資料の旧一括実行プロンプトを実行入口にしない。

