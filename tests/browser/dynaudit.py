import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import asyncio,sys,json
from common import *
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**CHROME,args=['--no-sandbox'])
    pg=await b.new_page(viewport={'width':390,'height':844})
    await fonts(pg)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
    await pg.goto(BASE+'/index.html');await pg.evaluate("localStorage.clear();localStorage.setItem('gd-pref',JSON.stringify({wd:false,tips:{call:1,pocket:1,run:1,def:1,kick:1}}))");await pg.reload();await pg.wait_for_timeout(900)
    await pg.click('#mDyn');await pg.wait_for_timeout(400);await pg.fill('#nCoach','Audit Coach')
    await pg.click('#nStart [data-v="pick"]');await pg.select_option('#nSel',sys.argv[1] if len(sys.argv)>1 else 'lsu')
    await pg.click('#nMan [data-v="%s"]'%(sys.argv[2] if len(sys.argv)>2 else 'light'));await pg.click('#nGo');await pg.wait_for_timeout(700)
    moms=[];seen=set()
    async def grab():
      t=await pg.evaluate("[...document.querySelectorAll('.moment')].map(e=>e.innerText.replace(/\\n+/g,' | '))")
      moms.extend(t);await pg.evaluate("document.querySelectorAll('.moment,.tip').forEach(e=>e.remove())")
    async def home(tag):
      t=await pg.evaluate("(document.getElementById('hBody')||{}).innerText||''")
      t=t.replace('\n',' | ')
      if tag not in seen: seen.add(tag);print('HOME',tag,':',t[:1400])
    for season in range(2):
      for wk in range(30):
        await pg.wait_for_timeout(400);await grab()
        ph=await pg.evaluate("Hub.L.s.phase")
        await home(f'{season}-{ph}-{wk if wk in (0,1,8) else "x"}')
        if ph=='done':break
        x=await pg.query_selector('#hSim') or await pg.query_selector('#hToPost')
        if not x:
          td=await pg.evaluate("[...document.querySelectorAll('#hBody button')].map(b=>b.id+':'+b.textContent).slice(0,15)")
          print('STUCK',ph,td);break
        await x.click()
      await pg.wait_for_timeout(700);await grab();await home(f'{season}-done')
      nx=await pg.query_selector('#hNextSeason')
      if not nx:print('no next');break
      await nx.click();await pg.wait_for_timeout(900);await grab()
      for k in range(25):
        await home(f'{season}-off-{k}');ph=await pg.evaluate("Hub.L.s.phase")
        if ph=='reg':break
        bts=await pg.evaluate("[...document.querySelectorAll('#hBody button.next, #hBody button.go')].map(b=>b.id||b.dataset.act||b.textContent)")
        print('OFF',ph,bts[:6])
        bb=await pg.query_selector('#hBody button.next') or await pg.query_selector('#hBody button.go')
        if not bb:break
        await bb.click();await pg.wait_for_timeout(600);await grab()
    for m in moms:print('MOMENT:',m[:260])
    print('ERRS',errs)
asyncio.run(main())
