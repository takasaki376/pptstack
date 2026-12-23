# W01 Codex再検証・受入004

2026-12-20。利用者の明示指示によりT01-016残作業の担当をCodexへ変更。技術/要件/閾値の承認は変更しない。旧attempt/run/失敗コードはinput-snapshot-002と新run input/へ保全。

## 結果

生成・保存・再開封・文字/形状/COM/XML・PNG・所有プロセス終了の最小スモークを**2/2受入**。これによりW02の入力生成へ進める。画像候補System.Drawing方式は**不合格**であり、W03正式画像評価前の代替実証は必須として残す。親タスクDONEではない。

- run：poc/runs/RUN-PoC15-20261220-001/PoC15/trials/004/。Office生成/COM観測は同002からhash・入力一致と生成/COM観測コード不変を確認して再利用、XMLと画像検査は004で再実行。再利用を新規Office操作と偽らない。
- 原因/修正：LineRuleを先に、SpaceWithinを後に設定。書式設定後にAutoSize=0と元の矩形を再設定。frame観測を実装。保存XMLのフォント既定値をmaster/presentationの出所付きで解決し、行間省略は出所を確認してfont metricsと区別。0行間を正常へ読み替えない。
- 直接確認：S001 PNGが可読2行、S002は予定の枠内収容不能。全文・18pt・指定frame/余白/方向/折返しとSpaceWithin=1.0/LineRuleWithin=-1が保存後一致。全画像実寸1920×1080、PPTX/COM/XML/PNGの実体hash一致。Node親がPowerShell終了後のPID0を確認し、生観測を上書きせず別process-final.jsonへ保存。
- W01-acceptance-001/audit.json：正常一式の受理、実COM欠落、誤WordWrap観測、保存PPTXの実文字欠落、別ケースPNGの実bytesへの交換の4異常を、各想定理由で拒否。5/5。画像欠陥検出精度や本100件の評価とは別。
- System.Drawing画像候補：正常ink recall=0.4865、事前閾値0.5で正常受理できずunsupported_at_smoke。blankは0、bottom変異は元画像とink不変で有効欠落プローブになっていない。これらを画像候補の負例成功と主張しない。閾値緩和なし。W02/W03で独立したPowerPoint参照描画と小文字実欠落を設計/実証する。

## 証跡と保全

trial001はsandbox内実行ポリシー権限失敗、002はindexed PNG変異失敗、003はRectangle引数変換失敗、004で画像能力実験とcore検査を完了。すべて新trialに保全。通常環境の権限で実行しExecutionPolicy変更/Bypassなし。旧baseline不変、既存利用者PowerPointへ接続/一括終了なし。

W01手順書と実在入口はW01-runbook-001.md、run-smoke.mjs。根拠となるAPI：https://learn.microsoft.com/en-us/office/vba/api/powerpoint.paragraphformat.spacewithin 。保存XMLの省略要素・実COM値・画像を合わせ、単に終了0や固定値チェックだけで判定していない。

## 次のゲート

W02は全100の独立入力/意図/対応と11特徴の欠陥・正常対、特有APIの最小試作を先に固定。人が実描画で正解を付けるまでは3候補の正式精度評価を始めない。利用者には1資料複数スライド・事前編集コピー・具体的操作と保存名を用意する。
