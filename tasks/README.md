# タスクの実行・再開規約

T00-003で導入。全体方針は[タスク管理方針](../docs/planning/task-management-policy.md)、現在の管理正本は[task-index.yaml](task-index.yaml)。利用者が指定した1件だけを実行し、後続を自動実行しない。

詳細化・内部作業分割・他AIへの委託と受入は[AGENTS.md](AGENTS.md)を併読する。PoCは[poc/AGENTS.md](../poc/AGENTS.md)、分割指示の作成は[委託指示テンプレート](templates/delegation-work-item-template.md)を参照する。分割の受入記録は親タスクのattempt/台帳状態と区別し、本書の管理正本・採番・終了規約は維持する。

## 正本と派生物

| 情報 | 正本・保存場所 | 扱い |
|---|---|---|
| ID・名称・分類・種別・依存・必要決定・詳細化・進捗・現在の指示書・最新結果 | task-index.yaml | 管理情報を更新する。READYは保存しない |
| detailedの目的・入力・出力・要件・AC | 台帳contract_refの指示書内task-contract | 最初のJSONブロックを読む。台帳に同じ契約を二重保持しない |
| outlineの目的・成果物・要件・完了条件の概要 | 台帳のpurpose/outputs/requirements/completion | 未詳細化の計画。個別指示書を推測して実行しない |
| 実行事実・検証・制約・引き継ぎ | results/<ID>/attempt-NNN.md | 新attemptを追加し、過去結果を上書きしない |
| 重要判断案と明示承認 | ルートdecisions/の決定記録 | 提案・承認待ち・承認済を区別。台帳decisionsの予定IDだけでは承認にならない |
| 未解決課題・解除条件 | ルートissues/の課題記録 | 必要時に作る。対象タスク/要件・影響・状態・解決条件・詳細参照を残す |
| 要件と確定状態 | docs/requirements/の正本 | 出所・案・未収録を保持。タスク完了を要件承認とみなさない |
| 閲覧一覧・依存説明・対応表 | task-index.md、dependencies.md、docs/traceability.md | 台帳・指示書等から生成する派生物。独立した正本にしない |
| PoCの実測・画像・ケース証跡 | poc/runs/等 | attemptから参照。文書の存在は実験成功を意味しない |

台帳・一覧・指示書・結果のパスはtasks基準、それ以外はリポジトリルート基準。decisions/・issues/・対応表等の空ファイルは要求しない。

初期キットは102件＝detailed13件・outline89件、全TODO・latest_result nullだった。現在の進捗は台帳を読む。導入済み成果を初期状態に戻さず、指示書冒頭のTODOは作成時点の記録として扱う。

## 指示書の現在パスと完了後の移動

- 未完了指示書は原則tasks/instructions/<分類>/<ID>.md、DONEの指示書はtasks/finish/<ID>.mdに置く。現在の所在は台帳instruction_pathを使う。
- 利用者の2026-12-07の指示「対応完了したタスクのファイルは、tasks/finishフォルダへ移動」を優先する。旧管理方針§5の「完了タスクの指示書は移動せず元パスを維持」より、この指示を現行運用として適用する。再承認は不要。
- DONE判定後、保存先の衝突と作業ルート内であることを確認して指示書を移動する。本文・task-contractを移動だけを理由に変更しない。instruction_pathとcontract_ref（同じパス＋#task-contract）、閲覧リンクを合わせる。結果はresults/<ID>/に残す。
- 過去結果・原資料・導入時manifestの旧パスは履歴として保全する。旧instructions/<分類>/<ID>.mdの指示書参照はIDから台帳を引いて現在パスを解決する。通常の成果物まで一律に別パスへ読み替えない。
- T00-003入力の「tasks/instructions/（初期13件）」は、現在はinstructions/とfinish/を合わせ、台帳で参照される詳細13件として検査する。
- 完了タスクの再確認・修正依頼では、finish内の現行契約と過去attemptを読む。新attemptに変更理由・影響・回帰を残す。参照パスを自動で元へ戻さない。

## 状態・開始条件

| status | 意味・更新条件 |
|---|---|
| TODO | 未着手。単なる前提待ちもTODOのまま |
| IN_PROGRESS | 指定範囲の実行を開始し、新attemptを作成した状態 |
| REVIEW | 当該タスクの完了条件に必要な明示承認を待つ状態 |
| DONE | 指示された作業、AC検証、結果、管理更新が完了 |
| BLOCKED | 必須入力・環境・判断不足で完了できない。理由と解除条件を残す |
| CANCELLED | 廃止・分割・置換。理由・置換先を残し、DONEとして扱わない |

detail_levelのoutline/detailedは進捗と独立する。READYもstatusとは別の開始可否であり、次をすべて満たした場合だけ算出する。

1. TODOまたは解除済みBLOCKEDで、detailedの実行指示がある。
2. depends_onの作業前提がDONEで、必要な成果物・最新結果が要求する版・結果条件を満たす。
3. required_decisionsに必要な明示承認があり、出所を決定記録で確認できる。
4. 指定入力・環境・書込み範囲・人手条件を満たし、当該作業を阻害する課題がない。

observesは未完了も含む結果参照であり、すべてDONEを要求する依存ではない。depends_on・observes・required_decisionsを混同しない。前提DONEだけでPoC合格・正式採用・環境成立まで推測しない。READY候補でも指定を受けるまで次のタスクを実行しない。

## 実行・手作業更新の例（T00-004導入前）

1. AGENTS、指定指示書、台帳行、入力、前提latest_result、必要決定、既存Git変更を読む。今回の差分と保全対象を確認する。
2. results/<ID>/の既存attempt-NNN.mdを調べ、最大番号＋1（最初は001）を新規作成する。既存番号を再利用せず、999を超えても番号を切り捨てない。
3. 当該行statusをTODO等からIN_PROGRESSへ更新する。入力版・hash、開始日時、コード版、前提・承認、変更範囲を新attemptに記録する。
4. 指定範囲を実施し、ACごとに検証・実測・未確認理由を結果へ記録する。観測事実・仮説・提案を分ける。
5. 通常タスクはAC充足でDONE、当該完了に重要承認が必要ならREVIEW、必須不足ならBLOCKED。終了時に当該latest_resultを新attemptのルート相対パスへ更新する。
6. DONEなら指示書をfinishへ移し、instruction_path・contract_refを更新する。台帳の進捗要約と閲覧一覧・依存説明の状態・リンクを同期する。依存や他タスクの目的は変更しない。
7. 全件数、更新した状態、結果リンク、詳細指示のID・版・契約参照、移動後パスを照合する。実施した照合と限界を結果に残し、候補案内だけで終了する。

例えばT00-003完了時はstatusがDONE、latest_resultがtasks/results/T00-003/attempt-001.md、instruction_pathがtasks/finish/T00-003.md、contract_refがtasks/finish/T00-003.md#task-contractとなる。これは管理更新例であり、他タスクを完了させる指示ではない。

T00-004で管理ツールを導入するまでは、上記を派生物の独立編集禁止に対する移行中の例外とする。未実装の生成・検査CLIを実行可能として案内しない。導入後は実在する手順で再生成・検査する。T00-002の要件文書用補助は台帳生成ツールではない。

T00-004で[管理ツール](../tools/task-management/README.md)を導入した。以降は台帳・当該結果・指示書パスの更新後、リポジトリルートで以下を実行する。3派生物の手作業同期は終了し、差異があれば正本を確認して再生成する。

```text
node tools/task-management/cli.mjs check
node tools/task-management/cli.mjs generate
node tools/task-management/cli.mjs generate --check
```

終了コード0は構造検査成功であり、入力内容・環境確認や重要仕様承認の代用ではない。READMEに記した確認記録を指定しない場合、READYは確認待ちとして表示される。ツールは台帳状態を変更せず、次のタスクも実行しない。

## 再開・契約更新・承認・付随更新

- 中断・失敗後は過去結果と現在の入力・環境・契約版・解除条件を確認し、新attemptを作る。過去の失敗や未実施を消さない。latest_resultは最新の結果を指し、以前の成功結果だけを隠れて参照しない。
- 指示書更新時はinstruction_versionと台帳の版・contract_refを合わせ、変更理由・旧新差分・影響タスク・再検証を残す。過去結果は実行時の版・hashを維持する。outline詳細化は指定planning等の範囲で行い、指示書を作っただけで作業をDONEにしない。
- 通常はAC充足でDONEにし、毎回再承認を求めない。技術の正式選定・重要な共通仕様確定・要件変更は明示承認を記録する。無回答・PoC合格・タスクDONEを承認としない。
- 決定にはID・論点・選択肢・推奨・根拠・影響・状態・承認者/日時/発言参照を残す。課題には対象要件/タスク・影響・状態・解除条件・次の確認点を残す。予定決定IDに別の意味を割り当てない。
- 当該指示の出力に加え、当該attempt・台帳行・必要な課題/決定案・派生一覧等だけを更新する。前提成果物の修正は許可された範囲で理由・影響・回帰を記録する。依存・IDを振り直さず、無関係な既存変更を混ぜない。
- PoC実行タスクのDONEは規定実験・分析・必要な代替試験と記録の完了。機能合否と基準承認は別管理。未実験・必須人手未確認をDONEで隠さない。

## 様式と次回入口

[指示書様式](templates/task-instruction-template.md)、[種別別チェック](templates/task-type-checklists.md)、[結果様式](templates/task-result-template.md)を使う。保存先は開発リポジトリ基準。利用者が完成品で資料を作るプロジェクトフォルダと区別する。

次回は指定された台帳行のinstruction_pathを開く。旧一括プロンプトは参照用であり、実行入口ではない。現在の準備作業に不要な要件・後続環境の不存在を一律の開始阻害にしない。
