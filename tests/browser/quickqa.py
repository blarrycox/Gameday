"""Quick Call: whole games by taps only, in every mode and both looks, plus switching to the field and back.
Checks nothing hangs, no field play shows up, nothing runs off the screen, the score is recorded, and buttons are big enough.
python3 tests/browser/quickqa.py [sizes] [drive|classic] [ex|season|dynasty|rtg|hs|ot|bench|pad]
ot: a tied game in overtime. bench: Road to Glory as the backup who comes in. pad: a stretch played with a pretend controller only"""
import sys
from common import *
SZ={'phone':(390,844),'small':(360,640),'phL':(844,390),'duoC':(466,678),'duoR':(669,950),'duoRL':(950,669),'ipadP':(820,1180),'ipadL':(1180,820),'lt':(1440,860)}
A=sys.argv[1:];look=([a for a in A if a in('drive','classic')] or ['drive'])[0];ns=[a for a in A if a in SZ] or list(SZ);modes=[a for a in A if a in('ex','season','dynasty','rtg','hs','ot','bench','pad')] or ['ex'];bad=[]
FIT="""()=>{const W=innerWidth,o=[];if(document.documentElement.scrollWidth>W+1)o.push('page scrolls sideways');for(const e of document.querySelectorAll('#acts button,#call button,.qcf,.qcr,.bug')){const r=e.getBoundingClientRect();if(!r.width)continue;if(r.left<-1||r.right>W+1)o.push('off screen: '+(e.id||e.className||e.textContent).slice(0,30));if(e.tagName==='BUTTON'&&r.height<40)o.push('short button '+e.textContent.slice(0,20)+' '+Math.round(r.height));if(e.tagName==='BUTTON'&&e.scrollWidth>e.clientWidth+2)o.push('text spills '+e.textContent.slice(0,20))}
 const q=document.querySelector('.qcr p');if(q&&q.getBoundingClientRect().height>document.querySelector('.qcr').getBoundingClientRect().height+1)o.push('result text cut: '+q.textContent.slice(0,60));
 const s=document.querySelector('#stage').getBoundingClientRect(),d=document.querySelector('#side').getBoundingClientRect();if(d.height<90)o.push('play sheet only '+Math.round(d.height)+' tall');return o}"""
# one tap: whatever a person would press next
TAP="""()=>{const v=e=>e&&!e.disabled&&e.getClientRects().length;for(const s of ['.skip','#coinGo','.pgx .go','.tko .tkx','.ctoss button','.tkz.half .tkr','.moment.half .hgo','.moment.half:not(:has(.hgo)) button']){const e=document.querySelector(s);if(v(e)){e.click();return 'x '+s}}
 if(document.querySelector('.fin'))return 'final';const c=document.querySelector('#call');if(!document.querySelector('#game.qc'))return 'not quick '+(document.querySelector('#stage').innerText||'').slice(0,60);if(Quick.busy){return 'busy'}
 const f=[...c.querySelectorAll('#fYes,#fNo')].filter(v);if(f.length){f[Math.random()*f.length|0].click();return 'flag'}
 const x=[...c.querySelectorAll('[data-x]')].filter(v);if(x.length){x[0].click();return 'kick'}
 const d=[...c.querySelectorAll('[data-d]')].filter(v);if(d.length){d[Math.random()*d.length|0].click();return 'def'}
 const s=[...c.querySelectorAll('[data-s]')].filter(v);if(s.length&&CFB.g.down===4){s[Math.random()*Math.min(2,s.length)|0].click();return 'fourth'}
 const t=[...c.querySelectorAll('.qtabs button')];if(t.length&&Math.random()<.3){t[Math.random()*5|0].click()}
 const p=[...c.querySelectorAll('[data-p]')].filter(v);if(p.length){p[Math.random()*p.length|0].click();return 'play'}return 'nothing: '+c.innerText.slice(0,80)}"""
async def play(pg,tag,n,mode,limit=95):
    seen={};stall=0;last=None;fits=0;t=0
    while t<limit*10:
        r=await pg.evaluate(TAP);k=r.split(' ')[0];seen[k]=seen.get(k,0)+1;t+=1
        if r=='final':return seen
        if k in('nothing:','not'):
            stall+=1
            if stall>30:bad.append(f'{tag}: stuck, {r}');await pg.screenshot(path=os.path.join(OUT,f'quick_stuck_{tag}.png'));return seen
        else:stall=0
        if k in('play','def','fourth','kick') and fits<14 and seen[k]%4==1:
            fits+=1;await pg.wait_for_timeout(500);o=await pg.evaluate(FIT)
            for x in o:
                if f'{tag}: {x}' not in bad:bad.append(f'{tag}: {x}')
        if k in('play','def','kick') and seen[k]==3:await pg.screenshot(path=os.path.join(OUT,f'quick_{tag}_{k}.png'))
        await pg.evaluate("Quick.hurry()");await pg.wait_for_timeout(30 if k=='busy' else 60)
    bad.append(f'{tag}: game never ended {seen}');await pg.screenshot(path=os.path.join(OUT,f'quick_stuck_{tag}.png'));return seen
async def one(b,n,mode):
    w,h=SZ[n];tag=f'{look}_{n}_{mode}';c=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=2);pg=await c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' and 'net::' not in m.text and 'Failed to load' not in m.text else None)
    await pg.goto(BASE+'/index.html');await pg.evaluate("l=>localStorage.setItem('gd-pref',JSON.stringify({look:l,cam:'3d',wd:true,cpu:1.8,qs:2,tips:{air:1,call:1,pocket:1,run:1,def:1,dctl:1}}))",look);await pg.reload();await pg.wait_for_timeout(600);await pg.evaluate("SFX.on=false")
    if mode=='ex':
        await pg.click('#mEx');await pg.wait_for_timeout(200)
        o=await pg.evaluate("()=>{const r=document.getElementById('startQ').getBoundingClientRect(),s=document.getElementById('start').getBoundingClientRect();return [r.height,r.left>=s.right-1&&r.right<=innerWidth,Math.abs(r.top-s.top)<2]}")
        if o[0]<44 or not o[1] or not o[2]:bad.append(f'{tag}: setup button {o}')
        await pg.screenshot(path=os.path.join(OUT,f'quick_{tag}_setup.png'));await pg.click('#startQ')
    elif mode=='hs':
        await pg.click('#mRtg');await pg.wait_for_selector('#rNext',timeout=6000);await pg.click('#rNext');await pg.wait_for_selector('[data-hs=quick]',timeout=6000);await pg.screenshot(path=os.path.join(OUT,f'quick_{tag}_setup.png'));await pg.click('[data-hs=quick]')
    else:
        if mode=='rtg':
            await pg.click('#mRtg');await pg.wait_for_selector('#rNext',timeout=6000);await pg.fill('#rName','Test Quarterback');await pg.click('#rNext');await pg.wait_for_timeout(300)
            while await pg.query_selector('[data-hs=sim]'):await pg.click('[data-hs=sim]');await pg.wait_for_timeout(120)
            await pg.click('#rNext');await pg.wait_for_selector('[data-commit]',timeout=9000);await pg.click('[data-commit]');await pg.wait_for_timeout(900)
            await pg.evaluate("()=>{document.querySelectorAll('.tkz,.moment').forEach(e=>e.remove());const L=Hub.L;L.rtg.starter=true;while(!Season.myGame(L)&&L.s.phase==='reg')Season.advance(L);Hub.go('week')}")
        else:
            await pg.evaluate("m=>{const L=Season.newLeague({mode:m,follow:'lsu',realism:2,coachName:'T'});L.qlen=300;while(!Season.myGame(L))Season.advance(L);Store.save('auto',L)}",mode);await pg.reload();await pg.wait_for_timeout(700);await pg.evaluate("SFX.on=false")
            await pg.click('#mSeason' if mode=='season' else '#mDyn')
        await pg.wait_for_selector('#hQuick',timeout=8000);await pg.wait_for_timeout(500);await pg.evaluate("document.getElementById('hQuick').scrollIntoView({block:'center'})");await pg.wait_for_timeout(250);await pg.screenshot(path=os.path.join(OUT,f'quick_{tag}_setup.png'));await pg.click('#hQuick')
    await pg.wait_for_selector('#game.qc',timeout=6000)
    s=await play(pg,tag,n,mode)
    pts=await pg.evaluate("[CFB.g.over,CFB.g.T.map(t=>t.pts),CFB.g.log.length,Object.keys(CFB.g.T[CFB.g.user].pl).length]")
    if not pts[0] or pts[2]<40 or pts[3]<8:bad.append(f'{tag}: odd finish {pts}')
    if not s.get('def') or not s.get('play'):bad.append(f'{tag}: never asked for a play or a defense {s}')
    await pg.screenshot(path=os.path.join(OUT,f'quick_{tag}_final.png'))
    if errs:bad.append(f'{tag}: errors {errs[:3]}')
    print(tag,pts[1],pts[2],'lines',s,flush=True);await c.close()
async def flip(b,n):
    """field -> Quick Call -> field: the same game carries on, and the field really plays again"""
    w,h=SZ[n];tag=f'{look}_{n}_flip';c=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=2);pg=await c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(BASE+'/index.html');await pg.evaluate("l=>localStorage.setItem('gd-pref',JSON.stringify({look:l,cam:'3d',wd:true,cpu:1.8,qs:2,tips:{air:1,call:1,pocket:1,run:1,def:1,dctl:1}}))",look);await pg.reload();await pg.wait_for_timeout(500);await pg.evaluate("SFX.on=false")
    await pg.evaluate("()=>{const T=id=>FBS.byId[id];App.startGame({A:T('uga'),H:T('lsu'),user:1,qlen:300,diff:2,wx:'clear'});document.head.insertAdjacentHTML('beforeend','<style>.ctoss,.bcdd{display:none!important}</style>')}")
    SPOT="""([poss,ball])=>{const g=CFB.g;Object.assign(g,{kick:false,conv:false,pendRet:null,poss,ball,down:1,togo:10,q:1,clock:280,drive:{team:poss,start:ball,plays:0,q:1,clock:280,ot:0}});document.querySelectorAll('.skip,.pgx,.tko').forEach(e=>e.remove());Field.clear();App._next()}"""
    await pg.wait_for_timeout(700)
    for poss in (1,0):
        await pg.evaluate(SPOT,[poss,40]);
        try:await pg.wait_for_selector('#aQuick',timeout=9000)
        except Exception:bad.append(f'{tag}: no Quick Call button, poss {poss}: '+await pg.inner_text('#acts'));continue
        await pg.wait_for_timeout(300);await pg.screenshot(path=os.path.join(OUT,f'quick_{tag}_{poss}.png'))
        o=await pg.evaluate("()=>[...document.querySelectorAll('#acts button')].filter(b=>{const r=b.getBoundingClientRect(),s=document.getElementById('stage').getBoundingClientRect();return r.left<s.left-1||r.right>s.right+1}).map(b=>b.textContent)")
        if o:bad.append(f'{tag}: buttons off the field {o}')
        L=await pg.evaluate("CFB.g.log.length");await pg.click('#aQuick');await pg.wait_for_selector('#game.qc #call button',timeout=4000);await pg.wait_for_timeout(200)
        await pg.click('#call [data-p]' if poss else '#call [data-d]')
        try:await pg.wait_for_function("L=>CFB.g.log.length>L&&!Quick.busy",arg=L,timeout=9000)
        except Exception:bad.append(f'{tag}: Quick play never finished')
        if poss:# their own flag or score can end the turn: put it back at midfield first
            await pg.evaluate(SPOT,[1,30]);await pg.wait_for_selector('#qField');await pg.click('#qField')
            try:
                await pg.wait_for_selector('#call [data-p=iz]',timeout=6000);await pg.click('#call [data-p=iz]');await pg.wait_for_selector('#aSnap',timeout=4000);await pg.click('#aSnap');await pg.wait_for_function("Field.phase==='live'||Field.phase==='dead'",timeout=4000)
            except Exception:bad.append(f'{tag}: field did not come back');await pg.screenshot(path=os.path.join(OUT,f'quick_stuck_{tag}.png'))
            if await pg.evaluate("!!document.querySelector('.qcv')||document.querySelector('#game').classList.contains('qc')"):bad.append(f'{tag}: chart left over')
            await pg.wait_for_timeout(2500)
        else:await pg.click('#qField')
    if errs:bad.append(f'{tag}: errors {errs[:3]}')
    print(tag,'ok',flush=True);await c.close()
async def extra(b,n,mode):
    w,h=SZ[n];tag=f'{look}_{n}_{mode}';c=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=2);pg=await c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    if mode=='pad':
        from padqa import FAKE,PS,Pad
        await pg.add_init_script(FAKE%PS)
    await pg.goto(BASE+'/index.html');await pg.evaluate("l=>localStorage.setItem('gd-pref',JSON.stringify({look:l,cam:'3d',wd:true,cpu:1.8,qs:2,tips:{air:1,call:1,pocket:1,run:1,def:1,dctl:1}}))",look);await pg.reload();await pg.wait_for_timeout(500);await pg.evaluate("SFX.on=false")
    if mode=='bench':
        await pg.evaluate("()=>{const T=id=>FBS.byId[id],r={name:'Test Backup',starter:false,yr:1,ovr:70};const t={...T('lsu'),roster:undefined};App.startGame({A:T('uga'),H:T('lsu'),user:1,qlen:300,diff:2,wx:'clear',rtg:true,rtgName:r.name,quick:true,bench:null,season:{done(){},replay(){},quit(){}}});CFB.g.user=null;CFB.g.rtgIn=null}")
        await pg.evaluate("()=>{const g=CFB.g;Season.rtgBench=(G,side)=>{if(G.q>=3&&!G.kick&&!G.conv)G.rtgIn='blow'};Quick.stop();App._q.bench({side:1,r:{name:'Test Backup'}});App._q.next()}")
        s=await play(pg,tag,n,mode)
        if not s.get('play'):bad.append(f'{tag}: backup never called a play {s}')
    elif mode=='ot':
        await pg.evaluate("()=>{const T=id=>FBS.byId[id];App.startGame({A:T('uga'),H:T('lsu'),user:1,qlen:300,diff:2,wx:'clear',quick:true})}");await pg.wait_for_timeout(300)
        await pg.evaluate("()=>{const g=CFB.g;Quick.stop();g.T[0].pts=g.T[1].pts=21;g.half=true;Object.assign(g,{kick:false,conv:false,pendRet:null,poss:0,ball:20,down:1,togo:10,q:4,clock:1,drive:{team:0,start:20,plays:0,q:4,clock:1,ot:0}});Quick.sync();App._q.next()}")
        s=await play(pg,tag,n,mode);o=await pg.evaluate("[CFB.g.ot,CFB.g.T.map(t=>t.pts)]");print(' overtime',o)
        if not o[0] and o[1][0]==o[1][1]:bad.append(f'{tag}: no overtime {o}')
    else:
        await pg.evaluate("()=>{const T=id=>FBS.byId[id];App.startGame({A:T('uga'),H:T('lsu'),user:1,qlen:300,diff:2,wx:'clear',quick:true})}");await pg.wait_for_timeout(300)
        P=Pad(pg);await pg.evaluate("__g.on()");await P.press(12);s={'play':0,'def':0,'tab':0};L=await pg.evaluate("CFB.g.log.length")
        for i in range(26):
            e=await pg.evaluate("()=>document.querySelector('.tko.half,.moment.half')?'half':document.querySelector('.fin')?'fin':!Quick.busy&&Pad.cur?Object.keys(Pad.cur.dataset).join():'busy'")
            if e=='fin':break
            if e.startswith('p') and i%5==0:
                a=await pg.evaluate("document.querySelector('.qtabs [aria-pressed=true]').textContent");await P.press(5);z=await pg.evaluate("[document.querySelector('.qtabs [aria-pressed=true]').textContent,!!(Pad.cur&&Pad.cur.dataset.p)]");s['tab']+=1
                if z[0]==a or not z[1]:bad.append(f'{tag}: R1 did not change the tab {a} {z}')
            if e.startswith('p'):s['play']+=1
            if e.startswith('d'):s['def']+=1
            await P.press(0,60,320)
        if s['play']+s['def']<4 or await pg.evaluate("CFB.g.log.length")<L+5:bad.append(f'{tag}: controller could not play {s}')
        await pg.screenshot(path=os.path.join(OUT,f'quick_{tag}.png'))
        await pg.wait_for_function('!Quick.busy&&!!Pad.cur',timeout=9000)
        if await P.to('#qField'):
            await P.press(0,60,600)
            if await pg.evaluate("document.querySelector('#game').classList.contains('qc')"):bad.append(f'{tag}: On the field did nothing')
        else:
            lost=await pg.evaluate('Pad._lost()');print('  walker gave up; buttons the highlight cannot reach:',lost)
            if lost:bad.append(f'{tag}: cannot reach {lost[:5]}, highlight on {await P.cur()}');await pg.screenshot(path=os.path.join(OUT,f'quick_{tag}_reach.png'))
    if errs:bad.append(f'{tag}: errors {errs[:3]}')
    print(tag,s,flush=True);await c.close()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME)
        for n in ns:
            for m in modes:await (extra if m in('ot','bench','pad') else one)(b,n,m)
            if 'ex' in modes:await flip(b,n)
        await b.close()
    print('issues',len(bad));[print(' -',x) for x in bad];return len(bad)
sys.exit(1 if asyncio.run(main()) else 0)
