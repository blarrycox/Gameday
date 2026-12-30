"""The visual pass (0.22): leaders in school colors, drawn trophies, roster cards, one line of sections on phones, the field beside the cards,
split Exhibition ticket, challenge tickets. python3 tests/browser/visqa.py [sizes] [drive|classic]"""
import sys
from common import *
SZ={'phone':(390,844),'small':(360,640),'phL':(844,390),'duoC':(466,678),'duoR':(669,950),'duoRL':(950,669),'ipadP':(820,1180),'ipadL':(1180,820),'lt':(1440,860)}
A=sys.argv[1:];look=([a for a in A if a in('drive','classic')] or ['drive'])[0];ns=[a for a in A if a in SZ] or list(SZ);bad=[]
async def one(b,n):
    w,h=SZ[n];tag=f'{look}_{n}';c=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=2);pg=await c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    async def shot(k):await pg.wait_for_timeout(450);await pg.screenshot(path=os.path.join(OUT,f'vis_{tag}_{k}.png'))
    def ok(v,t):
        if not v:bad.append(f'{tag}: {t}')
    side=lambda:pg.evaluate("()=>{const b=document.getElementById('hBody')||document.body;return document.documentElement.scrollWidth>innerWidth+1||b.scrollWidth>b.clientWidth+1}")
    await pg.goto(BASE+'/index.html')
    await pg.evaluate("l=>{localStorage.setItem('gd-pref',JSON.stringify({look:l,wd:true}));const L=Season.newLeague({mode:'dynasty',follow:'lsu',realism:2,coachName:'Coach'});for(let i=0;i<6||!Season.myGame(L);i++)Season.advance(L);L.coach.troph.push({k:'bowl',y:2026,team:'lsu',t:'Test Bowl'});Store.save('auto',L)}",look)
    await pg.reload();await pg.wait_for_timeout(700);await pg.click('#mDyn');await pg.wait_for_selector('#planC');await pg.wait_for_timeout(500);await shot('home')
    if look=='drive':
        r=await pg.evaluate("()=>{const f=document.querySelector('.dvf'),n=document.getElementById('fNow').getBoundingClientRect(),b=document.getElementById('hBody').getBoundingClientRect(),own=getComputedStyle(f).position==='sticky',p=document.getElementById('planC').getBoundingClientRect(),q=document.getElementById('hPlay').getBoundingClientRect();return {own,play:q.top>=b.top-1&&q.bottom<=b.bottom+1,plan:p.top>=b.top-1&&p.top<b.bottom,foot:f.getBoundingClientRect().bottom<=innerHeight+1}}")
        ok(r['play'] or h<450,f'Play is out of view {r}')
        ok(r['own']==(w>=760),f'field scrolls on its own: {r}')
        if w>=760:ok(r['plan'] and r['foot'],f'cards or field cut off {r}')
    G={'recruit':'team','depth':'team','roster':'team','career':'awr','prog':'awr','awards':'awr','records':'awr','news':'week'}
    for t in ['recruit','depth','roster','top25','stand','cfp','lead','tstats','career','prog','awards','records','news']:
        await pg.click(f'#hTabs [data-g={G.get(t,"league")}]');await pg.click(f'.subtabs [data-t={t}]');await pg.wait_for_timeout(120);ok(not await side(),f'{t} scrolls sideways')
        if look=='drive' and w<700:ok(await pg.evaluate("()=>{const b=[...document.querySelectorAll('.subtabs button')].map(e=>e.getBoundingClientRect());return b.every(r=>Math.abs(r.top-b[0].top)<2&&r.right<=innerWidth+1&&r.height>=43)}"),f'{t}: sections not on one line')
        ok(not await pg.query_selector('#hBody .sheet .sheet'),f'{t}: a card inside a card')
        if t in('top25','cfp','lead','awards','tstats'):ok(await pg.query_selector('#hBody .p1'),f'{t}: no leader row')
        if t=='lead' and look=='drive':ok(await pg.evaluate("[...document.querySelectorAll('#hBody .pr.p1 b')].every(e=>e.scrollWidth<=e.clientWidth+1)"),'a leader\'s name is cut off')
        if t=='career':ok(await pg.evaluate("document.querySelectorAll('.shelf .tart').length===6&&document.querySelectorAll('.shelf .won').length===1"),'trophies on the shelf')
        if t in('roster','top25','lead','career'):await shot(t)
    await pg.goto(BASE+'/index.html');await pg.wait_for_timeout(500);await pg.click('#mEx');await pg.select_option('#selA','clem');await pg.select_option('#selH','lsu');await pg.wait_for_timeout(200);await shot('setup')
    ok(not await side(),'setup scrolls sideways');ok(await pg.evaluate("()=>{const b=[...document.querySelectorAll('#segD button')];const t=b.map(e=>e.getBoundingClientRect().top);return b.every(e=>e.scrollWidth<=e.clientWidth+1&&e.getBoundingClientRect().right<=innerWidth)&&Math.max(...t)-Math.min(...t)<2}"),'difficulty names do not fit')
    await pg.goto(BASE+'/index.html');await pg.wait_for_timeout(500);await pg.click('#mChal');await pg.wait_for_timeout(300);await shot('chal');ok(not await side(),'challenges scroll sideways')
    r=await pg.evaluate("[...document.querySelectorAll('.chf')].map((e,i)=>{const x=parseFloat(e.querySelector('svg').style.left),c=Chal.C[i];return Math.abs(x-(10+(c.mine?c.ball:100-c.ball))/1.2)<.1})");ok(len(r)==10 and all(r),f'ball drawn in the wrong spot {r}')
    if errs:bad.append(f'{tag}: {errs[:3]}')
    await c.close();print(tag,'done',flush=True)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**({'executable_path':os.environ['CHROME_PATH']} if os.environ.get('CHROME_PATH') else {}))
        for n in ns:
            try:await one(b,n)
            except Exception as e:bad.append(f'{look}_{n} stopped: {str(e)[:200]}')
        await b.close()
    print('\n'.join(bad));print('problems',len(bad));sys.exit(1 if bad else 0)
asyncio.run(main())
