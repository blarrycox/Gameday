"""Halftime, the Heisman ceremony, draft night and awards night as tickets, on every screen: nothing cut off sideways, the stub moves things on,
   and the Classic look still gets the old screens.   ticketqa.py [sizes, comma separated]"""
import sys
from common import *
S={'phone':(390,844,2),'duoF':(344,882,2),'duoR':(669,950,2),'duoRL':(950,669,2),'ipad':(1180,820,1),'lt':(1440,860,1),'phL':(844,390,2)}
use=sys.argv[1].split(',') if len(sys.argv)>1 else list(S)
bad=[]
def ck(n,k,ok,x=''):
    if not ok:bad.append(n+' '+k);print('BAD',n,k,x)
FIT="""()=>{const t=document.querySelector('.tkz');if(!t)return 'no ticket';const W=innerWidth,o=[];if(t.scrollWidth>W+1)o.push('sideways '+t.scrollWidth);
 for(const e of t.querySelectorAll('b,strong,span,small,p,td,em,h3')){const r=e.getBoundingClientRect();if(!r.width)continue;if(r.right>W+1||r.left<-1)o.push('off '+e.textContent.slice(0,30));if(e.scrollWidth>e.clientWidth+3&&getComputedStyle(e).overflowX==='hidden')o.push('cut '+e.textContent.slice(0,30))}
 const b=t.querySelector('.tkr');b.scrollIntoView();const q=b.getBoundingClientRect();if(q.bottom>innerHeight+2||q.height<56)o.push('stub unreachable');t.scrollTo(0,0);return o.slice(0,4).join('; ')}"""
async def one(b,n):
    w,h,d=S[n];pg=await b.new_page(viewport={'width':w,'height':h},device_scale_factor=d);er=[];pg.on('pageerror',lambda e:er.append(str(e)[:250]));await fonts(pg)
    async def shot(k):await pg.wait_for_timeout(350);await pg.screenshot(path=OUT+f'/tk_{n}_{k}.png')
    async def fit(k):
        r=await pg.evaluate(FIT);ck(n,k,not r,r);await shot(k)
    async def tear():await pg.click('.tkz .tkr');await pg.wait_for_timeout(650)
    await pg.goto(BASE+'/index.html');await pg.evaluate("localStorage.clear();localStorage.setItem('gd-pref',JSON.stringify({wd:false,tips:{air:1,call:1,pocket:1,run:1,def:1,kick:1}}))");await pg.reload();await pg.wait_for_timeout(500)
    # halftime, with real first-half stats
    half="""look=>{App.setLook(look);const T=id=>({...FBS.byId[id]});App.startGame({A:T('mtsu'),H:T('ncst'),user:1,qlen:300,diff:1})}"""
    async def go(look):
        await pg.evaluate(half,look);await pg.wait_for_timeout(400)
        await pg.evaluate("()=>{document.querySelectorAll('.ctoss,.venue,.tip').forEach(e=>e.remove());const g=CFB.g,u=g.user;g.user=null;let k=0;while(g.q<3&&k++<900)CFB.step();g.user=u;g.half=false;App._next()}");await pg.wait_for_timeout(500)
    await go('drive');ck(n,'halftime shows',await pg.query_selector('.tkz.half'));await fit('half');await tear();ck(n,'second half starts',not await pg.query_selector('.tkz') and await pg.evaluate("CFB.g.q>=3&&CFB.g.half"))
    await go('classic');ck(n,'classic halftime',await pg.query_selector('.moment.half') and not await pg.query_selector('.tkz'));ck(n,'classic halftime button on screen',await pg.evaluate("()=>{const m=document.querySelector('.moment.half'),r=m.querySelector('.hgo').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&(m.scrollHeight<=m.clientHeight+2||/auto|scroll/.test(getComputedStyle(m).overflowY))}"));await pg.click('.moment.half .hgo')
    # road to glory: the ceremony and the draft
    await pg.evaluate("App.setLook('drive');App.show('menu')");await pg.click('#mRtg');await pg.wait_for_timeout(250);await pg.fill('#rName','Bartholomew Featherstonehaugh');await pg.click('#rStar [data-v="5"]')
    await pg.click('#rNext');await pg.wait_for_timeout(250);await pg.click('#rNext');await pg.wait_for_timeout(400);await pg.click('[data-commit]');await pg.wait_for_timeout(700)
    await pg.evaluate("document.querySelectorAll('.moment').forEach(e=>e.remove())")
    cer="""me=>{const L=Hub.L,r=L.rtg,F=[{nm:r.name,tid:r.team,pos:'QB',line:'3,914 yards, 38 TD'},{nm:'Marcus Bell',tid:'msst',pos:'RB',line:'1,702 rushing yards, 21 TD'},{nm:'DeAndre Whitfield-Jones',tid:'lsu',pos:'WR',line:'101 catches, 1,544 yards'},{nm:'Cole Adams',tid:'ore',pos:'QB',line:'3,511 yards, 33 TD'}];if(!me)F.push(F.shift());L.seen={};L.s.vote=1;L.s.awards=[{k:'heisman',n:'Heisman Trophy',win:F[0],fin:F}];Hub.render()}"""
    for me in (True,False):
        await pg.evaluate(cer,me);
        try:await pg.wait_for_selector('.tkz.cer .tfn',timeout=4000)
        except Exception:pass
        await pg.wait_for_timeout(250);ck(n,'ceremony shows',await pg.query_selector('.tkz.cer'));ck(n,'four finalists, winner kept secret',await pg.evaluate("document.querySelectorAll('.tkz .tfn').length===4&&!/finished|forever/.test(document.querySelector('.tkz').innerText)"))
        await fit(f'cer{int(me)}');await tear();ck(n,'winner',await pg.evaluate("me=>(me?/forever/:/finished 4th/).test((document.querySelector('.tkz')||{}).innerText||'')",me));await fit(f'win{int(me)}');await tear();ck(n,'ceremony done',not await pg.query_selector('.tkz'))
    await pg.evaluate("()=>{const L=Hub.L;L.s.vote=0;L.s.awards=[];L.seen={};L.rtg.ovr=96;Hub.act('declare')}");await pg.wait_for_timeout(700)
    ck(n,'draft shows',await pg.query_selector('.tkz.draft'));await fit('draft1');await tear();ck(n,'pick is in',await pg.evaluate("/select/.test((document.querySelector('.tkz')||{}).innerText||'')"));await fit('draft2');await tear();ck(n,'draft done',not await pg.query_selector('.tkz'))
    ck(n,'no errors',not er,er[:3]);await pg.close()
    # Dynasty awards night and draft night
    pg=await b.new_page(viewport={'width':w,'height':h},device_scale_factor=d);pg.on('pageerror',lambda e:er.append(str(e)[:250]));await fonts(pg);await pg.add_init_script("setInterval(()=>document.querySelectorAll('.moment,.tip').forEach(e=>e.remove()),50)")
    await pg.goto(BASE+'/index.html');await pg.wait_for_timeout(300);await pg.click('#mDyn');await pg.wait_for_timeout(250);await pg.fill('#nCoach','Test Coach');await pg.click('#nStart [data-v="pick"]');await pg.select_option('#nSel','osu');await pg.click('#nGo');await pg.wait_for_timeout(400)
    await pg.evaluate("()=>{const L=Hub.L;let k=0;while(L.s.phase!=='done'&&k++<40)Season.advance(L);Hub.go('week')}");await pg.wait_for_timeout(400)
    x=await pg.query_selector('#hOff,[data-act="offstart"],#hNextSeason')
    if x:await x.click();await pg.wait_for_timeout(600)
    ck(n,'award stubs',await pg.evaluate("document.querySelectorAll('.awds .stb').length>4"),await pg.evaluate("document.getElementById('hBody').innerText.slice(0,200)"));await pg.screenshot(path=OUT+f'/tk_{n}_awards.png',full_page=True)
    e=await pg.query_selector('.heis .env')
    if e:await e.click();await pg.wait_for_timeout(300);ck(n,'envelope opens',await pg.query_selector('.heis .hf.win'))
    await pg.evaluate("()=>{const L=Hub.L;L.off.step='draft';if(!(L.off.nfl||[]).length)L.off.nfl=Array.from({length:40},(_,i)=>({nm:'Player Number'+i,g:'QB',tid:i%9?'lsu':'osu',rd:1+(i>>5),pk:i+1,nfl:'Dallas Cowboys'}));Hub.render()}");await pg.wait_for_timeout(300)
    ck(n,'draft stubs',await pg.evaluate("document.querySelectorAll('.awds .stb').length>=32"));ck(n,'page fits',await pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"));await pg.screenshot(path=OUT+f'/tk_{n}_dyndraft.png')
    ck(n,'no errors',not er,er[:3]);await pg.close();print(n,'checked')
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(**CHROME)
    for n in use:await one(b,n)
    await b.close()
  print('Tickets: all good' if not bad else f'FAILED {len(bad)}');sys.exit(1 if bad else 0)
asyncio.run(main())
