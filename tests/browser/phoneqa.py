"""Coach's Phone (phone.js): texts arrive once, replies do the real thing (promise snaps, let him go, rush back, open lineup and
recruiting), unread counts clear, nothing shows in Season mode or the Classic look, and it fits every size. Usage: python3 tests/browser/phoneqa.py [sizes]"""
import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import asyncio
from common import *
SHOT=os.path.join(OUT,"phone_")
SIZES_ALL={'phone':(390,844),'small':(360,640),'land':(844,390),'duoO':(860,900),'duoR':(669,950),'duoRL':(950,669),'ipadP':(820,1180),'lt':(1440,860)}
SIZES={k:v for k,v in SIZES_ALL.items() if len(sys.argv)<2 or k in sys.argv[1].split(',')}
OVF="document.documentElement.scrollWidth>innerWidth+1||document.getElementById('hBody').scrollWidth>document.getElementById('hBody').clientWidth+1"
# a hurt player who can be rushed back, and a backup who asks to leave
SETUP="""(()=>{const L=Hub.L,s=L.s;for(let i=0;i<4;i++)Season.advance(L);const u=new Set(Object.values(Dyn.lineup(L,L.follow)).map(p=>p.id)),R=L.ros[L.follow],bench=R.filter(p=>!u.has(p.id)&&!p.inj),h=R.find(p=>u.has(p.id)&&!p.inj&&p.g==='WR');
 h.inj=2;h.injT='Ankle sprain';s.inj=s.inj||[];s.inj.push({id:h.id,nm:Dyn.nm(h),g:h.g,w:2,t:'Ankle sprain',wk:s.week});const p=bench[0];s.ask={pid:p.id,nm:Dyn.nm(p),g:p.g,wk:s.week};window.T_={h:h.id,p:p.id,n:Dyn.nm(p)};Hub.render()})()"""
async def run(b,name,w,h):
    pg=await b.new_page(viewport={'width':w,'height':h});pg.set_default_timeout(20000);await fonts(pg)
    await pg.add_init_script("setInterval(()=>document.querySelectorAll('.tkz,.moment,.tip').forEach(e=>e.remove()),50)")
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' and 'ERR_' not in m.text else None)
    sh=lambda n:pg.screenshot(path=SHOT+name+'_'+n+'.png');ev=pg.evaluate;bad=[]
    def ck(k,v):
        if not v:bad.append(k)
    async def opn(k):  # a thread you've already read can be under "older"
        if not await pg.query_selector(f'[data-ph="{k}"]'):await pg.click('[data-pha]')
        await pg.click(f'[data-ph="{k}"]')
    await pg.goto(BASE+'/index.html');await pg.wait_for_timeout(600)
    await pg.click('#mDyn');await pg.fill('#nCoach','Test Coach');await pg.click('#nStart [data-v="pick"]');await pg.select_option('#nSel','unc')
    await pg.click('#nMan [data-v="deep"]');await pg.click('#nGo');await pg.wait_for_timeout(500)
    ck('week1',await ev("Hub.L.tx.some(e=>e.a==='rec')&&Hub.L.tx.some(e=>/athletic director/.test(e.ro))"));ck('noTodo',await ev("!document.querySelector('.todo')"))
    await ev(SETUP);await pg.wait_for_timeout(200)
    n=await ev("Hub.L.tx.length");await ev("Hub.render();Hub.render()");ck('once',n==await ev("Hub.L.tx.length"))
    ck('badge',await ev("document.querySelector('[data-todo]').textContent.includes(Phone.unread()+' new text')"));await pg.click('[data-todo]');await pg.wait_for_timeout(700);await sh('list');ck('fits',not await ev(OVF))
    ck('listInView',await ev("(()=>{const r=document.querySelector('.xt').getBoundingClientRect();return r.top<innerHeight-80&&r.bottom>80})()"))
    ck('askFirst',await ev("document.querySelector('.xtr').dataset.ph==='p:'+T_.p&&!!document.querySelector('.xtr em')"))
    # answer the player
    u0=await ev("Phone.unread()");await pg.click('.xtr');await pg.wait_for_timeout(250);await sh('thread');ck('two',await ev("document.querySelectorAll('[data-rp]').length===2"));ck('thFits',await ev("document.querySelector('.xtw').scrollWidth<=document.querySelector('.xtw').clientWidth&&[...document.querySelectorAll('.xto [data-rp]')].every(b=>b.getBoundingClientRect().bottom<=innerHeight+1)"))
    await pg.click('[data-rp="promise"]');await pg.wait_for_timeout(200);await sh('answered')
    ck('promised',await ev("Hub.L.s.ask.done==='promise'&&!!Hub.L.ros[Hub.L.follow].find(p=>p.id===T_.p).pm"));ck('bubbles',await ev("document.querySelectorAll('.xtb').length>=3&&!document.querySelector('[data-rp]')"))
    await pg.keyboard.press('Escape');ck('closed',not await pg.query_selector('.xto'));ck('fewer',await ev("Phone.unread()")==u0-1)
    # trainer: rush him back, then the lineup button
    k=await ev("Hub.L.tx.filter(e=>e.a==='hurt'&&e.x.includes(T_.h)).at(-1).k");await opn(k);await pg.click('[data-rp^="rush:"]');await pg.wait_for_timeout(200)
    ck('rushed',await ev("(()=>{const p=Hub.L.ros[Hub.L.follow].find(p=>p.id===T_.h);return !p.inj&&p.rush===2})()"));await pg.click('.xtx')
    await ev("(()=>{const L=Hub.L;L.s.inj.push({id:T_.h,nm:'x',g:'WR',w:2,t:'Knee',wk:L.s.week});const p=L.ros[L.follow].find(p=>p.id===T_.h);p.rush=0;p.inj=2;p.injT='Knee';delete L.txm.k['in:'+T_.h+':'+L.s.week];const e=L.tx.filter(e=>e.a==='hurt').at(-1);delete e.r;delete e.b;Hub.render()})()")
    await opn(k);await pg.click('[data-rp="depth"]');await pg.wait_for_timeout(200);ck('lineup',await ev("!!document.querySelector('[data-t=depth][aria-pressed=true]')&&!document.querySelector('.xto')"));await ev("Hub.go('week')")
    # let him go
    await ev("(()=>{const L=Hub.L,u=new Set(Object.values(Dyn.lineup(L,L.follow)).map(p=>p.id)),p=L.ros[L.follow].filter(p=>!u.has(p.id)&&p.id!==T_.p)[1];T_.q=p.id;L.s.ask={pid:p.id,nm:Dyn.nm(p),g:p.g,wk:L.s.week};Hub.render()})()")
    await pg.click('[data-ph="p:%s"]'%await ev("T_.q"));await pg.click('[data-rp="go"]');await pg.wait_for_timeout(200);ck('gone',await ev("!Hub.L.ros[Hub.L.follow].some(p=>p.id===T_.q)"));await pg.click('.xtx')
    # every other thread's newest text can be answered, gets a real reply, and talking changes nothing in the game
    tk=await ev("""(()=>{const L=Hub.L,o=[],rest=()=>JSON.stringify({...L,tx:0,txm:0,seen:0});let n=0;
     for(const t of Phone.threads(L)){if(t.e.r||t.ans)continue;for(const w of [0,1]){delete t.e.r;delete t.e.b;Phone.open(t.k);const a=rest(),B=[...document.querySelectorAll('.xtk .say')],b=B[Math.min(w,B.length-1)];
      if(!b){if(!document.querySelector('.xtk button'))o.push('no reply '+t.k);continue}/* a full set of things to do leaves no room for small talk */b.click();n++;if(!t.e.r||!t.e.b||/undefined|NaN|null|Let me get back/.test(t.e.b))o.push(t.k+': '+t.e.b);if(rest()!==a)o.push('changed '+t.k);if(document.querySelector('.xtk .say'))o.push('twice '+t.k)}}
     const f=document.querySelector('.xto');if(f)f.querySelector('.xtx').click();return [n,o]})()""")
    ck('talk '+str(tk),tk[0]>=6 and not tk[1])
    await pg.click('.xtr');await pg.wait_for_timeout(250);await sh('talk');wide=w>=620
    ck('panes',await ev("getComputedStyle(document.querySelector('.xtv')).display==='block'")==wide);ck('cover',await ev("document.documentElement.classList.contains('cvr')"))
    if wide:
        x=await ev("document.querySelectorAll('.xtv .xtr')[1].dataset.ph");await pg.click('.xtv .xtr >> nth=1');await pg.wait_for_timeout(100);ck('switch',await ev("document.querySelector('.xtv [aria-current]').dataset.ph")==x)
    await pg.click('.xtx');ck('uncover',not await ev("document.documentElement.classList.contains('cvr')"))
    # a save and reload keeps the texts
    a=await ev("(Store.save('auto',Hub.L),JSON.stringify(Hub.L.tx))");await pg.reload();await pg.wait_for_timeout(700);await pg.click('#mDyn');await pg.wait_for_timeout(500);ck('kept',a==await ev("JSON.stringify(Hub.L.tx)"))
    # staff-run program: nothing asks you to act
    await ev("(()=>{const L=Hub.L;L.manage='light';Hub.render();Season.advance(L);Hub.render()})()");ck('light',await ev("!document.querySelector('.xtq')&&!Hub.L.tx.some(e=>e.w===Hub.L.s.week&&(e.a==='rec'||e.a==='hurt'))"))
    # the whole season, then the next one
    await ev("(()=>{const L=Hub.L;let n=0;L.manage='deep';while(L.s.phase!=='done'&&n++<30){Season.advance(L);Hub.render()}Season.autoOffseason(L);Season.nextSeason(L);Hub.go('week')})()");await pg.wait_for_timeout(200)
    ck('newYear',await ev("Phone.threads(Hub.L).every(t=>t.e.y===Hub.L.s.year)&&Hub.L.tx.length<=140&&Hub.L.tx.every(e=>!/undefined|NaN|null|  /.test(e.t+e.n+e.ro))"));ck('fits2',not await ev(OVF));await sh('year2')
    await ev("App.setLook('classic')");ck('classic',await ev("!document.querySelector('.xt')&&!!document.querySelector('.todo')"));await ev("App.setLook('drive')")
    # Season mode has no phone
    await ev("App.show('menu')");await pg.click('#mSeason');await pg.wait_for_timeout(200)
    if await pg.query_selector('#nGo') and await pg.is_visible('#nGo'):await pg.click('#nGo')
    await pg.wait_for_timeout(500);ck('season',await ev("Hub.L.mode!=='dynasty'&&!document.querySelector('.xt')&&!!document.querySelector('.dvf')"))
    await pg.close();print(name,'PASS' if not bad and not errs else 'FAIL',bad,errs[:4],flush=True)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME);sem=asyncio.Semaphore(3)
        async def one(k,w,h):
            async with sem:
                try:await run(b,k,w,h)
                except Exception as e:print(k,'FAIL',str(e)[:400],flush=True)
        await asyncio.gather(*[one(k,w,h) for k,(w,h) in SIZES.items()]);await b.close()
asyncio.run(main())
