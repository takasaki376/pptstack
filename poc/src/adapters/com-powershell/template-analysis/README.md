# PoC03 テンプレート維持候補

T01-004専用、Windows PowerShell 5.1＋PowerPoint COM。既存PoC01/02のコードは変更せず、独立した最小コマンドを追加した。本番契約や任意テンプレート対応を保証しない。外部パッケージ・追加インストール・実行ポリシー変更なし。

## 入力と再現

FX02は合成下書きから利用者が通常PowerPointで別名保存し、各6枚・2マスタ×3レイアウトを確認、PNGを手動出力したもの。`poc/expected/FX02/spec.json` は解析/生成エンジン実装前に手で定義した期待値。曖昧領域は手順書への利用者完了回答に基づく `mapping.json` へ保存し、自動認識と区別する。

```powershell
node --test poc/tests/templates/compare.test.mjs
node poc/src/adapters/com-powershell/template-analysis/cli.mjs analyze RUN-new-analysis
node poc/src/adapters/com-powershell/template-analysis/cli.mjs render RUN-new-render
node poc/src/adapters/com-powershell/template-analysis/cli.mjs render RUN-new-unconfirmed poc/expected/FX02/unconfirmed-mapping.json
```

COM実行には環境の承認付きsandbox外実行が必要だった。利用者がPowerPointで作業中なら停止する。既存run/caseやPPTXは上書きしない。最後のコマンドは未確認マッピングを拒否し終了4、エンジン未起動・PPTX未作成を記録する。

入力A/B/Cとspec/mappingを検査し、読取専用で開き、マスタ/テーマ12色/主要・本文書体/背景/レイアウト/図形/領域を抽出する。各seedの6枚を維持し、生成6枚を追加した計12枚を別PPTXへ保存、閉じて再開封する。生成対象は7〜12枚目。

renderは新規AddSlideとネイティブDuplicateの両方を同じ18ケースで試す。AddSlideだけではスライド側の固定番号・直書き領域が失われる。Duplicateと確認済み領域対応で保全した。対象外の原本6枚、マスタ/テーマ/固定要素は不変を要求する。初回自動領域認識は12/18、曖昧6/18では勝手に左/右を決めない。

## 比較

構造は独立specのサイズ/マスタ数/固定要素/テーマと、前後のマスタ・レイアウト全属性・元6枚・各既存図形を比較。座標/寸法0.5pt・回転0.1度の提案基準を使う。固定要素の欠落は小面積でも不合格。図解はネイティブ3ノード/2矢印、accent1・テーマ本文書体参照を使う。

画像は利用者の手動PNGをbaselineとして、横1920px（A1080/B1440/C1560px高）へ共通正規化する。元PNG寸法は記録し、異なる寸法はbicubic変換する。タイトル/本文/図解の事前固定領域だけをマスクし、固定ロゴ/フッター/番号/背景を評価する。RGBいずれかの差8超の非マスク画素率1%以下、SSIM0.99以上という未承認提案基準。

SSIMは非マスクの8×8窓の輝度SSIM平均、母分散、C1=6.5025/C2=58.5225。一般画像ライブラリ既定値と同一とは主張しない。mask/正規化/定義は結果JSONへ記録。画像の差分位置はoverlay PNGへ赤で表示。手動PNGとCOM PNGの解像度/アンチエイリアス差を含む評価であり、元ピクセルが完全一致したとはしない。

`images.ps1 -PlanFile <local-image-plan.json> -ResponseFile <local-results.json>` がC# / System.Drawingの比較器を呼ぶ。画像単体検査は `poc/tests/templates/images.ps1 -OutputDirectory <new-local-dir>` で、同一画像・固定ヘッダー欠落・可変領域マスクを確認する。

## 範囲と保全

ネイティブPowerPointの通常Title/Body型を独自CustomLayout内へ配置した固定FX02を評価した。L1/L2は配置をそろえて関係維持を比較し、L3は直書きの左右候補で確認経路を評価。任意の特殊プレースホルダー型や多様な幾何配置の網羅評価ではない。番号は固定ネイティブ文字で、動的番号フィールドは未検証。

生成/失敗/画像/手動コピーはGit除外のpoc/runs。入力PPTXも利用者指示に合わせFX02/*.pptxをGit除外。コード/独立期待値/要約/hash台帳は管理対象。外部保存/Spaces共有なし。保存期間・責任者・削除条件は既存合意を継承する。原本を別場所へ移動・削除せず、利用者のPowerPointを一括終了しない。

現行Office環境での候補試用。Open XML併用/別言語COM/macOS/PoC04以降は未実証。画像比較はPoC08全件実証とは別。[PoC03報告](../../../../reports/PoC03.md)を参照。
