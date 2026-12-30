"""Awards are voted on after championship week: the Heisman card shows on This week during the bowls and playoff,
the envelope opens, and the Awards tab has the full slate before the title game. Usage: python3 tests/browser/voteqa.py [sizes]"""
import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import asyncio
from common import *
SIZES_ALL={'duoC':(390,844),'small':(375,667),'duoO':(860,900),'ipadP':(820,1180),'lt':(1440,860),'phL':(844,390)}
SIZES={k:v for k,v in SIZES_ALL.items() if len(sys.argv)<2 or k in sys.argv[1].split(',')}
async def run(b,name,w,h):
    pg=await b.new_page(viewport={'width':w,'height':h});await fonts(pg)
    await pg.add_init_script("setInterval(()=>document.querySelectorAll('.tkz,.moment,.tip').forEach(e=>e.remove()),50)")
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(BASE+'/index.html');await pg.evaluate('localStorage.clear()');await pg.reload();await pg.wait_for_timeout(800)
    await pg.click('#mDyn');await pg.wait_for_timeout(300);await pg.fill('#nCoach','Test Coach')
    await pg.click('#nStart [data-v="pick"]');await pg.select_option('#nSel','lsu');await pg.click('#nGo');await pg.wait_for_timeout(500)
    res={}
    res['before']=await pg.evaluate("(()=>{const L=Hub.L;let n=0;while(L.s.phase!=='ccg'&&n++<30)Season.advance(L);return !!L.s.awards})()")
    res['phase']=await pg.evaluate("(()=>{const L=Hub.L;Season.advance(L);Hub.go('week');return L.s.phase})()");await pg.wait_for_timeout(300)
    res['card']=await pg.evaluate("!!document.querySelector('.wk .heis .env')")
    await pg.screenshot(path=f'{OUT}/vote_{name}_week.png',full_page=True)
    await pg.click('.wk .heis .env');await pg.wait_for_timeout(300)
    res['opened']=await pg.evaluate("!!document.querySelector('.wk .heis .hf.win')&&!document.querySelector('.wk .heis .env')")
    await pg.evaluate("Hub.go('awards')");await pg.wait_for_timeout(300)
    res['slate']=await pg.evaluate("/All-American/i.test(document.body.innerText)&&/Biletnikoff/i.test(document.body.innerText)")
    for v,lab in [('2','second team'),('f','freshman team')]:
        await pg.click(f'[data-act="awt"][data-v="{v}"]');await pg.wait_for_timeout(250)
        res['t'+v]=await pg.evaluate(f"(()=>{{const t=document.body.innerText.toLowerCase();return t.includes('all-american {lab}')&&(t.match(/{lab}/g)||[]).length>=2&&document.querySelectorAll('.offer').length>40}})()")
    await pg.screenshot(path=f'{OUT}/vote_{name}_fresh.png')
    res['overflow']=await pg.evaluate("document.documentElement.scrollWidth>window.innerWidth+1")
    await pg.screenshot(path=f'{OUT}/vote_{name}_awards.png',full_page=True)
    res['end']=await pg.evaluate("(()=>{const L=Hub.L,w=L.s.awards.find(a=>a.k==='heisman').win.nm;let n=0;while(L.s.phase!=='done'&&n++<10)Season.advance(L);Hub.go('week');return L.s.awards.find(a=>a.k==='heisman').win.nm===w})()")
    await pg.wait_for_timeout(300)
    ok=res['before']==False and res['phase']=='post1' and res['card'] and res['opened'] and res['slate'] and res['t2'] and res['tf'] and not res['overflow'] and res['end'] and not errs
    print(name,'OK' if ok else 'FAIL',res,errs[:3]);await pg.close();return ok
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME);r=[await run(b,k,*v) for k,v in SIZES.items()];await b.close()
    print('ALL OK' if all(r) else 'SOME FAILED');sys.exit(0 if all(r) else 1)
asyncio.run(main())
