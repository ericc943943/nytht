# 手冊原始檔

- build.py：產生網頁和 PDF（python3 guide/src/build.py volunteer_zh）
- volunteer_zh.py：義工手冊中文內容
- base.css、logo.txt：樣式和 logo
- mkdemo.py、shots.py：截圖用（示範後端加範例資料，用 Playwright 截圖；路徑要依環境調整）
- admin_zh.py：管理手冊的內容（網頁 /guide/admin-manual ＋ PDF）。網頁不被搜尋引擎收錄，連結只在後台「設定」裡、義工以外才看得到。產生：python3 guide/src/build.py admin_zh
- shots_admin.py：管理手冊的截圖腳本
- guide_zh.py：信眾手冊中文（/guide、/guide/lamp…；PDF guide-zh.pdf、guide-zh-*.pdf）；截圖 shots_guide.py（gz_*.webp，報名頁示範用 mkindex.py 產生）

## 2026/12/7 起的截圖（新介面：報名｜名冊｜帳務｜紀錄｜設定）
在一個工作資料夾（有 node_modules/lunar-javascript）：
1. `python3 guide/src/mkdemo.py` 產生 demo-manual.js，再把 admin.html 的 `<script src="demo-backend.js">` 換成內嵌 demo-manual.js 和 jsqr.min.js、apiUrl/submitUrl 清空，存成 admin-demo.html。
2. `python3 shots_v.py zh`、`python3 shots_v.py en`：義工手冊（vz_、ve_）。
3. `python3 shots_a.py`：管理手冊（va_）。報名項目設定的截圖（va_set_*）還是舊的，介面沒變就不用重拍。
4. 轉 webp：手機截圖寬 696、名冊 900。
舊的 shots.py、shots_admin.py 留著參考，不再更新。
