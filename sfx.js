/* Game sounds, made on the fly with Web Audio (no audio files). */
window.SFX=(function(){
 let ac=null,on=true,nb=null;
 try{on=localStorage.getItem('gd-sound')!=='off'}catch(e){}
 function ctx(){
  if(!on)return null;
  if(!ac){try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return null}}
  if(ac.state==='suspended')ac.resume().catch(()=>{});
  return ac;
 }
 function noise(a){
  if(!nb){const n=a.sampleRate*2;nb=a.createBuffer(1,n,a.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1}
  const s=a.createBufferSource();s.buffer=nb;return s;
 }
 function env(g,t,at,peak,dec){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+at+dec)}
 function whistle(){const a=ctx();if(!a)return;const t=a.currentTime,o=a.createOscillator(),l=a.createOscillator(),lg=a.createGain(),g=a.createGain();
  o.type='sine';o.frequency.value=2850;l.frequency.value=34;lg.gain.value=160;l.connect(lg);lg.connect(o.frequency);o.connect(g);g.connect(a.destination);
  env(g,t,.02,.08,.34);o.start(t);l.start(t);o.stop(t+.42);l.stop(t+.42)}
 function crowd(k=1){const a=ctx();if(!a)return;const t=a.currentTime,s=noise(a),f=a.createBiquadFilter(),f2=a.createBiquadFilter(),g=a.createGain();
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
 function ambient(v){const a=ctx();if(!a)return;
  if(!v){if(amb){try{amb.g.gain.setTargetAtTime(.0001,a.currentTime,.4);const s0=amb.s;setTimeout(()=>{try{s0.stop()}catch(e){}},1500)}catch(e){}amb=null}return}
  if(amb)return;const s0=noise(a),f=a.createBiquadFilter(),f2=a.createBiquadFilter(),g=a.createGain(),l=a.createOscillator(),lg=a.createGain();
  s0.loop=true;f.type='bandpass';f.frequency.value=520;f.Q.value=.35;f2.type='lowpass';f2.frequency.value=1500;g.gain.value=.0001;
  l.frequency.value=.13;lg.gain.value=.008;l.connect(lg);lg.connect(g.gain);
  s0.connect(f);f.connect(f2);f2.connect(g);g.connect(a.destination);s0.start();l.start();g.gain.setTargetAtTime(.028,a.currentTime,1.2);amb={s:s0,g,base:.028}}
 function roar(k=1){const a=ctx();if(!a)return;crowd(k);if(amb){const t=a.currentTime;amb.g.gain.cancelScheduledValues(t);amb.g.gain.setTargetAtTime(amb.base*(1+k*1.6),t,.15);amb.g.gain.setTargetAtTime(amb.base,t+1.4*k,.9)}}
 /* how loud the crowd bed is: the home crowd gets louder when the home team has the momentum */
 function level(k){if(!amb||!ac)return;const nb=.028*Math.max(.3,Math.min(1.8,k));if(Math.abs(nb-amb.base)<.002)return;amb.base=nb;amb.g.gain.setTargetAtTime(nb,ac.currentTime,.8)}
 return {level,whistle,crowd,hit,whoosh,kick,catch:catchS,ambient,roar,unlock(){ctx()},
  get on(){return on},set on(v){on=!!v;try{localStorage.setItem('gd-sound',on?'on':'off')}catch(e){};if(!on&&ac)ac.suspend().catch(()=>{});else ctx()}};
})();
