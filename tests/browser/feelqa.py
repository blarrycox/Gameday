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
    await pg.goto(BASE+'/index.html');await pg.evaluate("localStorage.clear();localStorage.setItem('gd-pref',JSON.stringify({wd:false,tips:{call:1,pocket:1,run:1,def:1,kick:1}}))");await pg.reload();await pg.wait_for_timeout(900)
    await pg.click('#mEx');await pg.wait_for_timeout(300);await pg.click('#start');await pg.wait_for_timeout(1500)
    async def to_offense():
      for i in range(60):
        if await pg.evaluate("!!document.querySelector('#call button[data-p=\"dagger\"]')"):return True
        if await pg.evaluate("!!document.querySelector('#call button[data-p]')&&!document.querySelector('#call button[data-p=\"dagger\"]')"):
          await pg.evaluate("document.querySelector('#call button[data-p]').click()");await pg.wait_for_timeout(200)
          await pg.evaluate("document.getElementById('aSnap')&&document.getElementById('aSnap').click()")
        for sel in ['#aXP','#aDeep','#call button[data-d]','#aSkip','#call button[data-p]']:
          x=await pg.query_selector(sel)
          if x and sel!='#call button[data-p]':
            try: await x.click(timeout=1500)
            except Exception: pass
            break
        await pg.wait_for_timeout(300)
      return False
    for kind in ['touch','bullet','auto']:
      ok=await to_offense()
      if not ok: print('no offense');break
      await pg.click('#call button[data-p="dagger"]');await pg.wait_for_timeout(200);await pg.click('#aSnap');await pg.wait_for_timeout(900)
      box=await pg.evaluate("(()=>{const r=document.querySelector('#stage canvas').getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()")
      cx0=box[0]+box[2]/2;cy0=box[1]+box[3]*.35
      await pg.mouse.move(cx0,cy0);await pg.mouse.down()
      if kind=='touch':
        await pg.wait_for_timeout(900);await pg.screenshot(path=f'{OUT}/feel_touch.png')
      elif kind=='bullet':
        await pg.wait_for_timeout(250)
        for k in range(5):await pg.mouse.move(cx0-8*(k+1),cy0-14*(k+1))
      else:
        await pg.wait_for_timeout(350)
      qbx=await pg.evaluate("Field._st&&Field._st().qb.x")
      await pg.mouse.up();await pg.wait_for_timeout(80)
      print(kind,'->',await pg.evaluate("(()=>{const s=Field._st&&Field._st();return s&&s.ball?[s.ball.state,s.ball.kind||'auto',s.ball.lob,s.ball.hh&&s.ball.hh.toFixed(1)]:null})()"),'qb x while aiming',qbx)
      await pg.wait_for_timeout(2500);await pg.screenshot(path=f'{OUT}/feel_{kind}.png') if kind!='touch' else None
    print(errs)
asyncio.run(main())
