"""The quarterback's phone in Road to Glory: texts from the coach and teammates arrive once and make sense for a whole career, practice can be
picked from it, every answer works, talk changes nothing, it fits every screen, and Classic has none of it. rtgphone.py [sizes] [dump]"""
import sys,json
from common import *
S={'phone':(390,844),'duoF':(344,882),'duoR':(669,950),'duoRL':(950,669),'ipadP':(820,1180),'lt':(1440,860)}
use=sys.argv[1].split(',') if len(sys.argv)>1 else list(S)
bad=[]
async def one(b,n):
    w,h=S[n];pg=await b.new_page(viewport={'width':w,'height':h});ev=pg.evaluate;er=[];pg.on('pageerror',lambda e:er.append(str(e)[:250]));pg.on('console',lambda m:er.append(m.text[:250]) if m.type=='error' and 'ERR_' not in m.text else None);await fonts(pg)
    def ck(k,ok,x=''):
        if not ok:bad.append(n+' '+k);print('BAD',n,k,x)
    await pg.add_init_script("setInterval(()=>document.querySelectorAll('.tkz,.moment,.tip').forEach(e=>e.remove()),50)")
    await pg.goto(BASE+'/index.html');await pg.wait_for_timeout(500);await pg.click('#mRtg');await pg.wait_for_timeout(250);await pg.fill('#rName','Test Passer');await pg.click('#rStar [data-v="5"]');await pg.click('#rNext');await pg.wait_for_timeout(250);await pg.click('#rNext');await pg.wait_for_timeout(400);await pg.click('[data-commit]');await pg.wait_for_timeout(700)
    ck('phone shows',await pg.query_selector('.xt'));ck('coach and practice texts',await ev("Hub.L.tx.some(e=>e.k.startsWith('hc:'))&&Hub.L.tx.some(e=>e.a==='prac')"),await ev("JSON.stringify(Hub.L.tx)"))
    # pick practice from the quarterbacks coach's text
    k=await ev("Hub.L.tx.find(e=>e.a==='prac').k");await pg.click(f'[data-ph="{k}"]');await pg.wait_for_timeout(250);await pg.screenshot(path=OUT+f'/rp_{n}_prac.png')
    a=await ev("Hub.L.rtg.att.read");ck('four choices',await ev("document.querySelectorAll('[data-rp^=prac]').length===4"))
    ck('choices on screen',await ev("[...document.querySelectorAll('.xtk button')].every(b=>{const r=b.getBoundingClientRect();return r.bottom<=innerHeight+1&&r.right<=innerWidth+1&&r.height>=48})"))
    await pg.click('[data-rp="prac:read"]');await pg.wait_for_timeout(250);ck('practice counted',await ev("Hub.L.rtg.att.read")>a and await ev("Object.values(Hub.L.rtg.prac).includes('read')&&!document.querySelector('.prac')"));ck('coach answers',await ev("/overall/.test([...document.querySelectorAll('.xtb')].at(-1).textContent)"))
    await pg.screenshot(path=OUT+f'/rp_{n}_done.png');await pg.click('.xtx');await pg.wait_for_timeout(200);await pg.screenshot(path=OUT+f'/rp_{n}_list.png')
    ck('page fits',await ev("document.documentElement.scrollWidth<=innerWidth+1&&document.getElementById('hBody').scrollWidth<=document.getElementById('hBody').clientWidth+1"))
    # a whole career, answering every text two ways. talk must not change the save
    long=n==use[0]  # the first size plays two full seasons; the rest a few weeks (every week sims the whole country, which takes a while)
    r=await ev("""([Y,G])=>{const L=Hub.L,o=[],all=[],seen=new Set();let n=0;const rest=()=>JSON.stringify({...L,tx:0,txm:0,seen:0,ais:0});
     const wk=()=>{Hub.render();const c=L.tx.length;Hub.render();if(L.tx.length!==c)o.push('sent on repaint');for(const e of L.tx)if(!seen.has(e)){seen.add(e);all.push(`${e.y} w${e.w} ${e.p==='reg'?'':e.p+' '}${e.n} (${e.ro}): ${e.t}`)}
      for(const t of Phone.threads(L)){if(t.e.r)continue;for(const w of [0,1]){delete t.e.r;delete t.e.b;Phone.open(t.k);const a=rest(),B=[...document.querySelectorAll('.xtk .say')],b=B[Math.min(w,B.length-1)];if(!b){if(!document.querySelector('[data-rp^=prac]'))o.push('no answer '+t.e.ro);continue}b.click();n++;all.push(`      > ${t.e.r} / ${t.e.b}`);if(!t.e.r||!t.e.b||/undefined|NaN|null|Let me get back/.test(t.e.b))o.push(t.k+': '+t.e.b);if(rest()!==a)o.push('talk changed the save '+t.k)}}
      const f=document.querySelector('.xto .xtx');if(f)f.click()};
     for(let y=0;y<Y;y++){if(y===1){L.rtg.starter=true;L.rtg.trust=100;L.rtg.ovr=90;for(const k in L.rtg.att)L.rtg.att[k]=90}let g=0;while(L.s.phase!=='done'&&g++<G){wk();if(!y&&g===4){const q=Season.rtgQB1(L);if(q)q.inj=2}Season.advance(L)}Hub.render();if(y<Y-1){L.seen={};Season.nextSeason(L);L.rtg.yr++}}
     return [n,o,all]}""",[2,30] if long else [1,5])
    ck('career texts',r[0]>=(40 if long else 8) and not r[1],r[:2]);txt='\n'.join(r[2]);ck('clean words','undefined' not in txt and 'NaN' not in txt and '  /' not in txt and '—' not in txt)
    if 'dump' in sys.argv:open(OUT+'/rtgphone.txt','w').write(txt)
    await ev("()=>{const L=Hub.L;let k=0;while(L.s.phase!=='done'&&k++<30)Season.advance(L);Season.nextSeason(L);L.rtg.yr=4;Hub.go('week')}") if long else await ev("Hub.go('week')");await pg.wait_for_timeout(200);ck('new year, new list',await ev("Phone.threads(Hub.L).every(t=>t.e.y===Hub.L.s.year)&&Hub.L.tx.length<=140"))
    await ev("App.setLook('classic')");await pg.wait_for_timeout(150);ck('classic has no phone',await ev("!document.querySelector('.xt')&&!!document.querySelector('.prac')"));await ev("App.setLook('drive')")
    a=await ev("(Store.save('auto',Hub.L),JSON.stringify(Hub.L.tx))");await pg.reload();await pg.wait_for_timeout(600);await pg.click('#mRtg');await pg.wait_for_timeout(500);ck('kept after reload',a==await ev("JSON.stringify(Hub.L.tx)"))
    await ev("()=>{Hub.L.rtg.done=true;Hub.render()}");ck('career over, no phone',not await pg.query_selector('.xt'))
    ck('no errors',not er,er[:3]);await pg.close();print(n,'checked',r[0],'answers',flush=True)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**CHROME);sem=asyncio.Semaphore(2)
    async def go(n):
        async with sem:await one(b,n)
    await asyncio.gather(*[go(n) for n in use]);await b.close()
  print('RTG phone: all good' if not bad else f'FAILED {len(bad)}');sys.exit(1 if bad else 0)
asyncio.run(main())
