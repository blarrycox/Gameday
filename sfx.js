/* Game sounds. Real stadium recordings (sound/*.mp3: crowd, roars, marching band, drumline, referee whistle;
   free licenses, credits in sound/CREDITS.txt) when they've loaded; sounds made on the fly with Web Audio until then
   or if a file can't load. */
window.SFX=(function(){
 let ac=null,on=true,nb=null,away=false;/* away: the game is in the background, so nothing plays */
 try{on=localStorage.getItem('gd-sound')!=='off'}catch(e){}
 function ctx(){
  if(!on||away)return null;
  if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return null}}
  if(ac.state!=='running')ac.resume().catch(()=>{});
  return ac;
 }
 function noise(a){
  if(!nb){const n=a.sampleRate*2;nb=a.createBuffer(1,n,a.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1}
  const s=a.createBufferSource();s.buffer=nb;return s;
 }
 function env(g,t,at,peak,dec){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+at+dec)}
 const RS={},RL={};
 function rload(n){const a=ctx();if(!a||n in RS||RL[n])return;RL[n]=fetch('sound/'+n+'.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>new Promise((ok,no)=>a.decodeAudioData(b,ok,no))).then(b=>{RS[n]=b;if(n==='bed'&&amb&&!amb.rec)ambient(true)}).catch(()=>{RS[n]=null})}
 function rall(){['bed','roar1','roar2','roar3','band','drums','whistle'].forEach(rload)}
 /* play a recording: v = loudness, off = seconds in, dur = how long before it fades out */
 function rplay(n,v,off,dur){const a=ctx(),b=RS[n];if(!a||!b)return null;const s=a.createBufferSource(),g=a.createGain(),t=a.currentTime;s.buffer=b;
  g.gain.setValueAtTime(v,t);s.connect(g);g.connect(a.destination);s.start(t,off||0);
  if(dur){g.gain.setValueAtTime(v,t+dur);g.gain.exponentialRampToValueAtTime(.0001,t+dur+1.2);s.stop(t+dur+1.3)}return {s,g}}
 let rr=0,bandOn=null;
 /* the crowd going up on a play: a real roar, bigger plays get the bigger roars */
 let rT=0;function roarRec(k){const a=ctx();if(!a||!RS.roar1)return null;if(a.currentTime-rT<.9)return {};rT=a.currentTime;const n=k>=1.3?'roar3':['roar1','roar2'][rr++%2];return rplay(n,Math.min(.9,.28*k),k>=1.3?0:.2*Math.random(),1.2+1.6*Math.min(1.5,k))}
 /* the band: plays after scores, before kickoff and at halftime; never two at once */
 function band(k=1){if(bandOn)return;const n=Math.random()<.5?'band':'drums',b=RS[n];if(!b)return;const d=Math.min(b.duration-4,6+6*k),off=Math.random()*Math.max(0,b.duration-d-3);
  const p=rplay(n,.42,off,d);if(p){bandOn=p;setTimeout(()=>{if(bandOn===p)bandOn=null},(d+1.3)*1000)}}
 function whistle(){if(RS.whistle&&rplay('whistle',.4))return;const a=ctx();if(!a)return;const t=a.currentTime,o=a.createOscillator(),l=a.createOscillator(),lg=a.createGain(),g=a.createGain();
  o.type='sine';o.frequency.value=2850;l.frequency.value=34;lg.gain.value=160;l.connect(lg);lg.connect(o.frequency);o.connect(g);g.connect(a.destination);
  env(g,t,.02,.08,.34);o.start(t);l.start(t);o.stop(t+.42);l.stop(t+.42)}
 function crowd(k=1){if(k>=.6&&roarRec(k))return;const a=ctx();if(!a)return;const t=a.currentTime,s=noise(a),f=a.createBiquadFilter(),f2=a.createBiquadFilter(),g=a.createGain();
  s.loop=true;f.type='bandpass';f.frequency.value=650;f.Q.value=.5;f2.type='lowpass';f2.frequency.value=2400;
  s.connect(f);f.connect(f2);f2.connect(g);g.connect(a.destination);env(g,t,.35,.16*k,1.6*k);s.start(t);s.stop(t+2.4*k+.5)}
 function hit(k=1){const a=ctx();if(!a)return;const t=a.currentTime,o=a.createOscillator(),g=a.createGain(),s=noise(a),f=a.createBiquadFilter(),g2=a.createGain();
  o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(45,t+.18);o.connect(g);g.connect(a.destination);env(g,t,.005,.35*k,.2);o.start(t);o.stop(t+.3);
  f.type='lowpass';f.frequency.value=900;s.connect(f);f.connect(g2);g2.connect(a.destination);env(g2,t,.003,.18*k,.09);s.start(t);s.stop(t+.15)}
 function whoosh(k=1){const a=ctx();if(!a)return;const t=a.currentTime,s=noise(a),f=a.createBiquadFilter(),g=a.createGain();
  f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(500,t);f.frequency.exponentialRampToValueAtTime(2600,t+.22);s.connect(f);f.connect(g);g.connect(a.destination);env(g,t,.04,.12*k,.2);s.start(t);s.stop(t+.3)}
 function kick(){const a=ctx();if(!a)return;const t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(170,t);o.frequency.exponentialRampToValueAtTime(60,t+.12);
  o.connect(g);g.connect(a.destination);env(g,t,.003,.4,.16);o.start(t);o.stop(t+.22)}
 function catchS(){const a=ctx();if(!a)return;const t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.frequency.setValueAtTime(260,t);o.frequency.exponentialRampToValueAtTime(140,t+.06);
  o.connect(g);g.connect(a.destination);env(g,t,.002,.2,.08);o.start(t);o.stop(t+.12)}
 /* stadium bed: a low, always-on crowd murmur during games that you can swell for big moments */
 let amb=null;
 function ambient(v){if(!v&&bandOn){const p=bandOn;try{p.g.gain.cancelScheduledValues(0);p.g.gain.setTargetAtTime(.0001,ac.currentTime,.2);setTimeout(()=>{try{p.s.stop()}catch(e){}},900)}catch(e){}bandOn=null}
  const a=ctx();if(!a)return;
  if(!v){if(amb){try{amb.g.gain.setTargetAtTime(.0001,a.currentTime,.4);const s0=amb.s;setTimeout(()=>{try{s0.stop()}catch(e){}},1500)}catch(e){}amb=null}return}
  rall();if(amb&&(amb.rec||!RS.bed))return;
  if(RS.bed){const old=amb,s=a.createBufferSource(),g=a.createGain();s.buffer=RS.bed;s.loop=true;g.gain.value=.0001;s.connect(g);g.connect(a.destination);s.start();
   const base=old?old.base:.028;g.gain.setTargetAtTime(base*REC_M,a.currentTime,1.2);amb={s,g,base,rec:true};
   if(old){try{old.g.gain.setTargetAtTime(.0001,a.currentTime,.6);setTimeout(()=>{try{old.s.stop()}catch(e){}},2500)}catch(e){}}return}
  const s0=noise(a),f=a.createBiquadFilter(),f2=a.createBiquadFilter(),g=a.createGain(),l=a.createOscillator(),lg=a.createGain();
  s0.loop=true;f.type='bandpass';f.frequency.value=520;f.Q.value=.35;f2.type='lowpass';f2.frequency.value=1500;g.gain.value=.0001;
  l.frequency.value=.13;lg.gain.value=.008;l.connect(lg);lg.connect(g.gain);
  s0.connect(f);f.connect(f2);f2.connect(g);g.connect(a.destination);s0.start();l.start();g.gain.setTargetAtTime(.028,a.currentTime,1.2);amb={s:s0,g,base:.028,rec:false}}
 /* the recorded bed is mixed louder than the made-up one, so the same 'base' numbers work for both */
 const REC_M=9;const am=()=>amb&&amb.rec?REC_M:1;
 function roar(k=1){const a=ctx();if(!a)return;crowd(k);if(amb){const t=a.currentTime;amb.g.gain.cancelScheduledValues(t);amb.g.gain.setTargetAtTime(amb.base*am()*(1+k*1.6),t,.15);amb.g.gain.setTargetAtTime(amb.base*am(),t+1.4*k,.9)}}
 /* how loud the crowd bed is: the home crowd gets louder when the home team has the momentum */
 function level(k){if(!amb||!ac)return;const nb=.028*Math.max(.3,Math.min(1.8,k));if(Math.abs(nb-amb.base)<.002)return;amb.base=nb;amb.g.gain.setTargetAtTime(nb*am(),ac.currentTime,.8)}
 /* voices: the browser's own speech voice calls the play-by-play, and a deeper, slower one is the stadium PA announcer.
    Play-by-play lines replace each other (the newest call wins); PA lines wait their turn. Needs Sound on */
 const SS=window.speechSynthesis;let von=true,vs=[],cur=null;try{von=localStorage.getItem('gd-voice')!=='off'}catch(e){}
 /* the best-sounding voice the device has: the new natural/neural voices first (Edge, Android, iPhone and Mac
    "Enhanced"/"Premium" downloads), then Google's, never the old novelty and robot voices. A man's voice is preferred.
    You can pick one yourself in Settings (gd-vname) */
 const BAD=/\b(Fred|Ralph|Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Junior|Kathy|Organ|Princess|Superstar|Trinoids|Whisper|Wobble|Zarvox|Deranged|Hysterical|Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley|eSpeak|Espeak)\b/i;
 const MALE=/\b(Andrew|Brian|Guy|Christopher|Eric|Roger|Steffan|Davis|Tony|Jason|Evan|Nathan|Tom|Aaron|Alex|Daniel|Arthur|Oliver|Ryan|Thomas|Mark|David|James|Rishi|Gordon|Lee)\b/i;
 function vscore(v){let s=0;const n=v.name||'';if(BAD.test(n))s-=300;if(/Natural|Neural|Online|Premium|Enhanced|Wavenet|Studio/i.test(n))s+=120;if(/^Google/i.test(n)||/network/i.test(n))s+=60;
  if(/en[-_]US/i.test(v.lang))s+=12;else if(/en[-_](GB|AU|CA)/i.test(v.lang))s+=6;if(MALE.test(n))s+=18;if(/Multilingual/i.test(n))s-=10;return s}
 function voiceList(){if(!SS)return [];return SS.getVoices().filter(v=>/^en/i.test(v.lang)).sort((a,b)=>vscore(b)-vscore(a))}
 let vname='';try{vname=localStorage.getItem('gd-vname')||''}catch(e){}
 function pickVoices(){const all=voiceList();if(!all.length)return;const mine=vname&&all.find(v=>v.name===vname);
  const a=mine||all[0],b=all.find(v=>v!==a&&vscore(v)>=vscore(a)-40&&!BAD.test(v.name))||a;vs=[a,b]}
 if(SS){pickVoices();try{SS.addEventListener('voiceschanged',pickVoices)}catch(e){SS.onvoiceschanged=pickVoices}}
 /* recorded broadcast: real announcer clips (voice/pbp, voice/pa) made once with a voice generator and shipped with the game.
    It's the default; the device voice is only used if you pick one in Settings, or when a line has no clip or it can't load */
 let vmode='rec';try{vmode=localStorage.getItem('gd-vmode')||'rec'}catch(e){}
 const BUF={},LOAD={};let rPbp=null,rPa=null,rQ=null;
 function load(id){if(id in BUF)return Promise.resolve(BUF[id]);if(LOAD[id])return LOAD[id];const a=ctx();if(!a)return Promise.resolve(null);
  LOAD[id]=fetch('voice/'+id+'.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject(r.status)).then(b=>new Promise((res,rej)=>a.decodeAudioData(b,res,rej)))
   .then(b=>BUF[id]=b,()=>BUF[id]=null);return LOAD[id]}
 /* a new game brings its own set of calls: let go of the last game's, they add up in memory */
 function preload(ids){if(vmode!=='rec'||!on||!von)return;const keep=new Set(ids);for(const k in BUF)if(!keep.has(k)){delete BUF[k];delete LOAD[k]}ids.forEach(id=>id&&load(id))}
 function playBuf(b,pa){const a=ctx();if(!a)return;const s=a.createBufferSource(),g=a.createGain();s.buffer=b;g.gain.value=pa?.85:.95;s.connect(g);g.connect(a.destination);
  s.onended=()=>{if(pa){if(rPa===s){rPa=null;if(rQ){const q=rQ;rQ=null;playBuf(q,true)}}}else if(rPbp===s)rPbp=null};
  if(pa)rPa=s;else rPbp=s;s.start()}
 const PLAY=/^pbp\/(snap|deep|short|catch|juke|brk|sack|int|td|room|inc|fum|first|free|fs|rgh|hold|pi)\d/;/* calls during a play go stale fast; lines between plays can wait for the clip */
 function playRec(id,text,pa){const go=b=>{if(!b){devSpeak(text,pa?'pa':'pbp');return}
   if(pa){if(rPa){if(!rQ)rQ=b;return}playBuf(b,true)}
   /* a line that's playing finishes: only a big moment may cut in, and a minor call that would overlap is simply skipped */
   else{if(rPa)return;if(rPbp){if(!/^pbp\/(td|int|fum)/.test(id))return;try{rPbp.stop()}catch(e){}rPbp=null}playBuf(b,false)}};
  if(id in BUF){go(BUF[id]);return}
  /* not loaded yet: wait a moment for it (the stadium welcome), else say it with the device voice */
  /* never swap to the device voice mid-game just because a clip is slow: a late play-by-play line is dropped (it would be stale anyway) */
  let done=false;const t=setTimeout(()=>{if(!done){done=true;if(pa)devSpeak(text,'pa')}},pa?1500:PLAY.test(id)?600:2500);
  load(id).then(b=>{if(done)return;done=true;clearTimeout(t);go(b)})}
 function speak(text,who,id){if(!on||!von||!text||away)return;
  if(vmode==='rec'&&id){playRec(id,text,who==='pa');return}
  devSpeak(text,who)}
 function devSpeak(text,who){if(!SS||!on||!von||!text)return;
  const pa=who==='pa';
  if(SS.speaking||SS.pending){if(!pa&&cur==='pbp')SS.cancel();else if(!pa&&cur==='pa')return;else if(pa&&cur==='pa'&&SS.pending)return}
  const u=new SpeechSynthesisUtterance(text);if(!vs.length)pickVoices();const v=vs[pa?1:0];if(v)u.voice=v;
  /* pitch stays close to natural: shifting it is what makes these voices sound like robots */
  u.rate=pa?.94:1.06;u.pitch=pa?.96:1;u.volume=pa?.95:1;cur=pa?'pa':'pbp';u.onend=()=>{if(!SS.pending&&!SS.speaking)cur=null};
  try{SS.speak(u)}catch(e){}}
 function hush(){if(SS)try{SS.cancel()}catch(e){}cur=null;rQ=null;for(const s of [rPbp,rPa])if(s)try{s.stop()}catch(e){}rPbp=rPa=null}
 function pause(){if(away)return;away=true;hush();if(ac)ac.suspend().catch(()=>{})}
 function resume(game){if(!away)return;away=false;if(on&&ac){ctx();ambient(!!game)}}
 /* iPhone only lets a page speak after a tap: say nothing once on the first tap */
 function voiceUnlock(){if(!SS)return;try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;SS.speak(u)}catch(e){}}
 function setVoice(n){if(n==='@rec'){vmode='rec'}else{vmode='dev';vname=n||'';try{localStorage.setItem('gd-vname',vname)}catch(e){}vs=[];pickVoices()}try{localStorage.setItem('gd-vmode',vmode)}catch(e){}}
 return {busy:()=>!!(rPbp||rPa),pause,resume,_state:()=>ac?ac.state:'none',speak,preload,get vmode(){return vmode},hush,voiceUnlock,voiceList:()=>voiceList().map(v=>({n:v.name,good:vscore(v)>=100})),setVoice,get vname(){return vs[0]?vs[0].name:''},get voice(){return von},set voice(v){von=!!v;try{localStorage.setItem('gd-voice',von?'on':'off')}catch(e){};if(!von)hush()},level,whistle,crowd,band,_rs:()=>Object.keys(RS).filter(k=>RS[k]).join(),_amb:()=>!!(amb&&amb.rec),hit,whoosh,kick,catch:catchS,ambient,roar,unlock(){ctx();rall();voiceUnlock()},
  get on(){return on},set on(v){on=!!v;try{localStorage.setItem('gd-sound',on?'on':'off')}catch(e){};if(!on){hush();if(ac)ac.suspend().catch(()=>{})}else ctx()}};
})();
