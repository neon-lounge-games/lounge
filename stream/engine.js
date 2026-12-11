/* Afterglow Live — simulation engine. Pure logic, no DOM. Usable in browser and Node. */
(function (root) {
const D = root.AG_DATA || (typeof require !== 'undefined' ? require('./data.js') : null);
const E = {};
E.rng = Math.random;
E.FOLLOW_K = 0.2;
E.SPEND_K = 0.8;
const R = () => E.rng();
const pick = a => a[Math.floor(R() * a.length)];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
E.clamp = clamp; E.pick = pick;
// v9: N streamers. Every girl in D.GIRLS is on the roster; Duo streams use the D.DUO_PAIR (the only pair with shared Twin Fit loops).
const GIRL_IDS = Object.keys(D.GIRLS);
const DUO = D.DUO_PAIR || GIRL_IDS.slice(0, 2);
E.GIRL_IDS = GIRL_IDS; E.DUO_PAIR = DUO;
// v13: several duo lineups ('duo' = Nova+Ivy, 'duo_skye' = Nova+Skye), each with its own Twin Fit table.
const DUOS = D.DUO_LINEUPS || { duo: DUO };
E.DUO_LINEUPS = DUOS;
E.isDuo = l => !!DUOS[l && typeof l === 'object' ? l.lineup : l];
E.pairOf = l => DUOS[l && typeof l === 'object' ? l.lineup : l] || null;
E.pairStyles = l => (D.PAIR_STYLES && D.PAIR_STYLES[l]) || (l === 'duo' ? D.DUO_STYLES : {});
E.validLineup = l => !!(DUOS[l] || D.GIRLS[l]);
// v13: a girl with joinLvl joins the house when the career reaches that level (Skye: Level 2).
E.joinLvl = id => (D.GIRLS[id] && D.GIRLS[id].joinLvl) || 1;
E.isJoined = (s, id) => !s || (s.level || 1) >= E.joinLvl(id);
E.roster = s => GIRL_IDS.filter(id => E.isJoined(s, id));
E.lineupOpen = (s, l) => { const ids = DUOS[l] || (D.GIRLS[l] ? [l] : null); return !!ids && ids.every(id => E.isJoined(s, id)); };
E.baseOutfit = id => (D.GIRLS[id] && D.GIRLS[id].base) || id + '_base';

E.newState = function () {
  const girls = {};
  for (const id of GIRL_IDS) {
    const g = D.GIRLS[id];
    girls[id] = { f: g.followers, energy: 100, mood: 70, stats: Object.assign({}, g.stats), xp: { cha: 0, gam: 0, dan: 0, all: 0, wit: 0 }, mix: Object.assign({}, g.mix), outfit: E.baseOutfit(id), idleLast: 'rest', sxp: 0 };
  }
  const s = {
    v: 1, day: 1, cash: 400, earned: 0, best: 0, rep: 50, level: 1, chem: 25,
    girls, owned: GIRL_IDS.map(E.baseOutfit),
    studio: { cam: 0, light: 0, audio: 0, set: 0, inter: 0, gimbal: 0 }, loc: 0, hires: {},
    insights: {}, history: [], trends: [], request: null, next: {}, contract: null, holiday: 0,
    milestones: {}, won: false, strikes: 0, pendingEvent: null, lastPlan: null, news: [], seenIntro: false, streams: 0, twins: {}, clipPick: {}
  };
  E.retrend(s); E.newRequest(s);
  return s;
};

// Fill any fields missing from an older save so nothing reads undefined.
E.migrate = function (o) {
  const d = E.newState();
  if (!o || typeof o !== 'object') return d;
  for (const k in d) if (o[k] === undefined || (o[k] === null && d[k] !== null && typeof d[k] === 'object')) o[k] = d[k];
  if (!o.girls || typeof o.girls !== 'object') o.girls = d.girls;
  const joined = [];
  for (const id of GIRL_IDS) {
    if (!o.girls[id] || typeof o.girls[id] !== 'object') { o.girls[id] = d.girls[id]; joined.push(id); }
    const g = o.girls[id]; const dg = d.girls[id];
    // v10: Star XP did not exist before; credit her past streams from history (duo streams count for both duo girls).
    if (typeof g.sxp !== 'number' || isNaN(g.sxp)) { g.sxp = E.historyXP(o, id); if (g.sxp > 0) o.tierNews = true; }
    if (!g.stats || typeof g.stats !== 'object') g.stats = Object.assign({}, dg.stats);
    if (!g.xp || typeof g.xp !== 'object') g.xp = Object.assign({}, dg.xp);
    if (!g.mix || typeof g.mix !== 'object') g.mix = Object.assign({}, dg.mix);
    for (const k in dg) if (g[k] === undefined || g[k] === null) g[k] = dg[k];
    for (const k in dg.stats) if (typeof g.stats[k] !== 'number') g.stats[k] = dg.stats[k];
    for (const k in dg.xp) if (typeof g.xp[k] !== 'number') g.xp[k] = 0;
    if (!D.OUTFITS[g.outfit] || D.OUTFITS[g.outfit].girl !== id) g.outfit = E.baseOutfit(id);
  }
  for (const k in d.studio) if (typeof o.studio[k] !== 'number') o.studio[k] = 0;
  if (!Array.isArray(o.owned)) o.owned = d.owned.slice();
  o.owned = o.owned.filter(x => D.OUTFITS[x]); for (const x of d.owned) if (o.owned.indexOf(x) < 0) o.owned.push(x);
  ['history', 'trends', 'news'].forEach(k => { if (!Array.isArray(o[k])) o[k] = []; });
  if (!o.trends.length || typeof o.trendUntil !== 'number') E.retrend(o);
  if (!o.request) E.newRequest(o);
  if (!o.twins || typeof o.twins !== 'object') o.twins = {};
  // girls added after this save was made (v9: Mika, v13: Skye) join fresh; the UI shows a one-time welcome.
  // A girl with a joinLvl above the save's level is welcomed later, when the career reaches it (E.tryLevelUp).
  const lvNow = clamp(Math.round(o.level || 1), 1, D.LEVELS.length);
  const welcome = joined.filter(x => lvNow >= E.joinLvl(x));
  if (welcome.length && (o.day > 1 || o.streams > 0)) o.joined = (Array.isArray(o.joined) ? o.joined : []).concat(welcome.filter(x => !(o.joined || []).includes(x)));
  if (o.lastPlan && typeof o.lastPlan === 'object') { const lp = o.lastPlan; lp.outfits = lp.outfits && typeof lp.outfits === 'object' ? lp.outfits : {}; for (const id of GIRL_IDS) if (!lp.outfits[id]) lp.outfits[id] = o.girls[id].outfit; if (!E.validLineup(lp.lineup) || !E.lineupOpen(o, lp.lineup)) lp.lineup = 'duo'; }
  if (!Array.isArray(o.streamedToday)) o.streamedToday = [];
  if (o.live && typeof o.live === 'object') { o.live.twinGain = +o.live.twinGain || 0; o.live.twinSegs = +o.live.twinSegs || 0; }
  if (typeof o.cash !== 'number' || isNaN(o.cash)) o.cash = 0;
  o.level = clamp(Math.round(o.level || 1), 1, D.LEVELS.length);
  o.loc = clamp(Math.round(o.loc || 0), 0, D.LOCATIONS.length - 1);
  return o;
};
// ---------- v10: per-girl Star Level + clip tiers ----------
E.streamXP = score => Math.round(10 + 2 * (+score || 0));
E.historyXP = (o, id) => (Array.isArray(o.history) ? o.history : []).reduce((a, h) => a + ((h.lineup === id || (E.pairOf(h.lineup) || []).includes(id)) ? E.streamXP(h.score) : 0), 0);
E.starLevel = (s, id) => { const x = (s.girls[id] && s.girls[id].sxp) || 0; let l = 1; D.STAR_LEVELS.forEach((t, i) => { if (x >= t) l = i + 1; }); return l; };
E.starNext = (s, id) => D.STAR_LEVELS[E.starLevel(s, id)] || null; // XP needed for her next level (null = max)
E.clipsOf = oid => { const O = D.OUTFITS[oid]; if (!O) return []; return O.clips && O.clips.length ? O.clips : [{ tier: 1, vid: O.vid, art: O.art }]; };
E.clipOpen = (s, oid, c) => !c.lvl || !s || E.starLevel(s, D.OUTFITS[oid].girl) >= c.lvl;
E.tierOf = (s, oid) => { const open = E.clipsOf(oid).filter(c => E.clipOpen(s, oid, c)).map(c => c.tier); if (!open.length) return 1; const p = s && s.clipPick ? s.clipPick[oid] : null; return open.includes(p) ? p : Math.max(...open); };
E.clipFor = (s, oid) => { const t = E.tierOf(s, oid); return E.clipsOf(oid).find(c => c.tier === t) || E.clipsOf(oid)[0]; };
E.setTier = function (s, oid, t) { const c = E.clipsOf(oid).find(x => x.tier === +t); if (!c) return 'No such clip'; if (!E.clipOpen(s, oid, c)) return 'Locked'; s.clipPick = s.clipPick || {}; s.clipPick[oid] = +t; return null; };
// engagement bonus from the clip tiers on screen (Twin Fit plays the shared loop, so no tier bonus there)
E.tierBonus = function (s, plan) {
  if (E.twinOf(plan)) return 0; const ids = E.streamers(plan); const o = plan.cur || plan.outfits || {};
  return ids.reduce((a, id) => a + (D.TIER_BONUS[E.tierOf(s, o[id])] || 0), 0) / ids.length;
};
E.actOf = m => D.ACTIONS.find(x => x.id === m.id) || (D.SCENE_ACTS && D.SCENE_ACTS[m.id]) || D.ACTIONS.find(x => x.name === m.act);

E.F = s => E.roster(s).reduce((a, id) => a + ((s.girls[id] && s.girls[id].f) || 0), 0);
E.studioScore = s => Object.values(s.studio).reduce((a, b) => a + b, 0);
E.lvl = s => D.LEVELS[s.level - 1];
E.promoCost = (s, id) => Math.round(D.PROMOS[id].cost * D.PROMO_SCALE[s.level - 1]);
E.upgradeCap = (s, key) => Math.min(D.UPGRADES[key].tiers.length - 1, key === 'gimbal' ? 1 : D.LOCATIONS[s.loc].maxTier);
E.upBonus = (s, key) => D.UPGRADES[key].tiers[s.studio[key]][2];

E.retrend = function (s) {
  const pool = D.TRENDABLE.filter(t => D.THEMES[t].lvl <= s.level);
  const a = pick(pool); let b = pick(pool); let n = 0; while (b === a && n++ < 10) b = pick(pool);
  s.trends = [a, b]; s.trendUntil = s.day + 3;
};
E.newRequest = function (s) {
  const tags = ['casual', 'cozy', 'sporty', 'glam', 'night', 'cosplay', 'festive', 'club'];
  const atms = Object.keys(D.ATMOS).filter(k => D.ATMOS[k].tier <= Math.max(1, s.studio.light));
  s.request = { tag: pick(tags.slice(0, 3 + s.level)), atm: pick(atms) };
};

// ---------- availability ----------
E.themeOpen = (s, id) => D.THEMES[id].lvl <= s.level;
E.atmOpen = (s, id) => D.ATMOS[id].tier <= s.studio.light;
E.frameOpen = (s, id, lineup) => { const f = D.FRAMES[id]; if (f.duo && !E.isDuo(lineup)) return false; if (f.needs && !s.studio[f.needs]) return false; return f.tier <= s.studio.cam; };
E.promoOpen = (s, id) => D.PROMOS[id].lvl <= s.level;
E.streamers = plan => E.isDuo(plan.lineup) ? E.pairOf(plan.lineup).slice() : (D.GIRLS[plan.lineup] ? [plan.lineup] : [GIRL_IDS[0]]);
E.offDuty = (plan, s) => (s ? E.roster(s) : GIRL_IDS).filter(id => !E.streamers(plan).includes(id));
// Twin Fit: on a Duo stream, both girls in the same outfit style = one joint stream (shared video + bonus).
E.twinOf = function (plan) {
  if (!plan || !E.isDuo(plan.lineup)) return null;
  const P = E.pairOf(plan.lineup), T = E.pairStyles(plan.lineup);
  const o = plan.cur || plan.outfits || {}; const a = D.OUTFITS[o[P[0]]], b = D.OUTFITS[o[P[1]]];
  return a && b && a.girl === P[0] && b.girl === P[1] && a.style && a.style === b.style && T[a.style] ? a.style : null;
};
// styles both girls own (so the player can see which Twin Fits are available)
E.twinOptions = function (s, lineup) {
  const out = []; lineup = E.isDuo(lineup) ? lineup : 'duo'; const P = E.pairOf(lineup);
  for (const st in E.pairStyles(lineup)) {
    const n = s.owned.filter(o => D.OUTFITS[o].girl === P[0] && D.OUTFITS[o].style === st), i = s.owned.filter(o => D.OUTFITS[o].girl === P[1] && D.OUTFITS[o].style === st);
    if (n.length && i.length) out.push({ style: st, [P[0]]: n[n.length - 1], [P[1]]: i[i.length - 1] });
  }
  return out;
};

// ---------- fit ----------
function themeTags(s, th) { return th.wild ? [s.request.tag] : th.tags; }
function themeAtm(s, th) { return th.wild ? [s.request.atm] : th.atm; }
E.fitFor = function (s, plan, gid, outfitId) {
  const th = D.THEMES[plan.theme], g = D.GIRLS[gid], st = s.girls[gid];
  const o = D.OUTFITS[outfitId || plan.outfits[gid]];
  const want = themeTags(s, th);
  const hit = o.tags.some(t => want.includes(t));
  const outfit = hit ? 1 : (o.tags.includes('casual') || o.tags.includes('cozy') ? 0.45 : 0.3);
  const atmL = themeAtm(s, th);
  const atm = atmL.includes(plan.atm) ? 1 : (plan.atm === 'bright' || plan.atm === 'cozy' ? 0.5 : 0.4);
  let frame;
  if (plan.frame === 'girlcam') frame = 0.85 + s.chem / 400 + (th.frame.includes('girlcam') ? 0.15 : 0);
  else frame = th.frame.includes(plan.frame) ? 1 : (th.wild ? 0.75 : 0.5);
  const stat = st.stats[th.stat] / 10;
  let aff = g.aff[plan.theme] || 1;
  let best = 1; for (const t of o.tags) { const v = g.aff['t_' + t]; if (v && Math.abs(v - 1) > Math.abs(best - 1)) best = v; }
  aff *= best;
  const set = E.upBonus(s, 'set');
  const total = (0.30 + 0.32 * outfit + 0.16 * atm + 0.10 * frame + 0.12 * stat) * aff * (1 + set);
  return { outfit, atm, frame: Math.min(frame, 1.15), stat, aff, total };
};
E.fit = function (s, plan) {
  const ids = E.streamers(plan);
  const parts = ids.map(id => E.fitFor(s, plan, id, plan.cur && plan.cur[id]));
  const avg = k => parts.reduce((a, p) => a + p[k], 0) / parts.length;
  let total = avg('total');
  if (E.isDuo(plan.lineup)) total *= 1 + s.chem / 300;
  return { outfit: avg('outfit'), atm: avg('atm'), frame: avg('frame'), stat: avg('stat'), aff: avg('aff'), total, parts };
};
E.grade = v => v >= 0.95 ? 'A' : v >= 0.8 ? 'B' : v >= 0.6 ? 'C' : v >= 0.45 ? 'D' : 'F';

// ---------- audience ----------
E.streamMix = function (s, plan) {
  const th = D.THEMES[plan.theme]; const m = {};
  const ids = E.streamers(plan);
  for (const k in D.SEGMENTS) {
    let gm = 0; for (const id of ids) gm += s.girls[id].mix[k] || 0; gm /= ids.length;
    m[k] = 0.5 * (th.mix[k] || 0) + 0.5 * gm;
  }
  if (s.next.nextWhale) m.whales += s.next.nextWhale;
  const tot = Object.values(m).reduce((a, b) => a + b, 0); for (const k in m) m[k] /= tot;
  return m;
};
E.reach = function (s, plan) {
  const ids = E.streamers(plan);
  let base = E.isDuo(plan.lineup) ? ids.reduce((a, id) => a + s.girls[id].f, 0) * 0.115 * (1 + s.chem / 400) : s.girls[ids[0]].f * 0.13;
  let mult = 1, flat = 0;
  const promos = (plan.promos || []).slice(); if (s.next.freeCollab && !promos.includes('collab')) promos.push('collab');
  if (s.hires.editor && !promos.includes('teaser')) promos.push('teaser');
  let pr = 0; for (const p of promos) { const P = D.PROMOS[p]; pr += P.reach; flat += P.flat * Math.pow(D.PROMO_SCALE[s.level - 1], 0.45); }
  mult += pr * 0.7;
  if (s.trends.includes(plan.theme)) mult *= 1.25;
  if (s.holiday > 0 && plan.theme === 'holiday') mult *= 1.4;
  mult *= D.LOCATIONS[s.loc].mult;
  if (E.twinOf(plan)) mult *= D.TWIN.viewers;
  mult *= 1 + (s.next.nextViewers || 0);
  mult *= 0.8 + 0.2 * (s.rep / 50);
  return Math.max(8, Math.round(base * mult + flat));
};
E.planCost = function (s, plan) {
  let c = 0; for (const p of plan.promos || []) { if (p === 'collab' && s.next.freeCollab) continue; if (p === 'teaser' && s.hires.editor) continue; c += E.promoCost(s, p); }
  if (D.THEMES[plan.theme].fee) c += D.THEMES[plan.theme].fee; return c;
};
E.forecast = function (s, plan) { // fuzzy forecast shown to player
  const v = E.reach(s, plan);
  return { lo: Math.round(v * 0.85), hi: Math.round(v * 1.15) };
};

// ---------- live stream ----------
E.startStream = function (s, plan) {
  plan = JSON.parse(JSON.stringify(plan));
  plan.cur = Object.assign({}, plan.outfits);
  const cost = E.planCost(s, plan);
  s.cash -= cost;
  const reach = E.reach(s, plan);
  const lv = E.lvl(s);
  const live = {
    plan, cost, reach, viewers: Math.round(reach * (0.55 + 0.1 * R())), peak: 0, seg: 0, segs: lv.segs, heat: (s.next.nextHeat || 0) + ((plan.promos || []).includes('event') ? 15 : 0),
    rev: { tips: 0, subs: 0, mem: 0, don: 0, spon: 0, ev: 0 }, goalIdx: 0, goalFill: 0, goalHits: [], used: {}, lastCat: null,
    series: [], eSeries: [], chat: [], newF: 0, buffs: [], accessory: null, perform: false, premium: false, over: false, strike: false,
    fit: E.fit(s, plan), mix: E.streamMix(s, plan), moments: [], specialUsed: false, twinGain: 0, twinSegs: 0
  };
  live.scene = E.sceneStart(plan);
  live.series.push(live.viewers);
  s.lastPlan = { lineup: plan.lineup, theme: plan.theme, outfits: plan.outfits, atm: plan.atm, frame: plan.frame, promos: plan.promos, idle: plan.idle };
  return live;
};
E.goalAmt = function (s, idx) {
  const L = D.GOALS.length; const base = idx < L ? D.GOALS[idx].amt : D.GOALS[L - 1].amt * Math.pow(1.6, idx - L + 1);
  return Math.round(base * E.lvl(s).goalScale);
};
E.goalInfo = (idx) => D.GOALS[Math.min(idx, D.GOALS.length - 1)];
E.actionsFor = function (s, live) {
  const duo = E.isDuo(live.plan.lineup);
  return D.ACTIONS.filter(a => a.lvl <= s.level && (!a.duo || duo)).map(a => {
    let why = '';
    if (a.special && live.specialUsed) why = 'Once per stream';
    if (a.swap && !E.swapOptions(s, live).length) why = 'Needs another outfit';
    const ids = E.streamers(live.plan); const minE = Math.min(...ids.map(id => s.girls[id].energy));
    return Object.assign({}, a, { locked: !!why, why, tired: minE < a.en * (duo ? 0.65 : 1) });
  });
};
E.swapOptions = function (s, live) {
  const out = []; for (const id of E.streamers(live.plan)) for (const o of s.owned) if (D.OUTFITS[o].girl === id && o !== live.plan.cur[id]) out.push(o);
  return out;
};
function addRev(live, cat, amt, s) {
  const sp = D.CATS[cat].split; const r = {};
  for (const k in sp) { let v = amt * sp[k]; if (k === 'don') v *= 1 + E.upBonus(s, 'inter'); if (k === 'subs' && (live.plan.promos || []).includes('giveaway')) v *= 1.35; r[k] = v; live.rev[k] += v; }
  return r;
}
E.doAction = function (s, live, actId, opt) {
  if (live.over) return null;
  const a = D.ACTIONS.find(x => x.id === actId) || (D.SCENE_ACTS && D.SCENE_ACTS[actId]); const th = D.THEMES[live.plan.theme];
  const ids = E.streamers(live.plan); const duo = ids.length > 1;
  const out = { act: a, chat: [], goals: [], swapped: null };
  if (a.swap && opt && opt.outfit) { const o = D.OUTFITS[opt.outfit]; const before = live.fit.total; const tw0 = E.twinOf(live.plan); live.plan.cur[o.girl] = opt.outfit; live.fit = E.fit(s, live.plan); out.swapped = { outfit: opt.outfit, gain: live.fit.total - before };
    const tw1 = E.twinOf(live.plan); if (!!tw0 !== !!tw1) { const f = (tw1 ? D.TWIN.viewers : 1) / (tw0 ? D.TWIN.viewers : 1); live.reach = Math.round(live.reach * f); live.viewers = Math.max(3, Math.round(live.viewers * f)); live.peak = Math.max(live.peak, live.viewers); }
    out.twin = tw1 ? { on: true, style: tw1 } : { on: false, lost: !!tw0 };
    const sk = E.sceneOf(live.plan); if ((live.scene && live.scene.key) !== sk) { live.scene = E.sceneStart(live.plan); out.sceneChange = true; } }
  if (a.special) live.specialUsed = true;
  live.heat = Math.max(0, live.heat - 4);
  const times = live.used[actId] || 0; live.used[actId] = times + 1;
  const repeat = Math.max(0.35, 1 - 0.3 * times);
  const variety = live.lastCat && live.lastCat !== a.cat ? 1.06 : 1; live.lastCat = a.cat;
  const catB = th.cats.includes(a.cat) ? 1.25 : 1;
  const stat = ids.reduce((x, id) => x + s.girls[id].stats[a.stat], 0) / ids.length + (duo ? 0.5 : 0);
  const statF = 0.55 + 0.45 * stat / 10;
  let like = 0; for (const k in live.mix) like += live.mix[k] * ((a.like && a.like[k]) || 1);
  const mood = ids.reduce((x, id) => x + s.girls[id].mood, 0) / ids.length;
  const moodF = 0.7 + 0.6 * mood / 100;
  const energy = Math.min(...ids.map(id => s.girls[id].energy));
  const enF = energy < a.en * (duo ? 0.65 : 1) ? 0.55 : 1;
  const comfort = Math.min(...ids.map(id => D.GIRLS[id].comfort)) + s.level * 7;
  const overC = live.heat + a.heat > comfort;
  const comfortF = overC ? 0.88 : 1;
  let buff = 1; for (const b of live.buffs) if (b.eng) buff *= 1 + b.eng;
  buff *= 1 + E.tierBonus(s, live.plan);
  let pow = a.pow; if (live.perform) { pow *= 1.6; live.perform = false; out.perform = true; }
  if (a.cat === 'challenge' && s.next.rival && live.plan.theme === 'competition') pow *= 1.4;
  if (a.special && (live.plan.promos || []).includes('event')) pow *= 1.5;
  const light = E.upBonus(s, 'light'), audio = E.upBonus(s, 'audio');
  let e = live.fit.total * pow * statF * like * catB * repeat * variety * moodF * enF * comfortF * buff * (1 + light + audio) * (0.9 + 0.2 * R());
  e = e / 1.5; e = 1.7 * Math.tanh(e / 1.7); e = clamp(e, 0.05, 1.7);
  // viewers
  const camR = E.upBonus(s, 'cam') + (s.next.nextRet || 0);
  const v0 = live.viewers;
  let v = v0 * (0.88 + 0.09 * e + camR * 0.15);
  if (live.seg === 1 && s.next.nextViewers) v += live.reach * 0.25;
  v = clamp(v, 3, live.reach * 1.4);
  live.viewers = Math.round(v); live.peak = Math.max(live.peak, live.viewers);
  // revenue  = views x engagement x spending
  let spend = 0; for (const k in live.mix) spend += live.mix[k] * D.SEGMENTS[k].spend;
  const lvMult = E.lvl(s).mult * D.LOCATIONS[s.loc].mult;
  const heatF = 1 + Math.min(live.heat, 100) / 250;
  let revMult = 1; if (live.premium) { revMult = 2; live.premium = false; out.premium = true; }
  const lurk = 1 / Math.pow(1 + live.viewers / 1000, 0.45);
  const twin = E.twinOf(live.plan); const twM = twin ? D.TWIN.spend : 1;
  const amt = live.viewers * e * E.SPEND_K * lurk * spend * lvMult * heatF * revMult * twM;
  if (twin) { live.twinGain = (live.twinGain || 0) + amt * (1 - 1 / (1 + D.TWIN.pct / 100)); live.twinSegs = (live.twinSegs || 0) + 1; live.twinStyle = twin; }
  out.rev = addRev(live, a.cat, amt, s); out.amt = amt; out.e = e;
  // heat
  live.heat = clamp(live.heat + a.heat + D.ATMOS[live.plan.atm].heat * 0.35, 0, 100);
  // costs to girls
  for (const id of ids) {
    const g = s.girls[id];
    g.energy = clamp(g.energy - a.en * (duo ? 0.75 : 1), 0, 100);
    g.mood = clamp(g.mood + (e > 1 ? 1.5 : e < 0.55 ? -2.5 : 0) - (overC ? 3 : 0), 0, 100);
    g.xp[a.stat] += 1;
    if (g.xp[a.stat] >= 5 + g.stats[a.stat] && g.stats[a.stat] < 10) { g.xp[a.stat] = 0; g.stats[a.stat]++; out.statUp = (out.statUp || []).concat([[id, a.stat, g.stats[a.stat]]]); }
  }
  const sat = 1 / Math.pow(1 + E.F(s) / 2000, 0.65);
  live.newF += live.viewers * Math.min(e, 1.25) * E.FOLLOW_K * sat * (s.hires.editor ? 1.15 : 1);
  if (e < 0.5) live.newF -= live.viewers * 0.03;
  // donation goal
  live.goalFill += out.rev.don ? out.rev.don + (out.rev.tips || 0) * 0.3 : (out.rev.tips || 0) * 0.35;
  while (live.goalFill >= E.goalAmt(s, live.goalIdx)) {
    live.goalFill -= E.goalAmt(s, live.goalIdx);
    const g = E.goalInfo(live.goalIdx); out.goals.push({ idx: live.goalIdx, fx: g.fx, name: g.name, amt: E.goalAmt(s, live.goalIdx) });
    live.goalHits.push(g.fx); E.applyGoal(s, live, g.fx, out);
    live.goalIdx++;
  }
  // strike risk
  if (live.heat > 75) {
    const p = (live.heat - 75) / 110 * (s.hires.mods ? 0.3 : 1);
    if (R() < p) { live.strike = true; live.over = true; s.rep = clamp(s.rep - 10, 0, 100); s.strikes++; out.strike = true; }
  }
  live.buffs = live.buffs.map(b => Object.assign({}, b, { segs: b.segs - 1 })).filter(b => b.segs > 0);
  live.seg++;
  live.series.push(live.viewers); live.eSeries.push(e);
  live.moments.push({ seg: live.seg, id: a.id, act: a.name, e, amt });
  out.chat = E.chatFor(s, live, a, e, out);
  if (live.seg >= live.segs) live.over = true;
  out.viewDelta = live.viewers - v0;
  return out;
};
// ---------- interactive show (v13) ----------
// A solo stream in an outfit that has a scene graph becomes an Interactive Show: each choice is one segment,
// scored by the same maths as a normal action, plus a small bonus when the player goes with chat's vote.
E.sceneOf = function (plan) {
  if (!D.SCENES || E.isDuo(plan.lineup)) return null;
  const ids = E.streamers(plan); if (ids.length !== 1) return null;
  const o = plan.cur ? plan.cur[ids[0]] : plan.outfits && plan.outfits[ids[0]];
  return D.SCENES[o] && D.SCENES[o].girl === ids[0] ? o : null;
};
E.sceneStart = function (plan) { const k = E.sceneOf(plan); return k ? { key: k, node: D.SCENES[k].start, path: [D.SCENES[k].start], votesSeg: -1, votes: null } : null; };
E.sceneOptions = function (s, live) {
  const sc = live && live.scene; if (!sc) return [];
  const SC = D.SCENES[sc.key];
  const edges = Object.keys(SC.edges).filter(e => SC.edges[e].from === sc.node).map(e => SC.edges[e]);
  if (sc.votesSeg !== live.seg || !sc.votes) { // chat votes for this segment: audience taste x a little noise, fixed until a choice is made
    const raw = edges.map(x => { let l = 0; for (const k in live.mix) l += live.mix[k] * ((x.like && x.like[k]) || 1); const rep = live.used['ia_' + sc.key + '_' + x.id] || 0; return Math.max(0.05, l * x.pow * Math.pow(0.7, rep) * (0.8 + 0.4 * R())); });
    const tot = raw.reduce((a, b) => a + b, 0) || 1;
    let pcts = raw.map(r => Math.round(r / tot * 100)); pcts[pcts.indexOf(Math.max(...pcts))] += 100 - pcts.reduce((a, b) => a + b, 0);
    sc.votes = {}; edges.forEach((x, i) => sc.votes[x.id] = pcts[i]); sc.votesSeg = live.seg;
  }
  const top = edges.reduce((b, x) => (!b || sc.votes[x.id] > sc.votes[b.id]) ? x : b, null);
  const ids = E.streamers(live.plan); const minE = Math.min(...ids.map(id => s.girls[id].energy));
  return edges.map(x => ({ id: x.id, label: x.label, to: x.to, cat: x.cat, en: x.en, heat: x.heat, stat: x.stat, vid: x.vid, poster: x.poster,
    vote: sc.votes[x.id], chatPick: x === top, tired: minE < x.en, used: live.used['ia_' + sc.key + '_' + x.id] || 0 }));
};
E.doSceneChoice = function (s, live, edgeId) {
  const sc = live && live.scene; if (!sc || live.over) return null;
  const X = D.SCENES[sc.key].edges[edgeId]; if (!X || X.from !== sc.node) return null;
  const opts = E.sceneOptions(s, live); const pick = opts.find(o => o.id === edgeId);
  if (pick && pick.chatPick) live.buffs.push({ eng: 0.08, segs: 1 });
  const out = E.doAction(s, live, 'ia_' + sc.key + '_' + edgeId);
  if (!out) return null;
  out.scene = { edge: edgeId, from: X.from, to: X.to, chatPick: !!(pick && pick.chatPick), vid: X.vid, poster: X.poster };
  sc.node = X.to; sc.path.push(X.to); sc.votes = null;
  return out;
};
E.applyGoal = function (s, live, fx, out) {
  const lvMult = E.lvl(s).mult;
  if (fx === 'song') { live.buffs.push({ eng: 0.10, segs: 2 }); out.song = pick(D.SONGS); }
  if (fx === 'accessory') { live.buffs.push({ eng: 0.08, segs: 99 }); live.accessory = pick(D.ACCESSORIES); out.accessory = live.accessory; }
  if (fx === 'perform') { live.perform = true; }
  if (fx === 'event') { const b = live.viewers * 1.4 * 0.55 * lvMult; live.rev.ev += b; live.heat = clamp(live.heat + 8, 0, 100); out.eventBonus = b; }
  if (fx === 'premium') { live.premium = true; live.segs += 1; }
};

const fmtMoney = n => '$' + (n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e4 ? (n / 1e3).toFixed(1) + 'K' : Math.round(n).toLocaleString('en-US'));
E.fmtMoney = fmtMoney;
E.fmtNum = n => n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e4 ? (n / 1e3).toFixed(1) + 'K' : Math.round(n).toLocaleString('en-US');
E.chatFor = function (s, live, a, e, out) {
  const lines = []; const n = 2 + Math.min(3, Math.floor(e * 2));
  const pool = e < 0.5 ? D.CHAT.bad.concat(D.CHAT.generic) : D.CHAT[a.cat].concat(D.CHAT[a.cat], D.CHAT.generic);
  for (let i = 0; i < n; i++) lines.push({ u: pick(D.CHAT_NAMES), t: pick(pool) });
  if (R() < 0.15 && !s.hires.mods) lines.push({ u: pick(D.CHAT_NAMES), t: pick(D.CHAT.troll), troll: true });
  const don = (out.rev.don || 0) + (out.rev.tips || 0);
  if (don > 1) { const k = Math.max(1, Math.min(3, Math.round(e * 1.5))); for (let i = 0; i < k; i++) lines.push({ u: pick(D.CHAT_NAMES), t: pick(['for the queen 👑', 'take my money', 'worth it', 'GG', 'more of THAT', 'tip for the vibes', 'love you two', '💸💸']), amt: Math.max(1, Math.round(don / k * (0.6 + 0.8 * R()))), don: true }); }
  if (out.rev.subs > 0.5 && R() < 0.7) lines.push({ u: pick(D.CHAT_NAMES), t: 'just subscribed! ⭐', sub: true });
  if (out.rev.mem > 0.5 && R() < 0.6) lines.push({ u: pick(D.CHAT_NAMES), t: 'joined the VIP Lounge 💎', sub: true });
  return lines;
};

E.endStream = function (s, live) {
  const plan = live.plan; const ids = E.streamers(plan); const th = D.THEMES[plan.theme];
  // sponsorships
  let spon = 0;
  if (s.level >= 2) spon += E.F(s) * 0.004 * (s.rep / 50) * E.lvl(s).mult;
  if (s.contract && s.contract.theme === plan.theme) { spon += s.contract.pay; s.contract.done++; }
  live.rev.spon += spon;
  const total = Object.values(live.rev).reduce((a, b) => a + b, 0);
  s.cash += total; s.earned += total; s.best = Math.max(s.best, total); s.streams++;
  // followers
  let newF = Math.round(live.newF);
  const avgE = live.eSeries.reduce((a, b) => a + b, 0) / Math.max(1, live.eSeries.length);
  if (live.strike) newF = Math.round(newF * 0.6);
  const before = ids.map(id => s.girls[id].f);
  if (ids.length === 1) s.girls[ids[0]].f = Math.max(20, s.girls[ids[0]].f + newF);
  else { const tf = before[0] + before[1]; ids.forEach((id, i) => { s.girls[id].f = Math.max(20, s.girls[id].f + Math.round(newF * (0.3 + 0.4 * before[i] / tf))); }); newF = Math.round(newF * 1.0); s.chem = clamp(s.chem + 4, 0, 100); }
  // audience demographics drift toward what you stream
  for (const id of ids) { const m = s.girls[id].mix; for (const k in m) m[k] = 0.85 * m[k] + 0.15 * (live.mix[k] || 0); }
  // stream score
  const retention = live.viewers / Math.max(1, live.series[0]);
  const score = clamp(Math.round((avgE * 5 + Math.min(retention, 1.4) * 2.5 + (live.strike ? -2 : 0) + (live.goalHits.length * 0.2)) * 10) / 10, 1, 10);
  for (const id of ids) { const g = s.girls[id]; g.mood = clamp(g.mood + (score - 5.5) * 3, 0, 100); }
  if (score >= 7) s.rep = clamp(s.rep + 1.5, 0, 100); else if (score < 4) s.rep = clamp(s.rep - 2, 0, 100);
  for (const m of live.moments) { const a = E.actOf(m); if (a && a.rep) s.rep = clamp(s.rep + a.rep, 0, 100); }
  // insights (Game-Dev-Tycoon style discovery)
  const ins = s.insights || (s.insights = {}); const put = (k, v) => { ins[k] = Math.max(ins[k] || 0, v); };
  live.fit.parts.forEach((p, i) => {
    const id = ids[i];
    put(id + '|theme|' + plan.theme, p.aff * (0.6 + 0.4 * p.stat));
    for (const t of D.OUTFITS[plan.outfits[id]].tags) put(id + '|tag|' + t, D.GIRLS[id].aff['t_' + t] || 1);
  });
  put('combo|' + plan.theme + '|atm|' + plan.atm, live.fit.atm);
  put('combo|' + plan.theme + '|frame|' + plan.frame, live.fit.frame);
  for (const id of ids) for (const t of D.OUTFITS[plan.outfits[id]].tags) put('combo|' + plan.theme + '|tag|' + t, E.fitFor(s, plan, id).outfit);
  const catE = {}; for (const m of live.moments) { const a = E.actOf(m); if (!a) continue; (catE[a.cat] = catE[a.cat] || []).push(m.e); }
  const segLikes = {};
  for (const id of ids) for (const c in catE) put(id + '|cat|' + c, catE[c].reduce((a, b) => a + b, 0) / catE[c].length);
  // chosen best/worst
  const sorted = live.moments.slice().sort((a, b) => b.amt - a.amt);
  const rep = {
    day: s.day, theme: plan.theme, lineup: plan.lineup, total, rev: Object.assign({}, live.rev), cost: live.cost, net: total - live.cost,
    peak: live.peak, start: live.series[0], end: live.viewers, series: live.series.slice(), eSeries: live.eSeries.slice(), newF, avgE, retention, score,
    fit: live.fit, mix: live.mix, best: sorted[0], worst: sorted[sorted.length - 1], goals: live.goalHits.length, strike: live.strike, heat: live.heat,
    trending: s.trends.includes(plan.theme), outfits: Object.assign({}, plan.cur), atm: plan.atm, frame: plan.frame, tips: []
  };
  if (live.twinSegs > 0) {
    const st = E.twinOf(plan) || live.twinStyle;
    rep.twin = { style: st, name: D.STYLES[st].name, segs: live.twinSegs, of: live.segs, gain: Math.max(0, live.twinGain || 0), viewers: D.TWIN.viewers, spend: D.TWIN.spend, pct: D.TWIN.pct };
    s.twins = s.twins || {}; s.twins[st] = (s.twins[st] || 0) + 1; put('twin|' + st, 1);
  } else if (E.isDuo(plan.lineup) && E.twinOptions(s, plan.lineup).length) rep.twinHint = true;
  // v10: Star XP for each girl on stream; report any spicier clips this unlocked
  rep.unlocks = [];
  for (const id of ids) {
    const l0 = E.starLevel(s, id); s.girls[id].sxp = (s.girls[id].sxp || 0) + E.streamXP(score); const l1 = E.starLevel(s, id);
    if (l1 > l0) { const clips = []; for (const oid in D.OUTFITS) if (D.OUTFITS[oid].girl === id) for (const c of E.clipsOf(oid)) if (c.lvl > l0 && c.lvl <= l1) clips.push({ outfit: oid, tier: c.tier, owned: s.owned.includes(oid) });
      rep.unlocks.push({ girl: id, lvl: l1, clips }); }
  }
  rep.tips = E.tipsFor(s, rep, plan);
  s.history.push({ day: s.day, theme: plan.theme, lineup: plan.lineup, total: Math.round(total), net: Math.round(total - live.cost), peak: live.peak, newF, score });
  if (s.history.length > 60) s.history.shift();
  s.next = {};
  s.streamedToday = ids;
  rep.milestones = E.checkMilestones(s);
  if (s.contract && s.contract.done >= s.contract.need && !s.contract.paid) { s.contract.paid = true; s.cash += s.contract.bonus; rep.contractBonus = s.contract.bonus; }
  return rep;
};
E.tipsFor = function (s, rep, plan) {
  const t = []; const f = rep.fit;
  if (f.outfit < 0.6) t.push('Outfit didn\'t match the ' + D.THEMES[plan.theme].name + ' theme.');
  if (f.atm < 0.6) t.push('Chat felt the lighting mood was off for this theme.');
  if (f.frame < 0.6) t.push('Camera framing didn\'t suit this kind of stream.');
  if (f.aff >= 1.2) t.push('Chemistry! This theme really suits ' + E.streamers(plan).map(i => D.GIRLS[i].name).join(' & ') + '.');
  if (f.aff <= 0.9) t.push(E.streamers(plan).map(i => D.GIRLS[i].name).join(' & ') + ' looked out of her element here.');
  if (rep.retention < 0.8) t.push('Viewers drifted away — try bigger actions or vary categories.');
  if (rep.trending) t.push('Trending theme boosted your reach +30%.');
  if (rep.strike) t.push('Platform strike! Heat ran too high. A Mod Team lowers the risk.');
  return t.slice(0, 4);
};
E.checkMilestones = function (s) {
  const got = []; const ctx = { F: E.F(s), best: s.best, chem: s.chem, earned: s.earned };
  for (const m of D.MILESTONES) if (!s.milestones[m.id] && m.test(ctx)) { s.milestones[m.id] = s.day; s.cash += m.cash; got.push(m); }
  return got;
};
E.levelReqs = function (s, n) {
  const L = D.LEVELS[n - 1]; if (!L || !L.req) return [];
  const r = L.req, out = [];
  if (r.followers) out.push({ t: E.fmtNum(r.followers) + ' total followers', ok: E.F(s) >= r.followers, cur: E.fmtNum(E.F(s)) });
  if (r.earned) out.push({ t: fmtMoney(r.earned) + ' lifetime earnings', ok: s.earned >= r.earned, cur: fmtMoney(s.earned) });
  if (r.studio) out.push({ t: 'Studio score ' + r.studio, ok: E.studioScore(s) >= r.studio, cur: E.studioScore(s) });
  if (r.loc) out.push({ t: 'Move to ' + D.LOCATIONS[r.loc].name, ok: s.loc >= r.loc, cur: D.LOCATIONS[s.loc].name });
  if (r.rep) out.push({ t: 'Reputation ' + r.rep, ok: s.rep >= r.rep, cur: Math.round(s.rep) });
  return out;
};
E.tryLevelUp = function (s) {
  if (s.level >= D.LEVELS.length) return null;
  const reqs = E.levelReqs(s, s.level + 1);
  if (reqs.length && reqs.every(r => r.ok)) { s.level++;
    const nj = GIRL_IDS.filter(id => E.joinLvl(id) === s.level); // v13: Skye moves in at Level 2
    if (nj.length) s.joined = (Array.isArray(s.joined) ? s.joined : []).concat(nj.filter(x => !(s.joined || []).includes(x)));
    return D.LEVELS[s.level - 1]; }
  return null;
};

// ---------- day cycle ----------
E.nextDay = function (s, opts) {
  opts = opts || {};
  const rep = { bills: [], income: [], news: [], event: null };
  const streamed = s.streamedToday || [];
  for (const id of E.roster(s)) {
    const g = s.girls[id];
    let gain = streamed.includes(id) ? 36 : 55;
    if (opts.restDay) gain = 75;
    const idle = !streamed.includes(id) && !opts.restDay ? (opts.idle || 'rest') : null;
    if (idle === 'rest') gain += 30;
    if (idle === 'train') { const k = Object.keys(g.stats).sort((a, b) => g.stats[a] - g.stats[b])[0]; g.xp[k] += 3; if (g.xp[k] >= 5 + g.stats[k] && g.stats[k] < 10) { g.xp[k] = 0; g.stats[k]++; rep.news.push(D.GIRLS[id].name + '\'s ' + D.STATS[k] + ' rose to ' + g.stats[k] + '!'); } }
    if (idle === 'teaser') { const d = Math.round(g.f * 0.03 + 5); g.f += d; rep.news.push(D.GIRLS[id].name + '\'s teasers gained +' + d + ' followers.'); }
    if (idle === 'social') { g.mood = clamp(g.mood + 10, 0, 100); const d = Math.round(g.f * 0.01 + 3); g.f += d; }
    g.energy = clamp(g.energy + gain, 0, 100);
    g.mood = clamp(g.mood + (62 - g.mood) * 0.25 + (opts.restDay ? 10 : 0), 0, 100);
  }
  if (opts.restDay) s.chem = clamp(s.chem + 3, 0, 100);
  s.streamedToday = [];
  s.day++;
  // wages
  let wages = 0; for (const h in s.hires) wages += D.HIRES[h].wage; if (wages) { s.cash -= wages; rep.bills.push(['Staff wages', wages]); }
  if ((s.day - 1) % 7 === 0) { const rent = D.LOCATIONS[s.loc].rent; s.cash -= rent; rep.bills.push(['Weekly rent — ' + D.LOCATIONS[s.loc].name, rent]); }
  // passive income
  const F = E.F(s);
  if (s.hires.editor) { for (const id of E.roster(s)) s.girls[id].f += Math.round(s.girls[id].f * 0.02); rep.income.push(['Editor clips', '+2% followers']); }
  if (s.hires.manager) { const v = Math.round(F * 0.012 * (s.rep / 50) * E.lvl(s).mult); s.cash += v; s.earned += v; rep.income.push(['Sponsor deals (manager)', v]); }
  if (s.hires.merch) { const v = Math.round(F * 0.02 * E.lvl(s).mult); s.cash += v; s.earned += v; rep.income.push(['Merch sales', v]); }
  if (s.hires.agency) { const recent = s.history.slice(-5); const avg = recent.length ? recent.reduce((a, b) => a + b.total, 0) / recent.length : 0; const v = Math.round(avg * 0.12); s.cash += v; s.earned += v; rep.income.push(['Agency cut', v]); }
  if (s.contract) { s.contract.days--; if (s.contract.days <= 0) { rep.news.push(s.contract.brand + ' contract ended (' + s.contract.done + '/' + s.contract.need + ' streams).'); s.contract = null; } }
  if (s.holiday > 0) s.holiday--;
  if (s.day >= s.trendUntil) { E.retrend(s); rep.news.push('New trends: ' + s.trends.map(t => D.THEMES[t].name).join(' & ')); }
  E.newRequest(s);
  // random event
  if (s.day > 2 && R() < 0.42) {
    const pool = D.EVENTS.filter(e => e.minL <= s.level && !(e.id === 'troll' && s.hires.mods) && !(e.id === 'sponsor' && s.contract));
    let tot = pool.reduce((a, e) => a + e.w, 0), r = R() * tot, ev = pool[0];
    for (const e of pool) { r -= e.w; if (r <= 0) { ev = e; break; } }
    s.pendingEvent = E.buildEvent(s, ev); rep.event = s.pendingEvent;
  }
  const lv = E.tryLevelUp(s); if (lv) rep.levelUp = lv;
  rep.milestones = E.checkMilestones(s);
  return rep;
};
E.buildEvent = function (s, ev) {
  const e = { id: ev.id, title: ev.title, text: ev.text, choices: ev.choices ? ev.choices.map(c => Object.assign({}, c, { cost: c.cost ? Math.round(c.cost * Math.pow(D.PROMO_SCALE[s.level - 1], 0.7)) : 0 })) : null, fx: ev.fx || null };
  if (ev.id === 'tired') e.girl = pick(E.roster(s)), e.text = D.GIRLS[e.girl].name + ' is exhausted after too many late nights.';
  if (ev.sponsor) {
    const sp = pick(D.SPONSORS.filter(x => D.THEMES[x.theme].lvl <= s.level)); const pay = Math.round((60 + E.F(s) * 0.03) * E.lvl(s).mult * (s.hires.manager ? 1.5 : 1) * (s.rep / 50));
    e.text = sp.brand + ' will pay ' + fmtMoney(pay) + ' per ' + D.THEMES[sp.theme].name + ' stream for 5 days, plus a ' + fmtMoney(pay * 2) + ' bonus for 3 of them.';
    e.choices = [{ t: 'Sign the deal', fx: { contract: { brand: sp.brand, theme: sp.theme, pay, bonus: pay * 2, days: 5, need: 3, done: 0 } } }, { t: 'Pass', fx: {} }];
  }
  return e;
};
E.resolveEvent = function (s, idx) {
  const e = s.pendingEvent; if (!e) return null;
  let fx = e.fx || {}, cost = 0;
  if (e.choices) { const c = e.choices[idx || 0]; fx = c.fx || {}; cost = c.cost || 0; }
  s.cash -= cost;
  const msg = [];
  const both = E.roster(s);
  if (fx.mood) both.forEach(id => s.girls[id].mood = clamp(s.girls[id].mood + fx.mood, 0, 100));
  if (fx.moodNova) s.girls.nova.mood = clamp(s.girls.nova.mood + fx.moodNova, 0, 100);
  if (fx.moodIvy) s.girls.ivy.mood = clamp(s.girls.ivy.mood + fx.moodIvy, 0, 100);
  if (fx.energy) both.forEach(id => s.girls[id].energy = clamp(s.girls[id].energy + fx.energy, 0, 100));
  if (fx.chem) s.chem = clamp(s.chem + fx.chem, 0, 100);
  if (fx.rep) s.rep = clamp(s.rep + fx.rep, 0, 100);
  if (fx.viral) both.forEach(id => { const d = Math.round(s.girls[id].f * fx.viral + 10); s.girls[id].f += d; });
  if (fx.tired && e.girl) s.girls[e.girl].energy = clamp(s.girls[e.girl].energy - fx.tired, 0, 100);
  if (fx.tax) { const t = Math.round(Math.max(0, s.cash) * fx.tax); s.cash -= t; msg.push('Paid ' + fmtMoney(t)); }
  if (fx.retrend) E.retrend(s);
  if (fx.holiday) s.holiday = fx.holiday;
  if (fx.contract) s.contract = Object.assign({}, fx.contract);
  for (const k of ['nextViewers', 'nextWhale', 'freeCollab', 'nextHeat', 'nextRet', 'rival']) if (fx[k]) s.next[k] = fx[k];
  s.pendingEvent = null;
  return msg;
};

// ---------- shop ----------
E.buyUpgrade = function (s, key) {
  const U = D.UPGRADES[key]; const t = s.studio[key] + 1;
  if (t > E.upgradeCap(s, key)) return 'Your space can\'t fit that — move to a bigger studio.';
  const cost = U.tiers[t][1]; if (s.cash < cost) return 'Not enough cash.';
  s.cash -= cost; s.studio[key] = t; return null;
};
E.buyOutfit = function (s, id) {
  const o = D.OUTFITS[id]; if (s.owned.includes(id)) return 'Owned'; if (o.lvl > s.level) return 'Locked';
  if (s.cash < o.cost) return 'Not enough cash.'; s.cash -= o.cost; s.owned.push(id); return null;
};
E.buyHire = function (s, id) {
  const h = D.HIRES[id]; if (s.hires[id]) return 'Hired'; if (h.lvl > s.level) return 'Locked'; if (s.cash < h.cost) return 'Not enough cash.';
  s.cash -= h.cost; s.hires[id] = s.day; return null;
};
E.buyLocation = function (s, i) {
  const L = D.LOCATIONS[i]; if (i !== s.loc + 1) return 'Locked'; if (L.lvl && s.level < L.lvl) return 'Reach ' + D.LEVELS[L.lvl - 1].name + ' first.'; if (s.cash < L.cost) return 'Not enough cash.';
  s.cash -= L.cost; s.loc = i; if (L.final) s.won = true; return null;
};
E.classCost = (s, gid, k) => Math.round(90 * Math.pow(s.girls[gid].stats[k], 1.7));
E.buyClass = function (s, gid, k) {
  const g = s.girls[gid]; if (g.stats[k] >= 10) return 'Maxed'; const c = E.classCost(s, gid, k); if (s.cash < c) return 'Not enough cash.';
  if (g.energy < 20) return 'Too tired.'; s.cash -= c; g.stats[k]++; g.xp[k] = 0; g.energy -= 20; return null;
};
E.netWorth = s => s.cash + D.LOCATIONS.slice(0, s.loc + 1).reduce((a, l) => a + l.cost * 0.6, 0);

root.AG = E;
if (typeof module !== 'undefined') module.exports = E;
})(typeof window !== 'undefined' ? window : globalThis);
