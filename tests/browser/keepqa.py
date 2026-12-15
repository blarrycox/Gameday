import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import asyncio
from common import *
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
    pg=await b.new_page(viewport={'width':390,'height':844})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(BASE+'/index.html');await pg.evaluate("localStorage.clear()");await pg.reload();await pg.wait_for_timeout(800)
    await pg.click('#mDynNew');await pg.click('#nGo');await pg.wait_for_timeout(800)
    await pg.evaluate("document.querySelectorAll('.moment').forEach(e=>e.remove());App.show('menu')");await pg.click('#mRtg');await pg.wait_for_timeout(300);await pg.click('#rNext');await pg.wait_for_timeout(300);await pg.click('#rNext');await pg.wait_for_timeout(700);await pg.click('[data-commit]');await pg.wait_for_timeout(800)
    print(await pg.evaluate("JSON.stringify(Store.list().filter(x=>x.at).map(x=>[x.k,x.mode]))"))
    await pg.evaluate("document.querySelectorAll('.moment').forEach(e=>e.remove());App.show('menu')");await pg.click('#mRtg');await pg.wait_for_timeout(500)
    print('reopen goes to', await pg.evaluate("[...document.querySelectorAll('.screen')].filter(s=>!s.hidden).map(s=>s.id)"),errs)
asyncio.run(main())
