"""Penalties on screen: false start, free play (picked off: it doesn't count), roughing, a declined flag, theirs, the yellow chip, no overflow,
and the Settings switch. Flags are forced through Field._fs, _off and _rough.
python3 tests/browser/flagqa.py [sizes] [drive|classic]"""
import sys
from common import *
SZ={'phone':(390,844),'small':(360,640),'phL':(844,390),'duoC':(466,678),'duoR':(669,950),'duoRL':(950,669),'ipadP':(820,1180),'ipadL':(1180,820),'lt':(1440,860)}
look=([a for a in sys.argv[1:] if a in('drive','classic')] or ['drive'])[0];ns=[a for a in sys.argv[1:] if a in SZ] or list(SZ);bad=[]
START="""()=>{const T=id=>FBS.byId[id];App.startGame({A:T('uga'),H:T('lsu'),user:1,qlen:300,diff:2,wx:'clear'});}"""
SPOT="""([poss,down,togo])=>{const g=CFB.g;Object.assign(g,{kick:false,conv:false,pendRet:null,poss,ball:40,down,togo,q:1,clock:280,drive:{team:poss,start:40,plays:0,q:1,clock:280,ot:0}});Field.clear();App._next()}"""
async def one(b,n):
    w,h=SZ[n];c=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=2);pg=await c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    ck=lambda k,v:None if v else bad.append(f'{n}: {k}')
    await pg.goto(BASE+'/index.html');await pg.evaluate("l=>localStorage.setItem('gd-pref',JSON.stringify({look:l,cam:'3d',wd:true,cpu:1.8,tips:{air:1,call:1,pocket:1,run:1,def:1,dctl:1}}))",look);await pg.reload();await pg.wait_for_timeout(500);await pg.evaluate(START)
    for _ in range(12):
        await pg.wait_for_timeout(250)
        for s in ['.skip','#coinGo','.pgx .go','.tko .tkx']:
            e=await pg.query_selector(s)
            if e and await e.is_visible():await e.click()
        if await pg.evaluate("!!document.querySelector('#call button')||!!CFB.g&&!CFB.g.kick"):break
    async def ready():
        try:await pg.wait_for_function("document.querySelector('#call [data-p=verts]')&&Field.phase==='pre'",timeout=9000);return True
        except Exception:return False
    async def shot(k):await pg.screenshot(path=os.path.join(OUT,f'flag_{look}_{n}_{k}.png'))
    async def chip(want):
        try:await pg.wait_for_selector('#stage .flg',timeout=9000)
        except Exception:bad.append(f'{n}: no chip for {want}');return
        t=await pg.inner_text('#stage .flg');ck(f'chip says {t!r}, wanted {want}',want.lower() in t.lower())
        ck('chip fits',await pg.evaluate("()=>{const r=document.querySelector('#stage .flg').getBoundingClientRect(),s=document.getElementById('stage').getBoundingClientRect();return r.left>=s.left&&r.right<=s.right&&r.bottom<=s.bottom}"))
    await pg.evaluate("document.head.insertAdjacentHTML('beforeend','<style>.ctoss,.bcdd{display:none!important}</style>')")
    # 1 false start
    await pg.evaluate(SPOT,[1,2,7]);ck('sheet',await ready())
    await pg.evaluate("()=>{document.querySelector('#call [data-p=verts]').click();Field._fs()}")
    ck('whistle right away',await pg.evaluate("Field.phase==='dead'"));await pg.wait_for_timeout(500);await shot('1falsestart');await chip('False start');await shot('2chip')
    ck('2nd and 12',await ready() and await pg.evaluate("[CFB.g.ball,CFB.g.down,CFB.g.togo].join()")=='35,2,12')
    # 2 offside, then a pick: it comes back
    async def free():
        await pg.evaluate("()=>{document.querySelector('#call [data-p=verts]').click();Field.state.info.pens=false;document.getElementById('aSnap').click();Field.state.info.pens=true;Field._off()}")
    await pg.evaluate(SPOT,[1,3,9]);await ready();await free();await pg.wait_for_timeout(350)
    ck('free play',await pg.evaluate("Field.free()&&Field.state.banner.txt==='FREE PLAY'"));await shot('3free')
    await pg.evaluate("()=>{const s=Field.state;Field._end({kind:'int',newBall:50,text:'Picked off.'},'INTERCEPTED','bad')}");await pg.wait_for_timeout(500);await shot('4comesback');await chip('Offside')
    ck('no turnover',await ready() and await pg.evaluate("[CFB.g.ball,CFB.g.down,CFB.g.togo,CFB.g.poss,CFB.g.T[1].to].join()")=='45,3,4,1,0')
    # 3 roughing on a completion
    await pg.evaluate(SPOT,[1,1,10]);await ready();await free();await pg.evaluate("()=>{Field.state.free=0}");await pg.wait_for_function('Field.state.t>.45',timeout=6000)
    await pg.evaluate("()=>{const s=Field.state;Field.throwSpot(s.qb.x+4,s.los+14);const d=s.D.find(d=>d.role==='rush');s.info.pens=false;const f=()=>{if(Field.phase!=='live'||s.rgh)return;d.stun=0;d.x=s.qb.x+.5;d.y=s.qb.y+.5;Field._rough();requestAnimationFrame(f)};f()}")
    try:await pg.wait_for_function("Field.state.rgh===1",timeout=4000)
    except Exception:bad.append(f'{n}: roughing never came')
    await pg.wait_for_timeout(250);await shot('5rough');await chip('Roughing');await shot('7chip');ck('15 and a first',await ready() and await pg.evaluate("CFB.g.down===1&&CFB.g.ball>=55&&CFB.g.T[0].peny>=15"))
    # 4 settings: off means off, and it's remembered
    await pg.evaluate("()=>{const d=document.getElementById('mSet');d.click()}");await pg.wait_for_timeout(200);b2=await pg.query_selector('#setList [data-k=pen][data-v=false]');ck('setting',bool(b2))
    if b2:
        await b2.scroll_into_view_if_needed();await shot('6setting');await pg.evaluate("document.querySelector('#setList [data-k=pen][data-v=false]').click();document.getElementById('setClose').click()")
        ck('saved',await pg.evaluate("JSON.parse(localStorage.getItem('gd-pref')).pen===false&&CFB.g.nopen===true"));await pg.evaluate(SPOT,[1,2,7]);await ready();ck('field knows',await pg.evaluate("Field.state.info.pens===false"))
        pass
    ck('overflow',await pg.evaluate("document.documentElement.scrollWidth<=innerWidth"))
    if errs:bad.append(f'{n}: {errs[:2]}')
    print(n,look,'done');await c.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME)
        for i in range(0,len(ns),2):await asyncio.gather(*[one(b,n) for n in ns[i:i+2]])
        await b.close()
    print('flagqa FAILED '+str(bad) if bad else 'flagqa all clean');sys.exit(bool(bad))
asyncio.run(main())
