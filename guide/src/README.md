# 手冊原始檔

- build.py：產生網頁和 PDF（python3 guide/src/build.py volunteer_zh）
- volunteer_zh.py：義工手冊中文內容
- base.css、logo.txt：樣式和 logo
- mkdemo.py、shots.py：截圖用（示範後端加範例資料，用 Playwright 截圖；路徑要依環境調整）
- admin_zh.py：管理手冊的內容（網頁 /guide/admin-manual ＋ PDF）。網頁不被搜尋引擎收錄，連結只在後台「設定」裡、義工以外才看得到。產生：python3 guide/src/build.py admin_zh
- shots_admin.py：管理手冊的截圖腳本
- guide_zh.py：信眾手冊中文（/guide、/guide/lamp…；PDF guide-zh.pdf、guide-zh-*.pdf）；截圖 shots_guide.py（gz_*.webp，報名頁示範用 mkindex.py 產生）
