#!/usr/bin/env python3
"""手冊產生器：一份內容 → 網頁（每篇一頁）＋ PDF（全本＋每篇一份；每篇從單數頁開始）。
用法：python3 guide/src/build.py volunteer_zh            # 網頁＋PDF
      python3 guide/src/build.py volunteer_zh --no-pdf   # 只產生網頁
      python3 guide/src/build.py admin_zh               # 管理手冊（網頁＋PDF）
      --out /某個資料夾：輸出到別的資料夾（裡面要有 img/）；MANUAL["web"]=False 只出 PDF
PDF 需要 playwright（Chromium）和 pypdf。產生的檔案放在 guide/。
"""
import sys, os, re, importlib, asyncio, html, tempfile, shutil

SRC = os.path.dirname(os.path.abspath(__file__))
GUIDE = os.path.dirname(SRC)
OUT = GUIDE                  # 輸出的資料夾（--out 可以改；裡面要有 img/）
sys.path.insert(0, SRC)

CSS = open(os.path.join(SRC, "base.css"), encoding="utf-8").read()
LOGO = open(os.path.join(SRC, "logo.txt")).read().strip()

EXTRA_CSS = """
.secnav{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 4px}
.secnav a{display:inline-block;border:1.5px solid #d8d1c6;background:#fff;border-radius:999px;padding:5px 12px;color:#2a2520;text-decoration:none;font-size:.92rem}
.secnav a[aria-current]{background:#356D82;border-color:#356D82;color:#fff;font-weight:700}
.cover .sec{display:inline-block;margin-top:4px;background:#356D82;color:#fff;border-radius:6px;padding:1px 10px;font-weight:700;font-size:1rem}
.next{display:flex;justify-content:space-between;gap:10px;margin-top:22px;flex-wrap:wrap}
.next a{color:#356D82;font-weight:700;text-decoration:none}
.full .shot img{width:100%}
"""

PRINT_CSS = """
/* 印 PDF：跟最早那版一樣用網頁的版面（文字在左、截圖在右），不加框；步驟可以跨頁，不留大塊空白 */
@page{size:Letter;margin:0.55in 0.6in 0.7in}
html,body{background:#fff}
body{font-size:19px;line-height:1.6}
.wrap{max-width:none;padding:0}
.topbar,.go,.secnav,.next{display:none!important}
.wrap>.cover{display:none}
h2{font-size:1.3rem;margin:16px 0 8px;break-after:avoid}
.step{border:none;padding:0;margin:6px 0 12px;background:none;gap:18px}
.step h3{break-after:avoid}
.shot,.shots{width:185px}
.shot img{max-height:4.4in;object-fit:contain;object-position:top}
.full.mid .shot{max-width:440px}
.box,table.roles,.shot{break-inside:avoid}
.foot{display:none}
.seccover{break-after:page;text-align:center;padding-top:1in}
.seccover img{height:64px}
.seccover .mt{margin-top:22px;color:#6b6158;font-size:13pt;letter-spacing:.1em}
.seccover h1{font-size:30pt;color:#356D82;margin:8px 0 10px}
.seccover .sd{color:#6b6158;font-size:12pt;max-width:5in;margin:0 auto}
.seccover .stoc{text-align:left;max-width:4.2in;margin:0.6in auto 0;font-size:12.5pt;line-height:1.9;padding-left:0;list-style:none}
.seccover .sn{margin-top:0.7in;color:#8a8178;font-size:10pt}
p.note{color:#6b6158}
"""

def L(M, zh, en):
    """介面文字：英文手冊用英文"""
    return en if M["lang"] == "en" else zh

def page(M, S, sections, mode="web"):
    """一篇的 HTML。mode=web：網頁；print：印 PDF 用"""
    nav = "".join(f'<a href="{x.get("href", x["file"])}"{" aria-current=page" if x is S else ""}>{html.escape(x["short"])}</a>' for x in sections)
    i = sections.index(S)
    prev_ = sections[i-1] if i else None
    next_ = sections[i+1] if i+1 < len(sections) else None
    nxt = '<div class="next">' + (f'<a href="{prev_.get("href", prev_["file"])}">← {html.escape(prev_["name"])}</a>' if prev_ else "<span></span>") + \
          (f'<a href="{next_.get("href", next_["file"])}">{html.escape(next_["name"])} →</a>' if next_ else "") + "</div>"
    pdf_one = f'{M["slug"]}-{S["id"]}.pdf'
    top = f'''<nav class="topbar"><a class="home" href="{M["back"][0]}">{M["back"][1]}</a><span class="sp"></span>
{f'<a href="{M["other_lang"][0]}" lang="en">{M["other_lang"][1]}</a>' if M["other_lang"][0] else ""}
<a href="{pdf_one}" download="{M["pdf_name"]}_{S["short"]}.pdf">{L(M, "這一篇 PDF", "This section (PDF)")}</a>
<a href="{M["slug"]}.pdf" download="{M["pdf_name"]}.pdf">{L(M, "全本 PDF", "Full guide (PDF)")}</a></nav>
<nav class="secnav" aria-label="{L(M, "各篇", "Sections")}">{nav}</nav>''' if mode == "web" else ""
    title = f'{M["title"]}・{S["name"]}'
    secs = [re.sub(r"<[^>]+>", "", h) for h in re.findall(r"<h2>(.*?)</h2>", S["body"])]
    seccover = f'''<div class="seccover"><img src="{LOGO}" alt=""><div class="mt">{html.escape(M["title"])}</div><h1>{html.escape(S["name"])}</h1>
<div class="sd">{html.escape(S["desc"])}</div><ol class="stoc">{"".join(f"<li>{html.escape(x)}</li>" for x in secs)}</ol>
<div class="sn">{L(M, "這一篇可以單獨拆開來印。", "This section can be printed on its own.") if len(sections) > 1 else ""}{"<br>" + L(M, "手冊裡的截圖都是示範資料，人名、電話、地址都是虛構的。", "All screenshots use sample data; names, phone numbers and addresses are made up.") if M.get("shots", True) else ""}</div></div>''' if mode == "print" else ""
    body = f'''<div class="wrap">{top}{seccover}
<div class="cover"><img class="logo" src="{LOGO}" alt="{L(M, "紐約花蓮慈惠堂", "New York Hua Lian Tsu Hui Temple")}">
<div class="t"><h1>{html.escape(M["title"])}</h1><div class="sec">{html.escape(S["name"])}</div><div class="sub">{html.escape(S["desc"])}</div></div></div>
{S["body"]}
{nxt if mode=="web" else ""}
<div class="foot">{html.escape(M["footer"])}{L(M, "・" + M["updated"] + "更新", " · Updated " + M["updated"])}</div></div>'''
    css = CSS + EXTRA_CSS + (PRINT_CSS if mode == "print" else "")
    robots = '<meta name="robots" content="noindex">'
    if mode == "web":   # 分頁小圖示；信眾手冊另加分享預覽（後台手冊不加）
        robots += '<link rel="icon" type="image/png" sizes="32x32" href="/img/icon-32.png"><link rel="apple-touch-icon" href="/img/icon-180.png">'
        if M["slug"].startswith("guide-"):
            d = html.escape(S["desc"])
            robots += ('<meta property="og:type" content="website"><meta property="og:site_name" content="紐約花蓮慈惠堂 New York Hua Lian Tsu Hui Temple">'
                       f'<meta property="og:title" content="{html.escape(title)}"><meta property="og:description" content="{d}">'
                       '<meta property="og:image" content="https://register.nytht.org/img/og-share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'
                       '<meta name="twitter:card" content="summary_large_image">')
    return f'''<!DOCTYPE html>
<html lang="{M["lang"]}"><head><meta charset="utf-8">{'<base href="/guide/">' if mode == "web" else ""}<title>{html.escape(title)}</title><meta name="viewport" content="width=device-width,initial-scale=1">{robots}<style>{css}</style></head>
<body>{body}</body></html>'''

def cover_page(M, sections):
    rows = "".join(f'<li><b>{html.escape(s["name"])}</b><br><small>{html.escape(s["desc"])}</small></li>' for s in sections)
    css = CSS + EXTRA_CSS + PRINT_CSS + """
.bigcover{text-align:center;padding-top:1.2in}
.bigcover img{height:90px}
.bigcover h1{font-size:28pt;color:#356D82;margin:28px 0 6px}
.bigcover .sub{font-size:13pt;color:#6b6158}
.toc{max-width:5.2in;margin:0.7in auto 0;text-align:left}
.toc h2{border:none;padding:0;margin:0 0 8px}
.toc ol{padding-left:1.4em;margin:0}.toc li{margin:0 0 12px;font-size:12.5pt}
.bigcover .upd{margin-top:0.6in;color:#6b6158;font-size:10pt}"""
    return f'''<!DOCTYPE html><html lang="{M["lang"]}"><head><meta charset="utf-8"><style>{css}</style></head><body>
<div class="bigcover"><img src="{LOGO}" alt=""><h1>{html.escape(M["title"])}</h1><div class="sub">{html.escape(M["cover_sub"])}</div>
<div class="toc"><h2>{L(M, "目錄", "Contents")}</h2><ol>{rows}</ol><p><small>{L(M, "每一篇都從單數頁開始，可以單獨拆開來印。", "Each section starts on a right-hand (odd) page and can be printed on its own.")}</small></p></div>
<div class="upd">{L(M, "紐約花蓮慈惠堂・", "New York Hua Lian Tsu Hui Temple · ")}{M["updated"]}</div></div></body></html>'''

BLANK = '<!DOCTYPE html><html><head><meta charset="utf-8"><style>@page{size:Letter;margin:0}body{margin:0;height:100vh;display:flex;align-items:center;justify-content:center;font-family:"Noto Sans CJK TC",sans-serif;color:#aaa;font-size:11pt}</style></head><body>（本頁空白）</body></html>'

def footer_tpl(M, S):
    name = html.escape(S["name"]) if S else ""
    return f'''<div style="width:100%;font-size:8.5pt;color:#888;padding:0 0.6in;display:flex;justify-content:space-between;font-family:'Noto Sans CJK TC','PingFang TC',sans-serif">
<span>{html.escape(M["footer"])}{L(M, "・", " · ") + name if name else ""}</span><span>{L(M, "第 <span class=pageNumber></span> 頁", "Page <span class=pageNumber></span>") if S else ""}</span></div>'''

PIMG = None
def print_images(htmltext):
    """印 PDF 用：把 img/xxx 換成縮小的 JPEG（PDF 檔小很多）"""
    from PIL import Image
    global PIMG
    PIMG = os.path.join(OUT, ".print-img"); os.makedirs(PIMG, exist_ok=True)
    def sub(m):
        name = m.group(1)
        if name.endswith(".svg"): return m.group(0)
        out = os.path.join(PIMG, os.path.splitext(name)[0] + ".jpg")
        if not os.path.exists(out):
            im = Image.open(os.path.join(OUT, "img", name)).convert("RGB")
            if im.width > 600: im = im.resize((600, int(im.height * 600 / im.width)), Image.LANCZOS)
            im.save(out, "JPEG", quality=80, optimize=True)
        return f'src=".print-img/{os.path.basename(out)}"'
    return re.sub(r'src="img/([^"]+)"', sub, htmltext)

async def make_pdfs(M, sections, tmp):
    from playwright.async_api import async_playwright
    from pypdf import PdfReader, PdfWriter
    out = {}
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page()
        async def render(htmltext, path, S):
            f = os.path.join(OUT, f".print-{os.getpid()}.html")      # 放在輸出資料夾裡，img/ 相對路徑才找得到
            open(f, "w", encoding="utf-8").write(print_images(htmltext))
            await pg.goto("file://" + f); await pg.wait_for_load_state("networkidle")
            await pg.pdf(path=path, format="Letter", print_background=True, display_header_footer=True,
                         header_template="<span></span>", footer_template=footer_tpl(M, S),
                         margin={"top": "0.55in", "bottom": "0.7in", "left": "0.6in", "right": "0.6in"})
            os.remove(f)
        for S in sections:
            path = os.path.join(tmp, S["id"] + ".pdf")
            await render(page(M, S, sections, "print"), path, S); out[S["id"]] = path
        await render(cover_page(M, sections), os.path.join(tmp, "cover.pdf"), None)
        f = os.path.join(tmp, "blank.html"); open(f, "w", encoding="utf-8").write(BLANK.replace("（本頁空白）", L(M, "（本頁空白）", "(This page is intentionally blank)")))
        await pg.goto("file://" + f); await pg.pdf(path=os.path.join(tmp, "blank.pdf"), format="Letter", print_background=True)
        await b.close()
    blank = PdfReader(os.path.join(tmp, "blank.pdf")).pages[0]
    def padded(path):
        r = PdfReader(path); pages = list(r.pages)
        if len(pages) % 2: pages.append(blank)         # 補成雙數頁，下一篇才會從單數頁開始
        return pages
    # 每一篇單獨的 PDF（也補成雙數頁，方便雙面印）
    for S in sections:
        w = PdfWriter(); [w.add_page(x) for x in padded(out[S["id"]])]
        name = f'{M["slug"]}-{S["id"]}.pdf'
        w.write(os.path.join(OUT, name))
    # 全本：封面（含目錄）→ 各篇
    w = PdfWriter()
    for x in padded(os.path.join(tmp, "cover.pdf")): w.add_page(x)
    for S in sections:
        for x in padded(out[S["id"]]): w.add_page(x)
    w.write(os.path.join(OUT, M["slug"] + ".pdf"))
    return {S["id"]: len(PdfReader(out[S["id"]]).pages) for S in sections}

def main():
    global OUT
    if "--out" in sys.argv: OUT = os.path.abspath(sys.argv[sys.argv.index("--out") + 1]); sys.path.insert(0, OUT)
    mod = importlib.import_module(sys.argv[1])
    M, sections = mod.MANUAL, mod.SECTIONS
    if M.get("web", True):
        for S in sections:
            open(os.path.join(OUT, S["file"] + ".html"), "w", encoding="utf-8").write(page(M, S, sections))
        print("網頁：", ", ".join(S["file"] + ".html" for S in sections))
    if "--no-pdf" not in sys.argv:
        tmp = tempfile.mkdtemp()
        try: n = asyncio.run(make_pdfs(M, sections, tmp))
        finally:
            shutil.rmtree(tmp)
            if PIMG: shutil.rmtree(PIMG, ignore_errors=True)
        print("PDF 頁數（補空白頁前）：", n)

if __name__ == "__main__":
    main()
