import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import asyncio,json,sys
from common import *
PICK=sys.argv[1] if len(sys.argv)>1 else 'top'   # top = best offer, low = worst offer
STARS=sys.argv[2] if len(sys.argv)>2 else '4'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**CHROME)
    pg=await b.new_page(viewport={'width':390,'height':844})
    await fonts(pg)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
    await pg.goto(BASE+'/index.html');await pg.evaluate("localStorage.clear();localStorage.setItem('gd-pref',JSON.stringify({wd:false,tips:{air:1,call:1,pocket:1,run:1,def:1,kick:1}}))");await pg.reload();await pg.wait_for_timeout(900)
    await pg.click('#mRtg');await pg.wait_for_timeout(300)
    await pg.fill('#rName','Audit Guy');await pg.click(f'#rStar [data-v="{STARS}"]');await pg.click('#rNext');await pg.wait_for_timeout(300)
    while await pg.query_selector('[data-hs="sim"]'):
      await pg.click('[data-hs="sim"]');await pg.wait_for_timeout(150)
    print('HS:',await pg.evaluate("[...document.querySelectorAll('#rtgBody .hsg, #rtgBody .ok')].map(e=>e.innerText.replace(/\\n/g,' | ')).join(' // ')"))
    await pg.click('#rNext');await pg.wait_for_timeout(900)
    offs=await pg.evaluate("[...document.querySelectorAll('#rtgBody .offer2')].map(e=>e.innerText.replace(/\\n/g,' | '))")
    for o in offs: print('OFFER:',o)
    sel='[data-commit]'
    cs=await pg.query_selector_all(sel);await (cs[0] if PICK=='top' else cs[-1]).click();await pg.wait_for_timeout(900)
    moms=[]
    async def grab():
      t=await pg.evaluate("[...document.querySelectorAll('.tkz,.moment')].map(e=>e.innerText.replace(/\\n+/g,' | '))")
      for x in t: moms.append(x)
      await pg.evaluate("document.querySelectorAll('.tkz,.moment').forEach(e=>e.remove())")
    await grab()
    for season in range(5):
      for wk in range(25):
        await pg.wait_for_timeout(450);await grab()
        ph=await pg.evaluate("Hub.L.s.phase")
        if ph=='done':break
        pr=await pg.query_selector_all('[data-act="prac"]')
        if pr:
          await pr[(wk)%len(pr)].click();await pg.wait_for_timeout(250);await grab()
        x=await pg.query_selector('#hSim') or await pg.query_selector('#hToPost')
        if not x: print('no sim button',ph);break
        # a full-screen card ("You're the starter") can pop up right here: a player taps it away first
        await pg.evaluate("document.querySelectorAll('.tkz,.moment').forEach(e=>e.remove())")
        await x.click()
      await pg.wait_for_timeout(700);await grab()
      st=await pg.evaluate("""(()=>{const r=Hub.L.rtg,s=Hub.L.s;return {y:s.year,yr:r.yr,team:r.team,ovr:r.ovr,att:Object.values(r.att).map(Math.round),starter:r.starter,trust:Math.round(r.trust),qb1:r.qb1,apps:r.apps,done:r.done,seasons:(r.seasons||[]).map(x=>[x.y,x.team,x.role,x.gp,x.att,x.py,x.ptd,x.int,x.w+'-'+x.l]),tro:(r.trophies||[]).map(x=>x.y+' '+x.n),stat:((s.stats[r.team]||{})[r.name]||{}).gp}})()""")
      print('SEASON END',json.dumps(st))
      card=await pg.evaluate("(document.querySelector('.rtgc')||{}).innerText||''")
      print('CARD:',card.replace('\n',' | ')[:900])
      if st['done']:break
      await pg.click('#hNextSeason');await pg.wait_for_timeout(900);await grab()
      if await pg.evaluate("Hub.L.rtg.done"):
        await pg.wait_for_timeout(600);await grab();break
    print('FINAL CARD:',(await pg.evaluate("(document.querySelector('.rtgc')||{}).innerText||''")).replace('\n',' | ')[:1200])
    for m in moms: print('MOMENT:',m[:300])
    print('ERRS',errs)
asyncio.run(main())
