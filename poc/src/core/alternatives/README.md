# T01-023 比較候補（局所PoC）

旧identity/diff/snapshots/patch/protectionは変更しない。候補コピー、合成入力、固定正解、実行証跡を別々に保持する。正式採用や共通契約の確定ではない。

- `candidates.mjs`：Bの外部文書名前空間ゲートと順序付き文字範囲。継承後の実表示書式は未解決と表示する。
- `transaction-a.mjs`：旧transactionのimport補正と、公開後receipt前に実プロセス終了する故障注入だけを追加した比較用コピー。
- `transaction-b.mjs`：実Pの再抽出とキャッシュ内容の照合、検査済みstage hashの引渡し、公開journalを追加。パッチ自体は旧限定属性のまま。ordered-rangesを旧設計へ黙って移行しない。
- `../../adapters/alternatives/publish.ps1`：P/D/stageを読取共有でロックし、検査hashと同じストリームからCreateNewへコピー。既存出力を置換しない。コピー途中の障害では部分出力が残り得るため、receipt不整合時は停止する。自動復旧成功とは扱わない。

初回setup/build/prepare/prepare-nativeは実行済み。既存ファイルを拒否するので再実行しない。comparison初回の欠落入力パスエラーの部分証跡を残し、修正後を`comparison-002`へ保存した。成功後のcompareも同名で再実行しない。

transaction比較・追加境界・代替回帰・実dirty B・native38は実行済み。以下は実際の実行入口であり、既存の出力を上書きして再実行しない。再試行が必要な場合は新しいrun/attempt名を採番する。

```text
node poc/src/core/alternatives/transactions.mjs
node poc/src/core/alternatives/supplement.mjs
node poc/src/core/alternatives/extra-boundaries.mjs
```

通常PowerPointでの人手確認は、自動のnative38/38と分けて記録する。新しい出力は旧PoC11/12の確認で代用しない。最新の回答・状態はexpected/FX05/alternatives/confirmation.jsonと比較報告/台帳を参照する。candidate Bのordered-rangesは空ラン削除のraw差を残すため、表示意味の解決済み契約とは扱わない。

保持：既存合意どおりローカルのみ、run/PPTXはGit除外、採用判断まで、削除は利用者の別途確認。macOS実機、他AI、任意Office版、埋込Excel、異種書式の書込みは未検証。追加インストール・外部送信なし。
