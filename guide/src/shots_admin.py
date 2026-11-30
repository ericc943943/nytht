# 管理手冊截圖：義工收款、交款 → 堂主點收、當面收款、入帳、設定、帳號、報表、紀錄
import asyncio, os, datetime
from playwright.async_api import async_playwright
LUNAR=open('node_modules/lunar-javascript/lunar.js').read()
D=datetime.date.today().strftime("%y%m%d")
OUT='outa'; os.makedirs(OUT,exist_ok=True)
URL="file://./admin-demo.html"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); ctx=await b.new_context(viewport={'width':380,'height':2600}, device_scale_factor=2); pg=await ctx.new_page()
    await pg.route("**/lunar.js", lambda r: r.fulfill(body=LUNAR, content_type="application/javascript"))
    pg.on("dialog", lambda d: asyncio.ensure_future(d.accept())); pg.on("pageerror", lambda e: print("ERR",e))
    card=lambda ref: pg.locator(f"article.card:has(.ref:text-is('{ref}'))")
    async def login(who,pin):
        await pg.goto(URL); await pg.wait_for_timeout(900)
        if await pg.locator("#logoutBtn").is_visible(): await pg.click("#logoutBtn"); await pg.wait_for_timeout(500)
        await pg.click(f"#whoList button:has-text('{who}')"); await pg.fill("#pw",pin); await pg.click("#loginBtn"); await pg.wait_for_timeout(900)
    async def pay(name, ref, check=None, amt=None):
        await pg.fill("#q",name); await pg.wait_for_timeout(300)
        c=card(ref); await c.locator("[data-ask=pay]").click(); await pg.wait_for_timeout(200)
        if amt: await pg.fill("#payAmt",str(amt))
        if check:
            await c.locator("[data-pm=check]").click(); await pg.wait_for_timeout(200)
            await pg.fill("#ckName",check[0]); await pg.fill("#ckNo",check[1]); await pg.fill("#ckAmt",str(check[2])); await pg.locator("#ckAmt").press("Tab"); await pg.wait_for_timeout(300)
        await c.locator("[data-do=pay]").click(); await pg.wait_for_timeout(500)
    async def shot(sel, name, first=True):
        l=pg.locator(sel); l=l.first if first else l
        await l.scroll_into_view_if_needed(); await l.screenshot(path=f"{OUT}/{name}.png")
    # 義工王師姐：收兩筆，送出交款
    await login("王師姐","1234")
    await pay("黃志明","L"+D+"-003", check=("HUANG ZHI MING","221",500))
    await pay("黃美華","L"+D+"-004")
    await pg.fill("#q",""); await pg.click("#hoBtn"); await pg.wait_for_timeout(800); await pg.click("[data-hdo=submit]"); await pg.wait_for_timeout(800)
    # 義工李師兄：收一筆現金，不交
    await pg.click("#logoutBtn"); await pg.wait_for_timeout(500)
    await pg.click("#whoList button:has-text('李師兄')"); await pg.fill("#pw","5678"); await pg.click("#loginBtn"); await pg.wait_for_timeout(900)
    await pay("林美玲","D"+D+"-001", amt=1000)
    # 堂主
    await pg.click("#logoutBtn"); await pg.wait_for_timeout(500)
    await pg.click("#whoList button:has-text('堂主')"); await pg.fill("#pw","6666"); await pg.click("#loginBtn"); await pg.wait_for_timeout(900)
    await pg.click("#hoBtn"); await pg.wait_for_timeout(900)
    await shot("#hoBody .hocard.pend","ho_pend")
    await pg.click("#hoBody [data-hwho]:has-text('李師兄')"); await pg.wait_for_timeout(300)
    await shot("#hoBody .hocard:has([data-hwho])","ho_direct")
    await pg.click("#hoBody [data-hdo=confirm]"); await pg.wait_for_timeout(900)
    await shot("#hoBody .hocard:has([data-hdo=deposit])","ho_bank")
    await pg.set_viewport_size({'width':600,'height':2600}); await pg.wait_for_timeout(200)
    await shot("#hoBody .hocard:has(table)","ho_where")
    await pg.set_viewport_size({'width':380,'height':2600}); await pg.wait_for_timeout(200)
    await shot("#hoBody .hopol","ho_policy")
    await pg.click("#hoBack"); await pg.wait_for_timeout(300)
    # 寬畫面：報表、紀錄、設定
    await pg.set_viewport_size({'width':820,'height':2600})
    await pg.click("#reportBtn"); await pg.wait_for_timeout(800)
    await pg.click("#rKinds [data-rk=money]"); await pg.wait_for_timeout(600)
    bb=await pg.locator("#sheet").bounding_box()
    await pg.screenshot(path=f"{OUT}/rep_money.png", clip={'x':bb['x'],'y':bb['y'],'width':bb['width'],'height':min(bb['height'],1500)})
    await pg.click("#rBack"); await pg.wait_for_timeout(300)
    await pg.click("#logBtn"); await pg.wait_for_timeout(800)
    tabs=pg.locator("#logTabs [data-lt]")
    if await tabs.count()>1: await tabs.nth(1).click(); await pg.wait_for_timeout(600)
    await pg.locator("#logView").screenshot(path=f"{OUT}/log_audit.png")
    await pg.click("#logBack") if await pg.locator("#logBack").count() else None
    await pg.click("#settingsBtn"); await pg.wait_for_timeout(900)
    await shot("#setItemsBox .pwcard","set_lamp")
    rows=pg.locator("#evRows .evrow"); n=await rows.count(); print("evrows",n)
    for i in range(n):
        r=rows.nth(i); await r.scroll_into_view_if_needed(); bb=await r.bounding_box()
        await pg.screenshot(path=f"{OUT}/set_ev{i}.png", clip={'x':bb['x'],'y':bb['y'],'width':bb['width'],'height':min(bb['height'],1150)})
    await shot("#itemsSave","set_save")
    await shot("#userRows","users")
    await pg.click("#userRows [data-act=edit] >> nth=1"); await pg.wait_for_timeout(300)
    await shot("#userRows .urow:has(.uedit)","user_edit")
    await pg.click("#userRows [data-act=close]"); await pg.wait_for_timeout(300)
    await shot("#setUsersBox .pwcard","user_new")
    await shot("#recvBox","recv")
    await b.close()
asyncio.run(main())
