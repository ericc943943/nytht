# 義工手冊截圖（2026/12/7 新介面：報名｜名冊｜帳務｜紀錄｜設定、交給誰、生日一行）
# 用法：在工作資料夾（有 node_modules/lunar-javascript、admin-demo.html）執行
#   python3 shots_v.py zh   → out_zh/*.png
#   python3 shots_v.py en   → out_en/*.png
# admin-demo.html：admin.html 內嵌 mkdemo.py 產生的 demo-manual.js 和 jsqr.min.js
import asyncio, os, sys
from playwright.async_api import async_playwright
LANG = sys.argv[1] if len(sys.argv) > 1 else "zh"
EN = LANG == "en"
LUNAR = open('node_modules/lunar-javascript/lunar.js').read()
OUT = f'out_{LANG}'; os.makedirs(OUT, exist_ok=True)
URL = "file://" + os.path.abspath("admin-demo.html")
T = lambda zh, en: en if EN else zh

async def newpage(p, clock=None, w=380):
    b = await p.chromium.launch(); ctx = await b.new_context(viewport={'width': w, 'height': 2600}, device_scale_factor=2)
    pg = await ctx.new_page()
    if clock: await pg.clock.install(time=clock)
    await pg.route("**/lunar.js", lambda r: r.fulfill(body=LUNAR, content_type="application/javascript"))
    pg.on("pageerror", lambda e: print("PAGEERR", e))
    pg.on("dialog", lambda d: asyncio.ensure_future(d.accept()))
    await pg.goto(URL); await pg.wait_for_timeout(300)
    if EN: await pg.evaluate("localStorage.setItem('tsuhui-admin-lang','en')")
    return b, pg

async def login(pg, who, pin, shots=False):
    await pg.goto(URL); await pg.wait_for_timeout(900)
    if await pg.locator("#logoutBtn").is_visible(): await pg.click("#logoutBtn"); await pg.wait_for_timeout(500)
    if shots:
        a = await pg.locator("#loginView").bounding_box(); z = await pg.locator("#whoList").bounding_box()
        await pg.screenshot(path=f"{OUT}/login.png", clip={'x': a['x'], 'y': a['y'], 'width': a['width'], 'height': z['y'] + z['height'] - a['y'] + 16})
    await pg.click(f"#whoList button:has-text('{who}')"); await pg.wait_for_timeout(200)
    await pg.fill("#pw", pin)
    if shots:
        a = await pg.locator("#loginView").bounding_box(); z = await pg.locator("#loginBtn").bounding_box()
        await pg.screenshot(path=f"{OUT}/pin.png", clip={'x': a['x'], 'y': a['y'], 'width': a['width'], 'height': z['y'] + z['height'] - a['y'] + 16})
    await pg.click("#loginBtn"); await pg.wait_for_timeout(1000)
    em = pg.locator("input[placeholder='name@example.com']:visible")
    if await em.count():
        await em.fill("demo@example.com"); await pg.locator("#mailStep button.primary:visible, #mailStep button:visible").first.click(); await pg.wait_for_timeout(1000)

async def search(pg, q):
    await pg.fill("#q", q); await pg.wait_for_timeout(350)
first = lambda pg: pg.locator("article.card").first
async def cshot(pg, name):
    c = first(pg); await c.scroll_into_view_if_needed(); await c.screenshot(path=f"{OUT}/{name}.png")
async def part(pg, sel, name, top_pad=10):
    c = first(pg); cb = await c.bounding_box(); e = await c.locator(sel).first.bounding_box()
    await pg.screenshot(path=f"{OUT}/{name}.png", clip={'x': cb['x'], 'y': e['y'] - top_pad, 'width': cb['width'], 'height': cb['y'] + cb['height'] - e['y'] + top_pad})
async def conf(pg, name):
    await first(pg).locator(".confirm").screenshot(path=f"{OUT}/{name}.png")
async def el(pg, sel, name):
    l = pg.locator(sel).first; await l.scroll_into_view_if_needed(); await l.screenshot(path=f"{OUT}/{name}.png")
async def sheet(pg, name, maxh=1100):
    bb = await pg.locator("#sheet").bounding_box()
    await pg.screenshot(path=f"{OUT}/{name}.png", clip={'x': bb['x'], 'y': bb['y'], 'width': bb['width'], 'height': min(bb['height'], maxh)})
async def pay(pg, check=None, amt=None):
    c = first(pg); await c.locator("[data-ask=pay]").click(); await pg.wait_for_timeout(200)
    if amt: await pg.fill("#payAmt", str(amt))
    if check:
        await c.locator("[data-pm=check]").click(); await pg.wait_for_timeout(200)
        await pg.fill("#ckName", check[0]); await pg.fill("#ckNo", check[1]); await pg.fill("#ckAmt", str(check[2])); await pg.locator("#ckAmt").press("Tab"); await pg.wait_for_timeout(300)
    await c.locator("[data-do=pay]").click(); await pg.wait_for_timeout(500)

async def main():
  async with async_playwright() as p:
    b, pg = await newpage(p)
    await login(pg, "王師姐", "1234", True)
    await pg.locator("header.top").screenshot(path=f"{OUT}/header.png")
    await pg.click("#tabs button[data-tab='all']")
    box = await pg.locator("#tabs").bounding_box(); box2 = await pg.locator("#count").bounding_box()
    await pg.screenshot(path=f"{OUT}/bar.png", clip={'x': 0, 'y': box['y'] - 6, 'width': 380, 'height': box2['y'] + box2['height'] - box['y'] + 12})
    # 點燈：未繳費卡片
    await search(pg, "黃志明"); await cshot(pg, "card_unpaid")
    # 卡片下面的「更多」
    mo = first(pg).locator(".more summary")
    if await mo.count(): await mo.click(); await pg.wait_for_timeout(200); await part(pg, ".foot", "card_more"); await mo.click()
    # 收現金（部分）
    await first(pg).locator("[data-ask=pay]").click(); await pg.wait_for_timeout(200)
    await part(pg, ".foot", "pay_cash")
    await pg.fill("#payAmt", "100"); await first(pg).locator("[data-do=pay]").click(); await pg.wait_for_timeout(500)
    await part(pg, ".foot", "partial")
    # 再收款：支票，不夠付 → 夠付
    await first(pg).locator("[data-ask=pay]").click(); await pg.wait_for_timeout(200)
    await first(pg).locator("[data-pm=check]").click(); await pg.wait_for_timeout(200)
    await pg.fill("#ckName", "HUANG ZHI MING"); await pg.fill("#ckNo", "221"); await pg.fill("#ckAmt", "200"); await pg.locator("#ckAmt").press("Tab"); await pg.wait_for_timeout(300)
    await conf(pg, "pay_check_short")
    await pg.fill("#ckAmt", "500"); await pg.locator("#ckAmt").press("Tab"); await pg.wait_for_timeout(300); await pg.evaluate("document.activeElement.blur()")
    await conf(pg, "pay_check")
    await first(pg).locator("[data-do=pay]").click(); await pg.wait_for_timeout(500)
    await part(pg, ".foot", "paid")
    # 黃美華：剛才的支票（建議）、另一張支票有餘額 → 用途
    await search(pg, "黃美華")
    await first(pg).locator("[data-ask=pay]").click(); await pg.wait_for_timeout(200)
    await first(pg).locator("[data-pm=check]").click(); await pg.wait_for_timeout(300)
    await pg.evaluate("document.activeElement.blur()"); await conf(pg, "sugg")
    await pg.fill("#ckName", "HUANG MEI HUA"); await pg.fill("#ckNo", "1188"); await pg.fill("#ckAmt", "300"); await pg.locator("#ckAmt").press("Tab"); await pg.wait_for_timeout(300)
    if await pg.locator("#ckDone").count():
        await pg.check("#ckDone"); await pg.wait_for_timeout(300)
        await pg.fill("#ckExtra", T("香油錢", "Donation")); await pg.locator("#ckExtra").press("Tab"); await pg.wait_for_timeout(200)
    await conf(pg, "extra")
    await first(pg).locator("[data-do=pay]").click(); await pg.wait_for_timeout(500)
    # 核對碼：陳惠君用張雅婷的支票餘額
    await search(pg, "陳惠君")
    await first(pg).locator("[data-ask=pay]").click(); await pg.wait_for_timeout(200)
    await first(pg).locator("[data-pm=check]").click(); await pg.wait_for_timeout(200)
    await pg.fill("#payAmt", "120")
    await pg.fill("#ckName", "CHANG YA TING"); await pg.fill("#ckNo", "1052"); await pg.locator("#ckNo").press("Tab"); await pg.wait_for_timeout(500)
    if await pg.locator("#ckCode").count():
        await pg.fill("#ckCode", "2222"); await pg.locator("#ckCode").press("Tab"); await pg.wait_for_timeout(600)
    await conf(pg, "code")
    await first(pg).locator("[data-do=back]").click(); await pg.wait_for_timeout(200)
    # 還祿庫：待擲杯 → 填捆數
    await search(pg, "")
    await pg.click("#tabs button[data-tab='dimu-huanku']"); await pg.wait_for_timeout(300)
    if await pg.locator("#kuPendBtn").is_visible():
        await pg.click("#kuPendBtn"); await pg.wait_for_timeout(300)
        box = await pg.locator("#tabs").bounding_box(); box2 = await pg.locator("#count").bounding_box()
        await pg.screenshot(path=f"{OUT}/ku_filter.png", clip={'x': 0, 'y': box['y'] - 6, 'width': 380, 'height': box2['y'] + box2['height'] - box['y'] + 12})
        await pg.click("[data-paid=all]")
    await pg.click("#tabs button[data-tab='all']")
    await search(pg, "吳淑貞"); await cshot(pg, "ku_card")
    kd = first(pg).locator("[data-kued]")
    if await kd.count():
        await kd.last.click(); await pg.wait_for_timeout(200)
        await cshot(pg, "ku_edit")
        await pg.fill("#kuIn", "9"); await first(pg).locator("button:has-text('" + T("儲存", "Save") + "')").click(); await pg.wait_for_timeout(500)
        await cshot(pg, "ku_after")
    await search(pg, "吳美惠"); await cshot(pg, "ku_fixed")
    await search(pg, "林美玲"); await cshot(pg, "dou_card")
    await search(pg, "周文華"); await cshot(pg, "fahui_card")
    await search(pg, "王秀英"); await cshot(pg, "lamp_paid_before")
    await search(pg, "")
    # 帳務 → 交款：當面點收
    await pg.click("#hoBtn"); await pg.wait_for_timeout(900)
    await el(pg, "#hoView .rpt-ctl", "ho_tabs")
    await el(pg, "#hoBody .hocard", "ho_mine")
    await pg.locator("#hoBody [data-hdo=handin]").first.click(); await pg.wait_for_timeout(300)
    rc = pg.locator(".hohand [data-hrecv]")
    if await rc.count(): await rc.first.click(); await pg.wait_for_timeout(300)
    await el(pg, "#hoBody .hocard", "ho_hand")
    await pg.fill("#hoCode", "2580"); await pg.locator("[data-hdo=handinok]").click(); await pg.wait_for_timeout(1200)
    await el(pg, "#hoBody .hocard", "ho_done")
    # 再收一筆，用「送出交款」
    await pg.click("#listBtn"); await pg.wait_for_timeout(500)
    await search(pg, "林美玲"); await pay(pg, amt=200); await search(pg, "")
    await pg.click("#hoBtn"); await pg.wait_for_timeout(900)
    await pg.locator("#hoBody [data-hdo=submit]").click(); await pg.wait_for_timeout(400)
    rc = pg.locator(".hohand [data-hrecv]")
    if await rc.count(): await rc.first.click(); await pg.wait_for_timeout(300)
    await el(pg, "#hoBody .hocard", "ho_send")
    await pg.locator("[data-hdo=sendok]").click(); await pg.wait_for_timeout(1200)
    await el(pg, "#hoBody .hocard.pend", "ho_after")
    await el(pg, "#hoBody .hocard:last-child", "ho_recs")
    # 帳務 → 我收的款
    await pg.locator("#hoTabs [data-acct=money]").click(); await pg.wait_for_timeout(900)
    await pg.click("#rToday"); await pg.wait_for_timeout(500)
    await el(pg, "#reportView .rpt-ctl", "acct_ctl")
    await pg.set_viewport_size({'width': 820, 'height': 2600}); await pg.wait_for_timeout(300)
    await sheet(pg, "rep_money")
    await pg.set_viewport_size({'width': 380, 'height': 2600})
    # 紀錄
    await pg.click("#logBtn"); await pg.wait_for_timeout(800)
    await pg.locator("#logView").screenshot(path=f"{OUT}/log.png")
    # 名冊
    await pg.click("#reportBtn"); await pg.wait_for_timeout(900)
    await el(pg, "#reportView .rpt-ctl", "report_ctl")
    await pg.locator("#rGroups [data-rtab='dimu-huanku']").click(); await pg.wait_for_timeout(400)
    await el(pg, "#reportView .rpt-ctl", "report_ctl_event")
    await pg.locator("#rGroups button").first.click(); await pg.wait_for_timeout(400)
    await pg.set_viewport_size({'width': 820, 'height': 2600}); await pg.wait_for_timeout(300)
    await sheet(pg, "rep_lamp")
    tk = pg.locator("#rKinds [data-rk=taisui]")
    if await tk.count(): await tk.click(); await pg.wait_for_timeout(500); await sheet(pg, "rep_taisui")
    for tab, kind, name in [("2027-spring-lidou", None, "rep_lidou"), ("dimu-huanku", None, "rep_huanku"), ("2027-zhongyuan", "chaodu", "rep_chaodu"), ("2027-zhongyuan", "lotus", "rep_lotus")]:
        bt = pg.locator(f"#rGroups [data-rtab='{tab}']")
        if not await bt.count(): print("no tab", tab); continue
        await bt.click(); await pg.wait_for_timeout(500)
        if kind:
            k = pg.locator(f"#rKinds [data-rk={kind}]")
            if not await k.count(): print("no kind", kind); continue
            await k.click(); await pg.wait_for_timeout(500)
        await sheet(pg, name)
    await pg.click("#rBack")
    await pg.set_viewport_size({'width': 380, 'height': 2600})
    # 我的 PIN
    await pg.click("#settingsBtn"); await pg.wait_for_timeout(600)
    await pg.locator("#settingsView").screenshot(path=f"{OUT}/settings.png")
    await b.close()
    # 正月初九以後：點燈卡
    b, pg = await newpage(p, clock="2027-02-15T10:00:00")
    await login(pg, "王師姐", "1234")
    await search(pg, "王秀英"); await cshot(pg, "lamp_card_after")
    await first(pg).locator("[data-ask=card]").first.click(); await pg.wait_for_timeout(200)
    await first(pg).locator("[data-do=card]").click(); await pg.wait_for_timeout(500)
    await cshot(pg, "lamp_card_given")
    await b.close()
asyncio.run(main())
