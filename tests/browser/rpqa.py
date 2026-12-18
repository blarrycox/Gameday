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
    await pg.goto(BASE+'/index.html');await pg.evaluate("localStorage.clear();localStorage.setItem('gd-pref',JSON.stringify({tips:{call:1,pocket:1,run:1,def:1,kick:1}}))");await pg.reload();await pg.wait_for_timeout(1200)
    await pg.click('#mEx');await pg.wait_for_timeout(300);await pg.click('#start')
    done=False
    for i in range(300):
      await pg.wait_for_timeout(200)
      if await pg.evaluate("!!document.getElementById('aDeep')"):await pg.click('#aDeep');continue
      if await pg.evaluate("!!document.querySelector('#call button[data-d]')"):
        try: await pg.click('#call button[data-d]',timeout=800)
        except Exception: pass
      if await pg.evaluate("!!document.querySelector('#call button[data-p=iz]')"):
        if done:
          ok=await pg.query_selector('#rpBtn');print('button',bool(ok))
          if ok:
            await ok.click();await pg.wait_for_timeout(1200);await pg.screenshot(path=f'{OUT}/b1_replay.png')
            await pg.wait_for_timeout(14000);print('after',await pg.evaluate("Field.phase"),await pg.evaluate("!!document.querySelector('#call button[data-p]')"))
          break
        await pg.click('#call button[data-p="iz"]');await pg.wait_for_timeout(300);await pg.click('#aSnap')
        for k in range(60):
          await pg.wait_for_timeout(100)
          if await pg.evaluate("Field.phase==='dead'"):
            await pg.evaluate("Field._st().replayable=true");done=True;break
        continue
      s=await pg.query_selector('#aSkip')
      try:
        if s and await s.is_visible():await s.click(timeout=800)
      except Exception: pass
    print(errs)
asyncio.run(main())
