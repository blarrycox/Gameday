"""The Drive look (drive.js): field home screen, tickets (open, flip, drag to tear, starts the game), stubs, the postseason field,
switching to the classic look and back, and page overflow on every size. Usage: python3 tests/browser/driveqa.py [sizes]"""
import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import asyncio
from common import *
SHOT=os.path.join(OUT,"drive_")
SIZES_ALL={'phone':(390,844),'small':(360,640),'land':(844,390),'duoO':(860,900),'duoR':(669,950),'duoRL':(950,669),'ipadP':(820,1180),'lt':(1440,860)}
SIZES={k:v for k,v in SIZES_ALL.items() if len(sys.argv)<2 or k in sys.argv[1].split(',')}
OVF="document.documentElement.scrollWidth>innerWidth+1||document.getElementById('hBody').scrollWidth>document.getElementById('hBody').clientWidth+1"
async def run(b,name,w,h):
    pg=await b.new_page(viewport={'width':w,'height':h});pg.set_default_timeout(20000);await fonts(pg)
    await pg.add_init_script("setInterval(()=>document.querySelectorAll('.tkz,.moment,.tip').forEach(e=>e.remove()),50)")
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' and 'ERR_' not in m.text else None)
    sh=lambda n:pg.screenshot(path=SHOT+name+'_'+n+'.png');ev=pg.evaluate;res={};bad=[]
    def ck(k,v):
        res[k]=v
        if not v:bad.append(k)
    await pg.goto(BASE+'/index.html');await pg.wait_for_timeout(600)
    await pg.click('#mDyn');await pg.fill('#nCoach','Test Coach');await pg.click('#nStart [data-v="pick"]');await pg.select_option('#nSel','msst')
    await pg.click('#nMan [data-v="deep"]');await pg.click('#nGo');await pg.wait_for_timeout(500)
    ck('field',await ev("!!document.querySelector('.dvf #fNow')"))
    inview="(()=>{const r=document.getElementById('fNow').getBoundingClientRect(),b=document.getElementById('hBody').getBoundingClientRect();return r.top<b.bottom-60&&r.bottom>b.top+60})()"
    ck('inView',await ev(inview))
    # sim week by week with the real button until there is a game this week and one behind
    for _ in range(5):
        x=await pg.query_selector('#hSim') or await pg.query_selector('#hNext');await x.click();await pg.wait_for_timeout(120)
    for _ in range(3):
        if await pg.query_selector('#hPlay'):break
        await pg.click('#hNext');await pg.wait_for_timeout(120)
    await pg.wait_for_timeout(700);ck('inViewLater',await ev(inview));await sh('field');ck('fits',not await ev(OVF))
    # past stub, future ticket
    await pg.click('.dvpst[data-tk]');ck('stubScore',await ev("/\\d+-\\d+/.test(document.querySelector('.tks').textContent)&&!document.getElementById('tkGo')"));await pg.click('.tkx')
    await pg.click('.dvfut[data-tk]');ck('future',await ev("!!document.querySelector('.tkr.dead')&&!document.getElementById('tkGo')"));await pg.keyboard.press('Escape');ck('esc',not await pg.query_selector('.tko'))
    # tonight's ticket: front, back, small pull springs back
    await pg.click('#hPlay');await pg.wait_for_timeout(350);await sh('ticket')
    ck('namesFit',await ev("[...document.querySelectorAll('.tkn b')].every(e=>e.scrollWidth<=e.clientWidth+1)"));ck('tkFits',await ev("document.querySelector('.tko').scrollWidth<=innerWidth"))
    t0=(await pg.inner_text('.tkh span:last-child')).split(', ')[-1]
    await pg.click('[data-flip]');await pg.wait_for_timeout(450);ck('back',await ev("!document.querySelector('.tkk').hidden"));await sh('back');await pg.click('[data-flip]');await pg.wait_for_timeout(450)
    g=await pg.query_selector('#tkGo');await g.scroll_into_view_if_needed()
    async def pull(d):
        r=await g.bounding_box();x,y=r['x']+90,r['y']+20;await pg.mouse.move(x,y);await pg.mouse.down()
        for i in range(1,6):await pg.mouse.move(x,y+d*i/5)
        await pg.mouse.up();await pg.wait_for_timeout(600)
    await pull(25);ck('springBack',bool(await pg.query_selector('.tko')))
    await pull(110);await pg.wait_for_timeout(500);ck('gameStarts',await ev("!document.getElementById('game').hidden&&!!CFB.g"));ck('ticketGone',not await pg.query_selector('.tko'))
    slot=await ev("App.kick(CFB.g.T[0].t.id,CFB.g.T[1].t.id,`${Hub.L.s.year}w${Hub.L.s.week}`)");ck('timeMatches',t0=={'noon':'12:00 PM','late':'3:30 PM','night':'7:30 PM'}[slot])
    await ev("App.show('hub');Hub.render()")
    # classic and back
    before=await ev("JSON.stringify(Hub.L.s.rec[Hub.L.follow])")
    await ev("App.setLook('classic')");await pg.wait_for_timeout(200);ck('classic',await ev("!!document.querySelector('.mu2')&&!document.querySelector('.dvf')&&!document.body.classList.contains('lkd')"));await sh('classic')
    await pg.click('[data-g="league"]');ck('classicSched',bool(await pg.query_selector('[data-t="sched"]')));await ev("App.setLook('drive');Hub.go('week')");ck('driveBack',bool(await pg.query_selector('.dvf')))
    ck('sameSave',before==await ev("JSON.stringify(Hub.L.s.rec[Hub.L.follow])"))
    # every hub page fits
    for t in ['recruit','depth','roster','top25','stand','cfp','lead','tstats','stubs','career','prog','awards','records','news']:
        await ev(f"Hub.go('{t}')")
        if await ev(OVF):bad.append('overflow '+t)
        if t in('roster','recruit','stand','stubs'):await sh(t)
    # the postseason field, put in the playoff as a 6 seed
    await ev("(()=>{const L=Hub.L;let n=0;while(L.s.phase==='reg'&&n++<30)Season.advance(L);Hub.go('week')})()");await pg.wait_for_timeout(250);ck('ccg',await ev("document.querySelectorAll('.dvf.dvpsn .dvr').length===6"));await sh('ccg')
    await ev("(()=>{const L=Hub.L;const me=L.follow;for(const k in L.s.rec)if(k!==me){}Season.advance(L);const s=L.s;if(!s.cfp.seeds.includes(me)){const o=s.cfp.seeds[5];s.cfp.seeds[5]=me;for(const g of s.games)if(g.type==='cfp1'){if(g.a===o)g.a=me;if(g.h===o)g.h=me}s.games=s.games.filter(g=>!(g.type==='bowl'&&(g.a===me||g.h===me)))}Hub.go('week')})()")
    await pg.wait_for_timeout(250);await sh('cfp');ck('cfpText',await ev("/seed, \\d wins? away/.test(document.querySelector('.dvez').textContent)"));await pg.click('[data-reg]');ck('regOpens',await ev("document.querySelectorAll('.dvf .dvr').length>15"))
    pl=await pg.query_selector('#hPlay')
    if pl:await pl.click();await pg.wait_for_timeout(300);await sh('cfpticket');await pg.click('.tkx')
    await ev("(()=>{const L=Hub.L;let n=0;while(L.s.phase!=='done'&&n++<9)Season.advance(L);Hub.go('week')})()");await pg.wait_for_timeout(200);await sh('done')
    ck('stubsAll',await ev("Hub.L.stubs.length===Hub.L.s.games.filter(g=>g.played&&(g.a===Hub.L.follow||g.h===Hub.L.follow)).length"));ck('fitsDone',not await ev(OVF))
    await pg.close();print(name,'PASS' if not bad and not errs else 'FAIL',bad,errs[:4],flush=True)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME)
        sem=asyncio.Semaphore(3)
        async def one(k,w,h):
            async with sem:await run(b,k,w,h)
        await asyncio.gather(*[one(k,w,h) for k,(w,h) in SIZES.items()]);await b.close()
asyncio.run(main())
