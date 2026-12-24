# W03実行手順（Codex直接担当）

cwd C:/Users/takas/llmPlugin/pptstack。W03-design-001を先に自己レビューし、label-free入力/ID/保存実体と画像能力が成立してから全100へ進む。既存PowerPointへ接続しない。安全な専用PowerPoint操作は利用者から許可済み、実行は環境の権限規則に従う。

1. `node tasks/planning/T01-016/start-W03.mjs`（実施済み。再実行禁止、出力衝突）
2. `node poc/src/core/text-overflow/run-image-reference.mjs smoke` → 保存再開封/PNG/実XML/負例を確認し受入記録。
3. `node poc/src/core/text-overflow/run-image-reference.mjs main` → 同じ100領域を画像実体から解析。
4. `node poc/src/core/text-overflow/evaluate-candidates.mjs` → 3×100とGTを結合しCodexが再計算。未対応を0で隠さない。
5. 修正plan10件を検出実績へ対応付け、実修正/保存再開封/非対象保持/評価器/通常編集資料を実装。実在コマンドと出力を追記してから実行する。

全コマンドstdout/stderr/exit/実行版をrunへ保存。異常時は出力を上書きせず新番号とし、スモーク不合格のままmainへ進まない。
