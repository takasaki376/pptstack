# PoC準備設定（T01-001）

T01-002更新：PoC01だけ実装・実行済み。FX01と独立期待値、異常5条件の具体化、保存合意、候補ランタイム、通常PowerPoint操作確認を各台帳へ追記した。[現在の実行方法](../README.md)と[PoC01報告](../reports/PoC01.md)を参照。以下の未実施・未作成記述はT01-001時点の説明であり、現在はPoC01/FX01だけ例外。原PLANと他21対象・他13FXは変更していない。旧ビルダーは準備時点との比較なので現状を再生成しない。

18 PoC＋横断4、FX01〜14を登録した準備スナップショット。実験・FX実データ・PPTX生成は未実施。

- [criteria.yaml](criteria.yaml)：criterion-ID、原文/節/行/hash、指標/値/単位/比較式/母数、機能/性能等の区分、全件未承認提案。
- [execution.yaml](execution.yaml)：作業ルート、候補アダプター、監視時間、反復/終了コード、保存未決定と実行前ゲート。
- [cases manifest](../cases/manifest.yaml)：22対象、操作群、母数と算定規則、PoC02初回/最終・PoC08最小/全件、期待挙動/終了コード・依存/証跡/担当。
- [fixtures manifest](../fixtures/manifest.json)：14件の予定ファイル、独立正解、初期/追加担当。sha256・sizeは未作成なのでnull。
- [environment.json](../environment/environment.json)／[manual-actions.md](../environment/manual-actions.md)：メタデータ採取と未確保/未確認、人手作業を分離。

## 準備データの再現・検査

リポジトリルートで次を使う。ビルダーは当該結果ディレクトリの準備用補助であり、PoCエンジン・ランナー・正式Schemaではない。アプリ起動、外部送信、fixture実データ作成を行わない。

```text
node tasks/results/T01-001/build-preparation.mjs --check
node tools/task-management/cli.mjs check
node tools/task-management/cli.mjs generate
node tools/task-management/cli.mjs generate --check
```

初回ビルドは同ビルダーを--checkなしで実行した。現在のsourceと環境台帳から6ファイルを生成し、環境台帳自体は上書きしない。後続でケース/設定を具体化したらこの準備スナップショットを無条件に再生成しない。版・理由・影響と旧結果を残して更新し、当該ビルダーの比較基準も見直す。

## 読み方と制約

YAMLはJSON記法のYAML1.2。全PLAN値・反復・母数は提案の状態を保持し、達成しても正式合格/採用を自動決定しない。性能目安はPoC01/08の60秒・X04の180秒/2GB。監視300秒、負荷900秒、接続600秒はハング防止の局所暫定値で性能閾値ではない。

正常試行、独立ケース、測定反復を混同しない。性能は予熱1除外＋5測定、PoC01正常3回、PoC08全件20枚×3画像化、AI未見40枚×3評価は別系列。PoC09修正は各品質10指摘。

PoC01は異常5枠の第5名称が原PLANで明確でない。EXECのパス境界とT01-002の指定範囲からフォルダ逸脱を局所案とし、実行前に確定する。PoC10/11/12等の操作群・X01の設定組合せは数を創作せずnullと算定規則を保持。

PoC07はPoC06の最小チャート基盤を使い正式なデータ編集評価を担当。PoC18の抽出準備と、人手確認後・PoC12/17成立後の3修正を分ける。PoC02初回/最終は別phaseに正常3回と異常4ケースを保持。PoC08最小出力は全件合格に算入せず、PoC03の手動基準画像取得を妨げない。

FX05はT01-006がbase/three-wayを初期作成し、T01-007がprotectionを追加する。すべてのFX実体・独立正解・hash・確認者はまだ未作成/未確認。ネイティブ原本の通常PowerPoint操作、人手編集確認、FX10の2名採点を自動で済んだことにしない。

W1のOS/Office登録/フォント等は取得したが、PowerPoint通常起動・ライセンス・実画面倍率は未確認。C1の稼働/インストール情報と実起動経路は別、C2の対象ChatGPTデスクトップは未確認、W2未確保、macOS実機は将来。

保存担当・期限・実保存先確認は未定、実資料利用/外部送信は不可の既定。個別実験の開始前に[環境/Git運用](../../docs/development/environment-and-git.md)と[保存規約](../../docs/development/evidence-policy.md)の条件を満たす。準備タスクDONEは後続実験READYやPoC合格を意味しない。
