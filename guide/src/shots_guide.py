# 信眾手冊截圖（報名頁，手機寬度）
import asyncio, os
from playwright.async_api import async_playwright
LUNAR=open('node_modules/lunar-javascript/lunar.js').read()
OUT='outg'; os.makedirs(OUT,exist_ok=True)
URL="file://./index-demo.html"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); ctx=await b.new_context(viewport={'width':390,'height':2600}, device_scale_factor=2); pg=await ctx.new_page()
    await pg.route("**/lunar.js", lambda r: r.fulfill(body=LUNAR, content_type="application/javascript"))
    pg.on("pageerror", lambda e: print("ERR",e)); pg.on("dialog", lambda d: asyncio.ensure_future(d.accept()))
    async def shot(sel,name,maxh=None):
        l=pg.locator(sel).first; await l.scroll_into_view_if_needed()
        if maxh:
            bb=await l.bounding_box(); await pg.screenshot(path=f"{OUT}/{name}.png", clip={'x':bb['x'],'y':bb['y'],'width':bb['width'],'height':min(bb['height'],maxh)})
        else: await l.screenshot(path=f"{OUT}/{name}.png")
    async def info(): return await pg.inner_text("#stepInfo")
    async def contact(prof=True, shots=False):
        await pg.fill("[data-path='contact.name']","王秀英"); await pg.fill("[data-path='contact.phone']","(718) 555-0142")
        await pg.click("[data-path='contact.address']"); await pg.wait_for_timeout(600)
        if shots: await shot("#panel","contact_prof")
        await pg.click("[data-prof=apply]"); await pg.wait_for_timeout(200)
        await pg.click("#nextBtn"); await pg.wait_for_timeout(400)
    async def home():
        await pg.goto(URL); await pg.wait_for_timeout(1200)
    # 首頁
    await home()
    await pg.screenshot(path=f"{OUT}/home.png", clip={'x':0,'y':0,'width':390,'height':1500})
    hp=pg.locator("section:has-text('我需要點什麼燈'), div.card:has-text('我需要點什麼燈')").last
    if await hp.count(): await hp.screenshot(path=f"{OUT}/helper.png")
    # 點燈：聯絡人、套用、名單、核對、送出
    await pg.click("#lampBtn"); await pg.wait_for_timeout(500)
    await contact(shots=True)
    await shot("#panel","lamp_chips", 900)
    await pg.click("[data-pchip='lamps:0']"); await pg.wait_for_timeout(300)
    e=pg.locator(".entry").first
    await e.locator("input[data-path$='.types.guangming']").check(); await pg.wait_for_timeout(200)
    await shot(".entry","lamp_person")
    await pg.click("[data-pchip='lamps:1']"); await pg.wait_for_timeout(300)
    await pg.locator(".entry").nth(1).locator("input[data-path$='.types.guangming']").check()
    await pg.locator(".entry").nth(1).locator("input[data-path$='.types.caishen']").check(); await pg.wait_for_timeout(200)
    await pg.click("#nextBtn"); await pg.wait_for_timeout(500)
    await shot("#panel","review", 1400)
    await pg.click("#nextBtn"); await pg.wait_for_timeout(1500)
    await pg.screenshot(path=f"{OUT}/done_full.png", full_page=True)
    # 首頁：我的報名表、查詢
    await home()
    await pg.screenshot(path=f"{OUT}/home_after.png", clip={'x':0,'y':0,'width':390,'height':1200})
    await pg.click("#lookupBtn"); await pg.wait_for_timeout(500)
    await pg.screenshot(path=f"{OUT}/lookup.png", clip={'x':0,'y':0,'width':390,'height':1100})
    # 禮斗
    await home(); await pg.click("[data-start='lidou-2027-spring-lidou']"); await pg.wait_for_timeout(500); await contact()
    await pg.click("[data-pchip='dou:0']") if await pg.locator("[data-pchip='dou:0']").count() else None
    e=pg.locator(".entry").first
    for d in ["瑤池金母斗","平安斗"]: await e.locator(f"input[data-path$='.sel.{d}']").check()
    await pg.wait_for_timeout(200); await shot(".entry","dou_person")
    # 還祿庫：擲杯
    await home(); await pg.click("[data-start='huanku-dimu-huanku']"); await pg.wait_for_timeout(500); await contact()
    await pg.click("[data-pchip='ku:0']"); await pg.wait_for_timeout(300)
    e=pg.locator(".entry").first
    await e.locator("input[data-path$='.thrown'][value='no']").check(); await pg.wait_for_timeout(200)
    await shot(".entry","ku_pending")
    await pg.locator(".entry").first.locator("input[data-path$='.thrown'][value='yes']").check(force=True); await pg.wait_for_timeout(200)
    print(await pg.evaluate("[...document.querySelectorAll('.entry input,.entry select')].filter(e=>e.offsetParent).map(e=>e.type+'|'+e.dataset.path).slice(-4).join('\\n')"))
    bn=pg.locator(".entry").first.locator("[data-path$='.bundles']")
    if await bn.count():
        tag=await bn.evaluate("e=>e.tagName")
        if tag=="SELECT": await bn.select_option("6")
        else: await bn.fill("6")
    await pg.wait_for_timeout(200); await shot(".entry","ku_thrown")
    # 天赦日：每位固定價
    await home(); await pg.click("[data-start='huanku-tianshe-huanku']"); await pg.wait_for_timeout(500); await contact()
    await pg.click("[data-pchip='ku:0']"); await pg.wait_for_timeout(300)
    await shot("#panel","ku_fixed", 1100)
    # 法會
    await home(); await pg.click("[data-start='fahui-2027-zhongyuan']"); await pg.wait_for_timeout(500); await contact()
    for k in ["lamp","chaodu","meal"]: await pg.check(f"[data-path='want.{k}']")
    await shot("#panel","fahui_pick")
    await pg.click("#nextBtn"); await pg.wait_for_timeout(400)
    await pg.click("[data-pchip='lamps:0']"); await pg.wait_for_timeout(200); await pg.click("#nextBtn"); await pg.wait_for_timeout(400)
    print("CHAODU", await info())
    print(await pg.evaluate("[...document.querySelectorAll('#panel input,#panel select,#panel button,#panel textarea')].filter(e=>e.offsetParent).map(e=>e.tagName+'|'+(e.type||'')+'|'+(e.dataset.path||JSON.stringify(e.dataset))+'|'+(e.value||'').slice(0,12)+'|'+(e.textContent||'').trim().slice(0,14)).slice(0,30).join('\\n')"))
    e=pg.locator(".entry").first
    await e.locator("[data-path$='.name']").fill("王大同"); await e.locator("[data-path$='.title']").fill("先父")
    for k,v in [("birth.y","1930"),("birth.m","3"),("birth.d","3"),("death.y","2019"),("death.m","8"),("death.d","10")]:
        await e.locator(f"select[data-path$='.{k}']").select_option(v); await pg.wait_for_timeout(120)
    await e.locator("[data-fillsp]").click(); await pg.wait_for_timeout(300)
    await shot(".entry","chaodu")
    await pg.click("#nextBtn"); await pg.wait_for_timeout(400)
    print("MEAL", await info())
    e=pg.locator(".entry").first
    await e.locator("button:has-text('填入聯絡人')").click(); await pg.wait_for_timeout(200)
    await pg.locator(".entry").first.locator("input[type=number]").fill("100"); await pg.wait_for_timeout(200)
    await shot("#panel","meal", 1000)
    await b.close()
asyncio.run(main())
