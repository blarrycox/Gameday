import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import asyncio
from common import *

import sys
SIZES_ALL={'duoC':(390,844),'small':(375,667),'duoO':(860,900),'duoR':(669,950),'duoRL':(950,669),'ipadP':(820,1180),'ipadL':(1180,820),'lt':(1440,860),'phL':(844,390)}
SIZES={k:v for k,v in SIZES_ALL.items() if len(sys.argv)<2 or k in sys.argv[1].split(',')}
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
    for name,(w,h) in SIZES.items():
      pg=await b.new_page(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=w<1000)
      await fonts(pg)
      errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.goto(BASE+'/index.html');await pg.evaluate('localStorage.clear()');await pg.reload();await pg.wait_for_timeout(1800)
      await pg.screenshot(path=f'{OUT}/{name}_1menu.png')
      await pg.click('#mEx');await pg.wait_for_timeout(300);await pg.click('#start')
      for i in range(120):
        await pg.wait_for_timeout(200)
        if await pg.evaluate("!!document.getElementById('aDeep')"):await pg.click('#aDeep');continue
        if await pg.evaluate("CFB.userTurn()&&Field.phase==='pre'"):break
        try:  # while the game is racing ahead this button is redrawn every play
          s=await pg.query_selector('#aSkip')
          if s and await s.is_visible():await s.click(timeout=1500)
        except Exception:pass
      await pg.wait_for_timeout(400);await pg.screenshot(path=f'{OUT}/{name}_2call.png')
      await pg.evaluate("(()=>{const b=document.querySelector('#call button[data-p]');if(b)b.click()})()");await pg.wait_for_timeout(200)
      sn=await pg.query_selector('#aSnap')
      if sn:await sn.click();await pg.wait_for_timeout(1300);await pg.screenshot(path=f'{OUT}/{name}_3live.png')
      # hub with a season
      await pg.goto(BASE+'/index.html');await pg.wait_for_timeout(1200)
      await pg.evaluate("(()=>{const L=Season.newLeague({mode:'season',follow:'lsu'});for(let i=0;i<6;i++)Season.advance(L);Store.save('auto',L);})()")
      await pg.reload();await pg.wait_for_timeout(1200)
      try:
        await pg.click('#mSeason');await pg.wait_for_timeout(800)
      except Exception as e: pass
      ok=await pg.evaluate("!!window.Hub&&!!Hub.L")
      if ok:
        for t in ['week','news','top25','records']:
          await pg.evaluate(f"Hub.go('{t}')");await pg.wait_for_timeout(300);await pg.screenshot(path=f'{OUT}/{name}_4{t}.png')
      print(name,'hub',ok,'errors',errs)
      await pg.close()
    await b.close()
asyncio.run(main())
