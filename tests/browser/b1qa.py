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
    shots=0;rpd=False
    for i in range(600):
      await pg.wait_for_timeout(200)
      if await pg.evaluate("!!document.getElementById('aDeep')"):await pg.click('#aDeep');continue
      if await pg.evaluate("CFB.userTurn()&&Field.phase==='pre'&&!!document.querySelector('#call button[data-p=\"iz\"]')"):
        if await pg.query_selector('#rpBtn') and not rpd:
          rpd=True;await pg.click('#rpBtn');await pg.wait_for_timeout(1500);await pg.screenshot(path=f'{OUT}/b1_replay.png');await pg.wait_for_timeout(6000)
        shots+=1
        pl='iz' if shots%2 else 'dagger'
        await pg.click(f'#call button[data-p="{pl}"]');await pg.wait_for_timeout(300);await pg.click('#aSnap')
        if pl=='iz':
          await pg.wait_for_timeout(1700);await pg.screenshot(path=f'{OUT}/b1_run{shots}.png')
        else:
          await pg.wait_for_timeout(1500);box=await pg.locator('#stage canvas').bounding_box()
          st=await pg.evaluate("(()=>{const S=Field._st();const r=S.O.filter(p=>['WR1','WR2','SL','TE'].includes(p.pos)).sort((a,b)=>b.y-a.y)[0];return {x:r.x,y:r.y}})()")
          # aim roughly using field coords via evaluate throwSpot to test grade text
          await pg.evaluate("(()=>{const S=Field._st();const r=S.O.filter(p=>['WR1','WR2','SL','TE'].includes(p.pos)).sort((a,b)=>b.y-a.y)[0];Field.throwSpot(r.x+r.vx*1.1,r.y+r.vy*1.1)})()")
          await pg.wait_for_timeout(1250);await pg.screenshot(path=f'{OUT}/b1_pass{shots}.png')
        if shots>=10: break
        continue
      try:  # while the game is racing ahead this button is redrawn every play
        s=await pg.query_selector('#aSkip')
        if s and await s.is_visible():await s.click(timeout=1500)
      except Exception:pass
    print('plays',shots,'replay',rpd,errs)
asyncio.run(main())
