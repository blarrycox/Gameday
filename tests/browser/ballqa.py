"""An incomplete pass in the real game: the ball has to bounce, roll and stop where you can see it, before the next play comes up.
python3 tests/browser/ballqa.py [sizes] [film] [edge]   edge throws them out of bounds, film saves a strip of pictures of one ball in tests/out"""
import sys
from common import *
SZ={'phone':(390,844),'duoC':(466,678),'duoRL':(950,669),'ipadP':(820,1180),'lt':(1440,860)}
A=sys.argv[1:];ns=[a for a in A if a in SZ] or list(SZ);bad=[]
WATCH="""()=>{window.__b=null;const S=Field.state;const f=()=>{const s=Field.state,b=s&&s.ball;if(s!==S||s.phase==='pre')return;
 if(s.phase==='dead'){if(!window.__b)window.__b={kind:s.res&&s.res.kind,text:s.res&&s.res.text,p:[],t0:performance.now(),state:b.state};
  if(b.state==='loose'){const q=Field._scr(b.x,b.y);window.__b.p.push([(performance.now()-window.__b.t0)/1000,b.x,b.y,b.h,Math.hypot(b.vx,b.vy),q[0],q[1],b.vh])}window.__b.end=(performance.now()-window.__b.t0)/1000}
 requestAnimationFrame(f)};f()}"""
async def one(b,n):
    w,h=SZ[n];c=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=2);pg=await c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(BASE+'/index.html');await pg.evaluate("localStorage.setItem('gd-pref',JSON.stringify({wd:false,tips:{air:1,call:1,pocket:1,run:1,def:1,kick:1}}))");await pg.reload();await pg.wait_for_timeout(700)
    await pg.click('#mEx');await pg.wait_for_timeout(300);await pg.evaluate("document.getElementById('start').click()");got=0;tries=0;film=0
    for i in range(260):
        if got>=3 or tries>14:break
        if await pg.evaluate("!!document.querySelector('#call button[data-p=\"dagger\"]')"):
            tries+=1;await pg.evaluate("document.querySelector('#call button[data-p=\"dagger\"]').click()");await pg.wait_for_timeout(200)
            await pg.evaluate("document.getElementById('aSnap').click()");await pg.wait_for_timeout(850)
            await pg.evaluate(WATCH);ok=await pg.evaluate("([t,E])=>{const s=Field.state;if(!s||s.phase!=='live')return 0;const e=s.O.filter(p=>p.route&&p.pos!=='RB')[t%3];return Field.throwSpot(e.x+e.vx+(E?(e.x>26?30:-30):t%2?6:-5),Math.min(108,e.y+e.vy*1.1+(t%3)*4),null)}",[tries,'edge' in A])
            if not ok:continue
            try:await pg.wait_for_function("window.__b||Field.state.carrier",timeout=6000)
            except Exception:continue
            if 'film' in A and not film and await pg.evaluate("window.__b&&window.__b.state==='loose'"):
                film=1
                for k in range(9):await pg.screenshot(path=os.path.join(OUT,f'ball_{n}_{k}.png'))
            # until the game itself moves on: a slow computer needs longer than the 3.2 s the game allows
            try:await pg.wait_for_function("Field.phase!=='dead'",timeout=20000)
            except Exception:pass
            r=await pg.evaluate("window.__b")
            if not r or r['kind']!='inc' or r['state']!='loose':continue
            got+=1;P=r["p"];C=await pg.evaluate("(()=>{const c=document.querySelector(\"#stage canvas\");return [c.clientWidth,c.clientHeight]})()");ups=sum(1 for a,z in zip(P,P[1:]) if z[7]>a[7]+1);last=P[-1];hop=max([q[3] for q in P if q[0]>.5] or [0]);run=((last[1]-P[0][1])**2+(last[2]-P[0][2])**2)**.5
            vis=sum(1 for q in P if 0<=q[5]<=C[0] and 0<=q[6]<=C[1])/len(P)
            print(n,r['text'][:46],'| on screen',round(r['end'],2),'s | hops',ups,'| went',round(run,1),'yd | speed at the end',round(last[4],2),'| in view',round(vis,2),flush=True)
            if ups<2:bad.append(f'{n}: only {ups} hops')
            if last[4]>1.2 or last[3]>.15:bad.append(f'{n}: cleared while still moving {last[4]:.1f}')
            if vis<.65 or not(0<=last[5]<=C[0] and 0<=last[6]<=C[1]):bad.append(f'{n}: ball out of view {vis:.2f}')
            continue
        await pg.evaluate("()=>{for(const q of ['#aXP','#aSkip','#aDeep','#call button[data-d]']){const e=document.querySelector(q);if(e){e.click();return}}const a=document.querySelector('#call button[data-p]');if(a){a.click();const s=document.getElementById('aSnap');s&&s.click()}}");await pg.wait_for_timeout(350)
    if got<1:bad.append(f'{n}: never saw an incompletion')
    if errs:bad.append(f'{n}: {errs[:3]}')
    await c.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**({'executable_path':os.environ['CHROME_PATH']} if os.environ.get('CHROME_PATH') else {}))
        for n in ns:
            try:await one(b,n)
            except Exception as e:bad.append(f'{n} stopped: {str(e)[:300]}')
        await b.close()
    print('\n'.join(bad));print('problems',len(bad));sys.exit(1 if bad else 0)
asyncio.run(main())
