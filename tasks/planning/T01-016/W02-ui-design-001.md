# W02 通常表示画面の取得設計

Codex直接実行。全25枚の書出しPNGを先に確認し、PowerPointの通常表示は別採取する。PrintWindowは所有HWNDだけ、既存POWERPNT0を開始条件とする。原sourceをread-only/WithWindow=trueで開き、DocumentWindow.ViewType=9(ppViewNormal)、View.GotoSlide(Index)で遷移。HWNDのPIDが今回生成PIDと一致しなければ停止する。表示サイズはGetWindowRectのpixel、PNGもその実寸。PrintWindow flags0はwindow全体を取得。Desktop全体や他ウィンドウは取得しない。

先に1枚をui-smoke-001で実行し、資料名/正常表示/スライド番号/本文を目視確認。黒画面・ロック・別ページ・表示失敗なら画像を無効のまま保全し、人手必要分を依頼。成功時のみ別ui-001へ全25枚を取得、全画像を確認。保存PPTXを変更せず前後hash照合。利用者の通常操作/100正解付けは代替しない。

根拠：[PrintWindow](https://learn.microsoft.com/en-us/windows/win32/api/winuser/nf-winuser-printwindow)、[GetWindowRect](https://learn.microsoft.com/en-us/windows/win32/api/winuser/nf-winuser-getwindowrect)、[View.GotoSlide](https://learn.microsoft.com/en-us/office/vba/api/powerpoint.view.gotoslide)、[PpViewType](https://learn.microsoft.com/en-us/office/vba/api/powerpoint.ppviewtype)。値/単位/所有判定を実装と照合済み。画面成功をAPI戻り値だけで判断しない。
