/* Afterglow Live — UI layer */
(function () {
const D = window.AG_DATA, E = window.AG;
const SAVE = 'afterglow-live-v1';
const $ = sel => document.querySelector(sel);
const app = $('#app'), media = $('#media'), panel = $('#panel');
const M = E.fmtMoney, N = E.fmtNum;
let S = null, P = null, LIVE = null, REPORT = null, DAYREP = null, busy = false, fs = false;
let view = 'title', planStep = 0, shopTab = 'studio', liveCat = null, journalGirl = null;
const chatBuf = [];
// v9: N girls. GIRLS = full roster; PAIR = the Duo-stream pair (the only one with Twin Fit loops).
const GIRLS = E.GIRL_IDS, PAIR = E.DUO_PAIR;
function curOutfits(over) { const o = {}; for (const id of GIRLS) o[id] = S && S.girls[id] ? S.girls[id].outfit : E.baseOutfit(id); return Object.assign(o, over || {}); }
const pairNames = l => (E.pairOf(l || (P && E.isDuo(P.lineup) ? P.lineup : 'duo')) || PAIR).map(i => D.GIRLS[i].name).join(' & ');
// v13: lineup labels for every duo pair; ROSTER = girls who have joined the house (Skye moves in at Level 2)
const lineupName = l => E.isDuo(l) ? pairNames(l) : D.GIRLS[l] ? D.GIRLS[l].name : l;
const ROSTER = () => S ? E.roster(S) : GIRLS;
const NUMW = ['zero', 'one', 'two', 'three', 'four', 'five', 'six'];

function save() { try { const o = Object.assign({}, S, { live: LIVE || null, report: REPORT || null }); localStorage.setItem(SAVE, JSON.stringify(o)); } catch (e) {} }
function load() { try { const t = localStorage.getItem(SAVE); if (!t) return null; const o = JSON.parse(t); if (!o || o.v !== 1) return null; return o; } catch (e) { return null; } }
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pct = v => Math.round(Math.max(0, Math.min(1, v)) * 100) + '%';
const stars = v => { const n = Math.max(1, Math.min(5, Math.round(v * 3.4 - 0.6))); return '★★★★★'.slice(0, n) + '<span class="muted">' + '★★★★★'.slice(n) + '</span>'; };
function toast(t, ms) { if (fs) return; document.querySelectorAll('.toast').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'toast'; d.innerHTML = t; d.style.top = (fs ? 8 : Math.round(media.getBoundingClientRect().bottom) + 6) + 'px'; document.body.appendChild(d); setTimeout(() => d.remove(), ms || 2200); }
function particles(emo, n) { const box = media.querySelector('.particles'); if (!box) return; for (let i = 0; i < n; i++) { const s = document.createElement('span'); s.textContent = emo[i % emo.length]; s.style.left = (Math.random() * 70) + '%'; s.style.animationDelay = (i * 0.12) + 's'; box.appendChild(s); setTimeout(() => s.remove(), 3000 + i * 120); } }

// ---------------- media ----------------
function outfitArt(id) { if (!D.OUTFITS[id]) id = 'nova_base'; const c = E.clipFor(S, id); return { img: c.art, vid: c.vid }; } // v10: the picked (or highest unlocked) clip tier
// v10: clip-tier pills (in the panel, never over the media). ids = girls whose clips are on screen.
function clipBar(ids, outfits) {
  const groups = ids.filter(id => E.clipsOf(outfits[id]).length > 1).map(id => { const oid = outfits[id], cur = E.tierOf(S, oid), G = D.GIRLS[id];
    return `<span class="cgrp"><span class="cname" style="color:${G.color}">${G.name}</span>${E.clipsOf(oid).map(c => E.clipOpen(S, oid, c)
      ? `<button class="pill ${c.tier === cur ? 'on' : ''}" data-a="tier" data-o="${oid}" data-v="${c.tier}" aria-label="Clip ${c.tier}">${c.tier}</button>`
      : `<button class="pill lock" data-a="tierlock" data-o="${oid}" data-v="${c.tier}" aria-label="Clip ${c.tier} locked"><i style="background-image:url(${c.tease || c.art})"></i>🔒 Lv ${c.lvl}</button>`).join('')}${D.TIER_BONUS[cur] ? `<span class="cbon">🔥+${Math.round(D.TIER_BONUS[cur] * 100)}%</span>` : ''}</span>`; }).join('');
  return groups ? `<div class="clipbar">🎬${groups}</div>` : '';
}
let NOVID = /[?&]novid=1/.test(location.search); try { if (sessionStorage.getItem('ag-novid') === '1') NOVID = true; } catch (e) {}
let slowSwaps = 0;
function picHTML(p) {
  if (NOVID) p = { img: p.img };
  return `<div class="pic"><img src="${p.img}" alt="">${p.vid ? `<video src="${p.vid}" poster="${p.img}" autoplay muted loop playsinline webkit-playsinline preload="auto" disableremoteplayback></video>` : ''}</div>`;
}
function kickVideos() {
  media.querySelectorAll('video:not(.sv)').forEach(v => {
    if (!v.muted) v.muted = true; if (v.playbackRate !== 1) v.playbackRate = 1;
    if (!v.dataset.wired) { v.dataset.wired = '1'; v.addEventListener('playing', () => v.classList.add('on')); v.addEventListener('error', () => v.remove()); }
    if (v.paused) { const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); }
  });
  spResume();
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) spResume(); });

// ---------------- v13: Interactive Show player ----------------
// Two stacked <video class="sv"> elements. The visible one plays the node's idle loop (a palindrome that starts and
// wraps on the node's still). A choice arms the hidden one with the action clip, whose first frame is that same still;
// the loop attribute comes off so the visible loop runs to its boundary and fires 'ended'; then the action clip
// is raised on top (its poster is the matching frame, so a slow decode shows the same picture) and played.
// While it plays, the element underneath loads the next loop; when the clip ends on the new loop's first frame,
// the loop is raised and the clip element goes to standby. Posters of every frame we swap on hide decode gaps.
const SP = { st: 'off', key: null, node: null, stage: null, act: 0, edge: null, done: null, timers: [], warm: {}, log: [] };
function spLog(ev, x) { SP.log.push(Object.assign({ t: Math.round(performance.now()), ev, node: SP.node }, x || {})); if (SP.log.length > 60) SP.log.shift(); }
function spEls() { return SP.stage && SP.stage.isConnected ? [...SP.stage.querySelectorAll('video.sv')] : []; }
function spClear() { SP.timers.forEach(clearTimeout); SP.timers = []; }
function spLater(fn, ms) { SP.timers.push(setTimeout(fn, ms)); }
function spSet(v, src, poster, loop) { v.poster = poster; v.loop = !!loop; v.muted = true; v.playbackRate = 1; v.defaultPlaybackRate = 1; v.preload = 'auto'; if (v.getAttribute('src') !== src) { v.setAttribute('src', src); v.load(); } }
function spPlay(v) {
  if (!v) return; v.muted = true; if (v.playbackRate !== 1) v.playbackRate = 1; const pr = v.play(); if (pr && pr.catch) pr.catch(() => {});
  // a (re)load that lands after play() leaves the element paused: play again once it can, if it is still the one on screen
  if (!v.dataset.waitPlay) { v.dataset.waitPlay = '1'; const go = () => { delete v.dataset.waitPlay; const vs = spEls(); if (vs[SP.act] === v && v.paused && !v.ended && SP.st !== 'off') { const p2 = v.play(); if (p2 && p2.catch) p2.catch(() => {}); } };
    v.addEventListener('canplay', go, { once: true }); setTimeout(() => { if (v.dataset.waitPlay) go(); }, 2500); }
}
function spRaise(v, other) { // new element on top; the old one stays visible underneath until the new one has a frame up
  v.classList.add('top', 'on'); if (other) other.classList.remove('top');
  let off = false; const drop = () => { if (off || !other) return; off = true; requestAnimationFrame(() => { if (!v.classList.contains('top')) return; other.classList.remove('on'); }); };
  if (v.readyState >= 3 && !v.paused) drop(); else { v.addEventListener('playing', drop, { once: true }); setTimeout(drop, 1200); }
}
function spWarm(sc) { // warm the HTTP cache with the clips this node can branch into (and their posters)
  const SCN = D.SCENES[sc.key];
  for (const e in SCN.edges) { const X = SCN.edges[e]; if (X.from !== sc.node) continue;
    for (const u of [X.vid, X.poster, SCN.nodes[X.to].poster]) { if (SP.warm[u]) continue; SP.warm[u] = 1; if (/\.jpg/.test(u)) { const i = new Image(); i.src = u; } else try { fetch(u, { priority: 'low' }).then(r => r.blob()).catch(() => {}); } catch (err) {} } }
}
function sceneHTML(sc) {
  const n = D.SCENES[sc.key].nodes[sc.node];
  const vtag = `<video class="sv" muted playsinline webkit-playsinline preload="auto" disableremoteplayback poster="${n.poster}"></video>`;
  return `<div class="pic"><img class="svp" src="${n.poster}" alt="">${NOVID ? '' : vtag + vtag}</div>`;
}
function spMount(stage, sc) {
  spClear(); Object.assign(SP, { stage, key: sc.key, node: sc.node, st: 'loop', act: 0, edge: null, done: null });
  const vs = spEls(); spLog('mount');
  if (!vs.length) return;
  vs.forEach((v, i) => { if (v.dataset.wired) return; v.dataset.wired = '1';
    v.addEventListener('ended', () => spEnded(i));
    v.addEventListener('error', () => { spLog('error', { src: v.getAttribute('src') }); if (SP.st !== 'loop') spForce(); }); });
  const n = D.SCENES[sc.key].nodes[sc.node];
  spSet(vs[0], n.vid, n.poster, true); vs[0].classList.add('top', 'on'); vs[1].classList.remove('top', 'on'); spPlay(vs[0]);
  spWatch();
  spWarm(sc);
}
// stall guard: if the clip on screen claims to play but its clock has not moved for ~1 s, pause/play it (decoder kick)
let spDog = null;
function spWatch() {
  if (spDog) return;
  let lastT = -1, still = 0;
  spDog = setInterval(() => {
    const vs = spEls(); if (SP.st === 'off' || !vs.length) { clearInterval(spDog); spDog = null; return; }
    const v = vs[SP.act]; if (!v || v.paused || v.ended || document.hidden) { still = 0; lastT = -1; return; }
    if (Math.abs(v.currentTime - lastT) < 0.01) { if (++still >= 3) { still = 0; SP.kicks = (SP.kicks || 0) + 1; spLog('kick', { at: +v.currentTime.toFixed(2) }); v.pause(); const p = v.play(); if (p && p.catch) p.catch(() => {}); } }
    else still = 0;
    lastT = v.currentTime;
  }, 350);
}
function spOff() { spClear(); if (SP.done) { const d = SP.done; SP.done = null; d(); } SP.st = 'off'; SP.stage = null; }
function spResume() { const vs = spEls(); if (!vs.length) return; const a = vs[SP.act]; if (a && a.paused && !a.ended) spPlay(a); }
// a choice: arm the action clip, then let the loop run to its boundary
function spChoose(sc, edgeId, done) {
  const SCN = D.SCENES[sc.key], X = SCN.edges[edgeId]; const vs = spEls();
  SP.edge = edgeId; SP.done = done;
  if (!vs.length) { // poster-only mode (slow device): a short beat, then the new node's still
    SP.st = 'edge'; spLog('edge-start', { edge: edgeId });
    spLater(() => { const im = SP.stage && SP.stage.querySelector('.svp'); if (im) im.src = SCN.nodes[X.to].poster; SP.node = X.to; SP.st = 'loop'; spLog('loop-start', { edge: edgeId }); spFinish(); }, 1500);
    return;
  }
  const a = vs[SP.act], b = vs[1 - SP.act];
  spSet(b, X.vid, X.poster, false); b.classList.remove('top', 'on');
  SP.st = 'armed'; spLog('armed', { edge: edgeId, at: +a.currentTime.toFixed(2) });
  try { fetch(SCN.nodes[X.to].vid, { priority: 'low' }).then(r => r.blob()).catch(() => {}); } catch (err) {}
  if (a.currentTime < 0.06 || a.ended) return spStartEdge();
  a.loop = false; if (a.paused) spPlay(a);
  spLater(() => { if (SP.st === 'armed') { spLog('boundary-timeout'); spStartEdge(); } }, (SCN.loopSec + 2.5) * 1000);
}
function spEnded(i) {
  if (i !== SP.act) return;
  if (SP.st === 'armed') spStartEdge(); else if (SP.st === 'edge') spEnterLoop();
}
function spStartEdge() {
  const vs = spEls(); if (!vs.length || SP.st !== 'armed') return;
  const SCN = D.SCENES[SP.key], X = SCN.edges[SP.edge], N2 = SCN.nodes[X.to];
  const a = vs[SP.act], b = vs[1 - SP.act];
  SP.st = 'edge'; try { b.currentTime = 0; } catch (err) {} spRaise(b, a); spPlay(b); SP.act = 1 - SP.act;
  spLog('edge-start', { edge: SP.edge, src: b.getAttribute('src') });
  // the element underneath now loads the next loop (10 s of head start)
  spLater(() => { if (SP.st === 'edge') { a.pause(); spSet(a, N2.vid, N2.poster, true); } }, 700);
  spLater(() => { if (SP.st === 'edge') { spLog('edge-timeout'); spEnterLoop(); } }, 17000);
}
function spEnterLoop() {
  const vs = spEls(); if (!vs.length || SP.st !== 'edge') return;
  const SCN = D.SCENES[SP.key], X = SCN.edges[SP.edge], N2 = SCN.nodes[X.to];
  const e = vs[SP.act], l = vs[1 - SP.act];
  spSet(l, N2.vid, N2.poster, true); try { l.currentTime = 0; } catch (err) {}
  spRaise(l, e); spPlay(l); SP.act = 1 - SP.act; SP.st = 'loop'; SP.node = X.to;
  const im = SP.stage.querySelector('.svp'); if (im) im.src = N2.poster;
  spLog('loop-start', { edge: SP.edge, src: l.getAttribute('src') });
  spClear(); spLater(() => { if (SP.st === 'loop' && vs[1 - SP.act] === e) e.pause(); }, 1500);
  spWarm({ key: SP.key, node: SP.node }); spFinish();
}
function spForce() { if (SP.st === 'armed') spStartEdge(); else if (SP.st === 'edge') spEnterLoop(); }
function spFinish() { if (SP.done) { const d = SP.done; SP.done = null; d(); } }
document.addEventListener('visibilitychange', () => { if (!document.hidden) kickVideos(); });
document.addEventListener('touchend', () => { if (media.querySelector('video') && [].some.call(media.querySelectorAll('video'), v => v.paused)) kickVideos(); }, { passive: true });
function renderMedia(o) {
  // o: {lineup, outfits:{girl id: outfit id}, atm, frame, live, caption}
  o = o || { lineup: 'duo', outfits: curOutfits(), atm: 'bright', frame: 'none' };
  if (o.outfits) o.outfits = Object.assign(curOutfits(), o.outfits);
  if (!o.single && !E.validLineup(o.lineup)) o.lineup = 'duo';
  let pics, twin = null;
  if (o.single) pics = [{ img: o.single, vid: o.singleVid }];
  else if (E.isDuo(o.lineup)) {
    const pr = E.pairOf(o.lineup), T = E.pairStyles(o.lineup);
    twin = E.twinOf({ lineup: o.lineup, outfits: o.outfits });
    // Nova + Ivy Shirt Twin Fit keeps the two solo shirt loops in split view (V5_SHIRT_FIX); Nova + Skye's shirt loop is a real joint clip.
    if (twin && D.SPLIT_TWIN && (D.SPLIT_TWIN[o.lineup] || []).includes(twin)) pics = pr.map(i => outfitArt(o.outfits[i]));
    else if (twin) pics = [{ img: T[twin].img, vid: T[twin].vid }];   // Twin Fit: one shared joint stream
    else pics = pr.map(i => outfitArt(o.outfits[i]));
  } else pics = [outfitArt(o.outfits[o.lineup])];
  const scn = o.live && o.live.scene && !twin ? o.live.scene : null; // v13: Interactive Show stage
  if (scn) pics = [{ img: D.SCENES[scn.key].nodes[scn.node].poster }];
  const A = D.ATMOS[o.atm] || D.ATMOS.bright;
  const fx = o.frame && D.FRAMES[o.frame] ? D.FRAMES[o.frame].fx : 'none';
  media.className = 'fx-' + fx;
  const L = o.live;
  const key = scn ? 'scene:' + scn.key : pics.map(p => p.img).join('|');
  const old = media.dataset.key === key ? media.querySelector('.stage') : null;
  media.dataset.key = key;
  if (!old) {
    spOff();
    // release the decoders of the look we are leaving; if this device stalls doing it, fall back to posters
    const t0 = Date.now();
    media.querySelectorAll('video').forEach(v => { try { v.removeAttribute('src'); v.load(); } catch (e) {} });
    if (Date.now() - t0 > 600 && ++slowSwaps >= 2) { NOVID = true; try { sessionStorage.setItem('ag-novid', '1'); } catch (e) {} console.warn('video swaps are slow on this device; using still posters'); }
  }
  media.innerHTML = `<div class="bgblur" style="background-image:url(${pics[0].img})"></div>
    <div class="stage${pics.length > 1 ? ' split' : ''}${scn ? ' scene' : ''}">${old ? '' : scn ? sceneHTML(scn) : pics.map(picHTML).join('')}</div>
    <div class="tint" style="background:${A.tint}"></div><div class="dof"></div><div class="ots"></div><div class="bars"></div><div class="vf"><i></i><i></i><i></i><i></i></div>
    <div class="glowline" style="background:${A.glow};box-shadow:0 0 18px ${A.glow}"></div>
    <div class="particles"></div>
    <div class="corner l">${L ? `<span class="chip live">● LIVE</span><span class="chip" id="mViewers">👁 ${N(L.viewers)}</span>` : (o.caption ? `<span class="chip">${o.caption}</span>` : '')}${L && L.accessory ? `<span class="chip">${esc(L.accessory)}</span>` : ''}</div>
    ${twin && o.badge ? `<div class="twinbadge" id="twinBadge">💞 ${D.TWIN.name.toUpperCase()} · ${D.STYLES[twin].icon} ${esc(D.STYLES[twin].name)} · +${D.TWIN.pct}%</div>` : ''}
    <div class="corner r">${L ? `<span class="chip gold" id="mRev">${M(liveTotal())}</span>` : ''}<button class="fsbtn" data-a="fs" aria-label="Full screen">${fs ? '✕' : '⤢'}</button></div>`;
  if (old) media.replaceChild(old, media.querySelector('.stage'));
  else if (scn) spMount(media.querySelector('.stage'), scn);
  kickVideos();
}
function liveTotal() { return LIVE ? Object.values(LIVE.rev).reduce((a, b) => a + b, 0) : 0; }
function setFS(v) { fs = v; app.classList.toggle('fs', fs); const b = media.querySelector('.fsbtn'); if (b) b.textContent = fs ? '✕' : '⤢'; }

// ---------------- screens ----------------
function topStats() {
  const lv = E.lvl(S);
  return `<div class="row" style="margin-bottom:6px">
    <div class="card" style="flex:1;padding:5px 7px"><div class="lbl">Day</div><div class="stat">${S.day}</div></div>
    <div class="card" style="flex:1.4;padding:5px 7px"><div class="lbl">Cash</div><div class="stat ${S.cash < 0 ? 'bad' : 'gold'}">${M(S.cash)}</div></div>
    <div class="card" style="flex:1.4;padding:5px 7px"><div class="lbl">Followers</div><div class="stat">${N(E.F(S))}</div></div>
    <div class="card" style="flex:1.6;padding:5px 7px"><div class="lbl">Level ${S.level}</div><div style="font:800 11px/1.2 system-ui;color:var(--pink)">${lv.name}</div></div></div>`;
}
function girlsGrid(style) { const R = ROSTER(), wait = GIRLS.filter(id => !R.includes(id));
  return `<div class="girls n${R.length}"${style ? ` style="${style}"` : ''}>${R.map(girlCard).join('')}</div>` +
    (wait.length ? `<div class="muted joinnote">${wait.map(id => `🔒 <b style="color:${D.GIRLS[id].color}">${D.GIRLS[id].name}</b> moves in at Level ${E.joinLvl(id)}`).join(' · ')}</div>` : ''); }
function girlCard(id) {
  const g = S.girls[id], G = D.GIRLS[id];
  if (ROSTER().length > 2) return `<div class="card gcard"><div class="row"><b style="color:${G.color};font-size:13px">${G.name}</b><span class="lvchip">Lv${E.starLevel(S, id)}</span><span class="sp"></span><b style="font-size:12px">${N(g.f)}</b></div><div class="muted gh">@${G.handle}</div>
   <div class="row" style="margin-top:3px"><span class="lbl gi" title="Energy">⚡</span><div class="bar en sp"><i style="width:${g.energy}%"></i></div></div>
   <div class="row" style="margin-top:3px"><span class="lbl gi" title="Mood">♥</span><div class="bar mood sp"><i style="width:${g.mood}%"></i></div></div></div>`;
  return `<div class="card"><div class="row"><b style="color:${G.color};font-size:13.5px">${G.name}</b><span class="muted" style="font-size:10.5px">@${G.handle}</span><span class="sp"></span><b>${N(g.f)}</b></div>
   <div class="row" style="margin-top:4px"><span class="lbl" style="width:42px">Energy</span><div class="bar en sp"><i style="width:${g.energy}%"></i></div></div>
   <div class="row" style="margin-top:3px"><span class="lbl" style="width:42px">Mood</span><div class="bar mood sp"><i style="width:${g.mood}%"></i></div></div></div>`;
}
function renderTitle() {
  view = 'title';
  renderMedia({ single: D.DUO_ART.base, singleVid: D.DUO_ART.baseVid, caption: '18+ · All characters are adults' });
  const has = !!load();
  panel.innerHTML = `<h1>Afterglow Live</h1>
   <p style="margin-top:2px">${GIRLS.map(i => D.GIRLS[i].name).join(', ').replace(/, ([^,]*)$/, ' and $1')} are ${NUMW[GIRLS.length] || GIRLS.length} stunning streamers with one shared dream: turn a bedroom webcam into a streaming empire. Plan every stream, read the chat, learn what your audience pays for, and reinvest until you own <b class="gold">Afterglow Media HQ</b>.</p>
   <div class="girls n${GIRLS.length}" style="margin:8px 0">${GIRLS.map(i => { const G = D.GIRLS[i]; return `<div class="card gcard"><b style="color:${G.color}">${G.name}, ${G.age}</b><div class="muted gh">@${G.handle}</div><p style="font-size:10.5px;margin-top:2px">${G.traits.join(' · ')}</p></div>`; }).join('')}</div>
   ${has ? `<button class="btn pri" data-a="continue">Continue</button><div style="height:6px"></div><button class="btn" data-a="new" style="text-align:center">New game</button>` : `<button class="btn pri" data-a="new">Start streaming</button>`}
   <p style="text-align:center;margin-top:8px"><a href="../" style="color:var(--dim)">← Back to the Lounge</a></p>`;
}
function renderHub() {
  view = 'hub'; setFS(false);
  const lastO = { lineup: 'duo', outfits: curOutfits(), atm: S.lastPlan ? S.lastPlan.atm : 'cozy', frame: 'none', caption: D.LOCATIONS[S.loc].icon + ' ' + D.LOCATIONS[S.loc].name };
  renderMedia(lastO);
  const reqs = E.levelReqs(S, S.level + 1);
  const nextL = D.LEVELS[S.level];
  const c = S.contract;
  panel.innerHTML = topStats() + girlsGrid() + `
   <div class="row wrap" style="margin-top:6px"><span class="lbl">Trending</span>${S.trends.map(t => `<span class="tag hot">🔥 ${D.THEMES[t].icon} ${D.THEMES[t].name}</span>`).join('')}
   ${c ? `<span class="tag sp">💼 ${esc(c.brand)}: ${D.THEMES[c.theme].name} ${c.done}/${c.need} · ${c.days}d</span>` : ''}
   ${S.holiday ? `<span class="tag hot">🎀 Holiday ${S.holiday}d</span>` : ''}</div>
   <div class="row" style="margin-top:4px"><span class="lbl">Chemistry</span><div class="bar sp"><i style="width:${S.chem}%"></i></div><span class="lbl">Rep ${Math.round(S.rep)}</span></div>
   <div style="height:8px"></div>
   <button class="btn pri" data-a="plan">🎬 Plan tonight's stream</button>
   <div class="grid3" style="margin-top:6px">
     <button class="btn" data-a="shop" style="text-align:center">🛍️ Shop</button>
     <button class="btn" data-a="journal" style="text-align:center">📓 Insights</button>
     <button class="btn" data-a="rest" style="text-align:center">😴 Rest day</button></div>
   ${nextL ? `<h3>Next: Level ${nextL.n} · ${nextL.name}</h3><div class="card">${reqs.map(r => `<div class="req"><span>${r.ok ? '✅' : '▫️'} ${r.t}</span><span class="${r.ok ? 'ok' : 'muted'}">${r.cur}</span></div>`).join('')}<p style="font-size:11px">${nextL.desc}</p></div>`
     : `<h3>All-In unlocked</h3><div class="card"><p>Buy <b class="gold">Afterglow Media HQ</b> in Shop → Enterprise to build your creator enterprise.</p></div>`}
   ${S.history.length ? `<h3>Recent streams</h3>` + S.history.slice(-4).reverse().map(h => `<div class="req"><span>Day ${h.day} · ${D.THEMES[h.theme].icon} ${D.THEMES[h.theme].name} · ${E.isDuo(h.lineup) ? 'Duo · ' + lineupName(h.lineup) : D.GIRLS[h.lineup] ? D.GIRLS[h.lineup].name : h.lineup}</span><span class="gold">${M(h.total)} · ${h.score}/10</span></div>`).join('') : ''}
   <div class="row" style="margin-top:10px"><button class="btn sm" data-a="levels">Escalation levels</button><span class="sp"></span><button class="btn sm" data-a="menu">⚙️ Menu</button></div>`;
  if (S.joined && S.joined.length) setTimeout(showWelcome, 250);
  else if (S.tierNews) setTimeout(showTierNews, 250);
  else if (S.pendingEvent) setTimeout(showEvent, 250);
}
function showTierNews() {
  if (!S.tierNews || view !== 'hub' || document.querySelector('.modal')) return;
  modal(`<div class="lbl gold">New in Afterglow Live</div><h2>🎬 Spicier clips</h2><p style="font-size:11.5px">Looks can now have up to 4 clips. Each girl earns Star XP from every stream she's on; her Star Level unlocks spicier clips (tiers 2 and 3) and higher tiers earn a hype bonus. Your past streams already count:</p>
   ${ROSTER().map(id => `<div class="req"><span style="color:${D.GIRLS[id].color}">${D.GIRLS[id].name}</span><span>Star Lv ${E.starLevel(S, id)} · ${S.girls[id].sxp} XP</span></div>`).join('')}
   <p style="font-size:11px" class="muted">Pick a clip with the 1 / 2 / 3 pills under the video when you plan or go live.</p><button class="btn pri" data-a="tiernewsdone" style="margin-top:6px">Nice!</button>`, true);
}
function showWelcome() {
  if (!S.joined || !S.joined.length || view !== 'hub' || document.querySelector('.modal')) return;
  const id = S.joined[0], G = D.GIRLS[id], O = D.OUTFITS[E.baseOutfit(id)];
  modal(`<div class="lbl gold">New streamer</div><h2 style="color:${G.color}">${G.name} joins Afterglow Live!</h2>
   <div class="row" style="align-items:flex-start;gap:8px"><img class="thumb" src="${O.art}" alt="" style="width:34%;flex:0 0 34%"><div><p style="font-size:11.5px">@${G.handle}, ${G.age} · ${G.traits.join(' · ')}</p><p style="font-size:11.5px">${G.blurb}</p><p style="font-size:11px" class="muted">${Object.keys(E.DUO_LINEUPS).some(l => l !== 'duo' && E.pairOf(l).includes(id)) ? `She streams solo or as a Duo with ${E.pairOf(Object.keys(E.DUO_LINEUPS).find(l => l !== 'duo' && E.pairOf(l).includes(id))).filter(x => x !== id).map(x => D.GIRLS[x].name).join(' & ')} (matching looks = 💞 Twin Fit)` : 'She streams solo'} — pick her in Plan → Lineup. Her looks are in Shop → Wardrobe.</p></div></div>
   <button class="btn pri" data-a="welcomedone" style="margin-top:8px">Welcome, ${G.name}!</button>`, true);
}

// ---------------- planner ----------------
const STEPS = ['Lineup', 'Theme', 'Look', 'Vibe', 'Camera', 'Promo', 'Go live'];
function defaultPlan() {
  const lp = S.lastPlan;
  const p = lp ? JSON.parse(JSON.stringify(lp)) : { lineup: 'duo', theme: 'gaming', outfits: {}, atm: 'bright', frame: 'webcam', promos: ['social'], idle: 'rest' };
  if (!p.outfits || typeof p.outfits !== 'object') p.outfits = {};
  if (!E.validLineup(p.lineup) || !E.lineupOpen(S, p.lineup)) p.lineup = 'duo';
  if (!D.THEMES[p.theme] || !E.themeOpen(S, p.theme)) p.theme = 'gaming';
  const okFor = (id, o) => o && D.OUTFITS[o] && D.OUTFITS[o].girl === id && S.owned.includes(o);
  for (const id of GIRLS) if (!okFor(id, p.outfits[id])) p.outfits[id] = okFor(id, S.girls[id].outfit) ? S.girls[id].outfit : E.baseOutfit(id);
  if (!E.atmOpen(S, p.atm)) p.atm = 'bright';
  if (!E.frameOpen(S, p.frame, p.lineup)) p.frame = 'webcam';
  p.promos = (p.promos || []).filter(x => E.promoOpen(S, x) && (E.promoCost(S, x) === 0 || E.promoCost(S, x) <= S.cash));
  if (!p.idle) p.idle = 'rest';
  return p;
}
function planMedia() { renderMedia({ lineup: P.lineup, outfits: P.outfits, atm: P.atm, frame: P.frame, caption: '👀 Preview', badge: true }); }
function twinMatch(id, o) { const pr = E.pairOf(P.lineup); if (!pr || !pr.includes(id)) return false; const other = id === pr[0] ? pr[1] : pr[0]; const a = D.OUTFITS[o], b = D.OUTFITS[P.outfits[other]]; return !!(a && b && a.style && a.style === b.style && E.pairStyles(P.lineup)[a.style]); }
function twinPanel() {
  if (!E.isDuo(P.lineup)) return '<p style="font-size:11px" class="muted">💞 Twin Fit: on a Duo stream, both girls in the same style share one video and earn +' + D.TWIN.pct + '%.</p>';
  const tw = E.twinOf({ lineup: P.lineup, outfits: P.outfits }), opts = E.twinOptions(S, P.lineup);
  return `<div class="card twincard ${tw ? 'on' : ''}" style="margin-top:8px"><b>💞 ${D.TWIN.name}${tw ? ' · ' + D.STYLES[tw].icon + ' ' + esc(D.STYLES[tw].name) + ' ACTIVE' : ''}</b>
    <p style="font-size:11px;margin:3px 0">${tw ? 'Matching looks = one shared stream with a joint video, viewers ×' + D.TWIN.viewers + ' and tips/subs ×' + D.TWIN.spend + ' (about +' + D.TWIN.pct + '% earnings).' : 'Dress both girls in the same style for a shared stream, joint video and about +' + D.TWIN.pct + '% earnings.'}</p>
    <div class="row wrap">${opts.map(x => `<button class="btn sm ${tw === x.style ? 'pri' : ''}" data-a="twin" data-v="${x.style}">${D.STYLES[x.style].icon} ${esc(D.STYLES[x.style].name)}</button>`).join('') || '<span class="muted" style="font-size:11px">Buy a matching style for both girls in Shop → Wardrobe.</span>'}</div></div>`;
}
function renderPlan() {
  view = 'plan'; planMedia();
  const st = planStep;
  let body = '';
  const insight = k => S.insights[k];
  if (st === 0) {
    const lines = GIRLS.concat(Object.keys(E.DUO_LINEUPS));
    body = `<div class="${lines.length % 2 === 0 ? 'grid2' : 'grid3'}">${lines.map(l => { const duo = E.isDuo(l); const ids = duo ? E.pairOf(l) : [l]; const open = E.lineupOpen(S, l); const en = Math.min(...ids.map(i => S.girls[i].energy));
      const wait = ids.filter(i => !E.isJoined(S, i)).map(E.joinLvl);
      return `<button class="opt ${P.lineup === l ? 'on' : ''} ${open ? '' : 'locked'}" data-a="lineup" data-v="${l}" ${open ? '' : 'disabled'}><b>${duo ? 'Duo · ' + pairNames(l) : D.GIRLS[l].name + ' solo'}</b><small>${!open ? '🔒 Joins at Level ' + Math.max(...wait) : (duo ? 'Shared audience, chemistry bonus' : N(S.girls[l].f) + ' followers') + (en < 30 ? ' · <span class="bad">tired</span>' : '')}</small></button>`; }).join('')}</div>`;
    const off = E.offDuty(P, S);
    if (off.length) {
      body += `<h3>${off.map(i => D.GIRLS[i].name).join(' & ')}'s night off</h3><div class="grid2">${Object.keys(D.IDLE).map(k => `<button class="opt ${P.idle === k ? 'on' : ''}" data-a="idle" data-v="${k}"><b>${D.IDLE[k].name}</b><small>${D.IDLE[k].desc}</small></button>`).join('')}</div>`; }
    const ids = E.streamers(P);
    body += `<h3>Stats</h3>` + ids.map(id => `<div class="card" style="margin-bottom:5px"><b style="color:${D.GIRLS[id].color}">${D.GIRLS[id].name}</b> <span class="muted">${D.GIRLS[id].traits.join(' · ')}</span><div class="row wrap" style="margin-top:3px">${Object.keys(D.STATS).map(k => `<span class="tag">${D.STATS[k]} ${S.girls[id].stats[k]}</span>`).join('')}</div></div>`).join('');
  }
  if (st === 1) {
    body = `<div class="grid2">${Object.keys(D.THEMES).map(t => { const T = D.THEMES[t]; const open = E.themeOpen(S, t);
      const kn = E.streamers(P).map(id => insight(id + '|theme|' + t)).filter(Boolean);
      return `<button class="opt ${P.theme === t ? 'on' : ''} ${open ? '' : 'locked'}" data-a="theme" data-v="${t}" ${open ? '' : 'disabled'}><b>${T.icon} ${T.name}${S.trends.includes(t) ? '<span class="tag hot">🔥</span>' : ''}${S.contract && S.contract.theme === t ? '<span class="tag sp">💼</span>' : ''}</b>
       <small>${open ? (T.wild ? 'Chat wants: ' + S.request.tag + ' look, ' + D.ATMOS[S.request.atm].name + ' vibe' : Object.keys(T.mix).sort((a, b) => T.mix[b] - T.mix[a]).slice(0, 2).map(k => D.SEGMENTS[k].icon + D.SEGMENTS[k].name).join(' ')) : '🔒 Level ' + T.lvl}${T.fee ? ' · fee ' + M(T.fee) : ''}</small>
       ${kn.length ? `<small class="stars">${stars(kn.reduce((a, b) => a + b, 0) / kn.length)}</small>` : ''}</button>`; }).join('')}</div>`;
  }
  if (st === 2) {
    body = (E.twinOf(P) ? '' : clipBar(E.streamers(P), P.outfits)) + E.streamers(P).map(id => `<h3>${D.GIRLS[id].name}'s outfit</h3><div class="grid3">${S.owned.filter(o => D.OUTFITS[o].girl === id).map(o => { const O = D.OUTFITS[o];
      return `<button class="opt ${P.outfits[id] === o ? 'on' : ''}" data-a="outfit" data-g="${id}" data-v="${o}" style="padding:4px"><img class="thumb" src="${O.art}" alt=""><b style="font-size:11px">${O.name}</b><small>${D.STYLES[O.style] ? D.STYLES[O.style].icon + ' ' + D.STYLES[O.style].name : ''}${twinMatch(id, o) ? ' <span class="tag hot">💞 Twin</span>' : ''}${P.lineup !== 'duo' && D.SCENES && D.SCENES[o] ? ' <span class="tag hot">🎬 Show</span>' : ''}</small></button>`; }).join('')}</div>`).join('') +
      twinPanel() + `<p style="font-size:11px">Buy more looks in Shop → Wardrobe. Theme wants: <b>${(D.THEMES[P.theme].wild ? [S.request.tag] : D.THEMES[P.theme].tags).join(', ')}</b></p>`;
  }
  if (st === 3) {
    body = `<div class="grid2">${Object.keys(D.ATMOS).map(a => { const A = D.ATMOS[a]; const open = E.atmOpen(S, a); const k = insight('combo|' + P.theme + '|atm|' + a);
      return `<button class="opt ${P.atm === a ? 'on' : ''} ${open ? '' : 'locked'}" data-a="atm" data-v="${a}" ${open ? '' : 'disabled'}><b><span style="color:${A.glow}">●</span> ${A.name}</b><small>${open ? '+' + A.heat + ' heat/segment' : '🔒 Lighting tier ' + A.tier}</small>${k ? `<small class="stars"> ${stars(k)}</small>` : ''}</button>`; }).join('')}</div>`;
  }
  if (st === 4) {
    body = `<div class="grid2">${Object.keys(D.FRAMES).map(f => { const F = D.FRAMES[f]; const open = E.frameOpen(S, f, P.lineup); const k = insight('combo|' + P.theme + '|frame|' + f);
      const why = F.duo && P.lineup !== 'duo' ? 'Duo only' : F.needs && !S.studio[F.needs] ? '🔒 Needs gimbal' : '🔒 Camera tier ' + F.tier;
      return `<button class="opt ${P.frame === f ? 'on' : ''} ${open ? '' : 'locked'}" data-a="frame" data-v="${f}" ${open ? '' : 'disabled'}><b>${F.name}</b><small>${open ? (f === 'girlcam' ? 'One girl films the other' : 'Ready') : why}</small>${k ? `<small class="stars"> ${stars(k)}</small>` : ''}</button>`; }).join('')}</div>`;
  }
  if (st === 5) {
    body = `<div class="grid2">${Object.keys(D.PROMOS).map(p => { const X = D.PROMOS[p]; const open = E.promoOpen(S, p); const on = P.promos.includes(p);
      const free = (p === 'collab' && S.next.freeCollab) || (p === 'teaser' && S.hires.editor);
      return `<button class="opt ${on ? 'on' : ''} ${open ? '' : 'locked'}" data-a="promo" data-v="${p}" ${open ? '' : 'disabled'}><b>${X.name}</b><small>${open ? (free ? '<span class="ok">FREE</span>' : M(E.promoCost(S, p))) + ' · ' + X.desc : '🔒 Level ' + X.lvl}</small></button>`; }).join('')}</div>`;
  }
  if (st === 6) {
    const f = E.fit(S, P), fc = E.forecast(S, P), cost = E.planCost(S, P);
    const ids = E.streamers(P);
    body = `<div class="card"><div class="row"><span class="lbl">Lineup</span><span class="sp"></span><b>${lineupName(P.lineup)}</b></div>
      <div class="row"><span class="lbl">Theme</span><span class="sp"></span><b>${D.THEMES[P.theme].icon} ${D.THEMES[P.theme].name}</b></div>
      <div class="row"><span class="lbl">Look</span><span class="sp"></span><b>${ids.map(i => D.OUTFITS[P.outfits[i]].name).join(' + ')}</b></div>
      ${E.twinOf(P) ? `<div class="row"><span class="lbl">💞 ${D.TWIN.name}</span><span class="sp"></span><b class="ok">${D.STYLES[E.twinOf(P)].icon} ${esc(D.STYLES[E.twinOf(P)].name)} · +${D.TWIN.pct}%</b></div>` : ''}
      ${E.sceneOf(P) ? `<div class="row"><span class="lbl">🎬 ${esc(D.SCENES[E.sceneOf(P)].name)}</span><span class="sp"></span><b class="ok">You and chat pick her moves</b></div>` : ''}
      <div class="row"><span class="lbl">Vibe · Camera</span><span class="sp"></span><b>${D.ATMOS[P.atm].name} · ${D.FRAMES[P.frame].name}</b></div>
      <div class="row"><span class="lbl">Promo</span><span class="sp"></span><b>${P.promos.length ? P.promos.map(p => D.PROMOS[p].name).join(', ') : 'None'}</b></div></div>
      <div class="grid2" style="margin-top:6px"><div class="card"><div class="lbl">Expected viewers</div><div class="stat">${N(fc.lo)}–${N(fc.hi)}</div></div>
      <div class="card"><div class="lbl">Upfront cost</div><div class="stat ${cost > S.cash ? 'bad' : 'gold'}">${M(cost)}</div></div></div>
      <p style="font-size:11px">Chat will tell you how well it all fits — check the report afterwards.${S.next.nextViewers ? ' <b class="ok">Raid incoming!</b>' : ''}${S.next.nextWhale ? ' <b class="gold">A whale is watching.</b>' : ''}</p>
      ${ids.some(i => S.girls[i].energy < 25) ? '<p class="bad">She\'s exhausted — engagement will suffer. Consider a rest day.</p>' : ''}
      <button class="btn pri" data-a="golive" ${cost > Math.max(S.cash, 0) ? 'disabled' : ''}>🔴 GO LIVE</button>`;
  }
  panel.innerHTML = `<div class="row" style="margin-bottom:4px"><button class="btn sm" data-a="hub">←</button><b style="font-size:14px">Plan · Day ${S.day}</b><span class="sp"></span><span class="gold" style="font-weight:800">${M(S.cash)}</span></div>
    <div class="tabs">${STEPS.map((n, i) => `<button class="${i === st ? 'on' : ''}" data-a="step" data-v="${i}">${i + 1}. ${n}</button>`).join('')}</div>${body}
    ${st < 6 ? `<div style="height:8px"></div><button class="btn pri" data-a="step" data-v="${st + 1}">Next: ${STEPS[st + 1]} →</button>` : ''}`;
}

// ---------------- live ----------------
function liveMedia() { renderMedia({ lineup: LIVE.plan.lineup, outfits: LIVE.plan.cur, atm: LIVE.plan.atm, frame: LIVE.plan.frame, live: LIVE, badge: true }); }
function renderLive() {
  view = 'live';
  const th = D.THEMES[LIVE.plan.theme];
  if (!liveCat) liveCat = th.cats[0];
  const acts = E.actionsFor(S, LIVE);
  const cats = Object.keys(D.CATS).filter(c => acts.some(a => a.cat === c));
  if (!cats.includes(liveCat)) liveCat = cats[0];
  const gA = E.goalAmt(S, LIVE.goalIdx), gI = E.goalInfo(LIVE.goalIdx);
  const ids = E.streamers(LIVE.plan);
  const ia = !!LIVE.scene;
  panel.innerHTML = (E.twinOf(LIVE.plan) || ia ? '' : clipBar(ids, LIVE.plan.cur)) + `<div class="livebar"><span class="chip">Segment ${Math.min(LIVE.seg + 1, LIVE.segs)}/${LIVE.segs}</span>
      <div><div class="row"><span class="lbl">Heat</span><div class="bar heat sp"><i style="width:${LIVE.heat}%"></i></div></div>
      <div class="row" style="margin-top:2px">${ids.map(id => `<span class="lbl" style="color:${D.GIRLS[id].color}">${D.GIRLS[id].name[0]}⚡</span><div class="bar en sp"><i style="width:${S.girls[id].energy}%"></i></div>`).join('')}</div></div>
      <span class="stat gold" id="pRev">${M(liveTotal())}</span></div>
    <div class="goal"><div class="t"><span>🎯 ${gI.name}</span><span>${M(LIVE.goalFill)} / ${M(gA)}</span></div><div class="bar"><i style="width:${pct(LIVE.goalFill / gA)}"></i></div></div>
    ${ia ? iaPanel() : ''}
    <div class="chat" id="chat">${chatBuf.slice(-5).map(chatLine).join('')}</div>
    ${ia ? '<div class="lbl" style="margin-top:6px">More stream actions (the show keeps looping)</div>' : ''}
    <div class="tabs" style="margin-top:6px">${cats.map(c => `<button class="${c === liveCat ? 'on' : ''} ${th.cats.includes(c) ? 'bonus' : ''}" data-a="cat" data-v="${c}">${D.CATS[c].name}</button>`).join('')}</div>
    <div class="acts">${acts.filter(a => a.cat === liveCat).map(a => `<button class="act" data-a="act" data-v="${a.id}" ${a.locked || busy ? 'disabled' : ''}><b>${a.name}</b><small>${a.locked ? a.why : `⚡${Math.round(a.en * (ids.length > 1 ? 0.75 : 1))} · 🔥${a.heat} · ${D.STATS[a.stat]}${LIVE.used[a.id] ? ' · used ' + LIVE.used[a.id] + '×' : ''}${a.tired ? ' · <span class="bad">tired</span>' : ''}`}</small></button>`).join('')}</div>
    <p style="font-size:10.5px;margin-top:6px">${D.CATS[liveCat].name}: revenue ${D.CATS[liveCat].rev}. ★ = bonus for ${th.name}. Repeating an action wears thin; Heat boosts spending but past her comfort zone it hurts mood${S.hires.mods ? '' : ' and risks a platform strike'}.</p>`;
}
function chatLine(l) { return `<div class="${l.don ? 'don' : ''} ${l.sub ? 'sub' : ''} ${l.troll ? 'troll' : ''}"><b>${esc(l.u)}</b>${l.amt ? ' tipped $' + N(l.amt) : ''}: ${esc(l.t)}</div>`; }
function pushChat(lines, done) {
  let i = 0;
  const tick = () => {
    if (i >= lines.length) { done && done(); return; }
    chatBuf.push(lines[i++]); if (chatBuf.length > 40) chatBuf.shift();
    const c = $('#chat'); if (c) { c.insertAdjacentHTML('beforeend', chatLine(chatBuf[chatBuf.length - 1])); while (c.children.length > 5) c.firstChild.remove(); }
    setTimeout(tick, 230);
  };
  tick();
}
function animateCounters(fromV, toV, fromR, toR) {
  const t0 = performance.now(), dur = 900;
  const step = t => { const k = Math.min(1, (t - t0) / dur); const v = fromV + (toV - fromV) * k, r = fromR + (toR - fromR) * k;
    const a = $('#mViewers'), b = $('#mRev'), c = $('#pRev'); if (a) a.textContent = '👁 ' + N(v); if (b) b.textContent = M(r); if (c) c.textContent = M(r);
    if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function doAct(id, opt) {
  if (busy || !LIVE || LIVE.over) return;
  const a = D.ACTIONS.find(x => x.id === id);
  if (a.swap && !opt) { return chooseSwap(id); }
  busy = true;
  const v0 = LIVE.viewers, r0 = liveTotal();
  const out = E.doAction(S, LIVE, id, opt);
  if (out.swapped) liveMedia();
  actFeedback(a, out, v0, r0);
  save();
  pushChat(out.chat, () => {
    busy = false;
    if (LIVE.over) setTimeout(finishStream, 500); else renderLive();
  });
  renderLive();
}
function actFeedback(a, out, v0, r0) {
  const mv = $('#mViewers'); if (mv) mv.textContent = '👁 ' + N(LIVE.viewers);
  animateCounters(v0, LIVE.viewers, r0, liveTotal());
  const emo = { flirt: ['💘', '😍', '💋'], provoke: ['🔥', '😮‍🔥', '💦'], special: ['🎉', '👑', '💎'], challenge: ['⚡', '🏆', '😱'], exclusive: ['💎', '🥂'], entertain: ['😂', '👏', '🎵'], engage: ['💬', '❤️'] }[a.cat];
  particles(out.e > 0.6 ? emo.concat(['💸']) : ['💤'], Math.round(2 + out.e * 5));
  let msgs = [];
  if (out.e >= 1.2) msgs.push('🔥 Chat is going wild! ' + a.name + ' hit hard.'); else if (out.e < 0.5) msgs.push('😬 That one fell flat.');
  if (out.twin && out.twin.on) msgs.push('💞 TWIN FIT! Matching ' + D.STYLES[out.twin.style].name + ' looks — shared stream, +' + D.TWIN.pct + '%'); else if (out.twin && out.twin.lost) msgs.push('💔 Twin Fit lost — the looks no longer match.');
  if (out.swapped) msgs.push('👗 Outfit swap: ' + D.OUTFITS[out.swapped.outfit].name + (out.swapped.gain > 0.02 ? ' — better fit!' : ''));
  for (const g of out.goals) msgs.push('🎯 Goal reached: ' + g.name + (g.fx === 'song' ? ' — "' + out.song + '"' : g.fx === 'accessory' ? ' — ' + out.accessory : g.fx === 'event' ? ' — +' + M(out.eventBonus) : g.fx === 'premium' ? ' — +1 bonus segment, next action ×2 revenue' : g.fx === 'perform' ? ' — next action ×1.6' : ''));
  if (out.statUp) for (const u of out.statUp) msgs.push('⭐ ' + D.GIRLS[u[0]].name + ' ' + D.STATS[u[1]] + ' → ' + u[2]);
  if (out.strike) msgs.push('⛔ PLATFORM STRIKE — stream cut! Heat was too high.');
  if (msgs.length) toast(msgs.join('<br>'), 2400);
  if (out.goals.length) { liveMedia(); particles(['🎯', '💰', '✨'], 8); }
}
// v13: Interactive Show choice -> one stream segment, scored like an action; the panel waits for the clip
function doIA(id) {
  if (busy || !LIVE || LIVE.over || !LIVE.scene) return;
  const sc = { key: LIVE.scene.key, node: LIVE.scene.node };
  const v0 = LIVE.viewers, r0 = liveTotal();
  const out = E.doSceneChoice(S, LIVE, id); if (!out) return;
  busy = true; iaState = 'armed';
  const a = D.SCENE_ACTS['ia_' + sc.key + '_' + id];
  actFeedback(a, out, v0, r0);
  if (out.scene.chatPick) toast('👑 Chat\'s pick! +8% hype on this one', 1600);
  save();
  let chatDone = false, vidDone = false;
  const fin = () => { if (!chatDone || !vidDone) return; busy = false; iaState = 'idle'; if (!LIVE) return; if (LIVE.over) setTimeout(finishStream, 500); else renderLive(); };
  spChoose(sc, id, () => { vidDone = true; fin(); });
  const watch = setInterval(() => { if (!LIVE || SP.st !== 'armed') { iaState = SP.st === 'edge' ? 'edge' : iaState; const el = $('#iaStatus'); if (el) el.innerHTML = iaStatus(); if (SP.st !== 'armed') clearInterval(watch); } }, 150);
  pushChat(out.chat, () => { chatDone = true; fin(); });
  renderLive();
}
let iaState = 'idle';
function iaStatus() {
  if (!LIVE || !LIVE.scene) return '';
  const SC = D.SCENES[LIVE.scene.key];
  if (iaState === 'armed' && SP.st === 'armed') return '⏳ Cued — starts when her loop comes round…';
  if (busy && SP.edge && (SP.st === 'edge' || iaState === 'edge')) return '▶ Now: ' + esc(SC.edges[SP.edge].label);
  return '🗳️ Chat is voting — what should ' + D.GIRLS[SC.girl].name + ' do next?';
}
function iaPanel() {
  const SC = D.SCENES[LIVE.scene.key], node = SC.nodes[LIVE.scene.node];
  const opts = E.sceneOptions(S, LIVE);
  return `<div class="iabox"><div class="iahead"><b>🎬 ${esc(SC.name)}</b><span class="muted">· ${esc(node.name)}</span></div>
    <div class="iastat" id="iaStatus">${iaStatus()}</div>
    <div class="iaopts">${opts.map(o => `<button class="iaopt${o.chatPick ? ' pick' : ''}" data-a="ia" data-v="${o.id}" ${busy || LIVE.over ? 'disabled' : ''}><span class="l">${esc(o.label)}</span><span class="m">${o.chatPick ? '👑 ' : ''}${o.vote}%${o.used ? ' · ' + o.used + '×' : ''} · ⚡${o.en} · 🔥${o.heat}${o.tired ? ' · <span class="bad">tired</span>' : ''}</span><i style="width:${o.vote}%"></i></button>`).join('')}</div></div>`;
}
function chooseSwap(id) {
  const opts = E.swapOptions(S, LIVE);
  modal(`<h2>Outfit swap reveal</h2><p>Pick the look she changes into mid-stream.</p><div class="grid3">${opts.map(o => `<button class="opt" data-a="swapto" data-v="${o}" data-id="${id}" style="padding:4px"><img class="thumb" src="${D.OUTFITS[o].art}" alt=""><b style="font-size:11px">${D.OUTFITS[o].name}</b><small>${D.GIRLS[D.OUTFITS[o].girl].name}</small></button>`).join('')}</div><div style="height:8px"></div><button class="btn" data-a="close" style="text-align:center">Cancel</button>`);
}
function goLive() {
  const pc = E.planCost(S, P); if (pc > 0 && pc > S.cash) return toast('Not enough cash for that promo — untick the paid promos.');
  for (const id of GIRLS) if (E.streamers(P).includes(id) && D.OUTFITS[P.outfits[id]]) S.girls[id].outfit = P.outfits[id];
  LIVE = E.startStream(S, P); liveCat = null; chatBuf.length = 0;
  chatBuf.push({ u: 'system', t: 'Stream started — ' + D.THEMES[P.theme].name });
  save(); liveMedia(); renderLive();
  pushChat(E.chatFor(S, LIVE, D.ACTIONS[0], 0.8, { rev: {} }).slice(0, 3));
}
function finishStream() {
  try { REPORT = E.endStream(S, LIVE); }
  catch (err) { console.error('endStream failed', err); LIVE = null; REPORT = null; save(); toast('Stream wrapped — the recap glitched, but your fans stayed.'); return renderHub(); }
  REPORT.idle = P ? P.idle : 'rest';
  LIVE = null; save(); renderReport();
  const un = (REPORT.unlocks || []).filter(u => u.clips.some(c => c.owned)); if (un.length) setTimeout(() => toast('🔓 ' + un.map(u => D.GIRLS[u.girl].name).join(' & ') + ' unlocked a spicier clip!', 2600), 300);
}

// ---------------- report ----------------
const REVC = { tips: ['Tips', '#ff3fa4'], subs: ['Subs', '#38d9ff'], mem: ['Memberships', '#c43cff'], don: ['Donations', '#f2c66d'], spon: ['Sponsors', '#2fd68a'], ev: ['Events', '#ff7a3d'] };
function spark(series, color) {
  const w = 360, h = 56, mx = Math.max(...series) * 1.1 || 1;
  const pts = series.map((v, i) => [i / (series.length - 1 || 1) * w, h - v / mx * (h - 6) - 3]);
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".45"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
   <path d="M0,${h} ${pts.map(p => 'L' + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')} L${w},${h} Z" fill="url(#sg)"/><path d="${pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}" fill="none" stroke="${color}" stroke-width="2.5"/>
   ${pts.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3" fill="${color}"/>`).join('')}</svg>`;
}
function renderReport() {
  view = 'report'; const R = REPORT;
  renderMedia({ lineup: R.lineup, outfits: R.outfits, atm: R.atm, frame: 'none', caption: '📊 Stream report', badge: !!R.twin });
  const tot = R.total || 1;
  const g = (lbl, v) => `<div style="text-align:center"><span class="grade g${E.grade(v)}">${E.grade(v)}</span><div class="lbl" style="margin-top:2px">${lbl}</div></div>`;
  const segs = Object.keys(R.mix).sort((a, b) => R.mix[b] - R.mix[a]);
  const segCol = { gamers: '#38d9ff', hype: '#ff7a3d', romantics: '#ff3fa4', cosplay: '#2fd68a', whales: '#f2c66d' };
  panel.innerHTML = `<div class="row"><div><div class="lbl">Stream score</div><div class="big">${R.score}<span style="font-size:16px">/10</span></div></div><span class="sp"></span>
     <div style="text-align:right"><div class="lbl">Earned</div><div class="big">${M(R.total)}</div><div class="muted" style="font-size:11px">net ${M(R.net)} after ${M(R.cost)} costs</div></div></div>
    ${R.strike ? '<p class="bad">⛔ Platform strike: stream cut early, reputation −10.</p>' : ''}
    <div class="grid3" style="margin-top:6px"><div class="card"><div class="lbl">Peak viewers</div><div class="stat">${N(R.peak)}</div></div>
     <div class="card"><div class="lbl">Retention</div><div class="stat ${R.retention >= 1 ? 'ok' : R.retention < 0.8 ? 'bad' : ''}">${Math.round(R.retention * 100)}%</div></div>
     <div class="card"><div class="lbl">New followers</div><div class="stat ${R.newF >= 0 ? 'ok' : 'bad'}">${R.newF >= 0 ? '+' : ''}${N(R.newF)}</div></div></div>
    <h3>Viewers per segment</h3>${spark(R.series, '#ff3fa4')}
    ${R.twin ? `<div class="card twincard on" style="margin-top:6px"><b>💞 ${D.TWIN.name} · ${D.STYLES[R.twin.style].icon} ${esc(R.twin.name)}</b><div class="row" style="margin-top:3px"><span class="muted" style="font-size:11px">Matching looks for ${R.twin.segs}/${R.twin.of} segments: viewers ×${R.twin.viewers}, tips &amp; subs ×${R.twin.spend}</span><span class="sp"></span><b class="ok">+${M(R.twin.gain)} (≈ +${R.twin.pct}%)</b></div></div>` : R.twinHint ? `<p style="font-size:11px" class="muted">💞 Tip: match both girls' outfit styles on a Duo stream for Twin Fit (+${D.TWIN.pct}% earnings).</p>` : ''}
    <h3>Revenue = views × engagement × spending</h3>
    <div class="hbar">${Object.keys(REVC).map(k => `<i style="width:${R.rev[k] / tot * 100}%;background:${REVC[k][1]}"></i>`).join('')}</div>
    <div class="legend">${Object.keys(REVC).filter(k => R.rev[k] > 0.5).map(k => `<span style="--c:${REVC[k][1]}">${REVC[k][0]} ${M(R.rev[k])}</span>`).join('')}</div>
    <h3>Fit grades</h3><div class="grid3" style="grid-template-columns:repeat(5,1fr)">${g('Outfit', R.fit.outfit)}${g('Theme', R.fit.aff * (0.6 + 0.4 * R.fit.stat))}${g('Vibe', R.fit.atm)}${g('Camera', R.fit.frame)}${g('Overall', R.avgE)}</div>
    <h3>Audience</h3><div class="hbar">${segs.map(k => `<i style="width:${R.mix[k] * 100}%;background:${segCol[k]}"></i>`).join('')}</div>
    <div class="legend">${segs.map(k => `<span style="--c:${segCol[k]}">${D.SEGMENTS[k].icon} ${D.SEGMENTS[k].name} ${Math.round(R.mix[k] * 100)}%</span>`).join('')}</div>
    <h3>Engagement by segment</h3><div class="row" style="align-items:flex-end;height:46px;gap:3px">${R.eSeries.map(e => `<div style="flex:1;height:${Math.max(6, Math.min(1, e / 1.7) * 100)}%;border-radius:4px 4px 0 0;background:${e >= 1 ? '#2fd68a' : e >= 0.6 ? '#f2c66d' : '#ff6b8a'}"></div>`).join('')}</div>
    ${R.best ? `<p style="font-size:11.5px">🏆 Best moment: <b>${R.best.act}</b> (${M(R.best.amt)}) · 📉 Weakest: <b>${R.worst.act}</b></p>` : ''}
    ${R.unlocks && R.unlocks.length ? R.unlocks.map(u => `<div class="card unlock" style="margin-top:6px"><b>🔓 ${D.GIRLS[u.girl].name} reached Star Lv ${u.lvl}!</b>${u.clips.length ? `<p style="font-size:11px;margin-top:2px">Spicier clip unlocked: ${u.clips.map(c => esc(D.OUTFITS[c.outfit].name) + ' · tier ' + c.tier + (c.owned ? '' : ' (buy the look)')).join(', ')}</p>` : ''}</div>`).join('') : ''}
    ${R.tips.length ? `<h3>What chat taught you</h3>` + R.tips.map(t => `<p style="font-size:11.5px">• ${t}</p>`).join('') : ''}
    ${R.milestones && R.milestones.length ? `<h3>Milestones</h3>` + R.milestones.map(m => `<p class="gold">🏅 ${m.name} · +${M(m.cash)}</p>`).join('') : ''}
    ${R.contractBonus ? `<p class="ok">💼 Sponsor contract complete! +${M(R.contractBonus)}</p>` : ''}
    <div style="height:8px"></div><button class="btn pri" data-a="endday">Wrap up Day ${S.day} →</button>`;
}
function endDay(rest) {
  const idle = REPORT ? REPORT.idle : 'rest';
  REPORT = null;
  DAYREP = E.nextDay(S, { restDay: !!rest, idle });
  save(); renderDay();
}
function renderDay() {
  view = 'day'; const R = DAYREP;
  renderMedia({ lineup: 'duo', outfits: curOutfits(), atm: 'cozy', frame: 'none', caption: '🌅 Morning · Day ' + S.day });
  panel.innerHTML = `<h2>Good morning — Day ${S.day}</h2>
   ${R.levelUp ? `<div class="card" style="border-color:var(--gold);margin-bottom:6px"><div class="lbl gold">Level up!</div><div class="stat">Level ${R.levelUp.n} · ${R.levelUp.name}</div><p>${R.levelUp.desc} New themes, actions, outfits and promos unlocked. Donation goals and spending are bigger now.</p><p class="gold">Rank: ${R.levelUp.rank}</p></div>` : ''}
   ${R.income.length ? `<h3>Income</h3>` + R.income.map(i => `<div class="req"><span>${i[0]}</span><span class="ok">${typeof i[1] === 'number' ? '+' + M(i[1]) : i[1]}</span></div>`).join('') : ''}
   ${R.bills.length ? `<h3>Bills</h3>` + R.bills.map(i => `<div class="req"><span>${i[0]}</span><span class="bad">−${M(i[1])}</span></div>`).join('') : ''}
   ${R.news.length ? `<h3>News</h3>` + R.news.map(n => `<p style="font-size:11.5px">• ${n}</p>`).join('') : ''}
   ${R.milestones && R.milestones.length ? R.milestones.map(m => `<p class="gold">🏅 ${m.name} · +${M(m.cash)}</p>`).join('') : ''}
   ${girlsGrid('margin-top:6px')}
   ${S.cash < 0 ? '<p class="bad">You\'re in the red. Stream to earn it back before buying anything.</p>' : ''}
   <div style="height:8px"></div><button class="btn pri" data-a="hub">Start the day →</button>`;
}

// ---------------- events ----------------
function showEvent() {
  const e = S.pendingEvent; if (!e || view !== 'hub' || document.querySelector('.modal')) return;
  modal(`<div class="lbl gold">Event</div><h2>${esc(e.title)}</h2><p>${esc(e.text)}</p><div style="height:6px"></div>
   ${(e.choices || [{ t: 'OK' }]).map((c, i) => `<button class="btn" data-a="evc" data-v="${i}" style="margin-bottom:6px" ${c.cost && c.cost > S.cash ? 'disabled' : ''}>${esc(c.t)}${c.cost ? ` <small>${M(c.cost)}</small>` : ''}</button>`).join('')}`, true);
}
function modal(html, sticky) {
  closeModal(); const m = document.createElement('div'); m.className = 'modal'; m.innerHTML = `<div class="sheet">${html}</div>`;
  if (!sticky) m.addEventListener('click', ev => { if (ev.target === m) closeModal(); });
  document.body.appendChild(m);
}
function closeModal() { document.querySelectorAll('.modal').forEach(m => m.remove()); }

// ---------------- shop ----------------
const SHOPTABS = { studio: '📷 Studio', wardrobe: '👗 Wardrobe', classes: '🎓 Classes', enterprise: '🏢 Enterprise' };
function renderShop() {
  view = 'shop';
  renderMedia({ lineup: 'duo', outfits: curOutfits(), atm: 'bold', frame: 'none', caption: D.LOCATIONS[S.loc].icon + ' ' + D.LOCATIONS[S.loc].name + ' · Studio ' + E.studioScore(S) });
  let body = '';
  if (shopTab === 'studio') {
    body = Object.keys(D.UPGRADES).map(k => { const U = D.UPGRADES[k], t = S.studio[k], nt = U.tiers[t + 1], cap = E.upgradeCap(S, k);
      return `<div class="card" style="margin-bottom:5px"><div class="row"><b>${U.icon} ${U.name}</b><span class="tag">Tier ${t}</span><span class="sp"></span><span class="muted" style="font-size:10.5px">${U.eff} +${Math.round(U.tiers[t][2] * 100)}%</span></div>
        <div class="muted" style="font-size:11px">Now: ${U.tiers[t][0]}</div>
        ${nt ? (t + 1 > cap ? `<p style="font-size:11px">🔒 ${nt[0]} needs a bigger studio.</p>` : `<button class="btn sm" data-a="buyup" data-v="${k}" ${S.cash < nt[1] ? 'disabled' : ''} style="margin-top:4px">Upgrade → ${nt[0]} · ${M(nt[1])} <span class="ok">(+${Math.round(nt[2] * 100)}%)</span></button>`) : '<p class="ok" style="font-size:11px">Maxed</p>'}</div>`; }).join('') +
      `<p style="font-size:11px">Lighting tiers unlock moods (Moody/Romantic → Bold/Intimate → Tension/Seductive). Camera tiers unlock framing (Close-up/OTS → High/Low → Shallow/Cinematic).</p>`;
  }
  if (shopTab === 'wardrobe') {
    body = GIRLS.map(id => `<h3>${D.GIRLS[id].name}${E.isJoined(S, id) ? '' : ` <span class="muted" style="font-size:11px">· moves in at Level ${E.joinLvl(id)}</span>`}</h3><div class="grid3">${Object.keys(D.OUTFITS).filter(o => D.OUTFITS[o].girl === id).map(o => { const O = D.OUTFITS[o]; const own = S.owned.includes(o); const lock = O.lvl > S.level;
      return `<button class="opt ${own ? 'on' : ''} ${lock ? 'locked' : ''}" data-a="${own ? 'preview' : 'buyout'}" data-v="${o}" style="padding:4px"><img class="thumb" src="${O.art}" alt="" ${lock ? 'style="filter:blur(5px) brightness(.6)"' : ''}><b style="font-size:11px">${O.name}</b><small>${own ? '✓ Owned' : lock ? '🔒 Level ' + O.lvl : M(O.cost)}</small><small style="display:block">${O.tags.join(' · ')}</small>${D.SCENES && D.SCENES[o] ? '<small style="display:block" class="ok">🎬 Interactive Show (solo)</small>' : ''}</button>`; }).join('')}</div>`).join('');
  }
  if (shopTab === 'classes') {
    body = ROSTER().map(id => `<h3>${D.GIRLS[id].name} · ⚡${Math.round(S.girls[id].energy)}</h3><div class="grid2">${Object.keys(D.STATS).map(k => { const v = S.girls[id].stats[k];
      return `<button class="opt" data-a="class" data-g="${id}" data-v="${k}" ${v >= 10 ? 'disabled' : ''}><b>${D.STATS[k]} ${v}${v < 10 ? ' → ' + (v + 1) : ''}</b><small>${v >= 10 ? 'Maxed' : M(E.classCost(S, id, k)) + ' · −20 energy'}</small></button>`; }).join('')}</div>`).join('') +
      `<p style="font-size:11px">Stats also grow by using them on stream. Each theme leans on one stat; each action uses its own.</p>`;
  }
  if (shopTab === 'enterprise') {
    body = `<h3>Locations</h3>` + D.LOCATIONS.map((L, i) => { const here = i === S.loc, done = i < S.loc, next = i === S.loc + 1; const lk = L.lvl && S.level < L.lvl;
      return `<div class="card" style="margin-bottom:5px"><div class="row"><b>${L.icon} ${L.name}</b><span class="sp"></span>${here ? '<span class="tag star">HERE</span>' : done ? '<span class="tag">Owned</span>' : ''}</div>
        <div class="muted" style="font-size:11px">Rent ${M(L.rent)}/wk · all revenue ×${L.mult.toFixed(2)} · studio tier cap ${L.maxTier}${L.final ? ' · <b class="gold">Ends the career: your own creator enterprise</b>' : ''}</div>
        ${next ? (lk ? `<p style="font-size:11px">🔒 Reach Level ${L.lvl} first.</p>` : `<button class="btn sm" data-a="buyloc" data-v="${i}" ${S.cash < L.cost ? 'disabled' : ''} style="margin-top:4px">Move in · ${M(L.cost)}</button>`) : ''}</div>`; }).join('') +
      `<h3>Team & businesses</h3>` + Object.keys(D.HIRES).map(h => { const H = D.HIRES[h]; const has = S.hires[h]; const lk = H.lvl > S.level;
      return `<div class="card" style="margin-bottom:5px"><div class="row"><b>${H.name}</b><span class="sp"></span>${has ? '<span class="tag star">Hired</span>' : ''}</div><div class="muted" style="font-size:11px">${H.desc}${H.wage ? ' Wage ' + M(H.wage) + '/day.' : ''}</div>
        ${has ? '' : lk ? `<p style="font-size:11px">🔒 Level ${H.lvl}</p>` : `<button class="btn sm" data-a="hire" data-v="${h}" ${S.cash < H.cost ? 'disabled' : ''} style="margin-top:4px">Hire · ${M(H.cost)}</button>`}</div>`; }).join('');
  }
  panel.innerHTML = `<div class="row" style="margin-bottom:4px"><button class="btn sm" data-a="hub">←</button><b style="font-size:14px">Reinvest</b><span class="sp"></span><span class="gold" style="font-weight:800">${M(S.cash)}</span></div>
    <div class="tabs">${Object.keys(SHOPTABS).map(t => `<button class="${t === shopTab ? 'on' : ''}" data-a="shoptab" data-v="${t}">${SHOPTABS[t]}</button>`).join('')}</div>${body}`;
}

// ---------------- journal ----------------
function renderJournal() {
  view = 'journal'; const id = journalGirl;
  renderMedia({ lineup: id === 'combos' ? 'duo' : id, outfits: curOutfits(), atm: 'moody', frame: 'none', caption: '📓 What we\'ve learned' });
  const I = S.insights; const g = S.girls[id];
  const row = (label, v) => `<div class="req"><span>${label}</span><span class="stars">${v ? stars(v) : '<span class="muted">? untested</span>'}</span></div>`;
  const tags = ['casual', 'cozy', 'sporty', 'glam', 'night', 'lingerie', 'cosplay', 'festive', 'club', 'finale'];
  panel.innerHTML = `<div class="row" style="margin-bottom:4px"><button class="btn sm" data-a="hub">←</button><b style="font-size:14px">Insights</b></div>
   <div class="tabs">${ROSTER().concat(['combos']).map(t => `<button class="${t === id ? 'on' : ''}" data-a="jtab" data-v="${t}">${t === 'combos' ? '🧪 Combos' : D.GIRLS[t].name}</button>`).join('')}</div>
   ${id === 'combos' ? Object.keys(D.THEMES).filter(t => E.themeOpen(S, t)).map(t => { const ks = Object.keys(I).filter(k => k.startsWith('combo|' + t + '|'));
      return `<h3>${D.THEMES[t].icon} ${D.THEMES[t].name}</h3>` + (ks.length ? ks.sort().map(k => { const p = k.split('|'); const nm = p[2] === 'atm' ? 'Vibe: ' + D.ATMOS[p[3]].name : p[2] === 'frame' ? 'Camera: ' + D.FRAMES[p[3]].name : 'Look: ' + p[3]; return row(nm, I[k]); }).join('') : '<p class="muted">Not streamed yet.</p>'); }).join('')
   : `<div class="card"><b style="color:${D.GIRLS[id].color}">${D.GIRLS[id].name}, ${D.GIRLS[id].age}</b> <span class="muted">${D.GIRLS[id].traits.join(' · ')}</span><div style="font-size:11px;margin-top:2px">⭐ Star Lv ${E.starLevel(S, id)} · ${g.sxp || 0} XP${E.starNext(S, id) ? ' / ' + E.starNext(S, id) + ' for Lv ' + (E.starLevel(S, id) + 1) : ' (max)'}</div><p style="font-size:11.5px">${D.GIRLS[id].blurb}</p>
      <div class="row wrap">${Object.keys(D.STATS).map(k => `<span class="tag">${D.STATS[k]} ${g.stats[k]}</span>`).join('')}</div>
      <div class="row wrap" style="margin-top:4px">${Object.keys(g.mix).sort((a, b) => g.mix[b] - g.mix[a]).map(k => `<span class="tag">${D.SEGMENTS[k].icon} ${Math.round(g.mix[k] * 100)}%</span>`).join('')}</div></div>
     <h3>Themes she shines in</h3>${Object.keys(D.THEMES).filter(t => E.themeOpen(S, t)).map(t => row(D.THEMES[t].icon + ' ' + D.THEMES[t].name, I[id + '|theme|' + t])).join('')}
     <h3>Looks that suit her</h3>${tags.map(t => row(t, I[id + '|tag|' + t])).join('')}
     <h3>What she's best at live</h3>${Object.keys(D.CATS).map(c => row(D.CATS[c].name, I[id + '|cat|' + c])).join('')}`}`;
}
function renderLevels() {
  modal(`<h2>Escalation levels</h2>` + D.LEVELS.map(L => `<div class="card" style="margin-bottom:5px;${L.n === S.level ? 'border-color:var(--pink)' : ''}"><div class="row"><b>${L.n}. ${L.name}</b><span class="sp"></span><span class="tag ${L.n <= S.level ? 'star' : ''}">${L.n <= S.level ? 'Unlocked' : 'Locked'}</span></div>
    <p style="font-size:11px">${L.desc} Spending ×${L.mult.toFixed(2)} · ${L.segs} segments · goals from ${M(25 * L.goalScale)}</p>
    <p style="font-size:10.5px">Unlocks: ${D.ACTIONS.filter(a => a.lvl === L.n).map(a => a.name).join(', ') || '—'}${Object.keys(D.THEMES).filter(t => D.THEMES[t].lvl === L.n).length ? ' · Themes: ' + Object.keys(D.THEMES).filter(t => D.THEMES[t].lvl === L.n).map(t => D.THEMES[t].name).join(', ') : ''}</p></div>`).join('') + `<button class="btn" data-a="close" style="text-align:center">Close</button>`);
}
function renderEnding() {
  view = 'ending'; setFS(false);
  renderMedia({ single: D.DUO_ART.finale, singleVid: D.DUO_ART.finaleVid, caption: '🏢 Afterglow Media HQ' });
  panel.innerHTML = `<div class="lbl gold">The end of the beginning</div><h1>Afterglow Media</h1>
   <p>From a shared bedroom and a laptop webcam to a headquarters with their names on the door. Nova runs the esports wing, Ivy runs the creators, Mika runs the cosplay studio, and the three of them still go live together every Friday — just for old times' sake.</p>
   <div class="grid3" style="margin:8px 0"><div class="card"><div class="lbl">Days</div><div class="stat">${S.day}</div></div><div class="card"><div class="lbl">Followers</div><div class="stat">${N(E.F(S))}</div></div><div class="card"><div class="lbl">Lifetime</div><div class="stat gold">${M(S.earned)}</div></div></div>
   <div class="grid2"><div class="card"><div class="lbl">Best stream</div><div class="stat">${M(S.best)}</div></div><div class="card"><div class="lbl">Streams</div><div class="stat">${S.streams}</div></div></div>
   <div style="height:8px"></div><button class="btn pri" data-a="hub">Keep the empire running</button>
   <div style="height:6px"></div><button class="btn" data-a="new" style="text-align:center">Start a new career</button>`;
}

// ---------------- events ----------------
function act(a, el) {
  const v = el.dataset.v;
  switch (a) {
    case 'fs': setFS(!fs); break;
    case 'new': S = E.newState(); LIVE = null; REPORT = null; save(); intro(); break;
    case 'continue': resume(); break;
    case 'hub': closeModal(); renderHub(); break;
    case 'plan': P = defaultPlan(); planStep = 0; renderPlan(); break;
    case 'step': planStep = +v; renderPlan(); panel.scrollTop = 0; break;
    case 'lineup': if (!E.lineupOpen(S, v)) return toast('🔒 Unlocks at a higher level'); P.lineup = v; if (!E.frameOpen(S, P.frame, v)) P.frame = 'webcam'; renderPlan(); break;
    case 'idle': P.idle = v; renderPlan(); break;
    case 'theme': P.theme = v; renderPlan(); break;
    case 'outfit': P.outfits[el.dataset.g] = v; renderPlan(); break;
    case 'tier': { const err = E.setTier(S, el.dataset.o, v); if (err) return toast(err); save(); if (view === 'live') { liveMedia(); renderLive(); } else if (view === 'plan') renderPlan(); break; }
    case 'tierlock': { const oid = el.dataset.o, c = E.clipsOf(oid).find(x => x.tier === +v), gid = D.OUTFITS[oid].girl; toast(`🔒 ${D.GIRLS[gid].name} unlocks clip ${v} at Star Lv ${c.lvl} (${S.girls[gid].sxp || 0}/${D.STAR_LEVELS[c.lvl - 1]} XP)`, 2600); break; }
    case 'tiernewsdone': closeModal(); delete S.tierNews; save(); renderHub(); break;
    case 'twin': { const x = E.twinOptions(S, P.lineup).find(q => q.style === v); if (x) E.pairOf(P.lineup).forEach(i => { P.outfits[i] = x[i]; }); renderPlan(); break; }
    case 'atm': P.atm = v; renderPlan(); break;
    case 'frame': P.frame = v; renderPlan(); break;
    case 'promo': P.promos = P.promos.includes(v) ? P.promos.filter(x => x !== v) : P.promos.concat([v]); renderPlan(); break;
    case 'golive': goLive(); break;
    case 'cat': liveCat = v; renderLive(); break;
    case 'act': doAct(v); break;
    case 'ia': doIA(v); break;
    case 'swapto': closeModal(); doAct(el.dataset.id, { outfit: v }); break;
    case 'close': closeModal(); break;
    case 'endday': endDay(false); break;
    case 'rest': modal(`<h2>Take a rest day?</h2><p>No stream today. All the girls recover lots of energy and mood, and their chemistry grows.</p><button class="btn pri" data-a="dorest">Rest</button><div style="height:6px"></div><button class="btn" data-a="close" style="text-align:center">Cancel</button>`); break;
    case 'dorest': closeModal(); REPORT = null; endDay(true); break;
    case 'evc': { const msg = E.resolveEvent(S, +v); closeModal(); save(); if (msg && msg.length) toast(msg.join('<br>')); renderHub(); break; }
    case 'shop': shopTab = shopTab || 'studio'; renderShop(); break;
    case 'shoptab': shopTab = v; renderShop(); panel.scrollTop = 0; break;
    case 'buyup': buy(E.buyUpgrade(S, v), 'Upgraded!'); break;
    case 'buyout': { const O = D.OUTFITS[v]; if (O.lvl > S.level) return toast('Unlocks at Level ' + O.lvl); renderMedia({ lineup: O.girl, outfits: curOutfits({ [O.girl]: v }), atm: 'bold', frame: 'none', caption: O.name });
      modal(`<h2>${O.name}</h2><p>${D.GIRLS[O.girl].name} · ${O.tags.join(', ')}</p>${D.SCENES && D.SCENES[v] ? `<p class="ok" style="font-size:11.5px">🎬 Unlocks the ${esc(D.SCENES[v].name)}: on a solo stream in this look, you and chat pick her moves and every pick plays out on camera.</p>` : ''}<button class="btn pri" data-a="dobuyout" data-v="${v}" ${S.cash < O.cost ? 'disabled' : ''}>Buy · ${M(O.cost)}</button><div style="height:6px"></div><button class="btn" data-a="closeshop" style="text-align:center">Not now</button>`); break; }
    case 'dobuyout': closeModal(); buy(E.buyOutfit(S, v), 'New look unlocked! 👗'); break;
    case 'closeshop': closeModal(); renderShop(); break;
    case 'preview': { const O = D.OUTFITS[v]; renderMedia({ lineup: O.girl, outfits: curOutfits({ [O.girl]: v }), atm: 'bold', frame: 'none', caption: O.name }); break; }
    case 'class': buy(E.buyClass(S, el.dataset.g, v), 'Skill up! ⭐'); break;
    case 'hire': buy(E.buyHire(S, v), 'Welcome to the team!'); break;
    case 'buyloc': { const err = E.buyLocation(S, +v); if (err) return toast(err); save(); toast('Moved in: ' + D.LOCATIONS[S.loc].name + ' 🔑'); if (S.won && !S.endingSeen) { S.endingSeen = true; save(); renderEnding(); } else renderShop(); break; }
    case 'journal': journalGirl = GIRLS[0]; renderJournal(); break;
    case 'jtab': journalGirl = v; renderJournal(); break;
    case 'levels': renderLevels(); break;
    case 'menu': modal(`<h2>Menu</h2><button class="btn" data-a="howto" style="margin-bottom:6px">How to play</button><button class="btn" data-a="reset" style="margin-bottom:6px">Reset save</button><a class="btn" href="../" style="text-decoration:none;margin-bottom:6px">← Back to the Lounge</a><button class="btn" data-a="close" style="text-align:center">Close</button>`); break;
    case 'howto': intro(true); break;
    case 'reset': modal(`<h2>Reset everything?</h2><p>This erases your career.</p><button class="btn" data-a="doreset" style="border-color:#ff6b8a">Yes, reset</button><div style="height:6px"></div><button class="btn" data-a="close" style="text-align:center">Cancel</button>`); break;
    case 'doreset': closeModal(); try { localStorage.removeItem(SAVE); } catch (e) {} S = null; renderTitle(); break;
    case 'welcomedone': closeModal(); if (S.joined) S.joined.shift(); save(); renderHub(); break;
    case 'introdone': closeModal(); S.seenIntro = true; save(); renderHub(); break;
  }
}
function buy(err, ok) { if (err) return toast(err); save(); toast(ok); if (view === 'shop') renderShop(); }
function intro(again) {
  modal(`<div class="lbl gold">How it works</div><h2>Build a streaming empire</h2>
   <p>1. <b>Prepare</b> — pick who streams, a theme, outfits, the lighting vibe, camera framing and promo.</p>
   <p>2. <b>Go live</b> — choose an action each segment: engage, entertain, flirt, challenge, exclusives, bold moves and special events. Donations fill the goal bar and unlock rewards.</p>
   <p>3. <b>Earn</b> — tips, subs, memberships, donations, sponsors and events. Revenue = views × engagement × spending.</p>
   <p>4. <b>Analyze</b> — the report grades every choice. Each girl has hidden favorites; the Insights journal records what you discover.</p>
   <p>5. <b>Reinvest</b> — upgrade the studio, buy looks, train skills, hire a team, move to bigger studios. Escalate through 5 levels to All-In, then buy <b class="gold">Afterglow Media HQ</b>.</p>
   <button class="btn pri" data-a="${again ? 'close' : 'introdone'}">Let's go live</button>`, true);
  if (!again) renderHub();
}
function resume() {
  const o = load(); if (!o) { S = E.newState(); save(); return intro(); }
  LIVE = o.live || null; REPORT = o.report || null; delete o.live; delete o.report; S = E.migrate(o);
  if (LIVE) { LIVE.twinGain = +LIVE.twinGain || 0; LIVE.twinSegs = +LIVE.twinSegs || 0; }
  try {
    if (LIVE) { P = JSON.parse(JSON.stringify(LIVE.plan)); liveMedia(); renderLive(); if (LIVE.over) finishStream(); return; }
    if (REPORT) return renderReport();
  } catch (err) { console.warn('resume fallback', err); LIVE = null; REPORT = null; save(); }
  renderHub();
}
document.addEventListener('click', ev => { const el = ev.target.closest('[data-a]'); if (!el || el.disabled) return; ev.preventDefault(); act(el.dataset.a, el); });
function fit() { app.classList.toggle('short', window.innerHeight < 700); window.scrollTo(0, 0); }
window.addEventListener('resize', fit); fit();
window.__AGOK = true;
window.__AG_UI = { get S() { return S; }, get LIVE() { return LIVE; }, get view() { return view; }, act, doAct, goLive, endDay, setP: p => { P = p; }, get P() { return P; }, renderHub, renderShop, resume, liveMedia, renderMedia, SP, get iaState() { return iaState; } };
renderTitle();
})();
