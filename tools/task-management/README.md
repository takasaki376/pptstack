# タスク管理の検査・生成

T00-004で導入したローカル管理補助。Node.js標準ライブラリのみを使用する。検証環境はNode.js v24.22.1（Windows）。パッケージ導入・PowerPoint起動は不要。この実装言語を製品の正式採用技術とはしない。

リポジトリルートで実行する。

```text
node tools/task-management/cli.mjs check
node tools/task-management/cli.mjs generate
node tools/task-management/cli.mjs generate --check
node --test tools/task-management/tests/task-management.test.mjs
```

`check`は入力・構造検査、`generate`は検査成功後に[一覧](../../tasks/task-index.md)・[依存説明](../../tasks/dependencies.md)・[対応表](../../docs/traceability.md)の3ファイルだけを書き出す。`generate --check`は書き込まずに生成済み内容との一致を検査する。日時を生成物に含めず、同じ正本・確認記録なら再生成内容は同じになる。生成物は独立して手編集しない。

終了コードは0＝構造検査成功（警告・確認待ちを含む）、1＝構造不正または生成物の差異、2＝引数・読込・JSON構文などの実行エラー。終了コード0はREADY・実験合格・要件受入・承認を意味しない。診断の全件と開始可否は `node tools/task-management/cli.mjs check --json` で取得できる。通常成功はstdout、構造エラー・使用法・読込失敗はstderrへ出す。

別の作業ルートは `--root <ルート>` で指定する。ツール自体の配置を基準に既定ルートを決めるため、別ディレクトリからの起動もできる。入力のYAMLは現在の正本に合わせJSON記法のYAML 1.2だけを読む。一般的なYAML構文へ変換した場合は本ツールも対応が必要。

## 正本と検査内容

- [台帳](../../tasks/task-index.yaml)の管理項目を読み、detailedは現在のinstruction_pathにある最初のJSON task-contract、outlineは台帳の概要を同じ投影データへ取り込む。完了指示書のfinish配置を扱い、元instructionsパスからの指示書参照はIDで台帳現在パスへ解決する。
- 重複ID、不正状態・分類・種別、必須項目、contract_ref・ID・版・種別、ACの必須項目/一意性、detailed概要の二重管理、outline実在フラグ、DONE結果の存在・ID・DONE本文を検査する。
- depends_on・observes・input_refsの参照と必要決定の存在を検査。作業依存の循環、および必要決定→提案元タスクを含む循環を別に検出する。observesを開始依存へ変換しない。
- DONEの作業前提、進行中/DONEに必要な承認、不十分な承認根拠を検査する。TODOの未承認は確認待ちとして正常に扱う。
- [要件正本](../../docs/requirements/requirements.yaml)のID・大分類件数とタスク参照、PLANから読んだ18 PoC＋横断4の22対象と台帳poc_mapping/poc_coverageの一致を検査する。直接割当なしの大分類は警告、下位要件は直接割当と親/関連経由を分けて全件表示する。
- 出力の重なる未完了タスク間で作業依存の順序がなければ出力競合を警告する。依存関係を勝手に追加しない。
- 既存の成果物候補63件も担当タスクへの参照を検査し、対応表へ載せる。63個の独立文書を作成する意味にはしない。

構造エラーがあれば生成を開始しない。ツールは台帳・指示書・要件・結果・承認を変更せず、タスクの開始や完了、後続実行も行わない。

## 入力分類とREADY

入力は「現存」「未完了の生産元がある予定成果物」「未割当・未具体化」「任意」に分類する。全角括弧の参照節注記を除いてパスを読む。latest_result指定は台帳から解決し、初期の指示書集合はfinishを含む詳細契約の集合として扱う。

未作成のoutline指示書、未実装の予定出力、変数付きパスや証跡集合はファイル欠落エラーにしない。ただし予定・未割当がある候補をREADYにはしない。存在済みディレクトリの内容や集合の完備性は、人による入力確認に含める。任意observes入力は欠落を許容する。生産元完了後に実体がない入力も未割当として表示する。

READYにはdetailed、TODO/解除済BLOCKED、作業前提DONE、必要決定の有効な承認、入力現存に加え、入力の版・結果条件・環境・作業範囲の確認が必要。これらはファイルの有無から推測しない。既定では未確認なので確認待ちになる。実際に確認した担当者が、リポジトリ内の確認記録JSONを `--context <相対パス>` で指定できる。

以下は形式の例であり、確認済みという宣言でも今実行する指示でもない。

```json
{
  "T00-005": {
    "inputs_reviewed": true,
    "environment_verified": true,
    "scope_verified": true,
    "result_conditions_verified": true,
    "evidence": "確認担当・日時・入力版・環境確認の記録先"
  }
}
```

BLOCKEDを解除するときは `blocked_resolved: true`、台帳start_conditionがある場合は `start_condition_verified: true` も必要。確認記録は重要な仕様承認の代用にはならない。構造エラーがあればREADYにしない。同じcontextで生成と差異検査を実行すること。contextなしで生成した一覧とcontext付き一覧は意図的に内容が異なる。

## 明示承認の記録

現台帳の決定はすべてnot_proposed。将来の承認時には、管理補助で照合するため台帳の決定行にstatus、record_path、approvalを持たせる。record_pathのJSONには同じid・承認状態・approvalを記録する。approvalには承認者by、有効な日時at、明示発言の参照sourceが必要。両方が一致して初めて承認済みとして開始条件を評価する。

```json
{
  "id": "DEC-EXAMPLE",
  "status": "approved",
  "approval": {
    "by": "実際に承認した利用者",
    "at": "2026-12-07T12:00:00+09:00",
    "source": "利用者が明示承認した発言・記録への参照"
  }
}
```

これは管理補助の記録形式であり、重要な製品仕様の確定ではない。ツールは発言内容の真偽や承認権限を自動検証しない。単に台帳statusをapprovedへ変えるだけでは検査を通さない。Markdown等の決定案を併用する場合も、ここで照合するJSONと明示承認の出所を残す。

## 検査の限界と後続への引き継ぎ

- 入力の版・内容・人手確認、PoCの全ケース/母数/実測、環境の実在、機能合格、重要承認の意味は自動検証していない。結果本文のDONE表記だけでAC実施を証明できない。
- 予定出力の括弧注記・可変パス・親ディレクトリの照合は簡易的。複数タスクで更新する同一パスの出力競合警告は、後続の詳細化で更新順序・節を確認する。現在の台帳をこの推定で変更しない。
- F下位129行は現在直接割当なし。親分類参照を下位受入済みと扱わない。BR全原文・E詳細・不完全なF16・承認不明は対応表とopen-itemsへ残す。
- 通常の生成・検査にネットワークや環境導入は不要。テストは合成台帳・隔離一時フォルダを使い、実台帳を異常ケース用に変更しない。

導入時の検証結果は[T00-004実行結果](../../tasks/results/T00-004/attempt-001.md)。初期13契約を自動生成したり、outline89件を詳細化したりする機能は持たない。
