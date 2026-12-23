# W01 中断後の成果確認003

2026-12-20 Codex。Devinの通常の分割完了報告は未受領。CLIが週間利用枠超過で停止したため、そこで現成果をまとめて確認した。設計002の受入と、W01実装/実験の受入は別である。

## 判定

**W01不合格・未完了。W02へ進めない。** 環境理由はDevin quota、機能不合格は正常対照の描画、未実施/証跡不足はS002抽出・画像能力検査・全スモーク集約等。別モデル/別担当への無断代替なし。

## 実体確認

- smoke-001のS001失敗結果を保全。Get-PngStatsへ渡すregionにnameがなく、null添字例外。保存済みPPTX/PNGがあってもsuccess=falseである。
- smoke-003のS001、smoke-002のS002は生成JSONに保存/再開封成功、各PPTX1枚と1920×1080 PNGが実在する。Codexが保存PPTX ZIP内スライド/shape/全文を直接読み、PNG実寸とhashを確認した。生成宣言だけを合格にしていない。
- **正常PNGの2行が重なって読みにくい。** S001 COM読戻しはSpaceWithin=0（独立期待1.0）、LineRuleWithin=-1、BoundHeight=5.45pt。これは正常対照として受理できない。S002 PNGも多数の行が重なり、予定の通常の収容不能例が成立したと判定できない。
- `inspect.ps1`にRead-Frame関数はあるがRead-Shapeから使われず、S001保存観測のframe=null。WordWrap/AutoSize/Orientation/anchor/余白の検査が成立していない。
- S002 COM/XML、両ケースのimage-capability、Devinのsmoke-result/分割実行結果報告がない。未知/未実施を0やpassへしない。
- Codexが現行verify-smokeを実保存物へ実行し終了5、COM/XML fail、image not_run。S001失敗8、S002失敗5。ただしこれらには抽出器/評価器の問題と証跡欠落を含むので、13件の独立した描画機能不良とは説明しない。検査器自体も受入未完了。
- label-free入力のテスト2件は終了0。ただし1件は固定仕様チェックで、100件の精度/実画像欠陥検出/スモーク合格の代用ではない。
- 登録baseline hash不変。停止後にPOWERPNTは0件と確認。追跡された生バイナリ0・除外漏れ0。管理台帳の他121行は開始snapshotと一致。

証跡：`poc/runs/RUN-PoC15-20261219-001/PoC15/quota-stop-002/inspection-001.json`、同`smoke-verification.json`、`tasks/results/T01-016/stop-audit-001.json`。原実験物と現コードの保全索引計63件、bytes/hash再計算不一致0。quota-stop-001にはCodex保全スクリプトの初回API取り違え失敗を残し、002で訂正した。旧失敗時のコード/expected実体をすべて保全できたとの主張はしない。

## 再提出の条件

1. 指定モデルが利用可能になったら新attemptで再開する。まず[runbook-contract.md](runbook-contract.md)に従い、DevinがW01-artifacts-001.json/W01-runbook-001.mdを作り停止。Codexがコピー実行可能な全コマンド・schema・実ファイル・停止/保全条件をレビューする。チェックリスト追加だけで改善済みにしない。
2. 正常S001の行間/段落設定を、設定順序を含む能力確認→保存再開封読戻しで修正する。期待1.0を出力0へ寄せない。画像で2行が可読かを独立に確認。
3. frame観測を実装し実値を保存。XMLの寸法/フォント抽出と実PPTXを照合し、抽出器不良と実体不良を分離する。RotatedBounds等の未対応は根拠とともに残す。
4. S002にもCOM/XMLを揃え、予定の収容不能が成立することを確認。画像正常受理/実変異拒否の能力検査を行い、失敗なら代替案と停止点を残す。
5. 新subrunと新WorkFileを使い、原本・今回の全成功/失敗・コード版を保全する。出力衝突時に既存物を削除/上書きしない。ログと元プロセス終了コードを保持する一括実行入口を用意し、個々の照会コマンド往復を減らす。
6. 全2件の実体・値・PNG・正常/負例・所有プロセス終了と全スモーク結果を報告して停止。Codexが完了後にまとめて受け入れるまでW02禁止。
