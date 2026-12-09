# T01-009 / PoC04 合成スライド転用

本番機能・正式採用ではない。固定FX03の12枚と同じFX02 A系テンプレート、単枚/一括の2経路、各1機能試行に限定する。既存PowerPointには接続せず、所有した合成資料だけを扱う。Excelは既存プロセスを終了せず、生成時は所有するグラフの埋込Workbookだけを操作した。

## 実施済みの入口

```text
node poc/src/adapters/reuse/prepare.mjs
powershell.exe -NoLogo -NoProfile -NonInteractive -File poc/src/adapters/reuse/create.ps1 -SpecFile poc/expected/FX03/spec.json -OutputDirectory <new fixture attempt>
powershell.exe -NoLogo -NoProfile -NonInteractive -File poc/src/adapters/reuse/transfer.ps1 -Mode native|rebind -OutputDirectory <new transfer attempt>
node poc/src/adapters/reuse/analyze.mjs <completed transfer attempt>
powershell.exe -NoLogo -NoProfile -NonInteractive -File poc/src/adapters/reuse/images.ps1 -PlanFile <new evaluation>/image-plan.json -ResponseFile <new evaluation>/image-results.json
```

上記は実行済みの固定タスク用コード。既存出力を再利用して上書きしない。新しいrun/attemptを設定し、入力版・前提を確認してから再試行する。PowerShell 5.1の日本語スクリプトはUTF-8 BOM付き。画像パスは絶対パスを使う。設定緩和・新規インストール・外部通信なし。

## 比較候補

- native：元と同じテンプレートの空転用先へ、1枚ずつまたは12枚一括Copy/Paste。意図的に転用先の物理SlideIDを進めており、元IDの一致を対応根拠にしない。名前/元マスタ保持は別途実測する。
- rebind：実操作ログに基づくsource→target対応、元デザインClone、実際の元レイアウトを一意に照合して適用、元のスライド名/背景フラグ保持、内部リンクの意味を保持する再設定を併用。レイアウト適用で再生された空placeholderは、元資料に存在しない空placeholderと証明できる場合だけ削除する。その他の未知追加内容は停止。

全12枚が同一の確認済みsource masterを用いる合成範囲。複数マスタの任意資料へ一般化しない。外部リンクは転用前後の値を検査するだけでクリックしない。UUIDの複製親を自動解決する方式ではない。

## 編集用コピーの案内

利用者が開く前に、次で編集用コピーを作る。後から別名保存を求めない。Ctrl+Sしてよいファイル名と、開かない評価原本を明確にする。

```text
node poc/src/adapters/reuse/prepare-review.mjs source NEW-TAG
node poc/src/adapters/reuse/prepare-review.mjs target NEW-TAG
```

コピー名はsource-editable、single-editable、batch-editable。既存編集を上書きしない。今回の旧reviewコピーへの上書きも保全し、raw評価原本とsource.pptxが不変であることを確認した。single-edited/batch-editedを実物の変更で選択して採取し直し、利用者へ再操作を求めなかった。

## 証跡・評価

`snapshot.ps1`はCOMの取得可能な図形属性/表/グラフ/SmartArt/接続/ノート/動的設定を取得。ActionSettings非対応の図形種は明示し、リンクはOOXML関係も検査する。XMLで入れ子と書式/表結合/パーツ/バイナリ、埋込Workbookの実セルを補完。画像は1920×1080、マスクなし、RGB差8・差画素1%・SSIM0.99の未承認提案値。SSIMは既存8×8輝度/母分散実装を局所コピーしてマスクだけ無効化した。

静止PNGはアニメーション/音声/内部リンクの実再生確認の代用にしない。通常確認回答とCOM自動再開封を分ける。最大1EMUの寸法差、作成IDのメタデータ差はraw記録を保持し、本文・数値・書式へ緩い比較を適用しない。

runは`poc/runs/RUN-PoC04-20261209/PoC04`。旧失敗・代替001・採用候補002を別保存。全生証跡とPPTXはローカル/Git除外、採用判断まで利用者保管、削除は別確認。任意Office版/macOS・PoC05/本番機能は未実施。
