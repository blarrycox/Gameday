"""The new look outside the season screens (menu tickets, exhibition ticket, call sheet, scoreboard, final) and the Classic switch.
Checks every size for sideways scroll, cut-off words and hard-to-read text. Usage: python3 tests/browser/lookqa.py [sizes]"""
import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import asyncio
from common import *
SHOT=os.path.join(OUT,"look_")
SIZES_ALL={'phone':(390,844),'small':(360,640),'land':(844,390),'duoO':(860,900),'duoR':(669,950),'duoRL':(950,669),'ipadP':(820,1180),'lt':(1440,860)}
SIZES={k:v for k,v in SIZES_ALL.items() if len(sys.argv)<2 or k in sys.argv[1].split(',')}
# text on a solid background that is too faint (under 3:1 for big text, 4.5:1 otherwise), and words wider than their box
READ="""root=>{const c=document.createElement('canvas').getContext('2d',{willReadFrequently:true}),px=v=>{c.clearRect(0,0,1,1);c.fillStyle=v;c.fillRect(0,0,1,1);const d=c.getImageData(0,0,1,1).data;return [d[0],d[1],d[2],d[3]/255]};
 const lum=r=>{const f=r.slice(0,3).map(x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*f[0]+.7152*f[1]+.0722*f[2]};const out=[];
 for(const e of document.querySelectorAll(root+' *')){if(e.closest('svg')||e.closest('option')||!e.checkVisibility()||e.disabled)continue;const own=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());if(!own&&e.tagName!=='SELECT')continue;
  const cs=getComputedStyle(e),t=(e.textContent||'').trim().slice(0,24);if(e.scrollWidth>e.clientWidth+2&&cs.display!=='inline'&&cs.textOverflow!=='ellipsis'&&e.clientWidth)out.push('wide:'+t);
  let bg=null,n=e;while(n&&n.nodeType===1){const s=getComputedStyle(n);if(s.backgroundImage!=='none'&&n.tagName!=='SELECT'){bg=null;break}const b=px(s.backgroundColor);if(b[3]>.95){bg=b;break}if(b[3]>.02){bg=null;break}n=n.parentElement}
  if(!bg)continue;const f=px(cs.color);if(f[3]<.95||+cs.opacity<1)continue;const a=lum(f),b=lum(bg),r=(Math.max(a,b)+.05)/(Math.min(a,b)+.05),big=parseFloat(cs.fontSize)>=24||parseFloat(cs.fontSize)>=18.6&&+cs.fontWeight>=700;if(r<(big?3:4.5))out.push('faint '+r.toFixed(1)+':'+t)}
 return [...new Set(out)].slice(0,8)}"""
STEP="""(()=>{const q=['#fYes','#aSkip','#aXP','#aDeep','#aCoach','#aSim','.ctoss','.venue','#call button[data-d]','#call button[data-p="iz"]','#acts button'];for(const s of q){const e=document.querySelector(s);if(s==='#acts button'&&Field.phase==='live')continue;if(e&&e.offsetParent!==null){e.click();return}}})()"""
OVF="document.documentElement.scrollWidth>innerWidth+1"
async def run(b,name,w,h):
    pg=await b.new_page(viewport={'width':w,'height':h});pg.set_default_timeout(20000);await fonts(pg)
    await pg.add_init_script("setInterval(()=>{document.querySelectorAll('.tkz,.moment').forEach(e=>e.remove());const t=document.querySelector('.tip button');if(t)t.click()},50)")
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' and 'ERR_' not in m.text else None)
    ev=pg.evaluate;bad=[]
    def ck(k,v):
        if not v:bad.append(k)
    async def look(k,root):
        await pg.screenshot(path=SHOT+name+'_'+k+'.png');r=await ev(READ,root)
        if r:bad.append((k,r))
        ck(k+' fits',not await ev(OVF))
    await pg.goto(BASE+'/index.html');await pg.wait_for_timeout(600)
    ck('playFirst',await ev("document.querySelector('#mDyn .go').textContent.trim()==='Coach'"))
    await ev("(()=>{for(const [m,t] of [['dynasty','lsu'],['season','unc']]){const L=Season.newLeague({mode:m,follow:t,realism:2,coachName:'T'});for(let i=0;i<4;i++)Season.advance(L);Store.save(m==='dynasty'?'s1':'s2',L)}App.show('menu')})()")
    await pg.wait_for_timeout(300);await look('menu','#menu');ck('resume',await ev("/LSU/.test(document.querySelector('#mDyn .t').textContent)&&document.querySelector('#mDyn .go').textContent.trim()==='Continue'"))
    await pg.click('#mSet');await pg.wait_for_timeout(250);await look('settings','#setDlg');await pg.click('#setClose')
    await pg.click('#mDynNew');await pg.wait_for_timeout(300);await look('new','#snew');await ev("App.show('menu')")
    # every school's name fits its line of the ticket
    await pg.click('#mEx');await pg.wait_for_timeout(300);await look('setup','#setup')
    ck('names',not await ev("""(()=>{const s=document.getElementById('selA'),c=document.createElement('canvas').getContext('2d'),o=[];for(const t of FBS.teams){c.font='100px Shrikhand';s.style.setProperty('--wd',(c.measureText(t.n).width/100).toFixed(2));const q=getComputedStyle(s);c.font=q.fontSize+' Shrikhand';if(c.measureText(t.n).width>s.clientWidth-58)o.push(t.n)}if(o.length)console.error('names '+o.join());return o.length})()"""))
    ck('colors',not await ev("(()=>{const o=[];for(const t of FBS.teams){const a=Drive.accent(t.id,t.c);if(!a)o.push(t.ab)}return o.length})()"))
    # a short pull springs back, a long one tears it and starts the game
    await pg.select_option('#selA','unc');await pg.select_option('#selH','lsu');await pg.locator('#start').scroll_into_view_if_needed();bx=await pg.locator('#start').bounding_box();x=bx['x']+80;y=bx['y']+16
    await pg.mouse.move(x,y);await pg.mouse.down();await pg.mouse.move(x,y+25,steps=3);await pg.mouse.up();await pg.wait_for_timeout(150);ck('springsBack',await pg.is_visible('#setup'))
    await pg.mouse.move(x,y);await pg.mouse.down();await pg.mouse.move(x,y+62,steps=5);await pg.mouse.up();await pg.wait_for_timeout(700);ck('tears',await pg.is_visible('#game'))
    got=set()
    for i in range(300):
        if await pg.is_visible('#call button[data-p^="iz"]') and 'o' not in got:
            got.add('o');await pg.wait_for_timeout(500);await look('offense','#game');await pg.click('#call button[data-p="iz"]');await pg.wait_for_timeout(500);await look('presnap','#game');await ev("CFB.g.down=4;CFB.g.togo=40")
        elif await pg.is_visible('#call button[data-f]') and 'd' not in got:got.add('d');await pg.wait_for_timeout(300);await look('defense','#game')
        if len(got)==2:break
        await ev(STEP)
        await pg.wait_for_timeout(150)
    ck('sheets '+str(got),len(got)==2)
    await pg.click('#tBox');await pg.wait_for_timeout(200);await look('box','#game')
    # straight to the end
    await ev("(()=>{const g=CFB.g;g.down=1;g.togo=10;g.q=4;g.clock=1;g.T[0].pts=24;g.T[1].pts=31})()")
    for i in range(300):
        if await pg.query_selector('.fin'):break
        await ev(STEP);await pg.wait_for_timeout(150)
    await pg.wait_for_timeout(900);ck('final '+str(await ev("[CFB.g.q,CFB.g.clock,CFB.g.over,document.getElementById('acts').innerText]")),await ev("!!document.querySelector('.fin .ft.w')"));await look('final','.fin')
    # Classic puts everything back
    await ev("App.setLook('classic')");ck('classic',await ev("!document.body.classList.contains('lkd')&&/italic/.test(getComputedStyle(document.querySelector('.flag')).fontStyle)&&/Barlow/.test(getComputedStyle(document.querySelector('.flag')).fontFamily)"))
    await pg.reload();await pg.wait_for_timeout(600);await pg.screenshot(path=SHOT+name+'_classic.png');ck('classicKept',await ev("!document.body.classList.contains('lkd')&&!document.querySelector('.mhx')&&document.querySelector('#mDyn .go').textContent.trim()==='Coach'"))
    await pg.close();print(name,'PASS' if not bad and not errs else 'FAIL',bad,errs[:4],flush=True);return not bad and not errs
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME);r=await asyncio.gather(*[run(b,k,*v) for k,v in SIZES.items()]);await b.close();return all(r)
sys.exit(0 if asyncio.run(main()) else 1)
