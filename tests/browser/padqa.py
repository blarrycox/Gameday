"""Controller: plays the game with a pretend PS5 or Xbox controller and nothing else (no taps, no keys).
Menu, setup lists, a game (call, motion, flip, audible, hike, throw, run, defense, Settings mid-play), Season/Dynasty pages, recruiting, roster,
the phone, Road to Glory names, Settings, then touch takes back over. Pictures in tests/out/pad_*.png
  python3 tests/browser/padqa.py [size ...] [drive|classic] [moves|game|extra|full|hub|rtg]"""
import sys
from common import *
SZ={'phone':(390,844),'duoC':(466,678),'duoR':(669,950),'duoRL':(950,669),'ipadP':(820,1180),'ipadL':(1180,820),'lt':(1440,860)}
FAKE="""(()=>{const mk=()=>({pressed:false,touched:false,value:0});const g={id:'%s',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},mk),timestamp:0};let live=false;
navigator.getGamepads=()=>live?[g,null,null,null]:[null,null,null,null];
window.__g={on(){live=true;window.dispatchEvent(new Event('gamepadconnected'))},off(){live=false;window.dispatchEvent(new Event('gamepaddisconnected'))},b(i,v){g.buttons[i]={pressed:!!v,touched:!!v,value:v?1:0}},ax(a,b,c,d){g.axes=[a,b,c||0,d||0]}}})()"""
PS='DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)';XB='Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)'
X,O,SQ,TR,L1,R1,L2,R2,CR,OPT,_,_,UP,DN,LF,RT=range(16)
class Pad:
    def __init__(s,pg):s.pg=pg
    async def press(s,i,hold=70,after=90):
        await s.pg.evaluate("i=>__g.b(i,1)",i);await s.pg.wait_for_timeout(hold);await s.pg.evaluate("i=>__g.b(i,0)",i);await s.pg.wait_for_timeout(after)
    async def stick(s,x,y,rx=0,ry=0):await s.pg.evaluate("a=>__g.ax(...a)",[x,y,rx,ry])
    async def cur(s):return await s.pg.evaluate("()=>{const e=Pad.cur;return e?(e.id||JSON.stringify(e.dataset))+' '+e.textContent.trim().slice(0,30):null}")
    async def to(s,sel,n=90):
        """walk the highlight to a button the way a person would: up or down until level with it, then sideways"""
        last=None;stuck=0
        for i in range(n):
            r=await s.pg.evaluate("""q=>{const t=[...document.querySelectorAll(q)].find(e=>e.getBoundingClientRect().width),c=Pad.cur;if(!t)return 'none';if(!c)return 'nocur';if(c===t)return 'ok';const f=document.querySelector('.dvf');if(f&&getComputedStyle(f).position==='sticky'&&document.querySelector('.dvwk').contains(c)&&document.querySelector('.dvwk').contains(t)&&f.contains(c)!==f.contains(t))return f.contains(c)?'right':'left';const a=c.getBoundingClientRect(),b=t.getBoundingClientRect();
              const vo=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(vo>Math.min(a.height,b.height)*.4)return b.left>a.left?'right':'left';return b.top>a.top?'down':'up'}""",sel)
            if r=='ok':return True
            if r=='none':return False
            if r=='nocur':await s.pg.wait_for_timeout(120);continue
            c=await s.pg.evaluate("()=>{const r=Pad.cur&&Pad.cur.getBoundingClientRect();return r?[r.left|0,r.top|0,Pad.cur.textContent.slice(0,40),Pad.cur.id,JSON.stringify(Pad.cur.dataset)].join():0}")
            stuck=stuck+1 if c==last else 0;last=c
            if stuck>=3:r={'down':'left','up':'right','left':'up','right':'down'}[r] if stuck%2 else {'down':'right','up':'left','left':'down','right':'up'}[r]
            if stuck>9:return False
            await s.press({'up':UP,'down':DN,'left':LF,'right':RT}[r],35 if not stuck else max(35,await frame(s.pg)*2),40 if not stuck else 90)
        return False
    async def pick(s,sel,bad,what,after=350):
        ok=await s.to(sel)
        if not ok:bad.append(f'could not reach {what} ({sel}); stopped on {await s.cur()}');return False
        await s.pg.wait_for_timeout(120);await s.press(X);await s.pg.wait_for_timeout(after);return True
async def frame(pg):
    """how long one frame takes here: a busy test computer can draw so slowly that a quick press falls between two frames, which no real device does"""
    return int(await pg.evaluate("()=>new Promise(r=>requestAnimationFrame(a=>requestAnimationFrame(b=>requestAnimationFrame(c=>r((c-a)/2)))))"))+8
async def wait(pg,js,ms=9000):
    for i in range(ms//100):
        if await pg.evaluate(js):return True
        await pg.wait_for_timeout(100)
    return False
CALL="!!document.querySelector('#call [data-p=iz]')&&!document.querySelector('#stage .tip,#stage .venue,#stage .ctoss')"
async def to_call(P,bad,ms=180000,want=CALL):
    """get back to the play sheet pressing only X, the way someone holding a controller would (the other team can open with a 15-play drive, so allow a few minutes)"""
    pg=P.pg
    for i in range(ms//300):
        if await pg.evaluate(want):
            await pg.wait_for_timeout(420)  # a first-time tip can slide in
            if await pg.evaluate(want):return True
        await P.press(X,40,260)
    bad.append('never got back to the play sheet');return False
async def newpage(b,n,look,pad=PS):
    w,h=SZ[n];c=await b.new_context(viewport={'width':w,'height':h},has_touch=n!='lt');await c.add_init_script(FAKE%pad);pg=await c.new_page();await fonts(pg);errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' and 'ERR_' not in m.text and 'Failed to load' not in m.text else None)
    await pg.goto(BASE+'/index.html');await pg.evaluate("l=>localStorage.setItem('gd-pref',JSON.stringify({look:l}))",look);await pg.reload();await pg.wait_for_timeout(900)
    return c,pg,errs,Pad(pg)
async def game(b,n,look):
    c,pg,errs,P=await newpage(b,n,look,XB if n in('duoC','ipadL') else PS);bad=[];shot=lambda k:pg.screenshot(path=f'{OUT}/pad_{n}_{look}_{k}.png')
    if await pg.evaluate("document.body.classList.contains('padon')||!!document.querySelector('#padRing')"):bad.append('ring shown with no controller')
    await pg.evaluate("__g.on()");await pg.wait_for_timeout(150);await P.press(DN);await pg.wait_for_timeout(200)
    if not await pg.evaluate("Pad.on&&!document.querySelector('#padRing').hidden"):bad.append('no ring after pressing a button')
    await shot('1menu')
    # Settings from the menu, change one, close with Circle
    await P.press(OPT);await pg.wait_for_timeout(200)
    if not await pg.evaluate("!document.querySelector('#setDlg').hidden"):bad.append('Options did not open Settings')
    await P.pick('#setList [data-k="cpu"][data-v="1.8"]',bad,'fast setting')
    if await pg.evaluate("App.pref.cpu")!=1.8:bad.append('setting did not change')
    await shot('2settings');await P.press(O);await pg.wait_for_timeout(200)
    if not await pg.evaluate("document.querySelector('#setDlg').hidden"):bad.append('Circle did not close Settings')
    await P.pick('#mEx',bad,'Exhibition',500)
    if not await pg.evaluate("!document.querySelector('#setup').hidden"):bad.append('setup did not open: '+str(await P.cur()))
    else:
        await P.pick('#selA',bad,'away team list');await shot('3list')
        if not await pg.evaluate("!!document.querySelector('.padp')"):bad.append('team list did not open')
        for i in range(3):await P.press(DN)
        # never the home team: Kick off is off (on purpose) while both sides are the same school
        if await pg.evaluate("(()=>{const h=document.querySelector('#selH');return h.options[h.selectedIndex].textContent===Pad.cur.textContent})()"):await P.press(DN)
        nm=await pg.evaluate("Pad.cur.textContent");await P.press(X);await pg.wait_for_timeout(250)
        got=await pg.evaluate("(()=>{const s=document.querySelector('#selA');return s.options[s.selectedIndex].textContent})()")
        if got!=nm:bad.append(f'picked {nm} but got {got}')
        await shot('4setup')
        await P.pick('#start',bad,'kickoff',600)
    if not await pg.evaluate("!document.querySelector('#game').hidden"):bad.append('game did not start');return bad+errs
    await to_call(P,bad)
    await pg.wait_for_timeout(500);await shot('5sheet')
    # call a pass, use every pre-snap button, audible and come back
    async def call(p):
        if not await P.pick(f'#call [data-p="{p}"]',bad,'play '+p,250):return False
        return await wait(pg,"!!document.querySelector('#aSnap')",1500)
    if await call('slants'):
        await pg.wait_for_timeout(200)
        if await pg.evaluate("Pad.cur&&Pad.cur.id")!='aSnap':bad.append('Hike is not highlighted after picking a play: '+str(await P.cur()))
        await P.press(TR);
        if not await pg.evaluate("Field.flipped()"):bad.append('flip')
        await P.press(TR);await P.press(SQ);
        if not await pg.evaluate("Field.motionUsed()"):bad.append('motion')
        await P.press(R1);await pg.wait_for_timeout(150);await P.press(X);await pg.wait_for_timeout(100)
        if not await P.pick('#hotBox [data-rt="go"]',bad,'hot route'):pass
        elif not await pg.evaluate("Field.receivers().some(r=>r.hot)"):bad.append('hot route did not change')
        await shot('6presnap');await P.press(O);await pg.wait_for_timeout(200)
        if not await pg.evaluate("!!document.querySelector('#call [data-p=iz]')"):bad.append('audible')
    # throw with each button, tap and hold
    thrown=0;miss=[]
    for k,(pl,btn,hold) in enumerate([('slants',SQ,60),('verts',TR,420),('dagger',O,60),('curlflat',R1,60)]):
        if not await to_call(P,bad):break
        await pg.wait_for_timeout(300)
        if not await call(pl):bad.append('call '+pl);continue
        await P.press(X,max(60,await frame(pg)*2),0);ok=await wait(pg,"Field.inPocket()||!!document.querySelector('#stage .tip')",2500)
        if not ok and await pg.evaluate("!!document.querySelector('.flag')||/False start/.test(JSON.stringify(CFB.g.log.slice(0,3).concat(CFB.g.log.slice(-3))))"):continue  # a false start: flag, replay the down
        if not ok:bad.append('hike did not start the play');continue
        await pg.wait_for_timeout(250)
        if await pg.evaluate("!!document.querySelector('#stage .tip')"):await shot('7tip');await P.press(X)
        await wait(pg,"Field.state.t>.5",1500)
        if k==0:await shot('8pocket')
        want=await pg.evaluate("i=>Field.padPos(i)",{SQ:0,X:1,TR:2,O:3,R1:4}[btn])
        await P.press(btn,max(hold,await frame(pg)*2) if hold<200 else hold,0);await pg.wait_for_timeout(await frame(pg));r=await pg.evaluate("()=>{const b=Field.state.ball;return [b.state,b.target&&b.target.pos,b.lob]}")
        miss.append((pl,r,await pg.evaluate("()=>[Field.phase,Field.state.res&&Field.state.res.kind,+Field.state.t.toFixed(2),Field.paused()]")))
        if r[0]=='air':
            thrown+=1
            if r[1]!=want:bad.append(f'threw to {r[1]}, wanted {want}')
            if r[2]!=(hold>260):bad.append(f'{pl}: lob={r[2]} after holding {hold} ms')
        await wait(pg,"Field.phase!=='live'",9000)
    if thrown<2:bad.append(f'only {thrown} of 4 throws left his hand {miss}')
    # a run: stick steers, right stick jukes, Settings stops the clock
    for tr in range(3):
        if not await to_call(P,bad):break
        await pg.wait_for_timeout(300)
        if not await call('oz'):bad.append('call oz');break
        await P.press(X,max(60,await frame(pg)*2),0)
        if not await wait(pg,"Field.phase==='live'&&!!Field.state.carrier",3000):continue
        # the first run brings up a tip that holds the play; on a slow machine it can take a few frames
        await wait(pg,"!!document.querySelector('#stage .tip')",max(200,await frame(pg)*4))
        if await pg.evaluate("!!document.querySelector('#stage .tip')"):
            # the pad ignores buttons for the first half second of a tip, so it can't be closed by accident: press again like a person would
            for _ in range(6):
                await P.press(X,max(60,await frame(pg)*2))
                if await wait(pg,"!Field.paused()",400):break
            else:bad.append('X does not close the first-run tip')
        await P.stick(-1,0);await pg.wait_for_timeout(260);v=await pg.evaluate("Field.state.carrier&&Field.phase==='live'?Field.state.carrier.vx:null")
        await P.stick(-1,0,1,0);await pg.wait_for_timeout(60);j=await pg.evaluate("[Field.state.jukeCd>0,Field.state.jukeDir]");await P.stick(0,-.8);
        if tr==0:await shot('9run')
        if v is None:await P.stick(0,0);continue
        if v>-2:bad.append(f'stick left but he runs at {v:.1f}')
        if not j[0] or j[1]!=1:bad.append(f'right stick juke {j}')
        if await pg.evaluate("Field.phase==='live'"):
            await P.press(OPT,60,120);a=await pg.evaluate("[Field.paused(),Field.state.t]");await pg.wait_for_timeout(300);t2=await pg.evaluate("Field.state.t");await P.press(OPT,60,120)
            if not a[0] or a[1]!=t2:bad.append('Settings did not hold the play')
            if await pg.evaluate("Field.paused()"):bad.append('still paused after Settings')
        await P.stick(0,0);break
    # defense: pick a formation and a call with the pad
    await wait(pg,"Field.phase!=='live'",9000)
    await pg.evaluate("()=>{const g=CFB.g||null}")
    await P.press(CR,60,250);
    # touch puts it all away
    await pg.wait_for_timeout(200)
    await pg.mouse.move(5,5);await pg.mouse.down();await pg.mouse.up();await pg.wait_for_timeout(120)
    if await pg.evaluate("Pad.on||document.body.classList.contains('padon')||!document.querySelector('#padRing').hidden"):bad.append('ring stays after a tap')
    await c.close();return bad+errs
LOST="Pad._lost()"
async def reach(pg,bad,what):
    # bars above the page are reached from the top of it, bars below from the bottom, so look from both ends
    A=[]
    for y in (0,1e6):
        await pg.evaluate("y=>[document.scrollingElement,...document.querySelectorAll('*')].forEach(e=>{if(e.scrollHeight>e.clientHeight+4&&/(auto|scroll)/.test(getComputedStyle(e).overflowY)||e===document.scrollingElement)e.scrollTop=y})",y)
        await pg.wait_for_timeout(50);A.append(await pg.evaluate(LOST))
    r=[x for x in A[0] if x in A[1]]
    if r:bad.append(f'{what}: {len(r)} buttons the stick can not reach, like {r[:4]}')
async def hub(b,n,look):
    """start a Dynasty, walk every page, recruit, open a player card, change the depth chart, text back, play the week"""
    c,pg,errs,P=await newpage(b,n,look);bad=[];shot=lambda k:pg.screenshot(path=f'{OUT}/pad_{n}_{look}_{k}.png')
    await pg.evaluate("__g.on()");await pg.wait_for_timeout(120);await P.press(DN);await reach(pg,bad,'menu')
    await P.pick('#mDyn',bad,'Dynasty',600)
    if await pg.evaluate("document.querySelector('#snew').hidden"):bad.append('new Dynasty page did not open');return bad+errs
    await reach(pg,bad,'new dynasty')
    if await P.pick('#nCoach',bad,'coach name'):
        await shot('a_name')
        for k in 'JO':await P.pick(f'.padp [data-k="{k}"]',bad,'letter '+k,60)
        await P.press(O);await pg.wait_for_timeout(150)
        v=await pg.evaluate("document.querySelector('#nCoach').value")
        if v!='Jo':bad.append(f'typed name is {v!r}')
    if await P.to('#nReal'):
        a=await pg.evaluate("+document.querySelector('#nReal').value");await P.press(RT)
        if await pg.evaluate("+document.querySelector('#nReal').value")!=a+1:bad.append('realism slider did not move')
    else:bad.append('no way to the realism slider')
    await P.pick('#nGo',bad,'start',900)
    for i in range(12):
        if await pg.evaluate("Pad.root.id==='hub'"):break
        await P.press(X,50,350)
    if not await pg.evaluate("Pad.root.id==='hub'"):bad.append('never got to the hub: '+str(await P.cur()));return bad+errs
    await shot('b_hub')
    # the season field and the cards beside it: right from Play always lands on a card, left goes back to the field
    if look=='drive' and await pg.evaluate("getComputedStyle(document.querySelector('.dvf')||document.body).position==='sticky'") and await P.to('#hPlay'):
        where="document.querySelector('.dvf').contains(document.activeElement)?'field':document.querySelector('.dvwk').contains(document.activeElement)?'card':'elsewhere'"
        await P.press(RT);a=await pg.evaluate(where);await P.press(LF);z=await pg.evaluate(where)
        if (a,z)!=('card','field'):bad.append(f'right then left from Play went to {a}, {z}')
    # every section with R1, every page inside it with R2
    seen=[]
    G=await pg.evaluate("document.querySelectorAll('#hTabs button').length")
    for g in range(G):
        m=await pg.evaluate("document.querySelectorAll('.subtabs button').length")
        for t in range(max(1,m)):
            await pg.wait_for_timeout(120);k=await pg.evaluate("(document.querySelector('.subtabs [aria-pressed=true]')||document.querySelector('#hTabs [aria-selected=true]')).textContent");seen.append(k)
            await reach(pg,bad,k)
            if k=='Recruiting' and '1' :
                await shot('c_recruit')
                w="JSON.stringify(Hub.L.rc||Hub.L.rec||0).length+'|'+document.querySelector('#hBody').textContent.length"
                if await P.to('#hBody [data-act="rh"],#hBody [data-act="offer"],#hBody [data-act^="r"]'):
                    a=await P.cur();await P.press(X);await pg.wait_for_timeout(250);z=await P.cur()
                    if z is None:bad.append('lost the highlight after a recruiting tap')
                else:bad.append('no recruiting button')
            if k=='Roster':
                if await P.pick('#hBody [data-act="pcard"],#hBody [data-pc],#hBody [data-act="card"]',bad,'a player',300):
                    if not await pg.evaluate("!!document.querySelector('#pDlg:not([hidden])')"):bad.append('player card did not open')
                    else:
                        await shot('d_card');await P.press(DN);await P.press(DN);await P.press(O);await pg.wait_for_timeout(150)
                        if await pg.evaluate("!!document.querySelector('#pDlg:not([hidden])')"):bad.append('Circle did not close the player card')
            if k=='Depth chart' and await P.pick('#hBody select',bad,'a depth chart spot',200):
                await shot('e_depth')
                if not await pg.evaluate("!!document.querySelector('.padp')"):bad.append('depth list did not open')
                await P.press(DN);await P.press(X);await pg.wait_for_timeout(200)
            if m>1:await P.press(R2)
        await P.press(R1)
    await pg.wait_for_timeout(200)
    if not {'Recruiting','Roster'}<=set(seen) or not {'Record book','Records'}&set(seen):bad.append(f'pages seen: {seen}')
    if await pg.evaluate("!!document.querySelector('#hNext')"):
        print('   bye week')
        await P.pick('#hNext',bad,'next week after a bye',900)
    # a text thread, a ticket, then a game
    if look=='drive':
        if await P.pick('#hBody [data-ph]',bad,'a text',350):
            if not await pg.evaluate("!!document.querySelector('.xto')"):bad.append('text did not open')
            await reach(pg,bad,'text thread');await shot('f_text')
            if await pg.evaluate("!!document.querySelector('.xtk button')"):await P.press(X);await pg.wait_for_timeout(250)
            await P.press(O);await pg.wait_for_timeout(250)
            if await pg.evaluate("!!document.querySelector('.xto')"):bad.append('Circle did not close the text')
        if await P.pick('#fNow [data-tk],#fNow .go,#fNow button',bad,'the ticket',400):
            await reach(pg,bad,'ticket');await shot('g_ticket')
            if not await pg.evaluate("!!document.querySelector('.tko')"):bad.append('ticket did not open')
            await P.pick('.tkr',bad,'tear',900)
    else:await P.pick('#hPlay',bad,'play it',900)
    for i in range(6):
        if await pg.evaluate("!document.querySelector('#game').hidden"):break
        await P.press(X,50,400)
    if await pg.evaluate("document.querySelector('#game').hidden"):bad.append('the week never kicked off: '+str(await P.cur()))
    else:await to_call(P,bad)
    await c.close();return bad+errs
async def rtg(b,n,look):
    """Road to Glory from the menu into the first week, every page reachable"""
    c,pg,errs,P=await newpage(b,n,look);bad=[]
    await pg.evaluate("__g.on()");await pg.wait_for_timeout(120);await P.press(DN);await P.pick('#mRtg',bad,'Road to Glory',600)
    await reach(pg,bad,'create a player')
    if await P.pick('#rName',bad,'name'):
        for k in 'AL':await P.pick(f'.padp [data-k="{k}"]',bad,'letter '+k,60)
        await P.press(O);await pg.wait_for_timeout(150)
        v=await pg.evaluate("document.querySelector('#rName').value")
        if v[-2:].lower()!='al':bad.append('name '+v)
    await pg.screenshot(path=f'{OUT}/pad_{n}_{look}_r1.png')
    last='';same=0
    for i in range(40):
        if await pg.evaluate("Pad.root.id==='hub'||!document.querySelector('#game').hidden"):break
        await reach(pg,bad,'road to glory step '+str(i))
        if not await P.to('#srtg #rNext:not([disabled])',60) and not await P.to('#srtg [data-ci],#srtg [data-off],#srtg .offer button,#srtg .ofs button,#srtg button:not(.back):not(#rBack)',60):await P.press(DN)
        await P.press(X,50,300)
    if not await pg.evaluate("Pad.root.id==='hub'||!document.querySelector('#game').hidden"):bad.append('never got through Road to Glory setup: '+str(await P.cur()))
    await pg.screenshot(path=f'{OUT}/pad_{n}_{look}_r2.png')
    await c.close();return list(dict.fromkeys(bad))+errs
async def full(b,n,look):
    """a whole short game on the controller, kicks and returns and defense included: nothing may leave you stuck"""
    c,pg,errs,P=await newpage(b,n,look);bad=[];saw=set();import random as R
    await pg.evaluate("__g.on()");await pg.wait_for_timeout(120);await P.press(DN)
    await pg.evaluate("()=>{App.pref.dctl='LB';App.pref.wd=true;App.pref.pr=true;App.pref.cpu=1.8;Field.setCtl('LB');Field.setCpuSpeed(1.8);App.startGame({A:FBS.byId.lsu,H:FBS.byId.uga,user:0,qlen:20,diff:1})}")
    WH="""()=>{const q=s=>[...document.querySelectorAll(s)].some(e=>e.getBoundingClientRect().width);const f=Field.state;return [q('.fin')?'final':q('.kick')?'kick':q('.tkz,.moment')?'half':q('#stage .tip')?'tip':q('.venue,.ctoss')?'intro':f&&f.phase==='live'?(f.mode==='ret'?'return':Field.isCpu()?'defense':Field.inPocket()?'pocket':f.carrier?'run':'air'):q('#aSnap')?'presnap':q('#call [data-p=iz]')?'sheet':q('#call [data-d]')?'dcall':q('#acts button')?'choice':'wait',document.querySelector('#stage').textContent.length+'|'+(CFB.g?CFB.g.clock+'|'+CFB.g.log.length:'')]}"""
    last=None;same=0;moved=None;t0=asyncio.get_event_loop().time();cut=0
    for i in range(420):
        el=asyncio.get_event_loop().time()-t0
        if el>75:bad.append(f'the game never ended, at {last}');break
        if el>38 and not cut:cut=1;saw.add('jump to the last play: '+await pg.evaluate("(()=>{const g=CFB.g,r=g.q+' '+g.clock+' '+g.T.map(t=>t.pts);g.half=true;g.q=4;g.clock=1;g.qlen=900;if(g.T[0].pts===g.T[1].pts)g.T[0].pts++;return r})()"))
        w,k=await pg.evaluate(WH);saw.add(w)
        if w=='final':break
        same=same+1 if (w,k)==last else 0;last=(w,k)
        if same>45:bad.append(f'stuck at {w}: highlight on {await P.cur()}');break
        if w=='pocket':await pg.wait_for_timeout(500);await P.press(R.choice([SQ,X,TR,O,R1]),R.choice([50,300]),60);await P.press(L2,40,40)
        elif w=='run' or w=='return':await P.stick(R.uniform(-.6,.6),-.9);await P.press(R.choice([X,O,SQ]),40,120);await P.stick(0,0)
        elif w=='defense':
            q="()=>{const d=Field.state.ctl;return d?[d.x,d.stun||0]:null}";a=await pg.evaluate(q);await P.stick(1,0);await pg.wait_for_timeout(300);z=await pg.evaluate(q);await P.stick(0,0)
            if a and z:moved=max(moved or -9,z[0]-a[0])
        elif w=='sheet':
            for j in range(R.randint(0,3)):await P.press(R.choice([DN,RT]),35,40)
            if not await pg.evaluate("!!Pad.cur&&!!Pad.cur.closest('#call')"):await P.press(R1)
            await pg.wait_for_timeout(150);await P.press(X,45,120)
        else:await P.press(X,45,170)
    else:bad.append('the game never ended')
    if moved is not None and moved<.8:bad.append(f'the stick did not move my defender ({moved:.1f} yards)')
    if last and last[0]!='final' and 'final' not in saw and not bad:bad.append('no final')
    if 'final' in saw:
        await pg.wait_for_timeout(600);await reach(pg,bad,'final');await pg.screenshot(path=f'{OUT}/pad_{n}_{look}_final.png')
    print('   saw',sorted(saw),'defender moved',moved)
    await c.close();return bad+errs
async def extra(b,n,look):
    """the parts a short game may not reach: the replay, the kick meter, a punt return with a fair catch, halftime"""
    c,pg,errs,P=await newpage(b,n,look);bad=[]
    await pg.evaluate("__g.on()");await pg.wait_for_timeout(120);await P.press(DN)
    await pg.evaluate("App.startGame({A:FBS.byId.lsu,H:FBS.byId.uga,user:0,qlen:600,diff:1})");await to_call(P,bad)
    for i in range(4):  # a stuffed run is too short to replay, so allow a few tries
        await P.pick('#call [data-p="oz"]',bad,'a run',250);await P.press(X,60,300)
        if await pg.evaluate("!!document.querySelector('#stage .tip')"):await P.press(X)
        await wait(pg,"Field.phase!=='live'",9000);await pg.evaluate("Field.state&&(Field.state.replayable=true)");await to_call(P,bad)
        if await pg.evaluate("!!document.querySelector('#rpBtn')"):break
    if await pg.evaluate("!!document.querySelector('#rpBtn')") and await P.pick('#rpBtn',bad,'replay',250):
        if not await pg.evaluate("Field.replaying()"):bad.append('replay did not start')
        await pg.wait_for_timeout(250);await P.press(X);await pg.wait_for_timeout(200)
        if await pg.evaluate("Field.replaying()"):bad.append('X did not skip the replay')
    else:bad.append('no replay button')
    await pg.evaluate("()=>{const g=CFB.g;g.down=4;g.ball=88;g.togo=7;App._next()}");await to_call(P,bad)
    a=await pg.evaluate("CFB.g.log.length");await P.pick('#call [data-s="fg"]',bad,'field goal',400);await pg.screenshot(path=f'{OUT}/pad_{n}_{look}_kick.png')
    if not await wait(pg,"!!document.querySelector('.kick')",3000):bad.append('the kick screen never came up')
    for i in range(20):  # a first-time tip, the snap, the kick, the flight, then moving on
        if not await pg.evaluate("!!document.querySelector('.kick')"):break
        await P.press(X,60,500)
    if await pg.evaluate("document.querySelector('.kick')?-1:CFB.g.log.length")<=a:bad.append('the kick never happened')
    await wait(pg,"Field.phase!=='live'",5000)
    await pg.evaluate("()=>{const g=CFB.g;g.poss=1;g.kick=null;const nm=t=>Object.keys(t.pl)[0]||'J. Test';g.pendRet={kind:'punt',catchY:32,kr:nm(g.T[0]),pre:'4th & 7 at UGA 28',dist:40,pn:nm(g.T[1])};document.querySelectorAll('#stage .tip').forEach(e=>e.remove())}")
    r=await pg.evaluate("()=>{try{App._next();return Field.mode()+' '+Field.phase}catch(e){return String(e)}}")
    if r=='ret live':
        await pg.wait_for_timeout(120)
        if await pg.evaluate("!!document.querySelector('#stage .tip')"):await P.press(X)
        await P.press(TR,50,60)
        if await pg.evaluate("Field.phase")=='live':bad.append('no fair catch')
    else:print('   punt return not set up:',r)
    await pg.wait_for_timeout(1500)
    await pg.evaluate("()=>{const g=CFB.g;g.pendRet=null;g.kick=false;g.q=3;g.clock=600;g.half=false;App._next()}");await pg.wait_for_timeout(700)
    h=await pg.evaluate("Pad.root.className");await pg.screenshot(path=f'{OUT}/pad_{n}_{look}_half.png')
    if not ('tkz' in h or 'moment' in h):bad.append('no halftime card: '+h)
    await P.press(X,60,900)
    if await pg.evaluate("Pad.root.className")==h:bad.append('halftime did not close')
    await c.close();return bad+errs
async def moves(b,n,look):
    """practice field on the controller: slide, pump fake, go up for it, truck, hurdle, dive, then switch and hit on defense"""
    c,pg,errs,P=await newpage(b,n,look,XB if n in('duoC','ipadL') else PS);bad=[];S="Field.state"
    await pg.evaluate("()=>{App.pref.tips={air:1,airP:1,call:1,def:1,pocketP:1,runP:1,dctlP:1}}")
    await pg.evaluate('__g.on()');await P.press(DN);await pg.wait_for_timeout(200)
    if not await P.pick('#mPrac',bad,'Practice field',900):return bad+errs
    R="!!document.querySelector('#call [data-p=iz]')&&Field.phase==='pre'"
    async def run(p):
        if not await wait(pg,R,9000):bad.append('no play sheet for '+p);return False
        await pg.wait_for_timeout(420);await P.pick(f'#call [data-p="{p}"]',bad,p,250);await P.press(X,50,20);return True
    async def live(js,ms=4000):
        for i in range(ms//25):
            if await pg.evaluate(js):return True
            await pg.wait_for_timeout(25)
        return False
    async def did(btn,js,what):
        await P.press(btn,max(45,await frame(pg)*2),30)
        if not await pg.evaluate(js+"||Field.phase!=='live'"):bad.append(what+' did nothing')
    if await pg.query_selector('[data-ps=set][aria-expanded=true]'):
        if not await P.to('[data-pr=spot]'):bad.append('cannot reach the practice setup')
    if await run('dagger'):
        await live("Field.inPocket()&&Field.state.t>.45");x=await pg.evaluate(S+".qb.x");await P.stick(1,0);await pg.wait_for_timeout(260);y=await pg.evaluate(S+".qb.x");await P.stick(0,0)
        if y-x<.5:bad.append(f'stick did not slide the quarterback {x:.1f} {y:.1f}')
        await did(L1,S+".pumpN>0",'pump fake');await wait(pg,"Field.phase!=='live'",9000)
    for i in range(4):
        if not await run('verts'):break
        await live("Field.inPocket()&&Field.state.t>1.1");await pg.evaluate("()=>{const s=Field.state,r=s.O.find(p=>p.pos==='WR1');if(Field.inPocket())Field.throwSpot(r.x,r.y+15,'touch')}")
        if await pg.evaluate("Field.canGo()"):
            await pg.wait_for_timeout(60)
            if await pg.evaluate("(document.querySelector('#aGo')||{dataset:{}}).dataset.pb===undefined"):await pg.wait_for_timeout(120)
            await did(X,S+".ball.goQ",'going up for it');break
        await wait(pg,"Field.phase!=='live'",9000)
    for b2,js,w in [(R2,".truckCd>0",'truck'),(TR,".hurdCd>0",'hurdle'),(L1,".dv",'dive')]:
        await wait(pg,R,9000)
        if not await run('iz'):break
        await live("Field.state.carrier&&Math.hypot(Field.state.carrier.vx,Field.state.carrier.vy)>2.6")
        if w=='truck':await pg.screenshot(path=f'{OUT}/pad_{n}_{look}_moves.png')
        await did(b2,S+js,w)
    await wait(pg,R,12000);await P.pick('[data-ps=d]',bad,'Defense',400);await P.pick('#aCtl',bad,'Play defense',400)
    for i in range(8):
        if not await wait(pg,"!!document.querySelector('#call [data-d=zone]')&&Field.phase==='pre'",9000):bad.append('no defense sheet');break
        await pg.wait_for_timeout(450);await P.pick('#call [data-d="zone"]',bad,'Zone',60)
        if not await live("Field.dMode()",1500):continue
        a=await pg.evaluate("Field.state.ctl.pos");await P.press(O,45,20)
        if await pg.evaluate("Field.phase!=='live'"):continue
        if await pg.evaluate("Field.state.ctl.pos")==a:bad.append('switch did nothing')
        await pg.screenshot(path=f'{OUT}/pad_{n}_{look}_def.png')
        if await live("Field.dMode()==='run'",6000):
            await P.press(X,max(45,await frame(pg)*2),20);r=await pg.evaluate("Field.state.ctl.lcd>0||Field.state.ctl.rcd>0||Field.phase!=='live'||Field.ctlBlocked()||Field.state.ctl.stun>0")
            if not r:bad.append('big hit did nothing')
            break
    await c.close();return bad+errs
MODES={'moves':moves,'game':game,'extra':extra,'full':full,'hub':hub,'rtg':rtg}
async def main():
    A=sys.argv[1:];S=[a for a in A if a in SZ] or list(SZ);K=[a for a in A if a in('drive','classic')] or ['drive','classic'];M=[a for a in A if a in MODES] or list(MODES);fail=0
    async with async_playwright() as p:
        b=await p.chromium.launch(**CHROME)
        for m in M:
            for k in K:
                for n in S:
                    try:bad=await MODES[m](b,n,k)
                    except Exception as e:bad=[f'crashed: {type(e).__name__} {str(e)[:300]}']
                    fail+=bool(bad);bad=list(dict.fromkeys(bad));print(m,k,n,'ok' if not bad else bad,flush=True)
        await b.close()
    print('padqa','FAILED' if fail else 'all clean');sys.exit(1 if fail else 0)
if __name__=='__main__':asyncio.run(main())
