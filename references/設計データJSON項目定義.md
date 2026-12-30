# 設計データJSON 項目定義案

作成: 2026-12-28。設計データはJSONを正本とし、MarkdownはJSONから生成する（2026-12-28利用者確認）。本書は、先行スキル（論理設計）と生成側（暫定のAIエージェント生成／将来の正式なファイル編集）の受け渡しに使うJSONの項目定義案である。項目名・型・必須区分は、2026-12-30に確認した分と、残りを案のままで確定し試行で見直すことで確定した。確定済み前提はその旨を書く。

## 1. 全体構造（案）
```json
{
  "schema_version": "0.1",
  "document": {},
  "requirements": {},
  "storyline": {},
  "slides": [],
  "numbers": [],
  "sources": [],
  "open_items": [],
  "approvals": [],
  "hearing": [],
  "history": []
}
```
- `schema_version`: 項目定義の版。生成側は対応する版を明示する。未知の項目は無視して保持し、削除して書き戻さない（2026-12-28利用者確認）。検証スキーマでも未知の項目は許容する（2026-12-30利用者確認）。検証スキーマは `設計データJSON_検証スキーマ.json`。項目追加でも版を上げる（2026-12-28利用者確認）。
- IDは内部的な紐付け専用とし、UUIDを使う。あわせて人が呼べる連番（`seq`）を持たせるが、連番は内部的なデータの紐付けには使わない（2026-12-28利用者確認）。IDはスライド上に表示しない。連番は表示順に合わせて振り直す（2026-12-28利用者確認）。そのため連番は版をまたいだ同一性の保証には使わず、その版の中で人が指し示すためだけに使う。
- 数値と出典はスライド内に埋め込まず、`numbers` と `sources` に台帳として持ち、スライドからはIDで参照する（2026-12-28利用者確認）。

## 2. document（資料全体）
| 項目 | 型 | 必須 | 内容 |
|---|---|---|---|
| id | string (UUID) | ○ | 資料ID。内部紐付け専用 |
| title | string | ○ | 資料タイトル |
| version | integer | ○ | 設計データの版。変更のたびに増やす |
| created_at / updated_at | string (ISO 8601) | ○ | 作成・更新日時 |
| status | enum | ○ | draft（検討中）／approved（承認済み）／generated（生成済み） |
| key_message | string | △ | 資料全体のキーメッセージ。決裁を求める場合などサマリを作成するパターンの場合に持ち、ディスカッション目的では持たない（2026-12-30利用者確認） |

## 3. requirements（B01属性、確定済み項目）
| 項目 | 型 | 必須 | 内容 |
|---|---|---|---|
| purpose | string | ○ | 資料の目的 |
| use_scene | enum | ○ | P01〜P07 |
| use_method | enum | ○ | oral（口頭説明あり）／document_only（資料のみ）／both |
| audience | object | ○ | 対象読者、前提知識 |
| expected_action | string | ○ | 読み手に期待する行動 |
| information_certainty | object | ○ | 情報の確定度。level（high／medium／low）とnote（自由記述）の両方を持つ。証拠が見つかったら段階を更新する（2026-12-30利用者確認） |
| reference_richness | object | ○ | 参考資料の充実度。level（high／medium／low）とnote（自由記述）の両方を持つ。証拠が見つかったら段階を更新する（2026-12-30利用者確認） |
| speaker_notes_level | enum | ○ | B／C／D（内容生成は生成側） |
| confirmation_mode | enum | ○ | A／B／C。標準はB |
| quality_level | enum | ○ | A／B／C。標準はB |

未指定の属性はAI推定で埋めず、必ず利用者に確認する（確定済み）。確認の結論はこのオブジェクトに保存し、質問と回答の経緯はヒアリング結果として別に持つ（2026-12-28利用者確認）。再開時に同じ質問を繰り返さない。

## 4. storyline（C04）
| 項目 | 型 | 必須 | 内容 |
|---|---|---|---|
| types | array | ○ | 型IDの配列。ST01〜ST07／S01〜S18。組み合わせ可 |
| chapters | array | △ | 章構成（章ID、章タイトル、使用する型ID） |
| selection_reason | string | △ | 選択理由（利用シーン、議論の目的、成熟度、スタンス、取り組みの目的、把握情報、到達目標） |

## 5. slides[]（スライドごと）
| 項目 | 型 | 必須 | 内容 |
|---|---|---|---|
| id | string (UUID) | ○ | スライドID。順序が変わっても変えない。内部紐付け専用 |
| order | integer | ○ | 表示順。人が呼ぶ連番と表示順はorder1つにまとめる（2026-12-30利用者確認）。並び替え時はorderを更新し、変更履歴に残す |
| chapter_id | string | △ | 所属する章 |
| kind | enum | ○ | main（本編）／appendix（補足ページ）／alternative（代替案） |
| alternative_of | string | △ | kind=alternative のとき、対象スライドID |
| origin | enum | ○ | generated（AI生成）／manual（手動追加）／copied（複製）。出所は別項目で持つ（2026-12-30利用者確認） |
| copied_from | string | △ | origin=copied のとき、元スライドID |
| key_message_hash | string | ○ | キーメッセージのみのハッシュ値。生成時にスライドの印刷範囲外へUUIDと一緒に貼り、修正ファイルの照合に使う（2026-12-30利用者確認） |
| generated_order | integer | △ | 生成時点の表示順。生成時に資料ID・設計データの版・UUID・ハッシュ2つと一緒に印刷範囲外へ埋め込む（2026-12-30利用者確認） |
| body_hash | string | ○ | ボディのみのハッシュ値。キーメッセージのみ変えた場合とボディのみ変えた場合を切り分ける（2026-12-30利用者確認）。キーメッセージとボディの両方が変わっている場合は、スライドが1枚削除されて1枚追加されたと判断する（2026-12-30利用者確認） |
| purpose | object | ○ | 主目的（SP01〜SP20、必須）。副目的と期待する読み手の状態は必ず質問し、回答として不明・定義しないを許容する（2026-12-30利用者確認） |
| title | string | ○ | 対象・論点を示すタイトル |
| key_message | string | ○ | 主張・結論。タイトルと分けて持つ（確定済み） |
| body | object | ○ | 根拠。structure（順序／比較／分類／問題解決／因果／ピラミッド）と items[]（見出し、内容、タテ・ヨコの位置） |
| number_ids | array | △ | 参照する数値ID |
| fact_hypothesis | array | △ | fact／hypothesis／estimate。スライド全体で1つ以上持つ（2026-12-30利用者確認） |
| notes | array | △ | 注釈 |
| source_ids | array | △ | 参照する出典ID |
| transition | string | △ | 総括・次スライドへの繋ぎ |
| expression | object | ○ | 表現意図と候補名（下記） |
| open_item_ids | array | △ | このスライドに関係する未確定事項ID |

### expression（D01、候補名まで指定は確定済み）
| 項目 | 型 | 必須 | 内容 |
|---|---|---|---|
| purpose | string | ○ | 表現目的（比較、推移、構成、因果など） |
| comparison_axes | array | △ | 見せたい比較軸 |
| emphasis | array | △ | 強調したい数値や差 |
| reader_notice | string | △ | 読み手に気づいてほしいこと |
| avoid | array | △ | 避けたい見せ方 |
| source_required | boolean | ○ | 出典の要否 |
| candidate | object | ○ | 種別（diagram／graph／table）と候補名。語彙は既存36種類・型44〜48・50種・名前40を全部並べ、ユースケース検証で実際に使うものから定義する（2026-12-28利用者確認） |
| final_expression_note | string | △ | Marp確認時に示した最終表現の注記 |

## 6. numbers[]（数値台帳、2026-12-28利用者確認）
| 項目 | 型 | 必須 | 内容 |
|---|---|---|---|
| id | string (UUID) | ○ | 数値ID。内部紐付け専用 |
| seq | integer | ○ | 人が呼ぶための連番。紐付けには使わない |
| label | string | ○ | 項目名 |
| value | number／null | ○ | 値。未確定は null とし、生成側が作らない |
| unit | string | △ | 単位 |
| as_of | string | △ | 時点 |
| source_id | string | △ | 出典ID |
| denominator | string | △ | 母数・前提 |
| formula | string | △ | 推定・計算の場合の式と前提。推定の数値は必須（2026-12-30利用者確認）。ただし推定や目指したい数値では根拠が無い場合もあり、その旨を書く。出典が無い場合も許容する（2026-12-30利用者確認） |
| certainty | enum | ○ | confirmed／estimate／unconfirmed |

## 7. sources[]（出典）
| 項目 | 型 | 必須 | 内容 |
|---|---|---|---|
| id | string (UUID) | ○ | 出典ID。内部紐付け専用 |
| seq | integer | ○ | 人が呼ぶための連番。紐付けには使わない |
| title | string | ○ | 資料名 |
| locator | string | △ | URL、ファイル名、ページなど |
| accessed_at | string | △ | 確認日 |

## 8. open_items[]（未確定情報・確認事項）
| 項目 | 型 | 必須 | 内容 |
|---|---|---|---|
| id | string (UUID) | ○ | 未確定事項ID。内部紐付け専用 |
| seq | integer | ○ | 人が呼ぶための連番。紐付けには使わない |
| content | string | ○ | 内容 |
| related_slide_ids | array | △ | 関係するスライド |
| status | enum | ○ | open／resolved |

未確定は要確認として明示し、生成側が事実として書かない（確定済み方針）。

## 9. approvals[]（承認記録、確定済み方針）
| 項目 | 型 | 必須 | 内容 |
|---|---|---|---|
| approved_at | string | ○ | 承認時点 |
| mode | enum | ○ | 確認モードA／B／C |
| scope | enum | ○ | 承認した範囲。全体構成／キーメッセージ／ボディ設計の選択肢（2026-12-30利用者確認） |
| document_version | integer | ○ | 承認時点の設計データ版 |

## 10. hearing[]（ヒアリング結果、requirementsとは別に同じJSON内に持つことは2026-12-28利用者確認。項目は案）
| 項目 | 型 | 必須 | 内容 |
|---|---|---|---|
| id | string (UUID) | ○ | ヒアリング項目ID。内部紐付け専用 |
| seq | integer | ○ | 人が呼ぶための連番。紐付けには使わない |
| asked_at | string | ○ | 質問日時 |
| question | string | ○ | 質問内容 |
| options | array | △ | 提示した選択肢 |
| answer | string | ○ | 回答（選択肢またはテキスト入力） |
| reflected_to | string | △ | 反映先（requirementsの項目名、スライドIDなど） |

## 11. history[]（変更履歴、案）
| 項目 | 型 | 必須 | 内容 |
|---|---|---|---|
| changed_at | string | ○ | 変更日時 |
| version | integer | ○ | 変更後の版 |
| summary | string | ○ | 変更概要。承認後の自動変更もここに残し、完了後にまとめて報告する |

## 12. 例（UC02の投資回収スライド、数値は当時の仮データ）
```json
{
  "id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
  "order": 5,
  "origin": "generated",
  "key_message_hash": "（キーメッセージのハッシュ値）",
  "body_hash": "（ボディのハッシュ値）",
  "kind": "main",
  "purpose": {
    "primary": "SP11",
    "expected_reader_state": "B案とC案の投資回収の差を理解し、方針を判断できる"
  },
  "title": "投資回収時期の比較",
  "key_message": "B案は3年目に投資を回収できるが、C案は5年以内に回収できない",
  "body": {
    "structure": "比較",
    "items": [
      {"heading": "B案（製品導入）", "content": "初期費用800万円、年間改善効果650万円、運用費300万円"},
      {"heading": "C案（クラウド）", "content": "初期費用200万円、年間改善効果600万円、運用費600万円"}
    ]
  },
  "number_ids": ["1b9d6bcd-bbfd-4b2d-9b5d-ab8dfbbd4bed", "6ec0bd7f-11c0-43da-975e-2a8ad9ebae0b"],
  "expression": {
    "purpose": "時系列の変化と複数対象の比較、損益分岐の明示",
    "comparison_axes": ["累計費用対効果", "投資回収時期"],
    "emphasis": ["B案の回収時期", "C案が回収できないこと"],
    "reader_notice": "初期費用の安さと回収可能性は別であること",
    "avoid": ["初期費用だけの比較"],
    "source_required": true,
    "candidate": {"kind": "graph", "name": "複数系列の折れ線グラフ"},
    "final_expression_note": "累計費用対効果の推移を折れ線で示し、ゼロとの交点を強調する"
  }
}
```

## 13. 未確定・要判断
- スライド特定のための埋め込み方法（印刷範囲外の図形、カスタムXML、代替テキストなど）と、ハッシュの計算方法（正規化、数値参照の扱い）
