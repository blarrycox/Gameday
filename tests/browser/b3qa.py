import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import asyncio
from common import *
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**CHROME)
    pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=2,has_touch=True)
    await fonts(pg)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(BASE+'/index.html');await pg.evaluate("localStorage.clear();localStorage.setItem('gd-pref',JSON.stringify({tips:{air:1,call:1,pocket:1,run:1,def:1,kick:1}}))");await pg.reload();await pg.wait_for_timeout(1200)
    await pg.click('#mSet');await pg.wait_for_timeout(300);await pg.screenshot(path=f'{OUT}/b3_set.png')
    await pg.click('#setList [data-k="cpu"][data-v="1.8"]');await pg.wait_for_timeout(100)
    print('cpu pref',await pg.evaluate("JSON.parse(localStorage.getItem('gd-pref')).cpu"))
    await pg.click('#setClose')
    await pg.click('#mEx');await pg.wait_for_timeout(300);await pg.click('#start')
    for i in range(100):
      await pg.wait_for_timeout(200)
      if await pg.evaluate("!!document.getElementById('aDeep')"):await pg.click('#aDeep');continue
      if await pg.evaluate("!!document.querySelector('#call button[data-p=dagger]')"):
        await pg.wait_for_timeout(500);await pg.screenshot(path=f'{OUT}/b3_tipcall.png')
        t=await pg.query_selector('.tip button')
        if t: await t.click()
        await pg.click('#call button[data-p=dagger]');await pg.wait_for_timeout(300);await pg.click('#aSnap');await pg.wait_for_timeout(1200)
        await pg.screenshot(path=f'{OUT}/b3_tippocket.png');print('paused tip',bool(await pg.query_selector('.tip')))
        break
      s=await pg.query_selector('#aSkip')
      try:  # the screen can redraw between finding the button and clicking it; the loop tries again
        if s and await s.is_visible():await s.click(timeout=800)
      except Exception:pass
    else:errs.append('never got to snap a play')
    print(errs)
    if errs:sys.exit(1)
asyncio.run(main())
