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
    await pg.goto(BASE+'/index.html');await pg.evaluate('localStorage.clear()');await pg.reload();await pg.wait_for_timeout(1200)
    await pg.click('#mDynNew');await pg.wait_for_timeout(400);await pg.click('#nGo');await pg.wait_for_timeout(800)
    for i in range(4):
      await pg.click('#hSim, #hNext');await pg.wait_for_timeout(500)  # a bye week has Next instead of Sim
    await pg.screenshot(path=f'{OUT}/b4_home.png',full_page=True)
    await pg.evaluate("(()=>{const L=Hub.L;let n=0;while(L.s.phase!=='done'&&n++<40)Season.advance(L);L.s.champ=L.follow;Store.save('auto',L);Hub.go('week')})()");await pg.wait_for_timeout(900)
    await pg.screenshot(path=f'{OUT}/b4_moment.png')
    print('moment',await pg.evaluate("document.querySelectorAll('.moment').length"),errs)
asyncio.run(main())
