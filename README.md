# 西洋棋

網址：https://dawnchess.hoshinashi26.workers.dev/

手機上的西洋棋，有兩種模式：

- **真人對戰**：兩個人用同一台手機面對面下
- **電腦對戰**：分新手、專家、大師三種程度，可選黑白方。電腦直接在手機上運算，不需連網

遊戲本體就是 `index.html` 一個檔案（`favicon.ico`、`apple-touch-icon.png`、`icons/` 與 `manifest.webmanifest` 只用於書籤與主畫面圖示），用瀏覽器打開即可，不需安裝，離線也能玩。

- 點選棋子會顯示可走的位置（圓點）與可吃的棋子（圓圈）
- 走完後標示棋子原本的位置（虛線框加淡影）與到達的位置（黃底）
- 可在選單開啟棋盤座標（a–h、1–8），預設關閉；真人對戰時雙方各有一份
- 棋子滑動與吃子特效，附合成音效（可在選單關閉）
- 離線也能玩：連網開啟過一次後，沒有網路也能打開
- 可一路悔棋到開局，也可取消悔棋
- 完整規則：入堡、吃過路兵、升變、將軍、將死與和局
- 棋局自動存在瀏覽器中，重新整理可接續

規則測試：`node --test`

## 上架

推送到 `claude/dazzling-cerf-8sc22y` 分支後，由 Cloudflare Workers 部署。舊網址 https://hoshinashi.github.io/002_Chess/ 會自動轉到新網址，所以 GitHub Pages 要保持開啟。細節見 `CLAUDE.md`。
