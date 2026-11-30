import asyncio, os
from playwright.async_api import async_playwright
LUNAR=open('node_modules/lunar-javascript/lunar.js').read()
OUT='out'; os.makedirs(OUT,exist_ok=True)
URL="file://./admin-demo.html"
async def newpage(p, clock=None, w=380):
    b=await p.chromium.launch(); ctx=await b.new_context(viewport={'width':w,'height':2600}, device_scale_factor=2)
    pg=await ctx.new_page()
    if clock: await pg.clock.install(time=clock)
    await pg.route("**/lunar.js", lambda r: r.fulfill(body=LUNAR, content_type="application/javascript"))
    pg.on("pageerror", lambda e: print("PAGEERR",e))
    pg.on("dialog", lambda d: asyncio.ensure_future(d.accept()))
    return b,pg
async def login(pg, who, pin, shots=False):
    await pg.goto(URL); await pg.wait_for_timeout(900)
    if shots:
        a=await pg.locator("#loginView").bounding_box(); z=await pg.locator("#whoList").bounding_box()
        await pg.screenshot(path=f"{OUT}/login.png", clip={'x':a['x'],'y':a['y'],'width':a['width'],'height':z['y']+z['height']-a['y']+16})
    await pg.click(f"#whoList button:has-text('{who}')"); await pg.wait_for_timeout(200)
    await pg.fill("#pw",pin)
    if shots:
        a=await pg.locator("#loginView").bounding_box(); z=await pg.locator("#loginBtn").bounding_box()
        await pg.screenshot(path=f"{OUT}/pin.png", clip={'x':a['x'],'y':a['y'],'width':a['width'],'height':z['y']+z['height']-a['y']+16})
    await pg.click("#loginBtn"); await pg.wait_for_timeout(900)
card=lambda pg,ref: pg.locator(f"article.card:has(.ref:text-is('{ref}'))")
async def cshot(pg, ref, name):
    c=card(pg,ref); await c.scroll_into_view_if_needed(); await c.screenshot(path=f"{OUT}/{name}.png")
async def part(pg, ref, sel, name, top_pad=10):
    c=card(pg,ref); cb=await c.bounding_box(); e=await c.locator(sel).first.bounding_box()
    await pg.screenshot(path=f"{OUT}/{name}.png", clip={'x':cb['x'],'y':e['y']-top_pad,'width':cb['width'],'height':cb['y']+cb['height']-e['y']+top_pad})
async def conf(pg, ref, name):
    await card(pg,ref).locator(".confirm").screenshot(path=f"{OUT}/{name}.png")
async def search(pg, q):
    await pg.fill("#q", q); await pg.wait_for_timeout(300)
async def main():
  async with async_playwright() as p:
    b,pg=await newpage(p)
    await login(pg,"王師姐","1234",True)
    await pg.locator("header.top").screenshot(path=f"{OUT}/header.png")
    await pg.click("#tabs button[data-tab='all']")
    box=await pg.locator("#tabs").bounding_box(); box2=await pg.locator("#count").bounding_box()
    await pg.screenshot(path=f"{OUT}/bar.png", clip={'x':0,'y':box['y']-6,'width':380,'height':box2['y']+box2['height']-box['y']+12})
    # 點燈：未繳費卡片
    await search(pg,"黃志明"); await cshot(pg,"L261129-003","card_unpaid")
    # 收現金（部分）
    await card(pg,"L261129-003").locator("[data-ask=pay]").click(); await pg.wait_for_timeout(200)
    await part(pg,"L261129-003",".foot","pay_cash")
    await pg.fill("#payAmt","100"); await card(pg,"L261129-003").locator("[data-do=pay]").click(); await pg.wait_for_timeout(500)
    await part(pg,"L261129-003",".foot","partial")
    # 再收款：支票，不夠付
    await card(pg,"L261129-003").locator("[data-ask=pay]").click(); await pg.wait_for_timeout(200)
    await card(pg,"L261129-003").locator("[data-pm=check]").click(); await pg.wait_for_timeout(200)
    await pg.fill("#ckName","HUANG ZHI MING"); await pg.fill("#ckNo","221"); await pg.fill("#ckAmt","200"); await pg.locator("#ckAmt").press("Tab"); await pg.wait_for_timeout(300)
    await conf(pg,"L261129-003","pay_check_short")
    await pg.fill("#ckAmt","500"); await pg.locator("#ckAmt").press("Tab"); await pg.wait_for_timeout(300)
    await conf(pg,"L261129-003","pay_check")
    await card(pg,"L261129-003").locator("[data-do=pay]").click(); await pg.wait_for_timeout(500)
    await part(pg,"L261129-003",".foot","paid")
    # 黃美華：剛才的支票（建議）、另一張支票有餘額 → 用途
    await search(pg,"黃美華")
    await card(pg,"L261129-004").locator("[data-ask=pay]").click(); await pg.wait_for_timeout(200)
    await card(pg,"L261129-004").locator("[data-pm=check]").click(); await pg.wait_for_timeout(300)
    await conf(pg,"L261129-004","sugg")
    await pg.fill("#ckName","HUANG MEI HUA"); await pg.fill("#ckNo","1188"); await pg.fill("#ckAmt","300"); await pg.locator("#ckAmt").press("Tab"); await pg.wait_for_timeout(300)
    if await pg.locator("#ckDone").count():
        await pg.check("#ckDone"); await pg.wait_for_timeout(300)
        await pg.fill("#ckExtra","香油錢"); await pg.locator("#ckExtra").press("Tab"); await pg.wait_for_timeout(200)
    await conf(pg,"L261129-004","extra")
    await card(pg,"L261129-004").locator("[data-do=pay]").click(); await pg.wait_for_timeout(500)
    # 核對碼：陳惠君用張雅婷的支票餘額
    await search(pg,"陳惠君")
    await card(pg,"K261129-001").locator("[data-ask=pay]").click(); await pg.wait_for_timeout(200)
    await card(pg,"K261129-001").locator("[data-pm=check]").click(); await pg.wait_for_timeout(200)
    await pg.fill("#payAmt","120")
    await pg.fill("#ckName","CHANG YA TING"); await pg.fill("#ckNo","1052"); await pg.locator("#ckNo").press("Tab"); await pg.wait_for_timeout(500)
    if await pg.locator("#ckCode").count():
        await pg.fill("#ckCode","2222"); await pg.locator("#ckCode").press("Tab"); await pg.wait_for_timeout(600)
    await conf(pg,"K261129-001","code")
    await card(pg,"K261129-001").locator("[data-do=back]").click(); await pg.wait_for_timeout(200)
    # 還祿庫：待擲杯 → 填捆數
    await search(pg,"吳淑貞"); await cshot(pg,"K261129-002","ku_card")
    await card(pg,"K261129-002").locator("[data-kued]").last.click(); await pg.wait_for_timeout(200)
    await cshot(pg,"K261129-002","ku_edit")
    await pg.fill("#kuIn","9"); await card(pg,"K261129-002").locator("button:has-text('儲存')").click(); await pg.wait_for_timeout(500)
    await cshot(pg,"K261129-002","ku_after")
    await search(pg,"")
    await pg.click("#kuPendBtn"); await pg.wait_for_timeout(300)
    box=await pg.locator("#tabs").bounding_box(); box2=await pg.locator("#count").bounding_box()
    await pg.screenshot(path=f"{OUT}/ku_filter.png", clip={'x':0,'y':box['y']-6,'width':380,'height':box2['y']+box2['height']-box['y']+12})
    await pg.click("[data-paid=all]")
    await search(pg,"吳美惠"); await cshot(pg,"K261129-003","ku_fixed")
    await search(pg,"林美玲"); await cshot(pg,"D261129-001","dou_card")
    await search(pg,"周文華"); await cshot(pg,"F261129-001","fahui_card")
    await search(pg,"王秀英"); await cshot(pg,"L261129-001","lamp_paid_before")
    await search(pg,"")
    await pg.set_viewport_size({'width':600,'height':2600})
    # 交款
    await pg.click("#hoBtn"); await pg.wait_for_timeout(800)
    await pg.locator("#hoBody .hocard").first.screenshot(path=f"{OUT}/ho_mine.png")
    await pg.locator("#hoBody [data-hdo=submit]").click(); await pg.wait_for_timeout(800)
    await pg.locator("#hoView").screenshot(path=f"{OUT}/ho_after.png")
    await pg.click("#hoBack"); await pg.wait_for_timeout(300)
    # 紀錄
    await pg.click("#logBtn"); await pg.wait_for_timeout(800)
    await pg.locator("#logView").screenshot(path=f"{OUT}/log.png")
    # 報表
    await pg.set_viewport_size({'width':820,'height':2600})
    await pg.click("#reportBtn"); await pg.wait_for_timeout(800)
    await pg.locator("#reportView .rpt-ctl").screenshot(path=f"{OUT}/report_ctl.png")
    for k in ["money","lamp","taisui","lidou","huanku","chaodu","lotus","meal"]:
        bt=pg.locator(f"#rKinds [data-rk={k}]")
        if await bt.count():
            await bt.click(); await pg.wait_for_timeout(400)
            bb=await pg.locator("#sheet").bounding_box()
            await pg.screenshot(path=f"{OUT}/rep_{k}.png", clip={'x':bb['x'],'y':bb['y'],'width':bb['width'],'height':min(bb['height'],1100)})
    await pg.click("#rBack")
    await pg.set_viewport_size({'width':380,'height':2600})
    # 我的 PIN
    await pg.click("#settingsBtn"); await pg.wait_for_timeout(500)
    await pg.locator("#settingsView").screenshot(path=f"{OUT}/settings.png")
    await b.close()
    # 正月初九以後：點燈卡
    b,pg=await newpage(p, clock="2027-02-15T10:00:00")
    await login(pg,"王師姐","1234")
    await search(pg,"王秀英"); await cshot(pg,"L270215-001" if False else (await pg.locator("article.card .ref").first.inner_text()),"lamp_card_after")
    ref=await pg.locator("article.card .ref").first.inner_text()
    await card(pg,ref).locator("[data-ask=card]").first.click(); await pg.wait_for_timeout(200)
    await card(pg,ref).locator("[data-do=card]").click(); await pg.wait_for_timeout(500)
    await cshot(pg,ref,"lamp_card_given")
    await search(pg,""); await pg.click("[data-paid=nocard]"); await pg.wait_for_timeout(300)
    await b.close()
asyncio.run(main())
