// Screens and saving. Everything the player types is escaped before it is shown.
{
const $ = (i) => document.getElementById(i), W = window.Writing, G = window.Rules, by = window.Replies.by, KEY = 'clout-sample-1';
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (n) => n < 1e4 ? n.toLocaleString('en-US') : n < 1e6 ? (n / 1e3).toFixed(n < 1e5 ? 1 : 0) + 'K' : (n / 1e6).toFixed(n < 1e8 ? 1 : 0) + 'M';
let s = null, tab = 'feed', chat = 'dee', view = 'all', open = null, newest = 0, onOk = null;

// Drawn faces: skin, background, hair, then something that is only theirs.
const F = {
  dee: ['#8a5033', '#ffd23f', '<circle cx="50" cy="24" r="17" fill="#2b1420"/><path d="M22 52q0-32 28-32t28 32q-8-16-28-16T22 52" fill="#2b1420"/>', '<circle cx="24" cy="66" r="5" fill="#e02d1b"/><circle cx="76" cy="66" r="5" fill="#e02d1b"/>'],
  tobias: ['#f0c3a0', '#ff8a5c', '<path d="M22 44q4-26 28-26t28 26z" fill="#e02d1b"/><path d="M18 44h64v6H18z" fill="#a81c0e"/>', '<path d="M34 68q16-10 32 0-6 8-16 3-10 5-16-3" fill="#fff"/>'],
  marcus: ['#c98a5e', '#8fd3e8', '<path d="M22 50V34q14-18 54-12l2 28q-6-16-20-16-20 2-30-2z" fill="#3a2015"/>', '<path d="M26 50h21v11H29zM53 50h21l-3 11H53zM46 52h8" fill="#1d1a26" stroke="#1d1a26" stroke-width="2"/>'],
  priya: ['#a86a42', '#3f5fb0', '<path d="M20 78V46q2-28 30-28t30 28v32H68V46q-20 0-26-12-2 12-10 14v30z" fill="#17121f"/>', '<path d="M36 64q5 4 10 0M54 64q5 4 10 0" stroke="#6b3b22" stroke-width="2.5" fill="none"/>'],
  juno: ['#f7d3bd', '#a5e05f', '<path d="M20 50 14 26l16 8 4-20 14 14 12-16 6 18 18-8-6 28q-10-14-28-14T20 50" fill="#ff5fa2"/>', '<path d="M64 60l3 6 6 1-5 4 1 6-5-3-5 3 1-6-5-4 6-1z" fill="#ffd23f"/>'],
  rocco: ['#e0a477', '#ff6b57', '<path d="M18 50q0-34 32-34t32 34z" fill="#2459c9"/><path d="M44 16h12v34H44z" fill="#fff"/>', '<path d="M60 66l14-6M64 60l6 8" stroke="#fff" stroke-width="6" stroke-linecap="round"/>'],
  vivienne: ['#f3cdb8', '#7a1f4d', '<path d="M18 64V44q0-26 32-26t32 26v20H70V44H30v20z" fill="#e9e4ea"/>', '<circle cx="64" cy="55" r="10" fill="none" stroke="#ffd23f" stroke-width="3"/><path d="M73 60q6 12 2 26" stroke="#ffd23f" stroke-width="2" fill="none"/>'],
  ignatius: ['#e8b592', '#c9a06a', '<path d="M24 40q4-24 26-24t26 24z" fill="#6b5a2e"/><path d="M12 44q38-12 76 0-38 8-76 0" fill="#4e411f"/>', '<path d="M50 68q-10-8-20 0 8 2 20 4 12-2 20-4-10-8-20 0" fill="#5a3420"/>']
};
const MOUTH = { sweet: 'M38 74q12 11 24 0', dry: 'M40 77h20', chaos: 'M36 72h28q-4 16-14 16T36 72', grand: 'M43 78q7-4 14 0' };
const face = (id) => {
  const f = F[id]; if (!f) { let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; const col = ['#ff8a5c', '#8fd3e8', '#ffd23f', '#a5e05f'][h % 4]; return `<svg class="f" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50" fill="${col}"/><circle cx="36" cy="46" r="5" fill="#3d0a24"/><circle cx="64" cy="46" r="5" fill="#3d0a24"/><path d="M38 66h24" stroke="#3d0a24" stroke-width="4" stroke-linecap="round"/></svg>`; }
  const big = MOUTH[by[id].voice];
  return `<svg class="f" viewBox="0 0 100 100" aria-hidden="true"><g><path d="M0 0h100v100H0z" fill="${f[1]}"/><path d="M14 104q4-20 36-20t36 20" fill="#3d0a24"/><rect x="41" y="78" width="18" height="14" fill="${f[0]}"/><ellipse cx="50" cy="58" rx="27" ry="31" fill="${f[0]}"/><path d="M62 31q15 10 15 27 0 24-20 30 12-24 5-57" fill="#3d0a24" opacity=".12"/><circle cx="38" cy="56" r="3.6" fill="#1d1a26"/><circle cx="62" cy="56" r="3.6" fill="#1d1a26"/><path d="${big}" fill="${by[id].voice === 'chaos' ? '#7a1420' : 'none'}" stroke="#4a1a1a" stroke-width="3" stroke-linecap="round"/>${f[2]}${f[3]}</g></svg>`;
};
// The crowd grows with the follower count.
function crowd() {
  const el = $('crowd'), w = el.clientWidth || 800, h = el.clientHeight || 120, n = Math.min(260, Math.round(12 + 38 * Math.max(0, Math.log10(s.followers / 12)))), z = h / 112, size = 40 * z;
  const per = Math.max(5, Math.floor(w / (size * 0.8))), rows = Math.min(4, Math.ceil(n / per)); let out = '', left = n;
  const skin = ['#8a5033', '#f0c3a0', '#c98a5e', '#f7d3bd', '#a86a42'], top = ['#e02d1b', '#ffd23f', '#3d0a24', '#2459c9', '#ffffff', '#ff8a5c'], hair = ['#2b1420', '#7a3b1d', '#f2c14e', '#17121f', '#b8b0bd'];
  const lines = []; for (let r = 0; r < rows; r++) { const c = Math.min(per, left); lines.push(c); left -= c; }
  for (let r = rows - 1; r >= 0; r--) for (let i = 0; i < lines[r]; i++) {
    const k = (r * 97 + i * 31 + i * i * 7) % 1000, gap = w / (lines[r] < per ? Math.max(lines[r], per * 0.6) : per), x = w / 2 + (i - (lines[r] - 1) / 2) * gap + (r % 2 ? gap / 2 : 0), y = h - 20 * z - r * 20 * z - (k % 5), up = k % 6 === 1;
    out += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${z.toFixed(2)})">${up ? `<path d="M12 12 19-16" stroke="${skin[k % 5]}" stroke-width="6" stroke-linecap="round"/>` : ''}<path d="M-17 40q0-28 17-28t17 28" fill="${top[k % 6]}"/><circle r="12" fill="${skin[k % 5]}"/><path d="M-12-1a12 12 0 0 1 24 0q-12-9-24 0" fill="${hair[(k >> 2) % 5]}"/><circle cx="-4" cy="2" r="1.5" fill="#1d1a26"/><circle cx="4" cy="2" r="1.5" fill="#1d1a26"/></g>`;
  }
  el.innerHTML = out;
}
const mood = (v) => v >= 60 ? 'Adores you' : v >= 25 ? 'Likes you' : v > -10 ? 'Undecided' : v > -45 ? 'Annoyed with you' : "Can't stand you";
const OUT = { flop: 'Flopped', normal: 'Did fine', good: 'Did well', viral: 'Went viral', backfire: 'Backfired' };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { $('note').textContent = "This browser isn't saving your game. Keep this page open."; } };
const load = () => { try { const x = JSON.parse(localStorage.getItem(KEY)); return x && x.v === 1 && x.me && x.rel && Array.isArray(x.posts) && x.followers > 0 && x.today && x.decks && x.seen && W.cast.every((c) => typeof x.rel[c.id] === 'number' && Array.isArray(x.chats[c.id])) ? x : null; } catch (e) { return null; } };

const mine = () => `<svg class="f" viewBox="0 0 100 100" aria-hidden="true"><path d="M0 0h100v100H0z" fill="#d92a18"/><text x="50" y="68" text-anchor="middle" font-family="Gabarito,sans-serif" font-weight="900" font-size="52" fill="#fff">${esc([...s.me.name][0].toUpperCase())}</text></svg>`;
const who = () => `<b>${esc(s.me.name)}</b> <i>@${esc(s.me.handle || 'you')}</i>`;
const ico = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const I = { reply: ico('M4 5h16v11H11l-5 4v-4H4z'), share: ico('M3 10v5h4l11 5V5L7 10zM7 15l1 6h3l-1-4.600M21 10v5'), like: ico('M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3.1 1.2-6.2L3 9.6l6.3-.8z') };
const first = (id) => by[id].name.split(' ')[0];
const replyBox = (p, to, id) => `${open === id ? `<form class="row" data-reply="${p.id}" data-who="${esc(to)}"><input id="rt" maxlength="500" autocomplete="off" aria-label="Your reply" style="flex:1 1 180px;width:auto"><button>Reply</button></form>` : `<button class="quiet" data-open="${id}">${I.reply}Reply</button>`}`;
const comment = (c, p, i) => {
  if (c.who === 'me') return `<div class="c" style="--i:${i}">${mine()}<div>${who()}<i> to ${esc(by[c.to] ? by[c.to].name : c.to)}</i><div>${esc(c.text)}</div></div></div>`;
  const k = by[c.who], id = p.id + ':' + i;
  return `<div class="c" style="--i:${i}">${face(c.who)}<div><b>${esc(k ? k.name : c.who)}</b> ${k ? `<i>@${k.handle}</i>` : ''}<div>${esc(c.text)}</div>${replyBox(p, c.who, id)}</div></div>`;
};
function draw() {
  $('start').hidden = !!s; $('game').hidden = !s; if (!s) return;
  $('count').innerHTML = `${num(s.followers)}<small>${s.followers === 1 ? 'follower' : 'followers'}</small>`;
  $('facts').innerHTML = `Day ${s.day}, ${s.left} of ${G.ACTIONS} actions left<br>Reputation ${s.rep} of 100`;
  document.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-current', b.dataset.tab === tab));
  $('feed').hidden = tab !== 'feed'; $('chat').hidden = tab !== 'chat'; $('people').hidden = tab !== 'people';
  $('note').textContent = s.left ? `Trending today: ${W.topics[s.trend]}` : "You're out of energy. End the day to post again.";
  document.querySelectorAll('[data-view]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === view));
  const list = s.posts.filter((p) => view === 'all' || !p.by);
  $('posts').innerHTML = list.length ? list.map((p) => `<article class="post${p.id === newest ? ' new' : ''}"><div class="c" style="--i:0">${p.by ? face(p.by) : mine()}<div>${p.by ? `<b>${by[p.by].name}</b> <i>@${by[p.by].handle}</i>` : who()} <i>Day ${p.day}</i><p class="said">${esc(p.text)}</p>${p.by ? "" : `<p class="res"><b>${OUT[p.out]}</b> because ${esc(p.reason)}. ${p.gain ? `<b>${p.gain < 0 ? 'Lost' : 'Gained'} ${num(Math.abs(p.gain))} ${Math.abs(p.gain) === 1 ? 'follower' : 'followers'}</b>` : 'No new followers'}</p>`}${p.feud ? `<p class="tag">Feud: ${first(p.feud[0])} and ${first(p.feud[1])}. Reply to either one to take a side.</p>` : ''}<p class="acts"><span aria-label="${p.replies.length} replies">${I.reply}${num(p.replies.length)}</span><span aria-label="${num(Math.floor(p.likes / 6))} reposts">${I.share}${num(Math.floor(p.likes / 6))}</span><span aria-label="${num(p.likes)} likes">${I.like}${num(p.likes)}</span></p>${p.by ? replyBox(p, p.by, p.id + ':own') : ''}</div></div>${p.replies.map((c, i) => comment(c, p, i)).join('')}</article>`).join('') : '<p class="empty">Nobody has heard from you yet. Try an opinion about food, or pick a fight with Marcus.</p>';
  $('mypic').innerHTML = mine(); $('trend').textContent = W.topics[s.trend][0].toUpperCase() + W.topics[s.trend].slice(1);
  const bar = (c) => `<div class="bar"><i style="width:${(s.rel[c.id] + 100) / 2}%"></i></div>`;
  $('mini').innerHTML = W.cast.map((c) => `<div class="p">${face(c.id)}<div><b>${c.name}</b><br>${mood(s.rel[c.id])}${bar(c)}</div></div>`).join('');
  $('people').innerHTML = W.cast.map((c) => `<div class="p">${face(c.id)}<div><h3>${c.name}</h3><p>${c.bio}</p><p>${mood(s.rel[c.id])}</p>${bar(c)}<button class="quiet" data-dm="${c.id}">Message ${c.name.split(' ')[0]}</button></div></div>`).join('');
  $('who').innerHTML = W.cast.map((c) => `<button data-chat="${c.id}" aria-pressed="${c.id === chat}">${face(c.id)}${c.name.split(' ')[0]}</button>`).join('');
  const nm = by[chat].name.split(' ')[0];
  $('log').innerHTML = s.chats[chat].length ? s.chats[chat].map((m) => `<div class="b${m.me ? ' me' : ''}">${esc(m.text)}</div>`).join('') : `<p>You and ${nm} haven't messaged yet. Private messages change how ${nm} feels, but not your followers.</p>`;
  $('dmt').placeholder = 'Message ' + nm; $('dmt').setAttribute('aria-label', 'Message ' + nm);
  $('dmnote').textContent = s.left ? '' : "You're out of energy. End the day to send more.";
  crowd();
}
function say(html, ok, no) { $('dlgb').innerHTML = html; $('dlgok').textContent = ok || 'Okay'; $('dlgno').hidden = !no; onOk = no || null; if (!$('dlg').open) $('dlg').showModal(); }
function handle(o, input, note) { // true if it went through
  if (o.error) { $(note).textContent = o.error; return false; }
  if (o.care) { say('<h2>Stepping out of the game</h2><p>If any part of that was about you, I\'m glad you said it, and you deserve a real person to talk to.</p><p>In the US you can call or text <b>988</b> any time, free and private. Elsewhere, <a href="https://findahelpline.com" target="_blank" rel="noopener">findahelpline.com</a> lists local lines. If you\'re in danger right now, call your emergency number.</p><p>Nothing in the game has changed. It will wait.</p>', 'Back when I\'m ready'); return false; }
  input.value = ''; save();
  if (o.removed) { draw(); say(`<h2>Removed by moderators</h2><p>That one broke the rules. You lost ${num(o.loss)} followers and some of your reputation.</p>`); return false; }
  return true;
}
$('start').addEventListener('submit', (e) => { e.preventDefault(); const name = $('nm').value.trim() || 'You'; s = G.create({ name, handle: name.toLowerCase().replace(/\W/g, ''), style: $('st').value, goal: $('gl').value }); tab = 'feed'; save(); draw(); scrollTo(0, 0); $('txt').focus(); });
$('compose').addEventListener('submit', (e) => { e.preventDefault(); const o = G.post(s, $('txt').value); if (!handle(o, $('txt'), 'note')) return; newest = o.post.id; open = null; draw(); newest = 0; if (o.stage) say(`<h2>${num(o.stage)} followers</h2><p>More strangers will find you now, and there's more to lose.</p>`, 'Keep going'); });
$('dm').addEventListener('submit', (e) => { e.preventDefault(); if (handle(G.message(s, chat, $('dmt').value), $('dmt'), 'dmnote')) { draw(); $('dmt').focus(); } });
$('txt').addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) $('compose').requestSubmit(); });
document.addEventListener('submit', (e) => { const f = e.target; if (!f.dataset.reply) return; e.preventDefault(); const o = G.reply(s, +f.dataset.reply, f.dataset.who, $('rt').value); if (o.error) { $('rt').placeholder = o.error; $('rt').value = ''; return; } if (handle(o, $('rt'), 'note')) { open = null; draw(); if (o.sided) $('note').textContent = `You sided with ${first(o.sided)}.`; } });
document.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.view) { const t = $('txt').value; view = d.view; draw(); $('txt').value = t; } else if (d.tab) { tab = d.tab; draw(); } else if (d.open) { const t = $('txt').value; open = d.open; draw(); $('txt').value = t; $('rt').focus(); }
  else if (d.dm) { chat = d.dm; tab = 'chat'; draw(); $('dmt').focus(); } else if (d.chat) { chat = d.chat; draw(); }
});
$('end').addEventListener('click', () => {
  const r = G.endDay(s); open = null; save(); draw(); scrollTo(0, 0);
  say(`<h2>Day ${r.day} is over</h2><p>You ${r.gain < 0 ? 'lost' : 'gained'} <b>${num(Math.abs(r.gain))}</b> ${Math.abs(r.gain) === 1 ? 'follower' : 'followers'}. You now have ${num(r.followers)}.</p>${r.best ? `<p>Your best post: "${esc(r.best.text.slice(0, 90))}". It ${{ flop: 'flopped', normal: 'did fine', good: 'did well', viral: 'went viral', backfire: 'backfired' }[r.best.out]} because ${esc(r.best.reason)}.</p>` : '<p>You stayed quiet today.</p>'}${r.moves.map((m) => `<p>${by[m.id].name} feels ${m.d > 0 ? 'better' : 'worse'} about you.</p>`).join('')}${r.feud ? `<p>${r.feud.over ? `The feud over ${r.feud.about} is over.${r.feud.winner ? ` Your support helped ${first(r.feud.winner)}.` : ''}` : `${first(r.feud.a)} and ${first(r.feud.b)} are feuding over ${r.feud.about}.`}</p>` : ''}<p>Today people will be talking about ${W.topics[r.trend]}.</p>`, 'Start day ' + s.day);
});
$('again').addEventListener('click', () => say('<h2>Start a new life?</h2><p>This one will be erased.</p>', 'Start over', () => { s = null; try { localStorage.removeItem(KEY); } catch (e) {} draw(); scrollTo(0, 0); }));
$('dlgok').addEventListener('click', () => { const f = onOk; onOk = null; $('dlg').close(); if (f) f(); });
$('dlgno').addEventListener('click', () => { onOk = null; $('dlg').close(); });
$('castpic').innerHTML = W.cast.map((c) => face(c.id)).join('');
const cro = new ResizeObserver(() => s && crowd()); cro.observe($('top'));
const boot = (d) => { s = (d && d.s) || load(); if (d && d.tab) { tab = d.tab; chat = d.chat; } draw(); if (d && d.txt) $('txt').value = d.txt; };
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ s, tab, chat, txt: $('txt').value }));
if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
}
