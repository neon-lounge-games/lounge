/* Afterglow Live — game data (catalogs + balance tables). Pure data, no DOM. */
(function (root) {
const D = {};

D.SEGMENTS = {
  gamers:    { name: 'Gamers',      spend: 0.35, icon: '🎮' },
  hype:      { name: 'Hype Crowd',  spend: 0.50, icon: '🔥' },
  romantics: { name: 'Romantics',   spend: 0.62, icon: '💘' },
  cosplay:   { name: 'Cosplay Fans',spend: 0.50, icon: '🧝' },
  whales:    { name: 'Whales',      spend: 1.40, icon: '🐳' }
};

D.STATS = { cha: 'Charisma', gam: 'Gaming', dan: 'Dance', all: 'Allure', wit: 'Wit' };

D.GIRLS = {
  nova: {
    name: 'Nova', handle: 'NovaByte', age: 24, color: '#ff3fa4',
    blurb: 'Bold gamer brat with a wicked smirk. Competitive, loud, fearless — and dangerously soft after midnight.',
    traits: ['Competitive', 'Night Owl', 'Hot-headed'],
    stats: { cha: 6, gam: 8, dan: 4, all: 6, wit: 7 },
    comfort: 60, followers: 230,
    mix: { gamers: .45, hype: .35, romantics: .08, cosplay: .10, whales: .02 },
    // hidden chemistry with themes / outfit tags (discovered through play)
    aff: { gaming: 1.30, competition: 1.35, cosplay: 1.25, workout: 1.20, date: 0.88, cozy: 1.18, dance: 0.92, club: 1.10, qa: 1.05, holiday: 0.95, gala: 1.10, boudoir: 1.15, request: 1.0,
           t_sporty: 1.10, t_cosplay: 1.12, t_night: 1.10, t_glam: 0.95, t_club: 1.05, t_festive: 0.95, t_lingerie: 1.12 }
  },
  ivy: {
    name: 'Ivy', handle: 'IvyVelvet', age: 26, color: '#2fd68a',
    blurb: 'Sultry slow-burn bombshell. A dancer with a velvet voice who makes every viewer feel like her date.',
    traits: ['Romantic', 'Perfectionist', 'Introvert'],
    stats: { cha: 8, gam: 3, dan: 8, all: 9, wit: 5 },
    comfort: 70, followers: 190,
    mix: { gamers: .08, hype: .22, romantics: .45, cosplay: .10, whales: .15 },
    aff: { gaming: 0.75, competition: 0.85, cosplay: 1.10, workout: 1.05, date: 1.35, cozy: 1.30, dance: 1.25, club: 1.15, qa: 0.95, holiday: 1.20, gala: 1.25, boudoir: 1.35, request: 1.0,
           t_sporty: 0.95, t_cosplay: 1.05, t_night: 1.15, t_glam: 1.15, t_club: 1.10, t_festive: 1.15, t_lingerie: 1.25 }
  },
  // v9: Mika joins the roster (solo streams; no Twin Fit loops yet). Her starter look is mika_cozy.
  mika: {
    name: 'Mika', handle: 'MikaMoon', age: 26, color: '#b58cff', base: 'mika_cozy',
    blurb: 'Silver-haired cosplay shapeshifter with a mischievous grin. Sweet one minute, wicked the next, and a brand-new character every stream.',
    traits: ['Theatrical', 'Mischievous', 'Shapeshifter'],
    stats: { cha: 7, gam: 5, dan: 5, all: 8, wit: 8 },
    comfort: 55, followers: 150,
    mix: { gamers: .15, hype: .20, romantics: .15, cosplay: .40, whales: .10 },
    aff: { gaming: 1.00, competition: 1.05, cosplay: 1.40, workout: 0.85, date: 1.05, cozy: 1.15, dance: 1.00, club: 1.00, qa: 1.10, holiday: 1.05, gala: 1.00, boudoir: 1.10, request: 1.0,
           t_sporty: 0.90, t_cosplay: 1.30, t_night: 1.10, t_glam: 1.05, t_club: 1.00, t_festive: 1.05, t_lingerie: 1.00 }
  },
  // v13: Skye (@SkyeRush) joins the house at career Level 2 (joinLvl). Twin Fit partner: Nova.
  skye: {
    name: 'Skye', handle: 'SkyeRush', age: 25, color: '#38c6ff', base: 'skye_base', joinLvl: 2,
    blurb: 'Sun-kissed fitness and dance bombshell. Loud, cocky and flirty: she dares chat to keep up, then rewards them with a hair flip and a wink.',
    traits: ['Hype Queen', 'Competitive', 'Flirty'],
    stats: { cha: 7, gam: 4, dan: 9, all: 8, wit: 6 },
    comfort: 65, followers: 210,
    mix: { gamers: .10, hype: .45, romantics: .20, cosplay: .05, whales: .20 },
    aff: { gaming: 0.85, competition: 1.25, cosplay: 0.95, workout: 1.40, date: 1.05, cozy: 1.00, dance: 1.40, club: 1.25, qa: 1.00, holiday: 1.05, gala: 1.10, boudoir: 1.10, request: 1.0,
           t_sporty: 1.35, t_cosplay: 0.95, t_night: 1.00, t_glam: 1.10, t_club: 1.20, t_festive: 1.05, t_lingerie: 1.10 }
  }
};
// Duo streams: the original pair (lineup 'duo' = Nova + Ivy, kept for old saves) and, from v13, Nova + Skye ('duo_skye').
D.DUO_PAIR = ['nova', 'ivy'];
D.DUO_LINEUPS = { duo: ['nova', 'ivy'], duo_skye: ['nova', 'skye'] };

// Wardrobe: art, tags, price, career level needed
D.OUTFITS = {
  nova_base:   { girl: 'nova', style: 'cozy', name: 'Crop Top & Hoodie',     tags: ['casual', 'cozy'],             cost: 0,     lvl: 1 },
  nova_workout:{ girl: 'nova', style: 'workout', name: 'Hot-Pink Sport Set',    tags: ['sporty'],                     cost: 250,   lvl: 1 },
  nova_shirt:  { girl: 'nova', style: 'shirt', name: 'Slipping Boyfriend Shirt', tags: ['cozy', 'casual', 'night'],    cost: 450,   lvl: 2 },
  nova_date:   { girl: 'nova', style: 'date', name: 'Plunging Satin Slip',   tags: ['glam'],                       cost: 1200,  lvl: 2 },
  nova_elf:    { girl: 'nova', style: 'elf', name: 'Naughty-List Elf',      tags: ['cosplay', 'festive'],         cost: 1800,  lvl: 3 },
  nova_night:  { girl: 'nova', style: 'night', name: 'Midnight Satin Set',    tags: ['night', 'cozy', 'lingerie'],  cost: 1500,  lvl: 3 },
  nova_beach:  { girl: 'nova', style: 'beach', name: 'Hot-Pink Halter Bikini',  tags: ['beach', 'swim'],              cost: 3500,  lvl: 3 },
  nova_club:   { girl: 'nova', style: 'club', name: 'Black Vinyl Bustier',   tags: ['club', 'glam'],               cost: 6000,  lvl: 4 },
  nova_boudoir:{ girl: 'nova', style: 'boudoir', name: 'Boudoir Satin Corset',  tags: ['lingerie', 'night', 'glam'],  cost: 9000,  lvl: 4 },
  nova_glam:   { girl: 'nova', style: 'finale', name: 'Leather Corset Finale', tags: ['finale', 'club', 'glam'],     cost: 30000, lvl: 5 },
  ivy_base:    { girl: 'ivy',  style: 'cozy', name: 'Plunging Off-Shoulder Knit', tags: ['casual', 'cozy'],       cost: 0,     lvl: 1 },
  ivy_workout: { girl: 'ivy',  style: 'workout', name: 'Emerald Active Set',    tags: ['sporty'],                     cost: 250,   lvl: 1 },
  ivy_shirt:   { girl: 'ivy',  style: 'shirt', name: 'His Oversized Shirt',   tags: ['cozy', 'night'],              cost: 450,   lvl: 2 },
  ivy_date:    { girl: 'ivy',  style: 'date', name: 'Scarlet Slit Gown',     tags: ['glam'],                       cost: 1500,  lvl: 2 },
  ivy_ribbons: { girl: 'ivy',  style: 'ribbons', name: 'Gift-Wrapped Ribbons',  tags: ['lingerie', 'night', 'festive'], cost: 1800, lvl: 3 }, // v13: now the crimson bow set (key kept for saves)
  ivy_night:   { girl: 'ivy',  style: 'night', name: 'Burgundy Satin Cami',   tags: ['night', 'cozy', 'lingerie'],  cost: 1500,  lvl: 3 },
  ivy_beach:   { girl: 'ivy',  style: 'beach', name: 'Emerald Tie-Side Bikini', tags: ['beach', 'swim'],              cost: 3500,  lvl: 3 },
  ivy_elf:     { girl: 'ivy',  style: 'elf', name: 'Forest Elf Corset',     tags: ['cosplay'],                    cost: 2200,  lvl: 3 },
  ivy_club:    { girl: 'ivy',  style: 'club', name: 'Emerald Sequin Plunge', tags: ['club', 'glam'],               cost: 7000,  lvl: 4 },
  ivy_glam:    { girl: 'ivy',  style: 'finale', name: 'Emerald Corset Gown',   tags: ['finale', 'glam', 'lingerie'], cost: 30000, lvl: 5 },
  mika_cozy:   { girl: 'mika', style: 'cozy', name: 'Off-Duty Sweater',      tags: ['casual', 'cozy'],             cost: 0,     lvl: 1 },
  mika_date:   { girl: 'mika', style: 'date', name: 'Purr-fect Maid',        tags: ['cosplay', 'glam'],            cost: 1200,  lvl: 2 },
  mika_night:  { girl: 'mika', style: 'night', name: "Witch's Cloak",        tags: ['night', 'cosplay', 'glam'],   cost: 1800,  lvl: 3 },
  mika_cosplay:{ girl: 'mika', style: 'cosplay', name: 'Little Demon',       tags: ['cosplay', 'glam'],            cost: 2200,  lvl: 3 },
  mika_idol:   { girl: 'mika', style: 'cosplay', name: 'Magical Idol',       tags: ['cosplay'],                    cost: 1500,  lvl: 2 },
  // v13: Nova's Bubblegum Babydoll (pink night look)
  nova_babydoll:{ girl: 'nova', style: 'babydoll', name: 'Bubblegum Babydoll',  tags: ['lingerie', 'night', 'cozy'],  cost: 2000,  lvl: 3 },
  // v13: ribbon lingerie (style 'ribbons'; no Twin loop)
  ivy_ribbon_babydoll:  { girl: 'ivy',  style: 'ribbons', name: 'Emerald Ribbon Babydoll', tags: ['lingerie', 'night', 'festive'], cost: 2200, lvl: 3 },
  ivy_ribbon_cage:      { girl: 'ivy',  style: 'ribbons', name: 'Golden Ribbon Cage',    tags: ['lingerie', 'night', 'glam'],    cost: 2600, lvl: 4 },
  nova_ribbon_bow:      { girl: 'nova', style: 'ribbons', name: 'Bow-Tied Bandeau',      tags: ['lingerie', 'night', 'festive'], cost: 1800, lvl: 3 },
  nova_ribbon_babydoll: { girl: 'nova', style: 'ribbons', name: 'Violet Ribbon Babydoll', tags: ['lingerie', 'night'],           cost: 2200, lvl: 3 },
  nova_ribbon_cage:     { girl: 'nova', style: 'ribbons', name: 'Hot-Pink Ribbon Cage',  tags: ['lingerie', 'night', 'glam'],    cost: 2600, lvl: 4 },
  // v13: Skye
  skye_base:    { girl: 'skye', style: 'cozy',    name: 'Lime Bra & Slouch Hoodie',  tags: ['casual', 'cozy', 'sporty'],  cost: 0,     lvl: 1 },
  skye_workout: { girl: 'skye', style: 'workout', name: 'Sky-Blue Warm-Up Set',      tags: ['sporty'],                   cost: 250,   lvl: 1 },
  skye_shirt:   { girl: 'skye', style: 'shirt',   name: 'Game-Day #21 Jersey',       tags: ['cozy', 'casual', 'sporty'], cost: 450,   lvl: 2 },
  skye_date:    { girl: 'skye', style: 'date',    name: 'Baby-Blue Bodycon & Blazer',tags: ['glam', 'night'],            cost: 1200,  lvl: 2 },
  skye_night:   { girl: 'skye', style: 'night',   name: 'Baby-Blue Satin Cami',      tags: ['night', 'cozy', 'lingerie'],cost: 1500,  lvl: 3 },
  skye_elf:     { girl: 'skye', style: 'elf',     name: "Santa's Little Helper",     tags: ['festive', 'cosplay'],       cost: 1800,  lvl: 3 },
  skye_cosplay: { girl: 'skye', style: 'cosplay', name: 'Lightning Heroine',         tags: ['cosplay'],                  cost: 2200,  lvl: 3 },
  skye_beach:   { girl: 'skye', style: 'beach',   name: 'Teal Sport Swim & Tee',     tags: ['beach', 'swim', 'sporty'],  cost: 3500,  lvl: 3 },
  skye_club:    { girl: 'skye', style: 'club',    name: 'Blue Sequin Strapless',     tags: ['club', 'glam'],             cost: 6000,  lvl: 4 },
  skye_boudoir: { girl: 'skye', style: 'boudoir', name: 'Powder-Blue Bustier',       tags: ['lingerie', 'night', 'glam'],cost: 9000,  lvl: 4 },
  skye_glam:    { girl: 'skye', style: 'finale',  name: 'Champagne Corset Gown',     tags: ['finale', 'glam'],           cost: 30000, lvl: 5 },
  skye_cheer:   { girl: 'skye', style: 'cheer',   name: 'Varsity Cheer Captain',     tags: ['sporty', 'cosplay', 'casual'], cost: 1500, lvl: 2 },
  skye_tennis:  { girl: 'skye', style: 'tennis',  name: 'Courtside Tennis Ace',      tags: ['sporty', 'casual'],         cost: 1000,  lvl: 2 },
  skye_dance:   { girl: 'skye', style: 'dance',   name: 'Coral Sequin Dance Crew',   tags: ['club', 'glam', 'sporty'],   cost: 2500,  lvl: 2 }
};
for (const k in D.OUTFITS) { D.OUTFITS[k].art = 'art2/' + k + '.jpg'; D.OUTFITS[k].vid = 'vid/' + k + '.mp4'; }
// v4: Nova's elf and cozy solo art was remade; '?v=4' busts stale caches.
['nova_elf', 'nova_base'].forEach(k => { D.OUTFITS[k].art += '?v=4'; D.OUTFITS[k].vid += '?v=4'; });
// nova_shirt restored to the original pull-off loop; '?v=7' drops the remake from phone caches.
D.OUTFITS.nova_shirt.art += '?v=7'; D.OUTFITS.nova_shirt.vid += '?v=7';
// v8: Beach Day looks.
['nova_beach', 'ivy_beach'].forEach(k => { D.OUTFITS[k].art += '?v=8'; D.OUTFITS[k].vid += '?v=8'; });
// v9: Mika's looks.
['mika_cozy', 'mika_date', 'mika_night', 'mika_cosplay'].forEach(k => { D.OUTFITS[k].art += '?v=9'; D.OUTFITS[k].vid += '?v=9'; });
// v12: Mika's Magical Idol (single clip for now).
D.OUTFITS.mika_idol.art += '?v=13'; D.OUTFITS.mika_idol.vid += '?v=13';
// v13: new or replaced clips (Skye, ribbons, Nova's boudoir v9 / night v7 / babydoll).
Object.keys(D.OUTFITS).filter(k => /ribbon|^nova_(boudoir|night|babydoll)$/.test(k)).forEach(k => { D.OUTFITS[k].art += '?v=13'; D.OUTFITS[k].vid += '?v=13'; });
// v13.1: Skye's coats removed (same filenames) - '?v=14' drops the old coat clips from phone caches.
Object.keys(D.OUTFITS).filter(k => /^skye_/.test(k)).forEach(k => { D.OUTFITS[k].art += '?v=14'; D.OUTFITS[k].vid += '?v=14'; });
// v10: clip tiers. Tier 1 is the outfit's existing loop; tiers 2-3 are spicier loops that unlock with HER Star Level
// (D.STAR_LEVELS: Star XP she earns from every stream she's on). Outfits without .clips keep one clip (tier 1).
D.STAR_LEVELS = [0, 50, 130, 250, 420];      // XP for Lv 1..5. XP per stream = 10 + 2 x score (≈ 20-28). v13: was [0,60,160,320,560]; lowered so tiers 3-4 are reachable with a 4-girl roster.
D.TIER_BONUS = { 1: 0, 2: 0.06, 3: 0.12, 4: 0.16 };   // engagement (hype) bonus while that tier plays
D.TIER_V = '?v=13';
D.addClips = (k, lv2, lv3) => { const O = D.OUTFITS[k]; O.clips = [{ tier: 1, vid: O.vid, art: O.art }].concat([[2, lv2], [3, lv3]].map(([t, l]) => ({ tier: t, lvl: l, vid: 'vid/' + k + '_t' + t + '.mp4' + D.TIER_V, art: 'art2/' + k + '_t' + t + '.jpg' + D.TIER_V, tease: 'art2/' + k + '_t' + t + '_tease.jpg' + D.TIER_V }))); };
// Batch 1: Mika's Purr-fect Maid. Batch 2: Nova's and Ivy's starter looks. Batch 3: Mika's other three looks.
D.addClips('mika_date', 3, 4);
D.addClips('nova_base', 3, 4);
D.addClips('ivy_base', 3, 4);
D.addClips('mika_cozy', 3, 4);
D.addClips('mika_night', 3, 4);
D.addClips('mika_cosplay', 3, 4);
// v13: Mika's maid gets a 4th clip (tail twirl) at Star Level 5.
D.OUTFITS.mika_date.clips.push({ tier: 4, lvl: 5, vid: 'vid/mika_date_t4.mp4' + D.TIER_V, art: 'art2/mika_date_t4.jpg' + D.TIER_V, tease: 'art2/mika_date_t4_tease.jpg' + D.TIER_V });

// ---------- v13: Interactive Show (scene graph) ----------
// Nodes are idle loops (palindromes: frame 0 is the exact still the scene starts from, and the loop wraps back to it).
// Edges are ~10 s action clips: frame 0 == the source loop's frame 0, last frame == the target loop's frame 0.
// The player (or chat's vote) picks an edge; the player waits for the loop boundary, plays the edge, then the new loop.
// Branches rejoin at 'fin' (self-edges let the show keep going). Every choice is one stream segment.
D.SCENE_V = '?v=13';
D.SCENES = {
  nova_night: {
    girl: 'nova', name: 'Interactive Show', start: 'hub', loopSec: 8,
    nodes: {
      hub:   { name: 'Silk robe tease' },
      dance: { name: 'Robe dropped, on her knees' },
      robe:  { name: 'Robe off' },
      cups:  { name: 'Hands at her waist' },
      fin:   { name: 'Hands in her hair' }
    },
    edges: {
      hub_dance:   { from: 'hub',   to: 'dance', label: '💃 Hip-roll dance',            cat: 'entertain', pow: 1.15, en: 9, heat: 6,  stat: 'dan', like: { hype: 1.3, romantics: 1.1, whales: 1.1 } },
      hub_robe:    { from: 'hub',   to: 'robe',  label: '🎀 Slip off the robe',         cat: 'provoke',   pow: 1.30, en: 7, heat: 11, stat: 'cha', like: { whales: 1.35, romantics: 1.15 } },
      hub_cups:    { from: 'hub',   to: 'cups',  label: '💗 Trace the cups & squeeze',  cat: 'provoke',   pow: 1.35, en: 7, heat: 12, stat: 'all', like: { whales: 1.4, hype: 1.15 } },
      dance_fin_a: { from: 'dance', to: 'fin',   label: '🌊 Slow body roll',            cat: 'entertain', pow: 1.20, en: 9, heat: 7,  stat: 'dan', like: { hype: 1.25, romantics: 1.15 } },
      dance_fin_b: { from: 'dance', to: 'fin',   label: '💋 Kiss, wink & lip bite',     cat: 'flirt',     pow: 1.30, en: 6, heat: 9,  stat: 'all', like: { romantics: 1.3, whales: 1.3 } },
      robe_fin_a:  { from: 'robe',  to: 'fin',   label: '💃 Hip-roll dance',            cat: 'entertain', pow: 1.20, en: 9, heat: 7,  stat: 'dan', like: { hype: 1.3, romantics: 1.1 } },
      robe_fin_b:  { from: 'robe',  to: 'fin',   label: '💗 Trace the cups & squeeze',  cat: 'provoke',   pow: 1.35, en: 7, heat: 12, stat: 'all', like: { whales: 1.4, hype: 1.15 } },
      cups_fin_a:  { from: 'cups',  to: 'fin',   label: '🎀 Slip off the robe',         cat: 'provoke',   pow: 1.30, en: 7, heat: 11, stat: 'cha', like: { whales: 1.35, romantics: 1.15 } },
      cups_fin_b:  { from: 'cups',  to: 'fin',   label: '😉 Lean in, wink & drop the robe', cat: 'flirt', pow: 1.30, en: 6, heat: 10, stat: 'all', like: { romantics: 1.25, whales: 1.3 } },
      fin_fin_a:   { from: 'fin',   to: 'fin',   label: '🔁 Encore dance',              cat: 'entertain', pow: 1.15, en: 9, heat: 6,  stat: 'dan', like: { hype: 1.3, romantics: 1.1 } },
      fin_fin_b:   { from: 'fin',   to: 'fin',   label: '😘 Blow a kiss to the top fan', cat: 'flirt',    pow: 1.30, en: 6, heat: 9,  stat: 'all', like: { whales: 1.45, romantics: 1.3 } }
    }
  }
};
D.SCENE_ACTS = {};
for (const sk in D.SCENES) {
  const SC = D.SCENES[sk];
  for (const n in SC.nodes) Object.assign(SC.nodes[n], { vid: 'vid/ia/' + sk + '_' + n + '.mp4' + D.SCENE_V, poster: 'art2/ia/' + sk + '_' + n + '.jpg' + D.SCENE_V });
  for (const e in SC.edges) {
    const X = SC.edges[e];
    Object.assign(X, { id: e, scene: sk, vid: 'vid/ia/' + sk + '_' + e + '.mp4' + D.SCENE_V, poster: 'art2/ia/' + sk + '_' + e + '.jpg' + D.SCENE_V });
    // action-shaped record so the stream maths (hype, tips, score, energy, heat) treat a choice like any other action
    D.SCENE_ACTS['ia_' + sk + '_' + e] = { id: 'ia_' + sk + '_' + e, cat: X.cat, name: X.label.replace(/^\S+\s/, ''), lvl: 1, pow: X.pow, en: X.en, heat: X.heat, stat: X.stat, like: X.like, scene: sk, edge: e };
  }
}
// Duo asset URLs carry D.DUO_V so phones drop stale loops after the v6 Twin Fit loop picks.
D.DUO_V = '?v=6';
D.DUO_ART = { base: 'art2/duo.jpg' + D.DUO_V, finale: 'art2/duo_finale.jpg' + D.DUO_V, baseVid: 'vid/duo.mp4' + D.DUO_V, finaleVid: 'vid/duo_finale.mp4' + D.DUO_V };

// Outfit styles (v3). Both girls wearing the same style on a Duo stream = "Twin Fit": one shared video + earnings bonus.
D.STYLES = {
  cozy:    { name: 'Cozy Casual',     icon: '🧸' },
  workout: { name: 'Workout',         icon: '💪' },
  shirt:   { name: 'Oversized Shirt', icon: '👕' },
  date:    { name: 'Date-Night Glam', icon: '🌹' },
  elf:     { name: 'Naughty Elves',   icon: '🎄' },
  night:   { name: 'Midnight Satin',  icon: '🌙' },
  beach:   { name: 'Beach Day',       icon: '🏖️' },
  club:    { name: 'Club Nights',     icon: '🪩' },
  finale:  { name: 'Corset Finale',   icon: '👑' },
  boudoir: { name: 'Boudoir',         icon: '💋' },
  festive: { name: 'Gift-Wrapped',    icon: '🎁' },
  cosplay: { name: 'Cosplay',         icon: '🎭' },
  ribbons: { name: 'Ribbon Lingerie', icon: '🎀' },
  babydoll:{ name: 'Babydoll',        icon: '🩷' },
  cheer:   { name: 'Varsity Cheer',   icon: '📣' },
  tennis:  { name: 'Courtside',       icon: '🎾' },
  dance:   { name: 'Dance Crew',      icon: '💃' }
};
// Shared duo poster + loop for every style BOTH girls own (boudoir and festive have no twin, so they never match).
D.DUO_STYLES = {};
['workout', 'shirt', 'date', 'elf', 'night', 'club'].forEach(k => { D.DUO_STYLES[k] = { img: 'art2/duo_' + k + '.jpg' + D.DUO_V, vid: 'vid/duo_' + k + '.mp4' + D.DUO_V }; });
D.DUO_STYLES.cozy = { img: D.DUO_ART.base, vid: D.DUO_ART.baseVid };
D.DUO_STYLES.finale = { img: D.DUO_ART.finale, vid: D.DUO_ART.finaleVid };
D.DUO_STYLES.beach = { img: 'art2/duo_beach.jpg?v=8', vid: 'vid/duo_beach.mp4?v=8' };
// v13: Twin Fit tables per duo lineup. Nova + Skye: 9 joint loops (the shirt one is a real joint clip).
D.PAIR_STYLES = { duo: D.DUO_STYLES, duo_skye: {} };
['cozy', 'workout', 'shirt', 'date', 'elf', 'night', 'beach', 'club', 'finale'].forEach(k => { D.PAIR_STYLES.duo_skye[k] = { img: 'art2/duo_skye_' + k + '.jpg?v=14', vid: 'vid/duo_skye_' + k + '.mp4?v=14' }; });
// Nova + Ivy Shirt Twin Fit keeps the two solo shirt loops in split view (V5_SHIRT_FIX); other pairs play their joint loop.
D.SPLIT_TWIN = { duo: ['shirt'] };
// Twin Fit bonus: viewers x1.2 (reach) and tips/subs/memberships/donations x1.2 per action. Measured in paired sims (tools/twin_sim.js): about +50-60% earnings, viewers +20%, subs +40%. pct is the headline / report estimate.
D.TWIN = { viewers: 1.2, spend: 1.2, pct: 50, name: 'Twin Fit' };

// Stream themes
D.THEMES = {
  gaming:      { name: 'Gaming Night',     lvl: 1, icon: '🎮', mix: { gamers: .6, hype: .25, cosplay: .1, whales: .05 }, tags: ['casual', 'cozy', 'sporty'], atm: ['bright', 'bold'], frame: ['webcam', 'ots'], stat: 'gam', cats: ['entertain', 'challenge'] },
  qa:          { name: 'Q&A Hangout',      lvl: 1, icon: '💬', mix: { romantics: .4, gamers: .25, hype: .25, whales: .1 }, tags: ['casual', 'cozy'], atm: ['cozy', 'bright'], frame: ['webcam', 'closeup'], stat: 'wit', cats: ['engage', 'flirt'] },
  workout:     { name: 'Workout Stream',   lvl: 1, icon: '💪', mix: { hype: .45, romantics: .25, gamers: .15, whales: .15 }, tags: ['sporty'], atm: ['bright', 'bold'], frame: ['low', 'cinematic', 'high'], stat: 'dan', cats: ['entertain', 'challenge'] },
  dance:       { name: 'Dance Stream',     lvl: 2, icon: '💃', mix: { hype: .45, romantics: .3, whales: .25 }, tags: ['club', 'glam', 'sporty'], atm: ['bold', 'seductive', 'moody'], frame: ['low', 'cinematic'], stat: 'dan', cats: ['entertain', 'provoke'] },
  date:        { name: 'Date Night',       lvl: 2, icon: '🌹', mix: { romantics: .6, whales: .3, hype: .1 }, tags: ['glam', 'night'], atm: ['romantic', 'intimate'], frame: ['closeup', 'shallow'], stat: 'all', cats: ['flirt', 'exclusive'] },
  competition: { name: 'Competition',      lvl: 2, icon: '🏆', mix: { hype: .5, gamers: .4, whales: .1 }, tags: ['sporty', 'casual', 'cosplay'], atm: ['bold', 'tension'], frame: ['cinematic', 'girlcam', 'ots'], stat: 'gam', cats: ['challenge', 'entertain'] },
  request:     { name: 'Audience Request', lvl: 1, icon: '🎲', mix: { hype: .3, romantics: .3, gamers: .2, whales: .2 }, tags: [], atm: [], frame: [], stat: 'cha', cats: ['engage', 'challenge'], wild: true },
  cosplay:     { name: 'Cosplay Quest',    lvl: 3, icon: '🧝', mix: { cosplay: .6, gamers: .25, whales: .15 }, tags: ['cosplay'], atm: ['moody', 'bold'], frame: ['cinematic', 'low'], stat: 'cha', cats: ['entertain', 'provoke'] },
  cozy:        { name: 'Cozy Night In',    lvl: 3, icon: '🌙', mix: { romantics: .5, whales: .3, hype: .2 }, tags: ['night', 'cozy'], atm: ['intimate', 'moody'], frame: ['closeup', 'high', 'shallow'], stat: 'all', cats: ['flirt', 'exclusive', 'provoke'] },
  holiday:     { name: 'Ribbons Holiday',  lvl: 3, icon: '🎀', mix: { romantics: .35, hype: .3, cosplay: .15, whales: .2 }, tags: ['festive'], atm: ['cozy', 'romantic'], frame: ['closeup', 'high'], stat: 'cha', cats: ['engage', 'flirt', 'special'] },
  boudoir:     { name: 'Boudoir After Dark', lvl: 4, icon: '🖤', mix: { romantics: .45, whales: .45, hype: .1 }, tags: ['lingerie', 'night', 'glam'], atm: ['seductive', 'intimate'], frame: ['shallow', 'closeup', 'high'], stat: 'all', cats: ['provoke', 'exclusive', 'flirt'] },
  club:        { name: 'Club Night',       lvl: 4, icon: '🪩', mix: { hype: .45, whales: .35, romantics: .2 }, tags: ['club'], atm: ['bold', 'seductive'], frame: ['low', 'cinematic', 'girlcam'], stat: 'dan', cats: ['entertain', 'provoke', 'special'] },
  gala:        { name: 'All-In Gala',      lvl: 5, icon: '👑', mix: { whales: .6, romantics: .2, hype: .2 }, tags: ['finale', 'glam'], atm: ['seductive', 'tension', 'bold'], frame: ['cinematic', 'girlcam'], stat: 'cha', cats: ['special', 'exclusive', 'provoke'], fee: 12000 }
};

// Atmosphere presets (lighting). tier = lighting tier required
D.ATMOS = {
  bright:    { name: 'Bright',    tier: 0, heat: 0,  tint: 'rgba(255,255,255,0)',     glow: '#fff' },
  cozy:      { name: 'Cozy',      tier: 0, heat: 2,  tint: 'rgba(255,170,90,.16)',    glow: '#ffb46a' },
  moody:     { name: 'Moody',     tier: 1, heat: 4,  tint: 'rgba(70,40,140,.28)',     glow: '#8a6bff' },
  romantic:  { name: 'Romantic',  tier: 1, heat: 5,  tint: 'rgba(255,60,110,.20)',    glow: '#ff5a8a' },
  bold:      { name: 'Bold',      tier: 2, heat: 6,  tint: 'rgba(255,0,170,.18)',     glow: '#ff2bd6' },
  intimate:  { name: 'Intimate',  tier: 2, heat: 8,  tint: 'rgba(180,40,60,.26)',     glow: '#e0405a' },
  tension:   { name: 'Tension',   tier: 3, heat: 9,  tint: 'rgba(20,0,40,.34)',       glow: '#c43cff' },
  seductive: { name: 'Seductive', tier: 3, heat: 12, tint: 'rgba(150,0,90,.30)',      glow: '#ff3fa4' }
};

// Camera framing. tier = camera tier required
D.FRAMES = {
  webcam:    { name: 'Webcam',          tier: 0, fx: 'webcam' },
  closeup:   { name: 'Close-up',        tier: 1, fx: 'closeup' },
  ots:       { name: 'Over-the-Shoulder', tier: 1, fx: 'ots' },
  high:      { name: 'High Angle',      tier: 2, fx: 'high' },
  low:       { name: 'Low Angle',       tier: 2, fx: 'low' },
  shallow:   { name: 'Shallow Focus',   tier: 3, fx: 'shallow' },
  cinematic: { name: 'Cinematic',       tier: 3, fx: 'cinematic' },
  girlcam:   { name: 'Girl-Cam (she films her)', tier: 0, fx: 'girlcam', duo: true, needs: 'gimbal' }
};

// Studio upgrade lines: tiers [cost, bonus]
D.UPGRADES = {
  cam:   { name: 'Camera',        icon: '📷', eff: 'Retention', tiers: [
            ['Laptop Webcam', 0, 0], ['1080p Streaming Cam', 600, .08], ['4K Mirrorless', 2800, .15], ['Cinema Rig', 11000, .24], ['Multi-Cam Studio', 42000, .34]] },
  light: { name: 'Lighting',      icon: '💡', eff: 'Engagement & moods', tiers: [
            ['Desk Lamp', 0, 0], ['Ring Light', 400, .05], ['RGB Mood Panels', 2000, .10], ['Pro Light Rig', 8500, .17], ['Stage Lighting', 34000, .25]] },
  audio: { name: 'Microphone',    icon: '🎙️', eff: 'Engagement', tiers: [
            ['Headset Mic', 0, 0], ['USB Condenser', 300, .05], ['Studio XLR', 1600, .10], ['Broadcast Chain', 7000, .16]] },
  set:   { name: 'Set & Backdrop',icon: '🛋️', eff: 'Theme fit', tiers: [
            ['Bedroom Wall', 0, 0], ['Neon Decor', 550, .05], ['Themed Sets', 3500, .11], ['Luxe Suite', 15000, .18]] },
  inter: { name: 'Viewer Displays', icon: '📟', eff: 'Donations', tiers: [
            ['Basic Alerts', 0, 0], ['Animated Alerts', 350, .10], ['Donation Goal Board', 1800, .20], ['Interactive Wall', 9000, .32]] },
  gimbal:{ name: 'Handheld Gimbal', icon: '🎥', eff: 'Unlocks Girl-Cam framing', tiers: [
            ['None', 0, 0], ['Gimbal + Wireless Cam', 1200, .04]] }
};

// Locations (Big Ambitions expansion). maxTier caps studio upgrades.
D.LOCATIONS = [
  { name: 'Shared Bedroom',     cost: 0,       rent: 70,    maxTier: 2, mult: 1.00, icon: '🛏️' },
  { name: 'Loft Studio',        cost: 9000,    rent: 450,   maxTier: 3, mult: 1.10, icon: '🏙️' },
  { name: 'Downtown Studio',    cost: 70000, lvl: 3,   rent: 2600,  maxTier: 4, mult: 1.22, icon: '🌆' },
  { name: 'Penthouse Suite',    cost: 600000, lvl: 4,  rent: 9500,  maxTier: 4, mult: 1.38, icon: '🌃' },
  { name: 'Afterglow Media HQ', cost: 4000000, lvl: 5, rent: 25000, maxTier: 4, mult: 1.60, icon: '🏢', final: true }
];

// Hires / enterprise assets
D.HIRES = {
  mods:    { name: 'Mod Team',       cost: 600,    wage: 40,   lvl: 2, desc: 'Blocks troll raids, -70% strike risk at high Heat.' },
  editor:  { name: 'Video Editor',   cost: 3500,   wage: 160,  lvl: 3, desc: 'Free teaser clip every stream, +2% followers daily.' },
  manager: { name: 'Talent Manager', cost: 15000,  wage: 550,  lvl: 4, desc: 'Daily sponsorship income, better sponsor offers.' },
  merch:   { name: 'Merch Line',     cost: 45000,  wage: 0,    lvl: 4, desc: 'Passive merch sales every day from your fanbase.' },
  agency:  { name: 'Creator Agency', cost: 500000, wage: 3000, lvl: 5, desc: 'Sign other creators: daily cut of 12% of your best stream.' }
};

// Marketing (per stream)
D.PROMOS = {
  social:  { name: 'Social Post',        cost: 0,    lvl: 1, reach: .06, flat: 6,   desc: '+6% reach' },
  teaser:  { name: 'Teaser Clip',        cost: 90,   lvl: 1, reach: .16, flat: 15,  desc: '+16% reach' },
  ads:     { name: 'Paid Ads',           cost: 350,  lvl: 2, reach: .22, flat: 120, desc: '+22% reach, +120 viewers' },
  giveaway:{ name: 'Sub Giveaway',       cost: 250,  lvl: 2, reach: .08, flat: 0,   subs: .35, desc: '+35% subs' },
  collab:  { name: 'Collab Shoutout',    cost: 1200, lvl: 3, reach: .40, flat: 300, desc: '+40% reach, new fans' },
  event:   { name: 'Event Announcement', cost: 180,  lvl: 3, reach: .10, flat: 0,   hype: 15, desc: '+15 Heat start, Special Events x1.5' }
};
D.PROMO_SCALE = [1, 2.5, 7, 22, 70]; // promo prices scale with career level

// Live actions. cat: engage|entertain|flirt|challenge|exclusive|provoke|special
D.CATS = {
  engage:   { name: 'Engagement',   rev: 'Low–Med',  split: { subs: .5, tips: .3, don: .2 } },
  entertain:{ name: 'Entertainment',rev: 'Medium',   split: { tips: .5, don: .3, subs: .2 } },
  flirt:    { name: 'Flirting',     rev: 'Med–High', split: { tips: .6, mem: .2, don: .2 } },
  challenge:{ name: 'Challenges',   rev: 'High',     split: { don: .6, tips: .3, subs: .1 } },
  exclusive:{ name: 'Exclusivity',  rev: 'High',     split: { mem: .6, subs: .3, tips: .1 } },
  provoke:  { name: 'Provocation',  rev: 'High',     split: { tips: .5, don: .3, mem: .2 } },
  special:  { name: 'Special Events', rev: 'Very High', split: { ev: .6, don: .3, tips: .1 } }
};
D.ACTIONS = [
  { id: 'names',    cat: 'engage',    name: 'Whisper Usernames',     lvl: 1, pow: .80, en: 4,  heat: 0,  stat: 'cha', like: { romantics: 1.1 } },
  { id: 'answer',   cat: 'engage',    name: 'Answer Cheeky Questions',   lvl: 1, pow: .90, en: 5,  heat: 1,  stat: 'wit', like: { romantics: 1.15, gamers: 1.05 } },
  { id: 'poll',     cat: 'engage',    name: 'Poll: What Should I Wear?',         lvl: 1, pow: .85, en: 3,  heat: 0,  stat: 'wit', like: { gamers: 1.1, hype: 1.05 } },
  { id: 'ranked',   cat: 'entertain', name: 'Ranked Match (Loser Poses)',lvl: 1, pow: 1.00, en: 8, heat: 2,  stat: 'gam', like: { gamers: 1.35, hype: 1.1 } },
  { id: 'dancebrk', cat: 'entertain', name: 'Hip-Sway Dance Break',        lvl: 1, pow: 1.05, en: 10, heat: 6, stat: 'dan', like: { hype: 1.25, romantics: 1.1, whales: 1.1 } },
  { id: 'comedy',   cat: 'entertain', name: 'Flirty Comedy Bit',         lvl: 1, pow: .95, en: 6,  heat: 1,  stat: 'wit', like: { hype: 1.15, gamers: 1.1 } },
  { id: 'karaoke',  cat: 'entertain', name: 'Breathy Love Song',     lvl: 2, pow: 1.05, en: 7, heat: 2,  stat: 'cha', like: { romantics: 1.2 } },
  { id: 'compl',    cat: 'flirt',     name: 'Compliment Chat Back',    lvl: 2, pow: 1.10, en: 5, heat: 5,  stat: 'cha', like: { romantics: 1.3, whales: 1.15 } },
  { id: 'banter',   cat: 'flirt',     name: 'Playful Teasing',     lvl: 2, pow: 1.15, en: 6, heat: 6,  stat: 'wit', like: { hype: 1.2, romantics: 1.15 } },
  { id: 'wink',     cat: 'flirt',     name: 'Wink & Lip Bite',       lvl: 2, pow: 1.25, en: 6, heat: 9,  stat: 'all', like: { romantics: 1.25, whales: 1.25, hype: 1.1 } },
  { id: 'kiss',     cat: 'flirt',     name: 'Blow a Kiss to Top Fan', lvl: 3, pow: 1.35, en: 6, heat: 10, stat: 'all', like: { whales: 1.45, romantics: 1.3 } },
  { id: 'vchal',    cat: 'challenge', name: 'Viewer Dare',   lvl: 2, pow: 1.30, en: 9, heat: 6,  stat: 'gam', like: { hype: 1.3, gamers: 1.2 } },
  { id: 'timed',    cat: 'challenge', name: 'Speedrun: Lose = Pose',     lvl: 2, pow: 1.35, en: 10, heat: 4, stat: 'gam', like: { gamers: 1.45, hype: 1.2 } },
  { id: 'truth',    cat: 'challenge', name: 'Spicy Truth or Dare',lvl: 3, pow: 1.50, en: 9, heat: 13, stat: 'wit', like: { hype: 1.35, romantics: 1.2, whales: 1.2 } },
  { id: 'showdown', cat: 'challenge', name: 'Duo Showdown: Loser\'s Penalty',       lvl: 2, pow: 1.55, en: 10, heat: 8, stat: 'gam', duo: true, like: { hype: 1.4, gamers: 1.3, whales: 1.1 } },
  { id: 'subhang',  cat: 'exclusive', name: 'Sub-Only Pillow Talk',   lvl: 3, pow: 1.45, en: 7, heat: 6,  stat: 'cha', like: { romantics: 1.3, whales: 1.35 } },
  { id: 'vip',      cat: 'exclusive', name: 'VIP Name Purrs',      lvl: 3, pow: 1.40, en: 5, heat: 3,  stat: 'cha', like: { whales: 1.6 } },
  { id: 'privqa',   cat: 'exclusive', name: 'After-Dark Members Q&A',   lvl: 4, pow: 1.65, en: 7, heat: 9,  stat: 'all', like: { whales: 1.5, romantics: 1.35 } },
  { id: 'leanin',   cat: 'flirt',     name: 'Lean Into the Lens',  lvl: 2, pow: 1.30, en: 5, heat: 11, stat: 'all', like: { whales: 1.35, romantics: 1.3, hype: 1.15 } },
  { id: 'glance',   cat: 'provoke',   name: 'Over-the-Shoulder Glance', lvl: 3, pow: 1.50, en: 6, heat: 13, stat: 'all', like: { romantics: 1.3, whales: 1.35, hype: 1.2 } },
  { id: 'swap',     cat: 'provoke',   name: 'Outfit Swap Reveal', lvl: 3, pow: 1.55, en: 8, heat: 14, stat: 'all', swap: true, like: { hype: 1.3, whales: 1.3, cosplay: 1.3 } },
  { id: 'poses',    cat: 'provoke',   name: 'Daring Pose Series', lvl: 3, pow: 1.60, en: 9, heat: 16, stat: 'all', like: { hype: 1.3, whales: 1.4, romantics: 1.15 } },
  { id: 'slowdance',cat: 'provoke',   name: 'Slow Dance Tease',   lvl: 4, pow: 1.80, en: 11, heat: 18, stat: 'dan', like: { whales: 1.5, romantics: 1.35, hype: 1.2 } },
  { id: 'bedlounge',cat: 'provoke',   name: 'Bed-Edge Lounge',    lvl: 4, pow: 1.85, en: 7, heat: 20, stat: 'all', like: { whales: 1.55, romantics: 1.4 } },
  { id: 'milestone',cat: 'special',   name: 'Milestone Party',    lvl: 4, pow: 1.95, en: 12, heat: 8, stat: 'cha', like: { hype: 1.4, romantics: 1.2, gamers: 1.2 }, special: true },
  { id: 'tourney',  cat: 'special',   name: 'Viewer Tournament',  lvl: 4, pow: 2.00, en: 14, heat: 8, stat: 'gam', like: { gamers: 1.5, hype: 1.4 }, special: true },
  { id: 'marathon', cat: 'special',   name: 'Charity Marathon',   lvl: 4, pow: 1.85, en: 16, heat: 2, stat: 'cha', like: { romantics: 1.3, gamers: 1.2, hype: 1.2 }, special: true, rep: 4 },
  { id: 'fashion',  cat: 'special',   name: 'Satin Lingerie Fashion Show', lvl: 5, pow: 2.30, en: 15, heat: 20, stat: 'all', like: { whales: 1.7, romantics: 1.45, hype: 1.35 }, special: true },
  { id: 'grand',    cat: 'special',   name: 'Grand Finale Show',  lvl: 5, pow: 2.40, en: 18, heat: 22, stat: 'dan', like: { whales: 1.7, hype: 1.5, romantics: 1.3 }, special: true }
];

// Escalation levels (career intensity). req evaluated in engine.
D.LEVELS = [
  { n: 1, name: 'Getting Started',      rank: 'Bedroom Streamers', mult: 1.00, goalScale: 1,   segs: 5, req: null,
    desc: 'Cute and casual: crop tops, cheeky winks, getting chat hooked.' },
  { n: 2, name: 'Building an Audience', rank: 'Rising Duo',        mult: 1.20, goalScale: 3,   segs: 6, req: { followers: 800, earned: 700 },
    desc: 'Flirting gets real: date dresses, oversized shirts, lip bites and dares.' },
  { n: 3, name: 'Pushing Boundaries',   rank: 'Trending',          mult: 1.45, goalScale: 10,  segs: 6, req: { followers: 4500, studio: 4, rep: 40 },
    desc: 'Bikinis, corsets, outfit reveals, spicy truth-or-dare and sub-only pillow talk.' },
  { n: 4, name: 'Maximum Engagement',   rank: 'Headliners',        mult: 1.75, goalScale: 35,  segs: 7, req: { followers: 35000, studio: 10, loc: 1, rep: 50 },
    desc: 'Boudoir after dark: satin lingerie looks, slow dances, bed-edge lounging, huge events.' },
  { n: 5, name: 'All-In',               rank: 'Icons',             mult: 2.10, goalScale: 120, segs: 7, req: { followers: 150000, studio: 15, loc: 2, rep: 60 },
    desc: 'Everything on the table: finale corsets, fashion shows and the most seductive galas online.' }
];

// Donation-goal ladder (scaled by level goalScale)
D.GOALS = [
  { amt: 25,  name: 'Choose the next song',      fx: 'song' },
  { amt: 50,  name: 'Pick an outfit accessory',  fx: 'accessory' },
  { amt: 100, name: 'Unlock a special performance', fx: 'perform' },
  { amt: 250, name: 'Trigger a special event',   fx: 'event' },
  { amt: 500, name: 'Unlock a premium segment',  fx: 'premium' }
];
D.ACCESSORIES = ['🎀 Satin Ribbon', '🐱 Cat-Ear Headband', '🖤 Velvet Choker', '👓 Nerd Glasses', '🌸 Flower Clip', '💎 Rhinestone Clip'];
D.SONGS = ['Neon Heartbeat', 'Velvet Midnight', 'Pixel Crush', 'Slow Burn', 'Afterglow', 'Bass in My Veins'];

// Milestones (YouTubers-Life style creator progression), reward cash
D.MILESTONES = [
  { id: 'f500',  name: '500 followers',      test: s => s.F >= 500,      cash: 150 },
  { id: 'f1k',   name: '1K followers',       test: s => s.F >= 1000,     cash: 400 },
  { id: 'f10k',  name: '10K followers',      test: s => s.F >= 10000,    cash: 3000 },
  { id: 'f50k',  name: '50K followers',      test: s => s.F >= 50000,    cash: 12000 },
  { id: 'f100k', name: '100K — Silver Play Button', test: s => s.F >= 100000, cash: 30000 },
  { id: 'f500k', name: '500K followers',     test: s => s.F >= 500000,   cash: 90000 },
  { id: 'f1m',   name: '1M — Gold Play Button', test: s => s.F >= 1000000, cash: 250000 },
  { id: 'd1k',   name: 'First $1K stream',   test: s => s.best >= 1000,  cash: 250 },
  { id: 'd10k',  name: 'First $10K stream',  test: s => s.best >= 10000, cash: 2000 },
  { id: 'd100k', name: 'First $100K stream', test: s => s.best >= 100000, cash: 15000 },
  { id: 'chem',  name: 'Besties (Chemistry 80)', test: s => s.chem >= 80, cash: 1500 },
  { id: 'nw1m',  name: 'Millionaires',       test: s => s.earned >= 1000000, cash: 50000 }
];

D.TRENDABLE = ['gaming', 'qa', 'workout', 'dance', 'date', 'competition', 'cosplay', 'cozy', 'holiday', 'club', 'boudoir'];

D.CHAT_NAMES = ['xXGrinderXx','pixelpete','neonwolf','lowkey_luke','sir_simps_alot','duckdad','rngesus','vel_vet_fan','juniper_j','toastyboi','captain_yikes','lagmaster','moonmoth','big_tipper_tom','w33dle','kiwikai','ok_boomerang','slowburn99','marcoPolo','glitchgoblin','frostbyte','heartsforivy','novanation','gg_greg','dazedjay','emeraldeye','rizzlord','quiet_carl','mr_whale','sundae_sam'];

D.CHAT = {
  generic: ['hiii gorgeous 👋','first time here and WOW','LETS GOOO','this stream is a whole vibe','chat is moving fast lol','W stream','ok I\'m never leaving','that outfit tho 😍','the lighting on her 🔥','she knows exactly what she\'s doing','unreal','queen behavior'],
  engage:  ['she said my name 😭😭','say my name again pls','voted for the tiny one obviously','I love how she looks at chat','where did you get that outfit??','marry me (jk) (unless?)','she smiled at my question 🥹','sub hype!'],
  entertain:['HAHAHA','those hips 😮','clip it CLIP IT','ok she can MOVE','GG EZ','the timing lol','encore!! 🔁','nah that was illegal'],
  flirt:   ['stop I\'m blushing','😳😳😳','she winked at ME specifically','that lip bite 💀','that smile should be illegal','down bad in chat rn','the eye contact 🫠','💘💘💘','lean in again pls','I forgot how to breathe'],
  challenge:['DO IT DO IT','$ on her losing 😏','no wayyyy she did it','the penalty pose 🔥','next dare: harder','timer going 👀','she\'s so competitive lmao','chat rigged it 😂'],
  exclusive:['worth every penny','VIP gang 💎','pillow talk hits different','best $ I ever spent','I feel special ngl','members club 🥂','she whispered my name 😵'],
  provoke: ['OH MY 😮‍🔥','chat is not ok','THE REVEAL 🔥🔥','mods she\'s too powerful','I need a minute','that over-the-shoulder look…','fanning myself 🪭','🔥🔥🔥🔥','my heart can\'t take this'],
  special: ['THIS IS HISTORY','huge event!!','everyone spam 🎉','biggest stream ever??','I took the day off for this','legendary','the runway walk 😍'],
  bad:     ['kinda slow today','zzz','mid','where\'s the energy','fit doesn\'t match the theme tbh','switching streams…'],
  troll:   ['🤡🤡🤡','boring','ratio','L stream','who even watches this']
};

D.EVENTS = [
  { id: 'raid',    w: 8,  minL: 1, title: 'Incoming raid!', text: 'A bigger streamer is about to raid you tonight with their whole chat.', fx: { nextViewers: .5 }, choices: null },
  { id: 'viral',   w: 7,  minL: 1, title: 'A clip went viral', text: 'Last night\'s best moment is blowing up on every feed.', fx: { viral: .07 } },
  { id: 'troll',   w: 7,  minL: 1, title: 'Troll storm', text: 'A group of trolls is spamming the girls\' socials.', choices: [
      { t: 'Ignore it', fx: { mood: -10 } }, { t: 'Nova claps back (+hype, Ivy hates drama)', fx: { moodNova: 8, moodIvy: -12, nextHeat: 12 } }, { t: 'Pay a temp mod ($)', cost: 120, fx: { mood: 4 } }] },
  { id: 'glitch',  w: 6,  minL: 1, title: 'Equipment glitch', text: 'The capture card is dying. Fix it or stream with a laggy picture.', choices: [
      { t: 'Repair it', cost: 150, fx: {} }, { t: 'Stream anyway (-20% retention)', fx: { nextRet: -.2 } }] },
  { id: 'sponsor', w: 9,  minL: 2, title: 'Sponsor offer', text: 'A brand wants a deal: bonus cash for every stream of their theme for 5 days.', sponsor: true },
  { id: 'whale',   w: 6,  minL: 2, title: 'A whale slid into the DMs', text: '"I\'ll be watching tonight. Make it worth my while." — mr_whale', fx: { nextWhale: .25 } },
  { id: 'collab',  w: 5,  minL: 2, title: 'Collab invite', text: 'A popular creator wants to shout you out — free collab tonight.', fx: { freeCollab: 1 } },
  { id: 'tired',   w: 6,  minL: 1, title: 'Running on empty', text: 'Late nights are catching up with one of the girls.', fx: { tired: 35 } },
  { id: 'gno',     w: 6,  minL: 1, title: 'Girls\' night out?', text: 'Nova wants to drag Ivy out for drinks and karaoke.', choices: [
      { t: 'Go out (chemistry +15, mood +15)', cost: 140, fx: { chem: 15, mood: 15, energy: -15 } }, { t: 'Stay in and rest', fx: { energy: 15 } }] },
  { id: 'trend',   w: 6,  minL: 1, title: 'Platform trend shift', text: 'The algorithm just changed its mind about what\'s hot.', fx: { retrend: 1 } },
  { id: 'holiday', w: 4,  minL: 3, title: 'Holiday season', text: 'Ribbons, bows and cozy nights are trending for three days.', fx: { holiday: 3 } },
  { id: 'rival',   w: 5,  minL: 2, title: 'Rival drama', text: 'A rival duo says Nova & Ivy are "all looks, no skill."', choices: [
      { t: 'Challenge them (next Competition x1.4)', fx: { rival: 1, moodNova: 6 } }, { t: 'Rise above it (+rep)', fx: { rep: 5 } }] },
  { id: 'gift',    w: 5,  minL: 1, title: 'Fan mail', text: 'A box of handwritten letters and snacks arrived from fans.', fx: { mood: 10 } },
  { id: 'tax',     w: 3,  minL: 3, title: 'Tax season', text: 'Your accountant says it\'s time to pay up.', fx: { tax: .06 } },
  { id: 'press',   w: 4,  minL: 3, title: 'Magazine feature', text: 'A lifestyle site wants to profile the duo.', choices: [
      { t: 'Glam photoshoot ($)', cost: 600, fx: { viral: .1, rep: 4 } }, { t: 'Phone interview', fx: { viral: .03 } }] }
];
D.SPONSORS = [
  { brand: 'VoltRush Energy',   theme: 'gaming' }, { brand: 'FlexForm Athletic', theme: 'workout' },
  { brand: 'Velvet & Vine Wines', theme: 'date' }, { brand: 'PixelPeak Peripherals', theme: 'competition' },
  { brand: 'Lunar Loungewear', theme: 'cozy' },    { brand: 'Glitterbox Cosmetics', theme: 'dance' },
  { brand: 'Arcanum Cosplay Co.', theme: 'cosplay' }, { brand: 'Pulse Nightclubs', theme: 'club' }
];

D.IDLE = {
  rest:   { name: 'Rest & recharge', desc: '+35 extra energy' },
  train:  { name: 'Practice a skill', desc: '+XP to her weakest stat' },
  teaser: { name: 'Shoot teaser clips', desc: '+3% her followers' },
  social: { name: 'Chat with fans online', desc: '+mood, +1% followers' }
};

root.AG_DATA = D;
if (typeof module !== 'undefined') module.exports = D;
})(typeof window !== 'undefined' ? window : globalThis);
