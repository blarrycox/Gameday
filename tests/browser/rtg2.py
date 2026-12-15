import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import asyncio
from common import *
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
    pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=1,has_touch=True)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(BASE+'/index.html');await pg.evaluate("localStorage.clear()");await pg.reload();await pg.wait_for_timeout(800)
    await pg.click('#mRtg');await pg.click('#rNext');await pg.wait_for_timeout(300);await pg.click('#rNext');await pg.wait_for_timeout(700);await pg.click('[data-commit]');await pg.wait_for_timeout(900)
    for yr in range(4):
      await pg.evaluate("document.querySelectorAll('.moment').forEach(e=>e.remove())")
      await pg.evaluate("(()=>{const L=Hub.L;let n=0;while(L.s.phase!=='done'&&n++<40)Season.advance(L);Store.save('auto',L);Hub.go('week')})()");await pg.wait_for_timeout(700)
      await pg.evaluate("document.querySelectorAll('.moment').forEach(e=>e.remove())")
      nb=await pg.query_selector('#hNextSeason')
      if not nb: print('no next season btn',yr);break
      await nb.click();await pg.wait_for_timeout(900)
      m=await pg.evaluate("[...document.querySelectorAll('.moment b')].map(e=>e.textContent)")
      print(yr,m,await pg.evaluate("JSON.stringify({yr:Hub.L.rtg.yr,ovr:Hub.L.rtg.ovr,st:Hub.L.rtg.starter,done:!!Hub.L.rtg.done,year:Hub.L.year})"))
    print(errs)
asyncio.run(main())
