import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import asyncio,json,sys
from common import *
VW=(390,844) if len(sys.argv)<2 else tuple(map(int,sys.argv[1].split('x')))
async def clr(pg):await pg.evaluate("document.querySelectorAll(':is(.moment,.tkz):not(.cer):not(.draft)').forEach(e=>e.remove())")
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**CHROME)
    pg=await b.new_page(viewport={'width':VW[0],'height':VW[1]},device_scale_factor=2,has_touch=True)
    await fonts(pg)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(BASE+'/index.html');await pg.evaluate("localStorage.clear();localStorage.setItem('gd-pref',JSON.stringify({wd:false,tips:{air:1,call:1,pocket:1,run:1,def:1,kick:1}}))");await pg.reload();await pg.wait_for_timeout(1000)
    await pg.click('#mRtg');await pg.wait_for_timeout(300)
    await pg.fill('#rName','Blaise Cox');await pg.click('#rStar [data-v="5"]');await pg.click('#rNext');await pg.wait_for_timeout(300)
    await pg.click('#rNext');await pg.wait_for_timeout(800)
    await pg.click('[data-commit]');await pg.wait_for_timeout(1200);await clr(pg)
    # 4th down: coach's call
    await pg.evaluate("while(!Season.myGame(Hub.L))Season.advance(Hub.L);/* some schools have week 1 off */Hub.L.rtg.starter=true;Hub.L.rtg.ovr=96;Hub.render()");await pg.wait_for_timeout(300);await clr(pg)
    await pg.click('#hPlay');await pg.click('#tkGo');await pg.wait_for_timeout(1200)
    r=await pg.evaluate("""(()=>{const g=CFB.g;g.kick=false;g.conv=false;g.pendRet=null;g.poss=g.user;g.down=4;g.togo=9;g.ball=30;g.q=2;g.clock=200;App._next();return document.getElementById('call').innerText})()""")
    print('4th own 30:',r)
    await pg.wait_for_timeout(1800);print('after:',await pg.evaluate("[CFB.g.poss===CFB.g.user,CFB.g.log.slice(-1)[0].text]"))
    r=await pg.evaluate("""(()=>{const g=CFB.g;g.kick=false;g.conv=false;g.pendRet=null;g.poss=g.user;g.down=4;g.togo=1;g.ball=60;g.c4k=null;g.q=2;g.clock=200;let go=0;for(let i=0;i<20;i++)if(CFB.fourthCall()==='go')go++;return go})()""")
    print('4th&1 at opp 40: go',r,'/20')
    await pg.evaluate("""(()=>{const g=CFB.g;g.c4k='x';g.c4='go';g.down=4;g.togo=1;g.ball=60;g.c4k=[g.q,g.clock,g.ball,g.togo].join(':');App._next()})()""");await pg.wait_for_timeout(500)
    print('go sheet has punt btn:',await pg.evaluate("!!document.querySelector('#call [data-s]')"),await pg.evaluate("document.querySelector('#call .sec')&&document.querySelector('#call .sec').innerText"))
    await pg.screenshot(path=f'{OUT}/s2_4th.png')
    await pg.click('#quit');await pg.wait_for_timeout(800);await clr(pg)
    # season to the end: heisman ceremony
    for i in range(4):
      x=await pg.query_selector('#hToPost')
      if x: await x.click();await pg.wait_for_timeout(700);await clr(pg)
    await pg.wait_for_timeout(600)
    fin=await pg.evaluate("JSON.stringify(((Hub.L.s.awards||[]).find(a=>a.k==='heisman')||{}).fin)")
    print('phase',await pg.evaluate("Hub.L.s.phase"),'fin',fin[:300])
    cer=await pg.query_selector(':is(.moment,.tkz).cer')
    print('ceremony',bool(cer))
    if cer:
      await pg.screenshot(path=f'{OUT}/s2_cer1.png');await pg.click(':is(.moment,.tkz).cer button');await pg.wait_for_timeout(900);await pg.screenshot(path=f'{OUT}/s2_cer2.png');await pg.click(':is(.moment,.tkz).cer button');await pg.wait_for_timeout(400)
    await clr(pg);await pg.wait_for_timeout(500);await clr(pg)
    await pg.screenshot(path=f'{OUT}/s2_done.png',full_page=True)
    print('trophies',await pg.evaluate("JSON.stringify(Hub.L.rtg.trophies)"))
    pb=await pg.query_selector('[data-act="portal"]');print('portal btn',bool(pb))
    if pb:
      await pb.click();await pg.wait_for_timeout(400);print('portal',await pg.evaluate("document.querySelector('.ports').innerText.slice(0,700)"))
      await pg.evaluate("document.querySelector('.ports').scrollIntoView()");await pg.screenshot(path=f'{OUT}/s2_portal.png')
      x=await pg.query_selector('[data-act="xfer"]');await x.click();await pg.wait_for_timeout(700)
      print('transfer',await pg.evaluate("JSON.stringify([Hub.L.follow,Hub.L.rtg.team,Hub.L.rtg.tr,!!document.querySelector('.tkz,.moment')])"))
      await clr(pg)
      await pg.click('#hNextSeason');await pg.wait_for_timeout(900)
      print('new season',await pg.evaluate("JSON.stringify([Hub.L.year,Hub.L.rtg.yr,Hub.L.rtg.starter,Hub.L.rtg.qb1,Hub.L.rtg.ovr,(document.querySelector('.tkz,.moment')||{}).innerText])"))
      await clr(pg)
      for i in range(3):
        x=await pg.query_selector('#hToPost')
        if x: await x.click();await pg.wait_for_timeout(700);await clr(pg)
      await pg.evaluate("document.querySelectorAll('.tkz,.moment').forEach(e=>e.remove())")
    # declare as a junior
    await pg.evaluate("Hub.L.rtg.yr=3;Hub.L.rtg.ovr=90;Hub.L.rtg.portalOpen=false;Hub.render()");await pg.wait_for_timeout(400);await clr(pg)
    d=await pg.query_selector('[data-act="declare"]');print('declare',bool(d))
    if d:
      await d.click();await pg.wait_for_timeout(800);await pg.screenshot(path=f'{OUT}/s2_draft1.png');await pg.click(':is(.moment,.tkz).draft button');await pg.wait_for_timeout(600);await pg.screenshot(path=f'{OUT}/s2_draft2.png');await pg.click(':is(.moment,.tkz).draft button');await pg.wait_for_timeout(500)
    await pg.screenshot(path=f'{OUT}/s2_career.png',full_page=True)
    print('draft',await pg.evaluate("JSON.stringify([Hub.L.rtg.done,Hub.L.rtg.draft,Hub.L.rtg.pick])"))
    print(errs)
asyncio.run(main())
