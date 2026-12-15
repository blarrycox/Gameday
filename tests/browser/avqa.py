import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import asyncio
from common import *
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
    pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True)
    await fonts(pg)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(BASE+'/index.html');await pg.evaluate("localStorage.clear()");await pg.reload();await pg.wait_for_timeout(900)
    await pg.click('#mRtg');await pg.wait_for_timeout(300)
    for sel in ['[data-av="hair"][data-v="3"]','[data-av="skin"][data-v="4"]','[data-av="beard"][data-v="1"]','[data-av="band"][data-v="true"]']:
      await pg.click(sel);await pg.wait_for_timeout(150)
    await pg.screenshot(path=f'{OUT}/av1.png',full_page=True)
    await pg.click('#rNext');await pg.wait_for_timeout(300);await pg.click('#rNext');await pg.wait_for_timeout(700);await pg.click('[data-commit]');await pg.wait_for_timeout(900);await pg.screenshot(path=f'{OUT}/av2.png')
    await pg.evaluate("document.querySelectorAll('.moment').forEach(e=>e.remove())");await pg.wait_for_timeout(300)
    await pg.screenshot(path=f'{OUT}/av3.png')
    await pg.evaluate("(()=>{const L=Hub.L;L.rtg.starter=true;let n=0;while(L.s.phase!=='done'&&n++<40)Season.advance(L);const h=(L.s.awards||[]).find(a=>a.k==='heisman');if(h&&h.win)h.win.nm=L.rtg.name;Store.save('auto',L);Hub.go('week')})()");await pg.wait_for_timeout(900)
    await pg.screenshot(path=f'{OUT}/av4.png')
    print(await pg.evaluate("[...document.querySelectorAll('.moment b')].map(e=>e.textContent)"),errs)
asyncio.run(main())
