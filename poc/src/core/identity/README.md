# PoC10 ID追跡の局所実装

T01-005専用。正式な本番ID体系やPoC11の三者比較は実装しない。Windows PowerPoint COM、Windows PowerShell 5.1、標準.NET ZIP/XML、Node.js標準ライブラリを使用する。追加インストールや実行ポリシー変更は不要。

## 実行

作業ルートで実行する。PowerPointを閉じてから、COMを呼ぶcli.mjsは承認付きsandbox外実行を使う。既存PowerPointがあれば接続せず停止する。原本は読み取り専用、操作は独立コピーへ実施する。出力attemptが存在すると上書きせず停止する。

```text
node poc/src/core/identity/cli.mjs prepare RUN-id
node poc/src/core/identity/cli.mjs baseline RUN-id 001
node poc/src/core/identity/cli.mjs faults RUN-id 001
node poc/src/core/identity/cli.mjs inspect-manual RUN-id 001
node poc/src/core/identity/cli.mjs initialize RUN-id 001
node poc/src/core/identity/evaluate.mjs RUN-id 001 001 evaluation-001
node --test poc/tests/identity/resolve.test.mjs
```

prepareは1回のみ。通常編集はexpected/FX04/manual-actions.mdに従い、ケース名と同じPPTXへ保存する。別名保存と他資料コピーはそれぞれsaved-as.pptx、destination.pptxを使う。evaluateの引数はrun、baseline attempt、通常抽出attempt、評価保存名、自動抽出attempt（省略時は通常と同値）、ケース別attempt選択JSON（任意）。評価前に操作自体が反映されたことを確認し、operation_effect_verified=falseを成功実験として集計しない。

今回の利用者編集済みファイルはFX04フォルダに保存されたため、import-manual RUN-id 003で既存runコピーを上書きせず取り込んだ。14だけはinspect-one RUN-id 004 14-copy_other_deck poc/fixtures/FX04/destination-single.pptxで再取得した。render-faults RUN-id 003 002は自動試験002の出力を読み取り専用で画像化する。最終評価は次のとおり。

```text
node poc/src/core/identity/evaluate.mjs RUN-PoC10-20261207 003 003 final-004 002 poc/runs/RUN-PoC10-20261207/PoC10/final-selections.json
node poc/src/core/identity/evidence.mjs RUN-PoC10-20261207 final-004
```

既存の評価名・evidence名は再利用せず、新しい名前へ出力する。evidenceは全21件の操作反映を要求し、未反映ケースがあると停止する。手動確認JSONは利用者の実際の回答から記録し、テストで合成した回答に置き換えない。

## 比較と停止

SlideID、COM Shape.ID、両者の組、名前（COMと保存パーツを別集計）、論理Tags、UUIDタグ、独自UUID、パーツ位置を単独比較する。単独候補の一致を書込許可には使わない。

併用候補は、検証済みの独立コピー履歴を前提に文書内物理IDとUUIDを照合する。グループ操作で物理IDが変われば一意UUIDを使い、衝突、タグ矛盾、由来未確認、識別不能は曖昧とする。名前や近い位置へ退行しない。UUIDと論理タグは大小文字を正規化する。複製UUIDを検出しても、複製親の確定と衝突の解決を自動成功に数えない。

曖昧・衝突・初回ID未付与ではrequireWritableがコード4で停止する。評価で変更するのは専用テキストsentinelのみで、PPTXパッチ機能は実装しない。initializeは通常追加/グループ化したNEW_OBJECT/NEW_GROUPの別コピーへ初回IDを付与する代替試験。既存IDの上書きは拒否する。未編集のコピーには実行しない。

この環境ではCOMのGroupItems列挙だけでは入れ子グループ1個が欠けた。保存PPTXのpresentation.xml/relsからSlideIDとpartを解決し、内側グループを補完する。COM非公開IDをCOM Shape.ID取得成功と数えない。パーツ座標は親座標系であり、同一性の推定には使わない。

独自UUIDの合成格納先はAlternativeTextで、アクセシビリティ用説明との両立は未設計。生PPTX、ログ、前後JSON、画像はローカルのGit除外領域のみ。保管・削除条件は既存合意を継承する。
