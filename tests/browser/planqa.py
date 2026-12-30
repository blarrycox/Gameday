"""Playbooks, game plan, Exhibition players to watch and quick challenges, on every size.
python3 tests/browser/planqa.py [sizes] [drive|classic]"""
import sys
from common import *
SZ={'phone':(390,844),'small':(360,640),'phL':(844,390),'duoC':(466,678),'duoR':(669,950),'duoRL':(950,669),'ipadP':(820,1180),'ipadL':(1180,820),'lt':(1440,860)}
A=sys.argv[1:];look=([a for a in A if a in('drive','classic')] or ['drive'])[0];ns=[a for a in A if a in SZ] or list(SZ);bad=[]
FIT="""q=>{const o=[],W=innerWidth;if(document.documentElement.scrollWidth>W+1)o.push('page scrolls sideways');for(const e of document.querySelectorAll(q+' button,'+q+' p,'+q+' b,'+q+' select,'+q+' h2,'+q+' small')){const r=e.getBoundingClientRect();if(!r.width)continue;if(r.left<-1||r.right>W+1)o.push('off screen: '+e.textContent.slice(0,40));if(e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=='inline'&&e.tagName!=='SELECT')o.push('cut off: '+e.textContent.slice(0,40));if(e.tagName==='BUTTON'&&r.height<39.5&&!e.closest('.back'))o.push('small button '+Math.round(r.height)+' '+e.textContent.slice(0,30))}return [...new Set(o)]}"""
async def one(b,n):
    w,h=SZ[n];tag=f'{look}_{n}';c=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=2);pg=await c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    async def shot(k,full=False):await pg.screenshot(path=os.path.join(OUT,f'plan_{tag}_{k}.png'),full_page=full)
    async def fit(q,k):
        for x in await pg.evaluate(FIT,q):bad.append(f'{tag} {k}: {x}')
    def ok(v,t):
        if not v:bad.append(f'{tag}: {t}')
    await pg.goto(BASE+'/index.html');await pg.evaluate("l=>localStorage.setItem('gd-pref',JSON.stringify({look:l,cam:'3d',wd:true,cpu:1.8,qs:2,tips:{air:1,call:1,pocket:1,run:1,def:1,dctl:1}}))",look)
    for mode in('season','dynasty'):
        await pg.evaluate("m=>{const L=Season.newLeague({mode:m,follow:'lsu',realism:2,coachName:'T'});L.qlen=300;while(!Season.myGame(L))Season.advance(L);Store.save('auto',L)}",mode);await pg.reload();await pg.wait_for_timeout(700);await pg.evaluate("SFX.set&&SFX.set(false)")
        if mode=='season':await shot('menu');await fit('#menu','menu')
        await pg.click('#mSeason' if mode=='season' else '#mDyn');await pg.wait_for_selector('#planC',timeout=8000);await pg.wait_for_timeout(500);await shot(mode+'_home')
        if look=='drive':
            ok(await pg.evaluate("()=>{const r=[...document.querySelectorAll('.dvcur .dvtd')].map(e=>e.getBoundingClientRect());return r.every((a,i)=>!i||a.top>=r[i-1].bottom-1)}"),'links on the field run together');ok('Set your game plan' in await pg.inner_text('.dvpl'),'no game plan button on the field');await pg.click('.dvpl');await pg.wait_for_timeout(700);ok(await pg.evaluate("()=>{const r=document.getElementById('planC').getBoundingClientRect();return r.top<innerHeight*.6&&r.top>-5}"),'game plan button did not go to the card')
        else:await pg.evaluate("document.getElementById('planC').scrollIntoView()")
        ks=['run','cover','prot']
        for k in ks:await pg.click(f'[data-act=plan][data-v={k}]');await pg.wait_for_timeout(120)
        on=await pg.evaluate("[...document.querySelectorAll('#planC [aria-pressed=true]')].map(e=>e.dataset.v)");ok(sorted(on)==['cover','prot'],f'plan picks {on}')
        await pg.evaluate("document.getElementById('planC').scrollIntoView()");await pg.wait_for_timeout(200);await shot(mode+'_plan');await fit('#planC','plan')
        base=await pg.evaluate("()=>{const L=Hub.L,g=Season.myGame(L),t=Season.team(L,L.follow);return [t.roster.CB1.o,t.roster.OL1.o,t.roster.RB.o]}")
        await pg.evaluate("document.getElementById('hQuick').click()");await pg.wait_for_selector('#game:not([hidden])',timeout=6000);await pg.wait_for_timeout(300)
        now=await pg.evaluate("()=>{const r=CFB.g.T[CFB.g.user].t.roster;return [r.CB1.o,r.OL1.o,r.RB.o,CFB.g.log.some(l=>/worked all week/.test(l.text))]}")
        ok(now[0]>=min(99,base[0]+1) and now[1]>=min(99,base[1]+1) and now[2]==base[2] and now[3],f'plan not in the game {base} {now}')
    await pg.goto(BASE+'/index.html');await pg.wait_for_timeout(600);await pg.click('#mEx');await pg.wait_for_timeout(500);await pg.select_option('#selA','navy');await pg.select_option('#selH','ttu');await pg.wait_for_timeout(200)
    t=await pg.inner_text('#exW');ok('option' in t and 'air raid' in t and len(await pg.query_selector_all('#exW span'))==6,'players to watch: '+t);await shot('setup');await shot('setup_full',True);await fit('#setup','setup')
    ok(await pg.evaluate("()=>{const r=document.getElementById('start').getBoundingClientRect();return r.top<innerHeight-30}"),'Kick off is below the screen')
    # option football by touch: your own playbook on top, Pitch button, the back ends up with it
    await pg.evaluate("()=>{const W=App.exWorld();App.startGame({A:Season.team(W,'lsu'),H:Season.team(W,'navy'),user:1,qlen:900,diff:0,wx:'clear',chal:Chal.C[0]})}");await pg.wait_for_selector('[data-p=triple]',timeout=6000);await pg.wait_for_timeout(300);await shot('sheet')
    ok('your playbook: option' in (await pg.inner_text('#call')).lower(),'playbook not first: '+(await pg.inner_text('#call'))[:60]);await fit('#call','sheet')
    got=0
    for i in range(4):
        await pg.evaluate("()=>{const g=CFB.g;g.kick=false;g.poss=1;g.ball=30;g.down=1;g.togo=10;g.clock=600;App._next()}");await pg.wait_for_selector('#call [data-p=triple]',timeout=6000);await pg.evaluate("document.querySelector('#call [data-p=triple]').click()");await pg.wait_for_timeout(150);await pg.click('#aSnap')
        try:
            await pg.wait_for_function("document.getElementById('aPitch')&&Field.canPitch()",timeout=3000)
            if i==0:await shot('pitch');await fit('#acts','pitch')
            if await pg.evaluate("Field.canPitch()"):
                await pg.evaluate("document.getElementById('aPitch').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))||1");await pg.evaluate("Field.state.pitched||document.getElementById('aPitch')?.click()");await pg.wait_for_timeout(60)
                if await pg.evaluate("Field.state.pitched&&Field.state.carrier&&Field.state.carrier.pos==='RB'"):got+=1;ok(not await pg.query_selector('#aPitch'),'Pitch still showing after the pitch')
        except Exception as e:pass
        try:await pg.wait_for_function("Field.phase!=='live'",timeout=15000)
        except Exception:bad.append(tag+': option play never ended')
        await pg.wait_for_timeout(150)
    ok(got>=2,f'pitch worked {got} of 4')
    # challenges
    await pg.goto(BASE+'/index.html');await pg.wait_for_timeout(500);await pg.click('#mChal');await pg.wait_for_timeout(300);await shot('chal');await shot('chal_full',True);await fit('#chal','challenges')
    for cid in await pg.evaluate("Chal.C.map(c=>c.id)"):
        await pg.click(f'[data-ch={cid}]');await pg.wait_for_timeout(250)
        r=await pg.evaluate("i=>{const g=CFB.g,c=Chal.C.find(x=>x.id===i),s=a=>a.reduce((x,y)=>x+y,0);return [g.T[1].pts===s(c.me)&&g.T[0].pts===s(c.op),g.poss===(c.mine?1:0),g.ball===c.ball,c.ot?g.ot===1:g.q===4&&g.clock===c.clock,g.tos.join()===c.tos[1]+','+c.tos[0],!document.querySelector('.venue,.ctoss')]}",cid)
        ok(all(r),f'challenge {cid} set up wrong {r}');ok(await pg.evaluate("[...document.querySelectorAll('#call button,#acts button')].some(b=>b.getClientRects().length)"),f'challenge {cid}: nothing to press')
        if cid in('drill','stand'):await shot('ch_'+cid)
        await pg.click('#quit');await pg.wait_for_selector('#chal:not([hidden])',timeout=3000)
    await pg.click('[data-chq=drill]');await pg.wait_for_selector('#game.qc',timeout=4000)
    await pg.evaluate("()=>{const g=CFB.g;g.T[1].pts=99;g.clock=1;g.poss=0;g.ball=50;g.down=1;g.togo=10;let n=0;while(!g.over&&n++<50)CFB.step();App._next();Quick.hurry()}")
    for _ in range(30):
        if await pg.query_selector('.fin'):break
        await pg.evaluate("()=>{const f=document.querySelector('#fYes');if(f)f.click();Quick.hurry()}");await pg.wait_for_timeout(100)
    ok('challenge beaten' in (await pg.inner_text('.fin')).lower(),'no beaten message');await shot('beaten');await fit('.fin','final')
    await pg.click('#toMenu',timeout=4000);await pg.wait_for_timeout(200);ok('1 of 10' in await pg.inner_text('#chN'),'not counted');ok('beaten on' in (await pg.inner_text('#chL')).lower(),'no badge')
    if errs:bad.append(f'{tag}: {errs[:3]}')
    await c.close();print(tag,'done',flush=True)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**({'executable_path':os.environ['CHROME_PATH']} if os.environ.get('CHROME_PATH') else {}))
        for i in range(0,len(ns),3):
            r=await asyncio.gather(*[one(b,n) for n in ns[i:i+3]],return_exceptions=True)
            for n,x in zip(ns[i:i+3],r):
                if isinstance(x,Exception):bad.append(f'{look}_{n}: {str(x)[:1200]}')
        await b.close()
    print('\n'.join(bad));print('problems',len(bad));sys.exit(1 if bad else 0)
asyncio.run(main())
