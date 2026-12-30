import sys
"""Create a player and a school on every screen size, both looks, then check they show up in Exhibition, a Dynasty, a save made before, and on the field.
python3 createqa.py   ends with "problems 0" """
from common import *
SZ={'phone':(393,852),'small':(360,640),'land':(852,393),'duoF':(466,678),'duoO':(985,704),'ipad':(820,1180),'laptop':(1440,900)}
J=r"""()=>{const bad=[],W=innerWidth,o=document.querySelector('#create');if(o.hidden)return ['not open'];
 for(const e of o.querySelectorAll('*')){if(e.closest('svg')||e.closest('.vh')||e.tagName==='OPTION'||e.tagName==='OPTGROUP')continue;const r=e.getBoundingClientRect();if(!r.width)continue;if(e.children.length||!e.textContent.trim())continue;const z=parseFloat(getComputedStyle(e).fontSize);if(z<14)bad.push('tiny '+z+' '+e.textContent);if(r.right>W+1)bad.push('off the side: '+e.textContent)}
 for(const b of o.querySelectorAll('button,select,input')){const r=b.getBoundingClientRect();if(r.width&&r.height<44)bad.push('small control '+(b.textContent||b.dataset.ct).slice(0,30)+' '+Math.round(r.height))}
 if(/undefined|NaN|\[object/.test(o.textContent))bad.push('broken text');if(document.documentElement.scrollWidth>W+1)bad.push('page scrolls sideways');return bad}"""
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME);c=await b.new_context(viewport={'width':393,'height':852});pg=await c.new_page();bad=[];ev=pg.evaluate
        pg.on('pageerror',lambda e:bad.append('error '+str(e)));pg.on('console',lambda m:bad.append('console '+m.text) if m.type=='error' and 'ERR_' not in m.text and 'Failed to load' not in m.text else None)
        await fonts(pg);await pg.goto(BASE);await pg.wait_for_timeout(500);await ev("()=>{App.pref.tips=new Proxy({},{get:()=>1})}")
        def need(x,m):
            if not x:bad.append(m)
        # a league from before anything was created
        await ev("()=>{window._old=Season.newLeague({mode:'dynasty',follow:'kent',realism:2,coachName:'Old'})}")
        await pg.click('#mMake')
        await pg.click('[data-new=s]');await pg.click('#crSave');need('name' in await pg.inner_text('#crE'),'saving a blank school gave no message')
        await pg.fill('[data-ct=n]','Frisco Tech');await pg.fill('[data-ct=m]','Armadillos');await pg.fill('[data-ct=ab]','LSU')
        await pg.select_option('[data-ct=id]','kent');await pg.click('#crSave');need('taken' in await pg.inner_text('#crE'),'a taken short name was allowed')
        await pg.fill('[data-ct=ab]','fts');await pg.fill('[data-ct=c]','#0e7c86');await pg.fill('[data-ct=c2]','#ff8a1f');await pg.fill('[data-ct=st]','The Burrow');await pg.click('[data-ck=p][data-v="5"]');await pg.click('[data-ck=ht][data-v="second"]')
        await pg.screenshot(path=f'{OUT}/cr_school.png',full_page=True);await pg.click('#crSave');need(await ev("FBS.byId.kent.n==='Frisco Tech'&&FBS.byId.kent.ab==='FTS'"),'school not in place')
        async def ply(fn,ln,g,num,tid,o):
            await pg.click('[data-new=p]');await pg.fill('[data-ct=fn]',fn);await pg.fill('[data-ct=ln]',ln);await pg.select_option('[data-ct=g]',g);await pg.fill('[data-ct=num]',str(num));await pg.select_option('[data-ct=tid]',tid);await pg.click(f'[data-ck=o][data-v="{o}"]')
            await pg.click('[data-ck=vis][data-v="1"]');await pg.click('[data-ck=slv][data-v="1"]');await pg.click('[data-ck=sk][data-v="5"]');await pg.screenshot(path=f'{OUT}/cr_player_{g}.png',full_page=True);await pg.click('#crSave')
        await ply('Test','Van Buren','QB',0,'mine',5);await ply('Ace','Moon','WR',88,'kent',5);await ply('Big',"O'Dell",'OL',99,'lsu',4)
        need(await ev("Create.lib.ply.length===3&&Create.lib.sch.length===1"),'library count')
        for look in('drive','classic'):
            await ev(f"App.setLook('{look}')")
            for n,(w,h) in SZ.items():
                await pg.set_viewport_size({'width':w,'height':h})
                for part,js in(('list',None),('school','[data-es]'),('player','[data-ep]')):
                    await ev("Create.open()")
                    if js:await pg.click('#crB '+js)
                    await pg.wait_for_timeout(80)
                    for x in await ev(J):bad.append(f'{n} {look} {part}: {x}')
                    await pg.screenshot(path=f'{OUT}/cr_{n}_{look}_{part}.png')
        await ev("App.setLook('drive')");await pg.set_viewport_size({'width':393,'height':852})
        # exhibition
        await ev("App.show('menu')");await pg.click('#mEx');await pg.select_option('#selA','lsu');await pg.select_option('#selH','kent');await pg.wait_for_timeout(200);await pg.screenshot(path=f'{OUT}/cr_ex.png',full_page=True)
        need('Moon' in await pg.inner_text('#exW'),'the star receiver is not on the exhibition ticket');await ev("document.getElementById('start').click()");await pg.wait_for_timeout(2500)
        r=await ev("()=>{const T=CFB.g.T.map(t=>t.t);return {h:T[1].n,wr:Object.values(T[1].roster).find(p=>p.name.includes('Moon')),ol:Object.values(T[0].roster).find(p=>/Dell/.test(p.name)),log:CFB.g.log.map(l=>l.text).join(' ')}}")
        need(r['h']=='Frisco Tech' and r['wr'] and r['wr']['num']==88 and r['wr'].get('lk')==[5,1,1],'exhibition roster '+str(r['wr']));need(r['ol'] and r['ol']['num']==99,'lineman missing');need('The Burrow' in r['log'],'stadium name')
        await pg.wait_for_timeout(1500);await pg.screenshot(path=f'{OUT}/cr_field.png')
        # a new dynasty: rosters, a season, names in stats, the save carries the school to a device without it
        r=await ev("""()=>{App.show('menu');const L=Season.newLeague({mode:'dynasty',follow:'kent',realism:2,coachName:'Me'});const me=Dyn.engineRoster(L,'kent'),out={qb:me.QB.name,sizes:new Set(Object.values(L.ros).map(r=>r.length)).size,cs:L.cs&&L.cs.length};
          let n=0;while(L.s.phase!=='done'&&n++<40)Season.advance(L);const st=L.s.stats.kent;out.py=st[me.QB.name]&&st[me.QB.name].py;out.rec=Object.entries(st).filter(([k])=>/Moon/.test(k)).map(([k,v])=>v.recy)[0];
          Season.nextSeason(L);n=0;while(L.s.phase!=='done'&&n++<40)Season.advance(L);out.y2=L.ros.kent.filter(p=>p.cu).length;out.dup=Object.values(L.ros).filter(r=>new Set(r.map(Dyn.nm)).size!==r.length).length;
          window._new=JSON.parse(JSON.stringify(L));return out}""")
        print(r);need(r['qb'].replace('\u00a0',' ')=='Test Van Buren' and r['cs']==1 and r['sizes']==1,'dynasty roster '+str(r));need((r['py'] or 0)>1500 and (r['rec'] or 0)>400,'stats '+str(r));need(r['dup']==0,'two teammates share a name')
        r=await ev("""()=>{Create._set({sch:[],ply:[]});App.show('menu');const a=FBS.byId.kent.n,hel=Field.helmet('kent').length;Create.apply(_new.cs);const b=FBS.byId.kent.n;Create.apply(_old.cs);return {a,b,c:FBS.byId.kent.n,riv:World.RIV.filter(r=>r.includes('kent')).map(r=>r[2]),st:World.STAD.kent&&World.STAD.kent.n}}""")
        print(r);need(r['a']==r['c'] and r['a']!='Frisco Tech' and r['b']=='Frisco Tech' and 'Burrow' not in (r['st'] or ''),'schools did not switch back '+str(r))
        # a fresh start on a device that never made the school: opening the save brings it back, the menu after it does not
        await ev("()=>{Hub.L&&(window._x=1);return Store.save('auto',_new)}");await pg.wait_for_timeout(300);await pg.reload();await pg.wait_for_timeout(600);await ev("()=>{App.pref.tips=new Proxy({},{get:()=>1})}")
        a=await ev("FBS.byId.kent.n");await ev("document.getElementById('mDyn').click()");await pg.wait_for_timeout(700)
        r=await ev("[Hub.L.coach.name,FBS.byId.kent.n,/Frisco/.test(document.getElementById('hub').textContent)]");await ev("App.show('menu')");z=await ev("FBS.byId.kent.n")
        need([a,r,z]==['Kent State',['Me','Frisco Tech',True],'Kent State'],'opening the save on another device: '+str([a,r,z]))
        print('\n'.join(bad));print('problems',len(bad));await b.close();sys.exit(1 if bad else 0)
asyncio.run(main())
