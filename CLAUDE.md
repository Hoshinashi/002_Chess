# 西洋棋

手機網頁西洋棋，有真人對戰（同一台手機面對面）和電腦對戰（新手、專家、大師）。遊戲本體只有 `index.html`，離線功能在 `sw.js`，沒有建置步驟。規則測試：`node --test`。

## 上架資料

- 正式名稱：西洋棋
- 正式網址：https://dawnchess.hoshinashi26.workers.dev/
- Worker 名稱：`dawnchess`（與 `wrangler.jsonc` 的 `name` 相同）
- 儲存庫：`Hoshinashi/002_Chess`（以前叫 `GameTest002`）
- 正式分支：`claude/dazzling-cerf-8sc22y`，推送到這裡就是公開上線
- 舊網址：https://hoshinashi.github.io/002_Chess/ ，由 `index.html` 開頭的程式轉到新網址
- 更新方式：推送到正式分支，由 Cloudflare 的 Workers Builds 部署

## 不要做的事

- 不改 Worker 名稱，也不改儲存庫名稱：網址會失效
- 不關閉 GitHub Pages：舊網址的轉址靠它運作
- 不改存檔名稱 `face-chess-v1`，也不改既有欄位的型別：玩家的存檔會讀不到
- 換圖示或分享圖時，把網址後面的 `?v=` 數字加一

## 離線功能（`sw.js`）

- 有網路時一律拿最新的 `index.html`，斷網或 3 秒沒回應才用存起來的版本，所以改遊戲內容不必動 `sw.js`
- 換圖示、改 manifest 或新增遊戲需要的檔案時：更新 `FILES` 清單（網址要和網頁裡寫的完全相同，含 `?v=`），並把 `VERSION` 加一
- 清單裡只要有一個檔案讀不到，離線功能就會整個裝不起來，部署後要實測斷網重新整理
- 不刪除 `sw.js`：已經裝過的手機會繼續使用舊的

## 推送後網站沒有更新

先到 https://github.com/settings/installations 的 Cloudflare Workers and Pages，確認 Repository access 有勾選 `002_Chess`。
不公開的檔案列在 `.assetsignore`；新增不該公開的檔案時要一起加進去。
