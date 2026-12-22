"""Dynasty flavor: rivalry trophies (holder, streak, series), Program history page, storylines and the big-game pregame lines.
Usage: python3 tests/browser/progqa.py [sizes]"""
import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import asyncio
from common import *
SHOT=os.path.join(OUT,"prog_")
SIZES_ALL={'duoC':(390,844),'ipadP':(820,1180),'lt':(1440,860)}
SIZES={k:v for k,v in SIZES_ALL.items() if len(sys.argv)<2 or k in sys.argv[1].split(',')}
async def run(b,name,w,h):
    pg=await b.new_page(viewport={'width':w,'height':h});await fonts(pg)
    await pg.add_init_script("setInterval(()=>document.querySelectorAll('.tkz,.moment,.tip').forEach(e=>e.remove()),50)")
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(BASE+'/index.html');await pg.evaluate('localStorage.clear()');await pg.reload();await pg.wait_for_timeout(800)
    await pg.click('#mDyn');await pg.wait_for_timeout(300);await pg.fill('#nCoach','Test Coach')
    await pg.click('#nStart [data-v="pick"]');await pg.select_option('#nSel','lsu')
    await pg.click('#nMan [data-v="light"]');await pg.click('#nGo');await pg.wait_for_timeout(500)
    res={}
    # finish one full season and the offseason, then play into the next season up to rivalry week
    await pg.evaluate("(()=>{const L=Hub.L;let n=0;while(L.s.phase!=='done'&&n++<40)Season.advance(L);Season.autoOffseason(L);Season.nextSeason(L);Hub.go('week')})()")
    await pg.wait_for_timeout(300)
    res['rivT']=await pg.evaluate("Object.keys(Hub.L.rivT||{}).length")
    res['prog']=await pg.evaluate("[(Hub.L.prog||{})[Hub.L.follow],Object.keys(Hub.L.progX||{}).length]")
    # play up to the week before LSU's rivalry game
    res['riv']=await pg.evaluate("""(()=>{const L=Hub.L,me=L.follow;const g=L.s.games.find(x=>x.riv&&(x.a===me||x.h===me)&&x.type==='reg');if(!g)return null;let n=0;while(L.s.week<g.wk&&n++<20)Season.advance(L);Hub.go('week');return [g.riv,g.wk,L.s.week]})()""")
    await pg.wait_for_timeout(300)
    if await pg.query_selector('#hPlay'):await pg.click('#hPlay');await pg.wait_for_timeout(300)  # the big-game lines are on the ticket now
    res['pregame']=await pg.evaluate("(()=>{const t=document.body.innerText.toLowerCase();const i=t.indexOf('on the line');return i<0?(/bragging rights/.test(t)?'bragging':null):t.slice(Math.max(0,i-80),i+120)})()")
    if await pg.query_selector('.tkx'):await pg.click('.tkx')
    res['stories']=await pg.evaluate("(Hub.L.s.news||[]).filter(x=>x.me).map(x=>x.t)")
    await pg.screenshot(path=SHOT+name+'_week.png',full_page=False)
    await pg.evaluate("Hub.go('prog')");await pg.wait_for_timeout(300)
    res['progTxt']=await pg.evaluate("document.getElementById('hBody').innerText.slice(0,300)")
    await pg.screenshot(path=SHOT+name+'_prog.png')
    await pg.evaluate("Hub.go('career')");await pg.wait_for_timeout(300)
    res['shelf']=await pg.evaluate("[...document.querySelectorAll('.rtro')].map(e=>e.innerText.replace(/\\n/g,' ')).slice(0,4)")
    res['ovf']=await pg.evaluate("document.documentElement.scrollWidth>window.innerWidth+1")
    print(name,res,errs)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME)
        for k,(w,h) in SIZES.items():await run(b,k,w,h)
        await b.close()
asyncio.run(main())
