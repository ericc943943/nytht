# 手冊原始檔

- build.py：產生網頁和 PDF（python3 guide/src/build.py volunteer_zh）
- volunteer_zh.py：義工手冊中文內容
- base.css、logo.txt：樣式和 logo
- mkdemo.py、shots.py：截圖用（示範後端加範例資料，用 Playwright 截圖；路徑要依環境調整）
- shots_admin.py：管理手冊的截圖腳本。管理手冊（只出 PDF）的內容 admin_zh.py 不放在這個公開的 repo，存在 Claude 專案「慈惠堂網站開發」的文件裡；產生方式：python3 guide/src/build.py admin_zh --out <資料夾>（資料夾裡放 admin_zh.py 和 img/）
- guide_zh.py：信眾手冊中文（/guide、/guide/lamp…；PDF guide-zh.pdf、guide-zh-*.pdf）；截圖 shots_guide.py（gz_*.webp，報名頁示範用 mkindex.py 產生）
