/* Coral Key — a weekend at the resort.
   Adapted from the Lanternveil story shape. elves/ is not shared and not modified.
   VIDEOS is an array of clips per woman. Each item is
   { id, src, poster, still, title }.
   A scene step or gallery card points at one clip with "aurelia.smile"
   (her name, a dot, the clip id). To add a memory moment, push another
   object onto her array, add its src and poster to SHIP_LIST (only listed
   files are requested), and set video: "aurelia.newId" on the scene or card.
   High-affection steps can also set minAff. */
(function () {
  'use strict';

  const SPRITE_FILES = {
    'aurelia.hostess': 'art/aurelia_hostess_v2.webp',
    'aurelia.pool': 'art/aurelia_pool.webp',
    'aurelia.cocktail': 'art/aurelia_cocktail.webp',
    'aurelia.evening': 'art/aurelia_ending.webp',
    'mika.maid': 'art/mika_maid.webp',
    'mika.beach': 'art/mika_beach.webp',
    'mika.market': 'art/mika_market_v2.webp',
    'mika.evening': 'art/mika_ending.webp',
    'celeste.beach': 'art/celeste_beach.webp',
    'celeste.surf': 'art/celeste_surf.webp',
    'celeste.bonfire': 'art/celeste_bonfire_v2.webp',
    'celeste.hoodie': 'art/celeste_hoodie.webp',
    'celeste.evening': 'art/celeste_ending.webp',
    'sable.palms': 'video/sable_loop_1_poster.jpg',
    'sable.jetski': 'video/sable_loop_1_poster.jpg',
    'sable.tiki': 'video/sable_loop_1_poster.jpg',
    'sable.evening': 'video/sable_loop_2_poster.jpg',
    /* situational outfits (beach_outfits_v1) */
    'aurelia.slip': 'art/aurelia_slip.webp',
    'aurelia.gala': 'art/aurelia_gala.webp',
    'aurelia.travel': 'art/aurelia_travel.webp',
    'aurelia.beach': 'art/aurelia_beach.webp',
    'aurelia.market': 'art/aurelia_market.webp',
    'aurelia.bonfire': 'art/aurelia_bonfire.webp',
    'aurelia.date': 'art/aurelia_date.webp',
    'aurelia.dock': 'art/aurelia_dock.webp',
    /* night together, after the balcony kiss (aurelia_corset_night) */
    'aurelia.corset': 'art/aurelia_corset.webp',
    'aurelia.corlean': 'art/aurelia_corset_lean.webp',
    'aurelia.corlie': 'art/aurelia_corset_lie.webp',
    'aurelia.corstretch': 'art/aurelia_corset_stretch.webp',
    'aurelia.corbounce': 'art/aurelia_corset_bounce.webp',
    'mika.night': 'art/mika_night.webp',
    /* mika_final: situational looks + maid corset night */
    'mika.shift': 'art/mika_shift.webp',
    'mika.pool': 'art/mika_pool.webp',
    'mika.boardwalk': 'art/mika_boardwalk.webp',
    'mika.bonfire': 'art/mika_bonfire.webp',
    'mika.festival': 'art/mika_festival.webp',
    'mika.dock': 'art/mika_dock.webp',
    'mika.corset': 'art/mika_corset.webp',
    'mika.corbow': 'art/mika_corset_bow.webp',
    'mika.corlean': 'art/mika_corset_lean.webp',
    'mika.corlie': 'art/mika_corset_lie.webp',
    'mika.corbounce': 'art/mika_corset_bounce.webp',
    'celeste.starlit': 'art/celeste_starlit.webp',
    'celeste.dock': 'art/celeste_dock2.webp',
    'celeste.market': 'art/celeste_market.webp',
    /* night together, after the starlit kiss (celeste_midnight_night) */
    'celeste.midnight': 'art/celeste_midnight.webp',
    'celeste.midface': 'art/celeste_midnight_face.webp',
    'celeste.midbust': 'art/celeste_midnight_bust.webp',
    'celeste.midreach': 'art/celeste_midnight_reach.webp',
    'celeste.midsway': 'art/celeste_midnight_sway.webp',
    'celeste.midtease': 'art/celeste_midnight_tease.webp',
    'celeste.midbounce': 'art/celeste_midnight_bounce.webp',
    'sable.bar': 'art/sable_bar.webp',
    'sable.sport': 'art/sable_sport.webp',
    'sable.steam': 'art/sable_steam.webp',
    'sable.shirt': 'art/sable_shirt.webp',
    /* sable_final: situational looks + black corset night */
    'sable.cabana': 'art/sable_cabana.webp',
    'sable.yacht': 'art/sable_yacht.webp',
    'sable.run': 'art/sable_run.webp',
    'sable.rooftop': 'art/sable_rooftop.webp',
    'sable.spa': 'art/sable_spa.webp',
    'sable.dock': 'art/sable_dock.webp',
    'sable.corset': 'art/sable_corset.webp',
    'sable.corlean': 'art/sable_corset_lean.webp',
    'sable.corlie': 'art/sable_corset_lie.webp',
    'sable.corstretch': 'art/sable_corset_stretch.webp',
    'sable.corbounce': 'art/sable_corset_bounce.webp',
    'sable.corface': 'art/sable_corset_face.webp'
  };

  const BG_FILES = {
    lobby: 'art/bg_lobby.webp',
    room: 'art/bg_room.webp',
    pool: 'art/bg_pool.webp',
    beach: 'art/bg_beach_day.webp',
    tiki: 'art/bg_tikibar.webp',
    night: 'art/bg_beach_night.webp'
  };

  const VIDEOS = {
    aurelia: [
      { id: 'pool', src: 'video/aurelia_loop_1.mp4', poster: 'video/aurelia_loop_1_poster.jpg', still: 'art/aurelia_pool.webp', title: 'Gold at the Pool', pos: 'center 20%', loop: true },
      { id: 'terrace', src: 'video/aurelia_loop_2.mp4', poster: 'video/aurelia_loop_2_poster.jpg', still: 'art/aurelia_cocktail.webp', title: 'Terrace Cover-Up', pos: 'center 20%', loop: true },
      { id: 'smile', src: 'video/aurelia.mp4', poster: 'video/aurelia_poster.jpg', still: 'art/aurelia_ending.webp', title: 'A Smile', pos: 'center 20%' },
      { id: 'tiki', src: 'video/aurelia_tiki.mp4', poster: 'video/aurelia_tiki_poster.jpg', still: 'art/aurelia_cocktail.webp', title: 'Sideways Laugh', pos: 'center 20%' },
      { id: 'kiss', src: 'video/aurelia_kiss.mp4', poster: 'video/aurelia_kiss_poster.jpg', still: 'art/aurelia_ending.webp', title: 'Blown Kiss', pos: 'center 18%' },
      { id: 'gala', src: 'video/outfit_aurelia_gala.mp4', poster: 'video/outfit_aurelia_gala_poster.jpg', still: 'art/aurelia_gala.webp', title: 'Emerald Balcony', pos: 'center 20%', loop: true },
      { id: 'travel', src: 'video/outfit_aurelia_travel.mp4', poster: 'video/outfit_aurelia_travel_poster.jpg', still: 'art/aurelia_travel.webp', title: 'Sage Sundown', pos: 'center 20%', loop: true },
      { id: 'hostess', src: 'video/outfit_aurelia_hostess.mp4', poster: 'video/outfit_aurelia_hostess_poster.jpg', still: 'art/aurelia_hostess_v2.webp', title: 'Desk Hours', pos: 'center 20%', loop: true },
      { id: 'slip', src: 'video/outfit_aurelia_slip.mp4', poster: 'video/outfit_aurelia_slip_poster.jpg', still: 'art/aurelia_slip.webp', title: 'Wine Slip at Sunset', pos: 'center 20%', loop: true },
      { id: 'beach', src: 'video/outfit_aurelia_beach.mp4', poster: 'video/outfit_aurelia_beach_poster.jpg', still: 'art/aurelia_beach.webp', title: 'Crimson on the Sand', pos: 'center 20%', loop: true },
      { id: 'market', src: 'video/outfit_aurelia_market.mp4', poster: 'video/outfit_aurelia_market_poster.jpg', still: 'art/aurelia_market.webp', title: 'Lantern Walk', pos: 'center 20%', loop: true },
      { id: 'bonfire', src: 'video/outfit_aurelia_bonfire.mp4', poster: 'video/outfit_aurelia_bonfire_poster.jpg', still: 'art/aurelia_bonfire.webp', title: 'Denim by the Fire', pos: 'center 20%', loop: true },
      { id: 'date', src: 'video/outfit_aurelia_date.mp4', poster: 'video/outfit_aurelia_date_poster.jpg', still: 'art/aurelia_date.webp', title: 'Royal Blue Dinner', pos: 'center 20%', loop: true },
      { id: 'dock', src: 'video/outfit_aurelia_dock.mp4', poster: 'video/outfit_aurelia_dock_poster.jpg', still: 'art/aurelia_dock.webp', title: 'Sailor Send-Off', pos: 'center 20%', loop: true },
      { id: 'corset', src: 'video/outfit_aurelia_corset.mp4', poster: 'video/outfit_aurelia_corset_poster.jpg', still: 'art/aurelia_corset.webp', title: 'Crimson Corset', pos: 'center 20%', loop: true },
      { id: 'corlean', src: 'video/outfit_aurelia_corset_lean.mp4', poster: 'video/outfit_aurelia_corset_lean_poster.jpg', still: 'art/aurelia_corset_lean.webp', title: 'Leaning Close', pos: 'center 20%', loop: true },
      { id: 'corlie', src: 'video/outfit_aurelia_corset_lie.mp4', poster: 'video/outfit_aurelia_corset_lie_poster.jpg', still: 'art/aurelia_corset_lie.webp', title: 'Feet in the Air', pos: 'center 20%', loop: true },
      { id: 'corstretch', src: 'video/outfit_aurelia_corset_stretch.mp4', poster: 'video/outfit_aurelia_corset_stretch_poster.jpg', still: 'art/aurelia_corset_stretch.webp', title: 'Across the Sheets', pos: 'center 20%', loop: true },
      { id: 'corbounce', src: 'video/outfit_aurelia_corset_bounce.mp4', poster: 'video/outfit_aurelia_corset_bounce_poster.jpg', still: 'art/aurelia_corset_bounce.webp', title: 'Bed Bounce', pos: 'center 20%', loop: true }
    ],
    mika: [
      { id: 'room', src: 'video/mika_loop_1.mp4', poster: 'video/mika_loop_1_poster.jpg', still: 'art/mika_maid.webp', title: 'Maid in the Room', pos: 'center 20%', loop: true },
      { id: 'shore', src: 'video/mika_loop_2.mp4', poster: 'video/mika_loop_2_poster.jpg', still: 'art/mika_beach.webp', title: 'White Bikini', pos: 'center 20%', loop: true },
      { id: 'glance', src: 'video/mika.mp4', poster: 'video/mika_poster.jpg', still: 'art/mika_ending.webp', title: 'A Glance', pos: 'center 20%' },
      { id: 'meet', src: 'video/mika_meet.mp4', poster: 'video/mika_meet_poster.jpg', still: 'art/mika_maid.webp', title: 'Sheepish', pos: 'center 22%' },
      { id: 'market', src: 'video/mika_market.mp4', poster: 'video/mika_market_poster.jpg', still: 'art/mika_market.webp', title: 'Market Wink', pos: '42% 20%' },
      { id: 'night', src: 'video/outfit_mika_night.mp4', poster: 'video/outfit_mika_night_poster.jpg', still: 'art/mika_night.webp', title: 'Lavender Night', pos: 'center 20%', loop: true },
      { id: 'sundress', src: 'video/outfit_mika_sundress.mp4', poster: 'video/outfit_mika_sundress_poster.jpg', still: 'art/mika_market_v2.webp', title: 'Lantern Sundress', pos: 'center 20%', loop: true },
      { id: 'shift', src: 'video/outfit_mika_shift.mp4', poster: 'video/outfit_mika_shift_poster.jpg', still: 'art/mika_shift.webp', title: 'Summer Shift', pos: 'center 20%', loop: true },
      { id: 'pool', src: 'video/outfit_mika_pool.mp4', poster: 'video/outfit_mika_pool_poster.jpg', still: 'art/mika_pool.webp', title: 'Popsicle Oops', pos: 'center 20%', loop: true },
      { id: 'boardwalk', src: 'video/outfit_mika_boardwalk.mp4', poster: 'video/outfit_mika_boardwalk_poster.jpg', still: 'art/mika_boardwalk.webp', title: 'Boardwalk Wave', pos: 'center 20%', loop: true },
      { id: 'bonfire', src: 'video/outfit_mika_bonfire.mp4', poster: 'video/outfit_mika_bonfire_poster.jpg', still: 'art/mika_bonfire.webp', title: 'Fireside Knit', pos: 'center 20%', loop: true },
      { id: 'festival', src: 'video/outfit_mika_festival.mp4', poster: 'video/outfit_mika_festival_poster.jpg', still: 'art/mika_festival.webp', title: 'Lantern Yukata', pos: 'center 20%', loop: true },
      { id: 'dock', src: 'video/outfit_mika_dock.mp4', poster: 'video/outfit_mika_dock_poster.jpg', still: 'art/mika_dock.webp', title: 'Boater Goodbye', pos: 'center 20%', loop: true },
      { id: 'corset', src: 'video/outfit_mika_corset.mp4', poster: 'video/outfit_mika_corset_poster.jpg', still: 'art/mika_corset.webp', title: 'Maid Corset', pos: 'center 20%', loop: true },
      { id: 'corbow', src: 'video/outfit_mika_corset_bow.mp4', poster: 'video/outfit_mika_corset_bow_poster.jpg', still: 'art/mika_corset_bow.webp', title: 'A Shy Curtsy', pos: 'center 20%', loop: true },
      { id: 'corlean', src: 'video/outfit_mika_corset_lean.mp4', poster: 'video/outfit_mika_corset_lean_poster.jpg', still: 'art/mika_corset_lean.webp', title: 'Leaning In', pos: 'center 20%', loop: true },
      { id: 'corlie', src: 'video/outfit_mika_corset_lie.mp4', poster: 'video/outfit_mika_corset_lie_poster.jpg', still: 'art/mika_corset_lie.webp', title: 'Feet in the Air', pos: 'center 20%', loop: true },
      { id: 'corbounce', src: 'video/outfit_mika_corset_bounce.mp4', poster: 'video/outfit_mika_corset_bounce_poster.jpg', still: 'art/mika_corset_bounce.webp', title: 'Bed Bounce', pos: 'center 20%', loop: true }
    ],
    celeste: [
      { id: 'string', src: 'video/celeste_loop_1.mp4', poster: 'video/celeste_loop_1_poster.jpg', still: 'art/celeste_beach.webp', title: 'Blue String Bikini', pos: 'center 20%', loop: true },
      { id: 'cutout', src: 'video/celeste_loop_2.mp4', poster: 'video/celeste_loop_2_poster.jpg', still: 'art/celeste_surf.webp', title: 'Blue Cut-Out', pos: 'center 20%', loop: true },
      { id: 'laugh', src: 'video/celeste.mp4', poster: 'video/celeste_poster.jpg', still: 'art/celeste_ending.webp', title: 'Her Laugh', pos: 'center 20%' },
      { id: 'bonfire', src: 'video/celeste_bonfire.mp4', poster: 'video/celeste_bonfire_poster.jpg', still: 'art/celeste_bonfire.webp', title: 'Bonfire Kiss', pos: 'center 18%' },
      { id: 'surf', src: 'video/celeste_surf.mp4', poster: 'video/celeste_surf_poster.jpg', still: 'art/celeste_surf.webp', title: 'Wet Smile', pos: '36% 16%' },
      { id: 'starlit', src: 'video/outfit_celeste_starlit.mp4', poster: 'video/outfit_celeste_starlit_poster.jpg', still: 'art/celeste_starlit.webp', title: 'Cobalt Starlight', pos: 'center 20%', loop: true },
      { id: 'dock', src: 'video/outfit_celeste_dock2.mp4', poster: 'video/outfit_celeste_dock2_poster.jpg', still: 'art/celeste_dock2.webp', title: 'Knotted Tee', pos: 'center 20%', loop: true },
      { id: 'market', src: 'video/outfit_celeste_market.mp4', poster: 'video/outfit_celeste_market_poster.jpg', still: 'art/celeste_market.webp', title: 'Floral Sundress', pos: 'center 20%', loop: true },
      { id: 'hoodie', src: 'video/outfit_celeste_hoodie.mp4', poster: 'video/outfit_celeste_hoodie_poster.jpg', still: 'art/celeste_hoodie.webp', title: 'Ember Hoodie', pos: 'center 20%', loop: true },
      { id: 'firelight', src: 'video/outfit_celeste_firelight.mp4', poster: 'video/outfit_celeste_firelight_poster.jpg', still: 'art/celeste_bonfire_v2.webp', title: 'Firelight', pos: 'center 20%', loop: true },
      { id: 'midnight', src: 'video/outfit_celeste_midnight.mp4', poster: 'video/outfit_celeste_midnight_poster.jpg', still: 'art/celeste_midnight.webp', title: 'Midnight Robe', pos: 'center 20%', loop: true },
      { id: 'midface', src: 'video/outfit_celeste_midnight_face.mp4', poster: 'video/outfit_celeste_midnight_face_poster.jpg', still: 'art/celeste_midnight_face.webp', title: 'Midnight Close-up', pos: 'center 20%', loop: true },
      { id: 'midbust', src: 'video/outfit_celeste_midnight_bust.mp4', poster: 'video/outfit_celeste_midnight_bust_poster.jpg', still: 'art/celeste_midnight_bust.webp', title: 'Leaning In', pos: 'center 20%', loop: true },
      { id: 'midreach', src: 'video/outfit_celeste_midnight_reach.mp4', poster: 'video/outfit_celeste_midnight_reach_poster.jpg', still: 'art/celeste_midnight_reach.webp', title: 'Reaching For You', pos: 'center 20%', loop: true },
      { id: 'midsway', src: 'video/outfit_celeste_midnight_sway.mp4', poster: 'video/outfit_celeste_midnight_sway_poster.jpg', still: 'art/celeste_midnight_sway.webp', title: 'Robe Tease', pos: 'center 20%', loop: true },
      { id: 'midtease', src: 'video/outfit_celeste_midnight_tease.mp4', poster: 'video/outfit_celeste_midnight_tease_poster.jpg', still: 'art/celeste_midnight_tease.webp', title: 'Hair Flip and a Wink', pos: 'center 20%', loop: true },
      { id: 'midbounce', src: 'video/outfit_celeste_midnight_bounce.mp4', poster: 'video/outfit_celeste_midnight_bounce_poster.jpg', still: 'art/celeste_midnight_bounce.webp', title: 'Bed Bounce', pos: 'center 20%', loop: true }
    ],
    sable: [
      { id: 'stand', src: 'video/sable_loop_1.mp4', poster: 'video/sable_loop_1_poster.jpg', still: 'video/sable_loop_1_poster.jpg', title: 'Standing on the Beach', pos: 'center 20%', loop: true },
      { id: 'pool', src: 'video/sable_loop_2.mp4', poster: 'video/sable_loop_2_poster.jpg', still: 'video/sable_loop_2_poster.jpg', title: 'Standing at the Pool', pos: 'center 20%', loop: true },
      { id: 'kiss', src: 'video/sable.mp4', poster: 'video/sable_poster.jpg', still: 'art/sable_ending.webp', title: 'Blown Kiss', pos: 'center 20%' },
      { id: 'palms', src: 'video/sable_palms.mp4', poster: 'video/sable_palms_poster.jpg', still: 'art/sable_palms.webp', title: 'Through Her Lashes', pos: 'center 20%' },
      { id: 'jetski', src: 'video/sable_jetski.mp4', poster: 'video/sable_jetski_poster.jpg', still: 'art/sable_jetski.webp', title: 'Wind Smile', pos: '38% 14%' },
      { id: 'bar', src: 'video/outfit_sable_bar.mp4', poster: 'video/outfit_sable_bar_poster.jpg', still: 'art/sable_bar.webp', title: 'Bar Black', pos: 'center 20%', loop: true },
      { id: 'sport', src: 'video/outfit_sable_sport.mp4', poster: 'video/outfit_sable_sport_poster.jpg', still: 'art/sable_sport.webp', title: 'Open Water Sport', pos: 'center 20%', loop: true },
      { id: 'steam', src: 'video/outfit_sable_steam.mp4', poster: 'video/outfit_sable_steam_poster.jpg', still: 'art/sable_steam.webp', title: 'Steam Black', pos: 'center 20%', loop: true },
      { id: 'shirt', src: 'video/outfit_sable_shirt.mp4', poster: 'video/outfit_sable_shirt_poster.jpg', still: 'art/sable_shirt.webp', title: 'Open Shirt Goodbye', pos: 'center 20%', loop: true },
      { id: 'cabana', src: 'video/outfit_sable_cabana.mp4', poster: 'video/outfit_sable_cabana_poster.jpg', still: 'art/sable_cabana.webp', title: 'Cabana Gold Ring', pos: 'center 20%', loop: true },
      { id: 'yacht', src: 'video/outfit_sable_yacht.mp4', poster: 'video/outfit_sable_yacht_poster.jpg', still: 'art/sable_yacht.webp', title: 'Wind on the Deck', pos: 'center 20%', loop: true },
      { id: 'run', src: 'video/outfit_sable_run.mp4', poster: 'video/outfit_sable_run_poster.jpg', still: 'art/sable_run.webp', title: 'Sunrise Warm-Up', pos: 'center 20%', loop: true },
      { id: 'rooftop', src: 'video/outfit_sable_rooftop.mp4', poster: 'video/outfit_sable_rooftop_poster.jpg', still: 'art/sable_rooftop.webp', title: 'Over Her Shoulder', pos: 'center 20%', loop: true },
      { id: 'spa', src: 'video/outfit_sable_spa.mp4', poster: 'video/outfit_sable_spa_poster.jpg', still: 'art/sable_spa.webp', title: 'Spa Sip', pos: 'center 20%', loop: true },
      { id: 'dock', src: 'video/outfit_sable_dock.mp4', poster: 'video/outfit_sable_dock_poster.jpg', still: 'art/sable_dock.webp', title: 'Over the Sunglasses', pos: 'center 20%', loop: true },
      { id: 'corset', src: 'video/outfit_sable_corset.mp4', poster: 'video/outfit_sable_corset_poster.jpg', still: 'art/sable_corset.webp', title: 'The Bedpost', pos: 'center 20%', loop: true },
      { id: 'corlean', src: 'video/outfit_sable_corset_lean.mp4', poster: 'video/outfit_sable_corset_lean_poster.jpg', still: 'art/sable_corset_lean.webp', title: 'Come Here', pos: 'center 20%', loop: true },
      { id: 'corlie', src: 'video/outfit_sable_corset_lie.mp4', poster: 'video/outfit_sable_corset_lie_poster.jpg', still: 'art/sable_corset_lie.webp', title: 'Feet in the Air', pos: 'center 20%', loop: true },
      { id: 'corstretch', src: 'video/outfit_sable_corset_stretch.mp4', poster: 'video/outfit_sable_corset_stretch_poster.jpg', still: 'art/sable_corset_stretch.webp', title: 'The Long Stretch', pos: 'center 0%', loop: true },
      { id: 'corbounce', src: 'video/outfit_sable_corset_bounce.mp4', poster: 'video/outfit_sable_corset_bounce_poster.jpg', still: 'art/sable_corset_bounce.webp', title: 'Ridiculous Bed', pos: 'center 20%', loop: true },
      { id: 'corface', src: 'video/outfit_sable_corset_face.mp4', poster: 'video/outfit_sable_corset_face_poster.jpg', still: 'art/sable_corset_face.webp', title: 'Look at Me', pos: 'center 20%', loop: true }
    ]
  };

  const SHIP_LIST = Object.keys(SPRITE_FILES).map(function (k) { return SPRITE_FILES[k]; })
    .concat(Object.keys(BG_FILES).map(function (k) { return BG_FILES[k]; }));
  Object.keys(VIDEOS).forEach(function (who) {
    (VIDEOS[who] || []).forEach(function (clip) {
      if (clip.src) SHIP_LIST.push(clip.src);
      if (clip.poster) SHIP_LIST.push(clip.poster);
    });
  });

  const CAST = {
    aurelia: {
      name: 'Aurelia', age: 28, color: '#f0c36a',
      blurb: 'Warm at the desk, precise with a key, and teasing the moment she is off duty.'
    },
    mika: {
      name: 'Mika', age: 23, color: '#ff9ec4',
      blurb: 'Shy, clumsy, and braver than she sounds once the blush settles.'
    },
    celeste: {
      name: 'Celeste', age: 24, color: '#7ec8ff',
      blurb: 'Bubbly, athletic, and convinced the ocean is on her team.'
    },
    sable: {
      name: 'Sable', age: 27, color: '#ff7a68',
      blurb: 'Sultry, sure of herself, and in no hurry to pretend otherwise.'
    }
  };

  const OUTFITS = {
    aurelia: [
      { id: 'hostess', name: 'Ivory Desk Suit', hint: 'Seen at Friday check-in.', sprite: 'aurelia.hostess' },
      { id: 'pool', name: 'Off-Duty Gold', hint: 'Seen by the pool.', sprite: 'aurelia.pool' },
      { id: 'cocktail', name: 'Sunset Slip (Gold)', hint: 'Seen at the tiki bar.', sprite: 'aurelia.cocktail', legacy: true },
      { id: 'slip', name: 'Wine Slip', hint: 'Seen at the tiki bar after dark.', sprite: 'aurelia.slip' },
      { id: 'evening', name: 'Balcony Gold', hint: 'Seen in her ending.', sprite: 'aurelia.evening', legacy: true },
      { id: 'gala', name: 'Emerald Strapless', hint: 'Seen on the balcony, Sunday night.', sprite: 'aurelia.gala' },
      { id: 'travel', name: 'Sage Sundown', hint: 'Seen at the Monday dock.', sprite: 'aurelia.travel', legacy: true },
      { id: 'beach', name: 'Crimson Halter', hint: 'Seen on the sand, Saturday afternoon.', sprite: 'aurelia.beach' },
      { id: 'bonfire', name: 'Denim and Teal', hint: 'Seen at the bonfire, Saturday night.', sprite: 'aurelia.bonfire' },
      { id: 'date', name: 'Royal Blue Dinner', hint: 'Seen at dinner, Sunday evening.', sprite: 'aurelia.date' },
      { id: 'market', name: 'Night Market', hint: 'Seen at the night market, Sunday.', sprite: 'aurelia.market' },
      { id: 'dock', name: 'Sailor Stripes', hint: 'Seen at the Monday dock.', sprite: 'aurelia.dock' },
      { id: 'corset', name: 'Crimson Corset', hint: 'Seen on her night together.', sprite: 'aurelia.corset' }
    ],
    mika: [
      { id: 'maid', name: 'Maid Uniform', hint: 'Seen in your room.', sprite: 'mika.maid' },
      { id: 'beach', name: 'Ruffle White', hint: 'Seen on her day off.', sprite: 'mika.beach' },
      { id: 'market', name: 'Lantern Sundress', hint: 'Seen at the night market.', sprite: 'mika.market' },
      { id: 'evening', name: 'Lantern Night', hint: 'Seen in her ending.', sprite: 'mika.evening', legacy: true },
      { id: 'night', name: 'Lavender Satin', hint: 'Seen in her ending.', sprite: 'mika.night' },
      { id: 'shift', name: 'Summer Shift', hint: 'Seen on her Saturday morning shift.', sprite: 'mika.shift' },
      { id: 'pool', name: 'Mint Gingham', hint: 'Seen at the pool, Saturday.', sprite: 'mika.pool' },
      { id: 'boardwalk', name: 'Boardwalk Denim', hint: 'Seen on the boardwalk, Saturday afternoon.', sprite: 'mika.boardwalk' },
      { id: 'bonfire', name: 'Fireside Knit', hint: 'Seen at the bonfire, Saturday night.', sprite: 'mika.bonfire' },
      { id: 'festival', name: 'Lantern Yukata', hint: 'Seen at the lantern festival, Sunday.', sprite: 'mika.festival' },
      { id: 'dock', name: 'Lilac Boater', hint: 'Seen at the Monday dock.', sprite: 'mika.dock' },
      { id: 'corset', name: 'Maid Corset', hint: 'Seen on her night together.', sprite: 'mika.corset' }
    ],
    celeste: [
      { id: 'beach', name: 'Tide Blue', hint: 'Seen on the beach.', sprite: 'celeste.beach' },
      { id: 'surf', name: 'Board Day', hint: 'Seen with her board.', sprite: 'celeste.surf' },
      { id: 'bonfire', name: 'Bonfire Set', hint: 'Seen at the night beach.', sprite: 'celeste.bonfire', legacy: true },
      { id: 'hoodie', name: 'Ember Hoodie', hint: 'Seen at the night beach bonfire.', sprite: 'celeste.hoodie' },
      { id: 'evening', name: 'Starlight Blue', hint: 'Seen in her ending.', sprite: 'celeste.evening', legacy: true },
      { id: 'starlit', name: 'Cobalt Starlight', hint: 'Seen at low tide, Sunday night.', sprite: 'celeste.starlit' },
      { id: 'dock', name: 'Knotted Tee', hint: 'Seen at the Monday dock.', sprite: 'celeste.dock' },
      { id: 'market', name: 'Floral Sundress', hint: 'Seen at the night market.', sprite: 'celeste.market' },
      { id: 'midnight', name: 'Midnight Robe', hint: 'Seen on her night together.', sprite: 'celeste.midnight' }
    ],
    sable: [
      { id: 'palms', name: 'Palm Red', hint: 'Seen under the palms.', sprite: 'sable.palms' },
      { id: 'jetski', name: 'Open Water', hint: 'Seen on the jet ski.', sprite: 'sable.jetski', legacy: true },
      { id: 'tiki', name: 'Bar Red', hint: 'Seen at the tiki bar.', sprite: 'sable.tiki', legacy: true },
      { id: 'evening', name: 'Night Pool', hint: 'Seen in her ending.', sprite: 'sable.evening', legacy: true },
      { id: 'bar', name: 'Bar Black', hint: 'Seen at the tiki bar after dark.', sprite: 'sable.bar' },
      { id: 'sport', name: 'Open Water Sport', hint: 'Seen on the jet ski.', sprite: 'sable.sport' },
      { id: 'steam', name: 'Steam Black', hint: 'Seen at the closed pool.', sprite: 'sable.steam' },
      { id: 'shirt', name: 'Open Shirt', hint: 'Seen on the walk back from the yacht.', sprite: 'sable.shirt' },
      { id: 'run', name: 'Sunrise Red', hint: 'Seen on the beach path at sunrise.', sprite: 'sable.run' },
      { id: 'cabana', name: 'Cabana Black', hint: 'Seen at the pool cabanas, Saturday.', sprite: 'sable.cabana' },
      { id: 'rooftop', name: 'Rooftop Crimson', hint: 'Seen on the rooftop, Saturday night.', sprite: 'sable.rooftop' },
      { id: 'yacht', name: 'Yacht Linen', hint: 'Seen on the Sunday sail.', sprite: 'sable.yacht' },
      { id: 'spa', name: 'Spa Robe', hint: 'Seen at the spa, Sunday evening.', sprite: 'sable.spa' },
      { id: 'dock', name: 'Dock Black', hint: 'Seen at the Monday dock.', sprite: 'sable.dock' },
      { id: 'corset', name: 'Night Corset', hint: 'Seen on her night together.', sprite: 'sable.corset' }
    ]
  };

  const GALLERY = {
    aurelia_checkin: { who: 'aurelia', title: 'Check-In', caption: 'She gives you a shell key and a look that is not in the manual.', sprite: 'aurelia.hostess', video: 'aurelia.hostess' },
    aurelia_pool: { who: 'aurelia', title: 'Off Duty', caption: 'The lounger, the gold suit, and an afternoon she refuses to call a date.', sprite: 'aurelia.pool', video: 'aurelia.pool' },
    aurelia_cocktail: { who: 'aurelia', title: 'Last Call For Two', caption: 'Sunset, one glass of champagne, and a laugh she aims just past your shoulder.', sprite: 'aurelia.slip', video: 'aurelia.slip' },
    aurelia_smile: { who: 'aurelia', title: 'A Smile', caption: 'She smiles, already sure of Sunday.', sprite: 'aurelia.gala', video: 'aurelia.gala' },
    end_aurelia: { who: 'aurelia', title: 'The Key Stays Out', caption: 'A soft smile on the balcony, emerald against the dark.', sprite: 'aurelia.gala', video: 'aurelia.gala' },
    mika_meet: { who: 'mika', title: 'Under the Bed', caption: 'She blinks, flustered, then finds a sheepish smile.', sprite: 'mika.maid', video: 'mika.room' },
    mika_beach: { who: 'mika', title: 'Day Off', caption: 'She meant to read. The breeze had other plans for her hair.', sprite: 'mika.beach', video: 'mika.shore' },
    mika_market: { who: 'mika', title: 'Night Market', caption: 'Lantern light, her hair in the breeze, a smile meant for you.', sprite: 'mika.market', video: 'mika.sundress' },
    end_mika: { who: 'mika', title: 'Lanterns for Two', caption: 'Satin pajamas, lantern light, and she stops apologizing long enough to stay.', sprite: 'mika.night', video: 'mika.night' },
    celeste_beach: { who: 'celeste', title: 'The Break', caption: 'She waves with her whole arms, like the tide might miss it.', sprite: 'celeste.beach', video: 'celeste.string' },
    celeste_surf: { who: 'celeste', title: 'One Wave', caption: 'The blue cut-out, and a smile she aims at you.', sprite: 'celeste.surf', video: 'celeste.cutout' },
    celeste_bonfire: { who: 'celeste', title: 'Bonfire', caption: 'Firelight, a heather hoodie unzipped just enough, and a smile that was waiting for you.', sprite: 'celeste.hoodie', video: 'celeste.hoodie' },
    end_celeste: { who: 'celeste', title: 'Stay Through Sunday', caption: 'Low tide, starlight, cobalt, and she does not look away.', sprite: 'celeste.starlit', video: 'celeste.starlit' },
    sable_palms: { who: 'sable', title: 'Standing in the Shade', caption: 'Head up, red suit, and a smirk she does not hide.', sprite: 'sable.palms', video: 'sable.stand' },
    sable_jetski: { who: 'sable', title: 'Hold On', caption: 'Zip-front neoprene, short shorts, and sure of the afternoon.', sprite: 'sable.sport', video: 'sable.sport' },
    sable_tiki: { who: 'sable', title: 'Her Stool', caption: 'Black crop, sunset down, and no interest in pretending.', sprite: 'sable.bar', video: 'sable.bar' },
    end_sable: { who: 'sable', title: 'The Pool After Dark', caption: 'The closed pool, a black bikini, and she stays.', sprite: 'sable.steam', video: 'sable.steam' },
    suit_aurelia: { who: 'aurelia', title: 'Gold Suit', caption: 'The lounger look, unlocked when her weekend is yours.', sprite: 'aurelia.pool', video: 'aurelia.pool', section: 'SWIMSUITS', route: true },
    suit_mika: { who: 'mika', title: 'White Day Off', caption: 'The beach suit she wears when the uniform is off.', sprite: 'mika.beach', video: 'mika.shore', section: 'SWIMSUITS', route: true },
    suit_celeste: { who: 'celeste', title: 'Blue Break', caption: 'The string suit she waves in, before anyone is racing.', sprite: 'celeste.beach', video: 'celeste.string', section: 'SWIMSUITS', route: true },
    suit_celeste_surf: { who: 'celeste', title: 'Blue Cut-Out', caption: 'The cut-out one-piece, and the smile that comes with it.', sprite: 'celeste.surf', video: 'celeste.cutout', section: 'SWIMSUITS', route: true },
    look_aurelia_gala: { who: 'aurelia', title: 'Emerald Balcony', caption: 'Strapless emerald, a full moon, and a look she means to keep.', sprite: 'aurelia.gala', video: 'aurelia.gala', section: 'OUTFIT CHANGES' },
    look_aurelia_travel: { who: 'aurelia', title: 'Sage Sundown', caption: 'Off the desk for good: open linen, a wrap skirt, and a slow smile.', sprite: 'aurelia.travel', video: 'aurelia.travel', section: 'OUTFIT CHANGES' },
    look_aurelia_beach: { who: 'aurelia', title: 'Crimson Halter', caption: 'A crimson halter, a sarong knotted low, and a smile that has stopped checking the schedule.', sprite: 'aurelia.beach', video: 'aurelia.beach', section: 'OUTFIT CHANGES' },
    look_aurelia_bonfire: { who: 'aurelia', title: 'Denim and Teal', caption: 'A knotted denim shirt over teal, firelight on her skin, and nowhere else to be.', sprite: 'aurelia.bonfire', video: 'aurelia.bonfire', section: 'OUTFIT CHANGES' },
    look_aurelia_date: { who: 'aurelia', title: 'Royal Blue Dinner', caption: 'Royal-blue satin, candlelight, and a table for two she planned in advance.', sprite: 'aurelia.date', video: 'aurelia.date', section: 'OUTFIT CHANGES' },
    look_aurelia_market: { who: 'aurelia', title: 'Night Market', caption: 'Black satin, an emerald mini, and a paper lantern she swings like an alibi.', sprite: 'aurelia.market', video: 'aurelia.market', section: 'OUTFIT CHANGES' },
    look_aurelia_dock: { who: 'aurelia', title: 'Sailor Send-Off', caption: 'Stripes, white shorts, a captain\'s cap, and a goodbye she waves all the way to the boat.', sprite: 'aurelia.dock', video: 'aurelia.dock', section: 'OUTFIT CHANGES' },
    look_aurelia_corset: { who: 'aurelia', title: 'Crimson Corset', caption: 'Crimson satin, solid crimson stockings, a black robe, and candlelight. The desk is very far away.', sprite: 'aurelia.corset', video: 'aurelia.corset', section: 'OUTFIT CHANGES' },
    look_aurelia_corset_bed: { who: 'aurelia', title: 'Feet in the Air', caption: 'Stretched out on the sheets, chin on her hand, feet kicking, looking right at you.', sprite: 'aurelia.corlie', video: 'aurelia.corlie', section: 'OUTFIT CHANGES' },
    look_mika_shift: { who: 'mika', title: 'Summer Shift', caption: 'Pink and white, an armful of towels, and a blush she blames on the sun.', sprite: 'mika.shift', video: 'mika.shift', section: 'OUTFIT CHANGES' },
    look_mika_pool: { who: 'mika', title: 'Popsicle Oops', caption: 'Mint gingham, a sun hat, and one very disobedient popsicle.', sprite: 'mika.pool', video: 'mika.pool', section: 'OUTFIT CHANGES' },
    look_mika_boardwalk: { who: 'mika', title: 'Boardwalk Wave', caption: 'Yellow crop top, denim overalls, bubble tea, and a wave that is mostly nerves.', sprite: 'mika.boardwalk', video: 'mika.boardwalk', section: 'OUTFIT CHANGES' },
    look_mika_bonfire: { who: 'mika', title: 'Fireside Knit', caption: 'An oversized knit slipping off one shoulder, and a marshmallow she forgot to eat.', sprite: 'mika.bonfire', video: 'mika.bonfire', section: 'OUTFIT CHANGES' },
    look_mika_festival: { who: 'mika', title: 'Lantern Yukata', caption: 'Floral yukata, a red obi bow, a paper fan, and a candy apple.', sprite: 'mika.festival', video: 'mika.festival', section: 'OUTFIT CHANGES' },
    look_mika_dock: { who: 'mika', title: 'Boater Goodbye', caption: 'Lilac puff sleeves, a straw boater, and a wave that lasts the whole crossing.', sprite: 'mika.dock', video: 'mika.dock', section: 'OUTFIT CHANGES' },
    look_mika_corset: { who: 'mika', title: 'Maid Corset', caption: 'Black satin, white frills, solid black stockings, and a curtsy just for you.', sprite: 'mika.corset', video: 'mika.corset', section: 'OUTFIT CHANGES' },
    look_mika_corset_bed: { who: 'mika', title: 'Feet in the Air', caption: 'Chin on her hands, feet kicking, too shy to look away.', sprite: 'mika.corlie', video: 'mika.corlie', section: 'OUTFIT CHANGES' },
    look_mika_night: { who: 'mika', title: 'Lavender Night', caption: 'Satin and bows, hair across her smile, and no more apologies.', sprite: 'mika.night', video: 'mika.night', section: 'OUTFIT CHANGES' },
    look_celeste_starlit: { who: 'celeste', title: 'Cobalt Starlight', caption: 'Barefoot at low tide in cobalt, laughing at the stars.', sprite: 'celeste.starlit', video: 'celeste.starlit', section: 'OUTFIT CHANGES' },
    look_celeste_hoodie: { who: 'celeste', title: 'Ember Hoodie', caption: 'A cropped gray hoodie, zipper down just enough, firelight on her face.', sprite: 'celeste.hoodie', video: 'celeste.hoodie', section: 'OUTFIT CHANGES' },
    look_celeste_market: { who: 'celeste', title: 'Night Market', caption: 'A floral sundress, lantern light, and a smile that dares you to say something smooth.', sprite: 'celeste.market', video: 'celeste.market', section: 'OUTFIT CHANGES' },
    look_celeste_dock: { who: 'celeste', title: 'Knotted Tee', caption: 'A knotted tee, denim shorts, and a wave built to be remembered.', sprite: 'celeste.dock', video: 'celeste.dock', section: 'OUTFIT CHANGES' },
    look_celeste_midnight: { who: 'celeste', title: 'Midnight Robe', caption: 'Midnight satin, an open robe, and candlelight. She is leaning on the bedpost, waiting for you.', sprite: 'celeste.midnight', video: 'celeste.midnight', section: 'OUTFIT CHANGES' },
    look_celeste_midnight_close: { who: 'celeste', title: 'Closer', caption: 'A soft blush, a bitten lip, and a lock of hair tucked behind her ear.', sprite: 'celeste.midface', video: 'celeste.midface', section: 'OUTFIT CHANGES' },
    look_sable_run: { who: 'sable', title: 'Sunrise Warm-Up', caption: 'Red sports crop, black shorts, a ponytail, and a lane she does not share.', sprite: 'sable.run', video: 'sable.run', section: 'OUTFIT CHANGES' },
    look_sable_cabana: { who: 'sable', title: 'Cabana Gold Ring', caption: 'Black one-shoulder, a gold ring at the waist, and sunglasses she lowers on purpose.', sprite: 'sable.cabana', video: 'sable.cabana', section: 'OUTFIT CHANGES' },
    look_sable_rooftop: { who: 'sable', title: 'Over Her Shoulder', caption: 'Crimson satin, an open back, and a sip she makes you wait for.', sprite: 'sable.rooftop', video: 'sable.rooftop', section: 'OUTFIT CHANGES' },
    look_sable_yacht: { who: 'sable', title: 'Wind on the Deck', caption: 'Red halter, white linen, and a laugh the wind cannot take.', sprite: 'sable.yacht', video: 'sable.yacht', section: 'OUTFIT CHANGES' },
    look_sable_spa: { who: 'sable', title: 'Spa Sip', caption: 'Black satin robe, red underneath, and cucumber water she treats like champagne.', sprite: 'sable.spa', video: 'sable.spa', section: 'OUTFIT CHANGES' },
    look_sable_dock: { who: 'sable', title: 'Over the Sunglasses', caption: 'Black linen jumpsuit, a straw tote, and one long look over the lenses.', sprite: 'sable.dock', video: 'sable.dock', section: 'OUTFIT CHANGES' },
    look_sable_corset: { who: 'sable', title: 'The Bedpost', caption: 'Black satin trimmed in red, solid black stockings, and a red silk robe that is losing.', sprite: 'sable.corset', video: 'sable.corset', section: 'OUTFIT CHANGES' },
    look_sable_corset_bed: { who: 'sable', title: 'Feet in the Air', caption: 'Chin on her hands, feet kicking, and entirely sure who won.', sprite: 'sable.corlie', video: 'sable.corlie', section: 'OUTFIT CHANGES' },
    look_sable_bar: { who: 'sable', title: 'Bar Black', caption: 'Black crop, tight skirt, and sunglasses up for a sunset that lost.', sprite: 'sable.bar', video: 'sable.bar', section: 'OUTFIT CHANGES' },
    look_sable_sport: { who: 'sable', title: 'Open Water Sport', caption: 'Zip-front neoprene, short shorts, and the spray as her only excuse.', sprite: 'sable.sport', video: 'sable.sport', section: 'OUTFIT CHANGES' },
    look_sable_steam: { who: 'sable', title: 'Steam Black', caption: 'The closed pool, a black bikini, and a look that says come down.', sprite: 'sable.steam', video: 'sable.steam', section: 'OUTFIT CHANGES' },
    look_sable_shirt: { who: 'sable', title: 'Open Shirt Goodbye', caption: 'A knotted white shirt over red, and a goodbye she makes you watch.', sprite: 'sable.shirt', video: 'sable.shirt', section: 'OUTFIT CHANGES' },
    suit_sable: { who: 'sable', title: 'Red, Head Up', caption: 'Standing in the red suit, on the beach and at the pool.', sprite: 'sable.palms', video: 'sable.stand', section: 'SWIMSUITS', route: true }
  };

  const GALLERY_ORDER = [
    'aurelia_checkin', 'aurelia_pool', 'aurelia_cocktail', 'aurelia_smile', 'end_aurelia',
    'mika_meet', 'mika_beach', 'mika_market', 'end_mika',
    'celeste_beach', 'celeste_surf', 'celeste_bonfire', 'end_celeste',
    'sable_palms', 'sable_jetski', 'sable_tiki', 'end_sable',
    'look_aurelia_gala', 'look_aurelia_travel', 'look_aurelia_beach', 'look_aurelia_bonfire', 'look_aurelia_date', 'look_aurelia_market', 'look_aurelia_dock', 'look_aurelia_corset', 'look_aurelia_corset_bed', 'look_mika_night', 'look_mika_shift', 'look_mika_pool', 'look_mika_boardwalk', 'look_mika_bonfire', 'look_mika_festival', 'look_mika_dock', 'look_mika_corset', 'look_mika_corset_bed', 'look_celeste_starlit', 'look_celeste_hoodie', 'look_celeste_market', 'look_celeste_dock', 'look_celeste_midnight', 'look_celeste_midnight_close',
    'look_sable_bar', 'look_sable_sport', 'look_sable_steam', 'look_sable_shirt', 'look_sable_run', 'look_sable_cabana', 'look_sable_rooftop', 'look_sable_yacht', 'look_sable_spa', 'look_sable_dock', 'look_sable_corset', 'look_sable_corset_bed',
    'suit_aurelia', 'suit_mika', 'suit_celeste', 'suit_celeste_surf', 'suit_sable'
  ];

  function say(id, who, text, extra) {
    return Object.assign({ op: 'say', id: id, who: who, text: text }, extra || {});
  }
  function choice(id, who, options, extra) {
    return Object.assign({ op: 'choice', id: id, who: who, options: options }, extra || {});
  }
  function unlock(id, who, outfit, gallery) {
    const step = { op: 'unlock', id: id, who: who };
    if (outfit) step.outfit = outfit;
    if (gallery) step.gallery = gallery;
    return step;
  }
  function presence(id, who, n) {
    return { op: 'aff', id: id, who: who, n: n, quiet: true };
  }

  const SCENES = {
    friday_lobby: {
      id: 'friday_lobby', who: 'aurelia', bg: 'lobby', when: 'Friday',
      steps: [
        say('fl1', 'narr', 'The ferry leaves a white seam on the water and then forgets you. You are twenty-seven. The weekend is yours. Coral Key is already warmer than the city you left, and the lobby smells like teak, lilies, and somebody else\'s good vacation.'),
        say('fl2', 'narr', 'Palms press their shadows against the glass. The floor throws the afternoon back at the ceiling. At the desk, a woman in an ivory suit looks up as if she had both the timetable and a private bet on your face.'),
        unlock('fl3', 'aurelia', 'hostess', 'aurelia_checkin'),
        say('fl4', 'aurelia', 'Welcome to Coral Key. I am Aurelia. I am twenty-eight, so you can retire whatever number you were about to invent. The desk is mine until Sunday night. You, I have not filed yet.', { sprite: 'aurelia.hostess' }),
        say('fl5', 'aurelia', 'Reservation under a hopeful handwriting, ocean-view room, two nights, and a note that says you like the morning. Bold of you to plan a morning before you have met the island. Or me.', { sprite: 'aurelia.hostess' }),
        choice('fl6', 'aurelia', [
          { text: 'Tell her the suit is doing more work than the brochure.', aff: 5, sprite: 'aurelia.hostess', reply: 'Then the brochure should be jealous. Give me your name, {name}, and I will put it somewhere I can find without pretending to look.' },
          { text: 'Smile, and give your name like you mean to stay.', aff: 3, sprite: 'aurelia.hostess', reply: 'Plain looks good on you. Do not get shy about it later. I take notes, and I am unfair about rereading them.' },
          { text: 'Keep it to the reservation.', aff: 0, sprite: 'aurelia.hostess', reply: 'Efficient. I can work with efficient. I can also work with interesting, if you change your mind before the key cools.' }
        ], { sprite: 'aurelia.hostess' }),
        say('fl7', 'aurelia', 'The room faces the water. This shell is the key. If you lose it, you will have to come back and let me be kind about it, which I would enjoy more than the training allows.', { sprite: 'aurelia.hostess' }),
        choice('fl8', 'aurelia', [
          { text: 'Take the key and let the touch linger.', aff: 5, sprite: 'aurelia.hostess', reply: 'Careful. I am still on duty, and I am very good at noticing things I am not supposed to keep.' },
          { text: 'Thank her, and mean it.', aff: 3, sprite: 'aurelia.hostess', reply: 'Manners. I will add them to your file, next to the way you looked at the lilies and then at me, in that order. I noticed the order.' },
          { text: 'Take it and step back.', aff: 0, sprite: 'aurelia.hostess', reply: 'The shell will open the door either way. The rest of the weekend is less automatic. That is the fun part, if you allow fun.' }
        ], { sprite: 'aurelia.hostess' }),
        say('fl9', 'aurelia', 'Dinner is whenever you are hungry. I am at this desk until the lights change. Try not to need rescuing before then. Or do. I give excellent directions, and slightly compromised ones if you smile.', { sprite: 'aurelia.hostess' }),
        say('fl10', 'narr', 'She slides the welcome card across the teak, then gives you a second look that is not in any manual. The shell key is warm from her hand. The elevator is behind you. Her smile stays where it is, professional, and not only that.'),
        presence('fl11', 'aurelia', 2)
      ]
    },

    friday_room: {
      id: 'friday_room', who: 'mika', bg: 'room', when: 'Friday',
      steps: [
        say('fr1', 'narr', 'The room is linen, sea light, and a balcony that has already decided to spoil you. The bed is perfect. The space under it is not. A black skirt, white stockings, and a pair of polished shoes are sticking out, and something small clinks against the frame.'),
        say('fr2', 'narr', 'You say hello. The shoes kick. There is a wooden thump, a bright little "ow," and then she backs out on her knees in a rush, pink hair in her eyes, a dust cloth crushed in both hands like a white flag.'),
        unlock('fr3', 'mika', 'maid', 'mika_meet'),
        say('fr4', 'mika', 'I was cleaning. Under there. A coin rolled, or a shell, and I thought I had six more minutes because the ferry is always late and you are early and I hit my head. I am Mika. I am twenty-three. Please do not tell the front desk.', { sprite: 'mika.maid' }),
        {
          op: 'video', id: 'fr4b', video: 'mika.meet', who: 'mika', sprite: 'mika.maid',
          fallback: 'She blinks hard, finds you still there, and the sheepish smile arrives a second late.'
        },
        say('fr5', 'mika', 'She is nice. She is also my boss. Those can be the same fact and still be bad. The turndown is done. The mint was a lie I already ate. I am so sorry. I am saying sorry with my whole spine.', { sprite: 'mika.maid' }),
        choice('fr6', 'mika', [
          { text: 'Help her up and check the bump, gently.', aff: 5, sprite: 'mika.maid', reply: 'Oh. You are being kind and I am being a disaster. That is my usual order. The bump is fine. My pride filed a complaint and then fainted.' },
          { text: 'Laugh with her, not at her.', aff: 3, sprite: 'mika.maid', reply: 'You can laugh. I already did, on the inside, very loudly, and then I hit the bed again in spirit. Hi. Sorry. Hi.' },
          { text: 'Ask her to finish the room later.', aff: 0, sprite: 'mika.maid', reply: 'Right. Guest. Room. I will exist elsewhere. Professionally. Please forget the part where I was a rug with opinions.' }
        ], { sprite: 'mika.maid' }),
        say('fr7', 'mika', 'If you need towels, call the desk. Or open the door. I will probably be in the hall pretending I was dusting the air and not listening for whether you are the sort of guest who knocks back.', { sprite: 'mika.maid' }),
        choice('fr8', 'mika', [
          { text: 'Tell her you are glad the ferry was early.', aff: 5, sprite: 'mika.maid', reply: 'Do not say it like that. I will believe you. I believe people too fast. It is a whole problem. I am going to think about your voice while I fold towels, which is terrible technique.' },
          { text: 'Offer her the spare shell you found by the door.', aff: 3, sprite: 'mika.maid', reply: 'That is not my shell. I am keeping it anyway, as evidence that I was here and you were nice and the universe is occasionally on my side.' },
          { text: 'Nod, and let her escape.', aff: 0, sprite: 'mika.maid', reply: 'I will go. Walking. Upright. No more floors. Have a good everything. I will be normal later. Probably. Do not test it.' }
        ], { sprite: 'mika.maid' }),
        say('fr9', 'narr', 'She bows, remembers a bow belongs in the lobby and not a bedroom, turns a deeper pink, and leaves with the cloth held like a bouquet. The door clicks. From the hall, very quietly: "Sorry. Again. I am going. I went."'),
        say('fr10', 'narr', 'The room settles. The ocean keeps its own schedule outside the glass. Somewhere under the bed, a coin or a shell or nothing at all has won the afternoon. You are checked in. The weekend has already started without asking permission.'),
        presence('fr11', 'mika', 2)
      ]
    },

    saturday_open: {
      id: 'saturday_open', bg: 'beach', when: 'Saturday',
      steps: [
        say('so1', 'narr', 'Saturday arrives like a dare. The shell key still works. The island has more doors than the one it opened for you, and the light is the color of a postcard that got the truth right for once.'),
        say('so2', 'narr', 'Breakfast is fruit and coffee and a note in Aurelia\'s tidy hand: Off the desk today. Try not to get lost unless you want to be found. Down the staff corridor, someone pink-haired is humming off-key and then stopping, embarrassed at her own tune.'),
        say('so3', 'narr', 'You have the day. The pool deck shines. The beach is already laughing. Under the palms, a striped lounger is occupied by somebody who does not look surprised by anything, least of all you.'),
        say('so4', 'narr', 'One afternoon will not hold all of them. Pick the light you want to stand in. The rest of the island will keep.')
      ]
    },

    pool_gate: {
      id: 'pool_gate', bg: 'pool', when: 'Saturday',
      steps: [
        say('pg1', 'narr', 'The infinity pool pretends it is the ocean and almost gets away with it. Aurelia is off duty on a lounger, gold suit, hair down, one arm folded behind her head like the sun asked for a portrait and she negotiated.'),
        say('pg2', 'narr', 'Past the deck, where the tile gives up and the sand begins, a familiar pink head is losing a fight with a beach towel and a bottle of sunscreen. Mika notices you, startles, and waves with the towel still winning.'),
        choice('pg3', 'narr', [
          { text: 'Spend the afternoon with Aurelia.', scene: 'aurelia_pool' },
          { text: 'Find Mika on the sand.', scene: 'mika_day' }
        ])
      ]
    },

    aurelia_pool: {
      id: 'aurelia_pool', who: 'aurelia', bg: 'pool', when: 'Saturday', marks: 'day',
      steps: [
        say('ap1', 'narr', 'She sees you coming and does not pretend otherwise. The name tag is gone. The posture is not. Even horizontal, Aurelia looks like she could check a guest in with one eyebrow.'),
        unlock('ap2', 'aurelia', 'pool', 'aurelia_pool'),
        say('ap3', 'aurelia', 'If you tell the front office I said the word day off, I will deny it with a smile. Sit. The lounger is too large on purpose. I dislike shouting across a nice afternoon.', { sprite: 'aurelia.pool' }),
        say('ap4', 'aurelia', 'You are staring, which I priced in when I chose this suit. Gold is a professional risk. I am off the clock, {name}, not off the habit of noticing when someone likes what they see.', { sprite: 'aurelia.pool' }),
        choice('ap5', 'aurelia', [
          { text: 'Tell her the afternoon looks designed around her.', aff: 5, sprite: 'aurelia.pool', reply: 'Flattery with good posture. Keep going. I have decided to be susceptible, just for today, and I want it on the record.' },
          { text: 'Ask how she spends a day when nobody needs a key.', aff: 3, sprite: 'aurelia.pool', reply: 'Badly, until someone interesting walks onto my deck. You are repairing my schedule. Do not look so pleased. Or do.' },
          { text: 'Talk about the view, and only the view.', aff: 0, sprite: 'aurelia.pool', reply: 'The ocean is very blue. I am also right here. We can do the scenic route if you need a minute. I have minutes. I would rather spend them.' }
        ], { sprite: 'aurelia.pool' }),
        say('ap5b', 'narr', 'The afternoon drifts from the pool toward the water. She vanishes into a cabana and comes back down the sand in a crimson halter bikini and a sarong knotted low on one hip, gold hoops catching the light, hair loose, as if the gold suit was only the first sentence.', { sprite: 'aurelia.beach', outfit: 'beach', bg: 'beach' }),
        unlock('ap5c', 'aurelia', 'beach', 'look_aurelia_beach'),
        say('ap6', 'narr', 'She shifts to make room on the lounger, and the space she leaves is exactly the width of a person who has been thought about. Surf ticks the sand. A gull complains. Aurelia ignores the gull with professional focus.', { sprite: 'aurelia.beach', bg: 'beach' }),
        say('ap7', 'aurelia', 'I like the way you checked in. Most people treat the desk like a counter. You treated it like a conversation. Dangerous habit. I encourage it.', { sprite: 'aurelia.beach', bg: 'beach' }),
        choice('ap8', 'aurelia', [
          { text: 'Ask if Sunday is when she stops being professional.', aff: 5, sprite: 'aurelia.beach', reply: 'Sunday is when I kiss someone if they have earned the balcony. Today I am only off duty. Try to survive the distinction. I am barely managing it.' },
          { text: 'Say you will take the scenic route, slowly.', aff: 3, sprite: 'aurelia.beach', reply: 'Slow is allowed. Staring is allowed. Cowardice is a waste of a very good suit and a better afternoon. Stay anyway.' },
          { text: 'Keep a polite distance on the lounger.', aff: 0, sprite: 'aurelia.beach', reply: 'Polite is a kind of distance. I can feel it from here. The sea will forgive you. I am still deciding, which is more than polite deserves.' }
        ], { sprite: 'aurelia.beach' }),
        say('ap9', 'narr', 'She leans in until you can smell sunscreen and lilies, and she stops a breath short of a kiss, smiling like the almost was the point of the hour. "Go see the island," she says. "Come find me when the lights change. I will not be behind a desk."', { sprite: 'aurelia.beach', bg: 'beach' }),
        say('ap10', 'aurelia', 'And {name}? If anyone asks, you were asking about towel policy. I have a reputation, and I intend to ruin it on my own schedule.', { sprite: 'aurelia.beach', bg: 'beach' }),
        presence('ap11', 'aurelia', 4)
      ]
    },

    mika_day: {
      id: 'mika_day', who: 'mika', bg: 'beach', when: 'Saturday', marks: 'day',
      steps: [
        say('md0', 'narr', 'Saturday starts in the staff corridor, where the sea shows up in every window like a guest who arrived early. Mika is finishing the morning round in a pink summer uniform, a frilled apron and white knee socks, an armful of towels stacked up to her chin.', { sprite: 'mika.shift', outfit: 'shift', bg: 'lobby' }),
        unlock('md0b', 'mika', 'shift', 'look_mika_shift'),
        say('md0c', 'mika', 'Oh. Good morning. Guest. You. These are your towels, actually, or they will be, or they are somebody\'s. My shift ends in four minutes and then I am a person on a day off. Please wait for the person. She is much more coherent.', { sprite: 'mika.shift', outfit: 'shift', bg: 'lobby' }),
        say('md1', 'narr', 'The sand just past the pool is brighter than the brochure. Mika stands in a white ruffled suit, hair trying to leave for the horizon, both hands on a towel that has achieved sentience and malice. She sees you and makes a sound like a kettle.'),
        unlock('md2', 'mika', 'beach', 'mika_beach'),
        say('md3', 'mika', 'This is my day off. I am being a person. Persons stand on beaches and do not trip over towels. I am working on the second part. Hi. You came this way on purpose. That is new information and I need a second.', { sprite: 'mika.beach' }),
        say('md4', 'mika', 'I packed a book. The book is in my shoe so it would not get wet, which means I cannot wear the shoe, which means I am a genius. Do not look at me like I am cute. I will fall down out of spite.', { sprite: 'mika.beach' }),
        choice('md5', 'mika', [
          { text: 'Help with the towel, and stay in her sunny orbit.', aff: 5, sprite: 'mika.beach', reply: 'You are good at corners. I am good at panic. Between us we might make one functional picnic. Sit closer. I mean, if you want. I want. That is the sentence.' },
          { text: 'Tell her the day off looks like it fits.', aff: 3, sprite: 'mika.beach', reply: 'It is itchy in a nice way. Like a tag I refuse to cut off because it proves I am not on shift. You can sit. The towel voted yes. I overruled it anyway.' },
          { text: 'Stay standing, a little apart.', aff: 0, sprite: 'mika.beach', reply: 'Okay. Standing is a plan. I can stand. I have legs. They are doing their best. We can talk like two flags. This is fine. I am fine.' }
        ], { sprite: 'mika.beach' }),
        say('md6', 'narr', 'You end up on the towel anyway, because the wind files a complaint and she grabs your wrist so you will not blow away, then stares at her own hand like it forged her signature. The water is the color of glass someone was proud of.'),
        say('md7', 'mika', 'I practice conversations in the linen closet. Today\'s practice was "hello, nice weather, please do not notice that I like you." I have already failed the third clause. The weather is nice, though. I would like that on the record.', { sprite: 'mika.beach' }),
        choice('md8', 'mika', [
          { text: 'Say you noticed, and you like her too.', aff: 5, sprite: 'mika.beach', reply: 'Oh no. Okay. Good no. I am going to put my face in my hands and also stay right here. Do not take it back. I will know. I am bad at many things and not that.' },
          { text: 'Tease her, gently, about the book in the shoe.', aff: 3, sprite: 'mika.beach', reply: 'The book is a romance. Obviously. The heroine does not keep her literature in footwear. I am innovating. Stop smiling like that. No, do not stop. I changed my mind.' },
          { text: 'Change the subject to the tide.', aff: 0, sprite: 'mika.beach', reply: 'The tide is coming in. That is a fact. Facts are safe. I like you in an unsafe way and I will put that in a drawer and sit on the drawer. The tide is very punctual.' }
        ], { sprite: 'mika.beach' }),
        say('md8b', 'narr', 'When the sun gets serious she drags you up to the pool and disappears into a cabana. She comes back in a mint gingham ruffle bikini, a white sun hat and an open cotton shirt, holding a strawberry popsicle like a trophy she has not earned yet.', { sprite: 'mika.pool', outfit: 'pool', bg: 'pool' }),
        unlock('md8c', 'mika', 'pool', 'look_mika_pool'),
        say('md8d', 'mika', 'Do not watch me eat this, it is a private struggle. It is melting faster than I can be cute. It is. Oh. Oh no. Oops. It dripped. Right there. Do not look. Okay, you looked. Hand me a napkin and pretend this is elegant.', { sprite: 'mika.pool', outfit: 'pool', bg: 'pool' }),
        say('md9', 'narr', 'The afternoon loosens. She tells you about the worst guest, who asked for seventeen towels and a seagull divorce, and about the best guest, who she refuses to admit is you until she admits it and then hides in her hair. The sun slips. Lanterns wake up along the coast road.'),
        say('md9b', 'narr', 'By the boardwalk she has traded the pool for a yellow crop top, denim overall shorts with one strap undone, white sneakers and a bubble tea, waving at you from the ice cream stand as if you might have forgotten what she looks like in the last ten minutes.', { sprite: 'mika.boardwalk', outfit: 'boardwalk' }),
        unlock('md9c', 'mika', 'boardwalk', 'look_mika_boardwalk'),
        say('md10', 'mika', 'The night market opens when the sky goes juice-colored. I get nervous alone. I also want grilled pineapple and to show you the good stall, the one that does not yell. Come with me. That was brave. I am going to be brave again if you say yes, and also if you say no, but worse.', { sprite: 'mika.boardwalk', outfit: 'boardwalk' }),
        choice('md11', 'mika', [
          { text: 'Offer her your arm for the walk into town.', aff: 5, sprite: 'mika.boardwalk', reply: 'An arm. I have seen arms. I have not been offered one like a person in a song. I will take it. If I trip, we are going down as a team, which is romantic, medically speaking.' },
          { text: 'Say you wanted to see the market anyway, with her.', aff: 3, sprite: 'mika.boardwalk', reply: 'With me is the important half of that sentence. I am keeping it. Let me find my shoe. The book can stay. It has had enough plot for one day.' },
          { text: 'Hesitate, then go because she asked.', aff: 0, sprite: 'mika.boardwalk', reply: 'Hesitation noted, attendance appreciated. I will not make it weird. I will make it a little weird. It is my craft. Pineapple. Walking. No more speeches. One more speech. Thank you.' }
        ], { sprite: 'mika.boardwalk', outfit: 'boardwalk' }),
        say('md12', 'narr', 'Town is paper lanterns, sweet smoke, and a cobbled lane that shines like it has been polished by a hundred good evenings. Mika has changed into a floral sundress and a little purse she holds like it might escape. She looks back to be sure you are real.'),
        unlock('md13', 'mika', 'market', 'mika_market'),
        say('md14', 'mika', 'This one. The pineapple. And the one with the terrible pun on the sign, we skip that one, he knows my name and uses this power for evil. Stay where I can see you. I get brave and then I get lost. Sometimes both.', { sprite: 'mika.market' }),
        {
          op: 'video', id: 'md14b', video: 'mika.market', who: 'mika', sprite: 'mika.market',
          fallback: 'She looks back over her shoulder, hair lifting, and the wink is so quick she might deny it.'
        },
        choice('md15', 'mika', [
          { text: 'Buy the pineapple and share it from one stick.', aff: 5, sprite: 'mika.market', reply: 'Sharing is a trap and I am in it. You have sugar on your thumb. I am going to think about that the whole walk home and pretend I am thinking about fruit.' },
          { text: 'Let her lead, and tell her the dress was worth the wait.', aff: 3, sprite: 'mika.market', reply: 'I changed three times. The first two were cowardice with sleeves. This one is me deciding you could look. You are looking. I did the math and the math was you.' },
          { text: 'Keep the evening light and polite.', aff: 0, sprite: 'mika.market', reply: 'Polite is nice. Polite is also a door I do not know how to knock on. I will knock anyway, later, when I have more pineapple and fewer witnesses.' }
        ], { sprite: 'mika.market' }),
        say('md16', 'narr', 'You walk back along the water with the lanterns behind you and her shoulder finding yours every few steps, as if by accident, as if by a plan she is too shy to file. At the resort path she stops, folds her hands, and unfolds them.'),
        say('md16b', 'narr', 'Down on the resort beach someone has left a bonfire burning low. She ducks into the staff hut and comes back in an oversized cream knit that slips off one shoulder, a pink bandeau and white shorts, sleeves over her hands, a marshmallow on a stick she keeps forgetting to toast.', { sprite: 'mika.bonfire', outfit: 'bonfire', bg: 'night' }),
        unlock('md16c', 'mika', 'bonfire', 'look_mika_bonfire'),
        say('md17', 'mika', 'Today was my favorite shift, and I was not on shift. If I dream about the towel, ignore that. If I dream about you, that is classified. Good night, {name}. I will try not to be under any furniture when you get back.', { sprite: 'mika.bonfire', outfit: 'bonfire', bg: 'night' }),
        presence('md18', 'mika', 6)
      ]
    },

    celeste_day: {
      id: 'celeste_day', who: 'celeste', bg: 'beach', when: 'Saturday', marks: 'day',
      steps: [
        say('cd1', 'narr', 'The beach is a bright argument the ocean is winning, happily. A guest with sun in her hair and both arms in the air waves like she is signaling a ship. The ship is you. She has already decided.'),
        unlock('cd2', 'celeste', 'beach', 'celeste_beach'),
        say('cd3', 'celeste', 'Yes! You! I have been saving this stretch of water and it is rude to keep a stretch waiting. I am Celeste. Twenty-four. I surf, I run, I make friends at a volume the resort has asked me to consider. I considered it. No.', { sprite: 'celeste.beach' }),
        say('cd4', 'celeste', 'You have weekend written all over you. Weekend is my favorite sport. I am on a break from a break. Come closer, the sand is not going to introduce us and I already started without it.', { sprite: 'celeste.beach' }),
        choice('cd5', 'celeste', [
          { text: 'Jog down into her splash and match her grin.', aff: 5, sprite: 'celeste.beach', reply: 'There you are! I knew your knees could do that. Team Celeste just drafted you. The ocean already voted yes. I voted louder.' },
          { text: 'Wave back and ask if she teaches beginners.', aff: 3, sprite: 'celeste.beach', reply: 'I teach enthusiasm. Balance is a rumor we chase. You will be great, or you will be hilarious, and I like both with my whole chest. Come on.' },
          { text: 'Stay up on the dry sand.', aff: 0, sprite: 'celeste.beach', reply: 'Dry sand is a valid lifestyle. It is also a waste of a perfectly good dare. I will come to you. See? Compromise. I am growing. The tide is not.' }
        ], { sprite: 'celeste.beach' }),
        say('cd6', 'narr', 'She talks the way other people run, easy and glad to be tired later. A white board is planted in the sand like a flag. She spins it up onto her hip and the water applauds in small crashes. Her blue suit is practical and also, clearly, a choice.'),
        unlock('cd7', 'celeste', 'surf', 'celeste_surf'),
        say('cd8', 'celeste', 'Rule one, you do not have to stand. Rule two, if you fall, fall toward the fun. Rule three, I am going to show off a little and you are going to pretend it is instruction. Ready, {name}? Say ready. It helps my nerves, which I hide in shouting.', { sprite: 'celeste.surf' }),
        {
          op: 'video', id: 'cd8b', video: 'celeste.surf', who: 'celeste', sprite: 'celeste.surf',
          fallback: 'She smiles, blinks, and lets the wet hair blow across the grin.'
        },
        choice('cd9', 'celeste', [
          { text: 'Say ready, and mean it.', aff: 5, sprite: 'celeste.surf', reply: 'Ready is my favorite word in your mouth. Again later, in a different context, if the weekend goes my way. Paddle! I will be the loud one behind you, which is always.' },
          { text: 'Admit you might fall, and go anyway.', aff: 3, sprite: 'celeste.surf', reply: 'Falling is just surfing with extra steps. I fall on purpose sometimes so nobody feels lonely about it. Not today. Today I want you to see me fly a little. Watch my hands, then my face. Mostly my face.' },
          { text: 'Offer to watch from the shore.', aff: 0, sprite: 'celeste.surf', reply: 'Audience is a job. I accept your application and I am also going to drag you in up to the knees, because watching is nicer when you are glittering. Terms and conditions.' }
        ], { sprite: 'celeste.surf' }),
        say('cd10', 'narr', 'The next hour is salt, shouting, and her laugh every time the board wins. She is good. She is also showing off for an audience of one, and she checks, between waves, that the audience is still you. It is.'),
        say('cd11', 'celeste', 'You did not drown and you did not flee. That is a perfect score. I am keeping you for the evening roster if the evening roster wants you. There is a bonfire when the sky goes navy. I save a blanket. I am saying that like a casual athlete and not like a person with a plan.', { sprite: 'celeste.surf' }),
        choice('cd12', 'celeste', [
          { text: 'Tell her to save the blanket with your name on it.', aff: 5, sprite: 'celeste.surf', reply: 'Name written. In my head, in huge letters, with a heart I will deny if asked and confirm if kissed. Later. Race you to the showers. Loser carries the board. I never lose. Except on purpose, starting now.' },
          { text: 'Say the bonfire sounds like the right kind of tired.', aff: 3, sprite: 'celeste.surf', reply: 'Right kind of tired is my love language, next to snacks and people who paddle back out. I will look for you. I look obvious. It is part of the brand.' },
          { text: 'Say you might turn in early.', aff: 0, sprite: 'celeste.surf', reply: 'Early is a tragedy I will allow and then complain about, cheerfully, to the fire. If you change your mind, the blanket is the blue one. I am the loud one. You cannot miss either of us.' }
        ], { sprite: 'celeste.surf' }),
        say('cd13', 'narr', 'She bumps your shoulder with hers on the walk up, a full-body punctuation mark, and peels off toward the outdoor showers still talking. The beach keeps her outline for a second in the glare. Your arms feel used in a way you do not mind. The day is brighter than when it started.'),
        presence('cd14', 'celeste', 6)
      ]
    },

    sable_day: {
      id: 'sable_day', who: 'sable', bg: 'beach', when: 'Saturday', marks: 'day',
      steps: [
        say('sd0', 'narr', 'Saturday, barely sunrise. The beach path is empty except for one runner who clearly considers it hers: red sports crop, black running shorts, a black ponytail swinging like a metronome. She stops in front of you to stretch, as if you were scenery she had booked.', { sprite: 'sable.run', outfit: 'run', bg: 'beach' }),
        unlock('sd0b', 'sable', 'run', 'look_sable_run'),
        say('sd0c', 'sable', 'Morning. You are standing in my lane. Keep up, or enjoy the view from behind. Both are allowed. Only one of them gets you my name.', { sprite: 'sable.run', outfit: 'run', bg: 'beach' }),
        say('sd1', 'narr', 'Later, under the palms, the light goes striped. The runner from sunrise, now in a red suit with her black hair wet, has claimed the lounger, one knee up, sunglasses nowhere yet because she wants you to see her eyes do the work. She looks you over like a menu she already intends to order from.'),
        unlock('sd2', 'sable', 'palms', 'sable_palms'),
        say('sd3', 'sable', 'You found the good shade. Most people walk past it on their way to being busy. I am Sable. Twenty-seven. I am on nobody\'s schedule, including the resort\'s, which has learned to live with the disappointment.', { sprite: 'sable.palms' }),
        {
          op: 'video', id: 'sd3b', video: 'sable.palms', who: 'sable', sprite: 'sable.palms',
          fallback: 'She holds your look with her head up, and the smirk arrives right on time.'
        },
        say('sd4', 'sable', 'Sit. The chair was waiting. So was I, if we are telling the truth, and I prefer the truth. It saves the afternoon for better games than small talk. You can still have small talk. I will make it expensive.', { sprite: 'sable.palms' }),
        choice('sd5', 'sable', [
          { text: 'Sit close enough that she has to mean it.', aff: 5, sprite: 'sable.palms', reply: 'There. Honesty looks good in this light. You may keep looking. I wore this so the looking would have somewhere useful to land.' },
          { text: 'Ask what the better games are.', aff: 3, sprite: 'sable.palms', reply: 'Speed. Attention. A jet ski I do not lend. And the game where you pretend you are only here for the shade while I pretend to believe you. I am losing on purpose.' },
          { text: 'Stay at the edge of the shade.', aff: 0, sprite: 'sable.palms', reply: 'Edge of the shade is still my shade. Brave, in a cautious way. I can work with cautious. I just do not intend to stay there with you.' }
        ], { sprite: 'sable.palms' }),
        say('sd6', 'narr', 'She talks low, unhurried, about nothing that matters and everything that does: which bartender waters the drinks, which path avoids the wedding photos, which hour of the day she likes a person best. She is looking at you during that last one. She does not blink it away.'),
        say('sd7', 'sable', 'I keep a jet ski past the rocks. Fast, loud, and no room for pretending you do not want to hold on. Come for a loop. If you hate it, I will bring you back and only tease you for a year.', { sprite: 'sable.palms' }),
        unlock('sd8', 'sable', 'sport', 'sable_jetski'),
        say('sd8b', 'narr', 'She vanishes behind a palm and comes back in black-and-red neoprene, the crop top zipped exactly as high as a rule requires, the midriff left out of it on purpose, the shorts cut for speed and for being looked at.', { sprite: 'sable.sport' }),
        say('sd8c', 'sable', 'Do not get sentimental about the red. Spray is rude and neoprene is practical. The practical part is also the part you are staring at. I will allow it until the engine starts.', { sprite: 'sable.sport' }),
        say('sd9', 'narr', 'The ski is silver and impatient. Sable takes the front as if the ocean asked her to drive and she agreed on her terms. Spray climbs. The island shrinks into a green sentence. She glances back, hair a black flag, and tips her chin at the grip.'),
        say('sd10', 'sable', 'Hands on the grips, or around my waist if you want to stay aboard. I am going to open it up, {name}. Hold on like you mean to arrive with me.', { sprite: 'sable.sport' }),
        {
          op: 'video', id: 'sd10b', video: 'sable.jetski', who: 'sable', sprite: 'sable.sport',
          fallback: 'She looks back with a close-mouthed smile, hair a black flag in the wind.'
        },
        choice('sd11', 'sable', [
          { text: 'Hold on, close, and tell her not to spare you.', aff: 5, sprite: 'sable.sport', reply: 'Good. I hate spare. Keep that grip. If you laugh, I will go faster. If you swear, I will go faster. I am consistent. So is the sea. We are not.' },
          { text: 'Hold on, and ask her to show you the pretty line first.', aff: 3, sprite: 'sable.sport', reply: 'Pretty first, wicked after. I respect a person with a sequence. Watch the cove. Then watch me. The cove will still be there. I am the view that moves.' },
          { text: 'Ask her to keep it gentle.', aff: 0, sprite: 'sable.sport', reply: 'Gentle is available. It is not what you came down the path for, but I can be generous. Hands stay. I still like the way you listen. Do it closer.' }
        ], { sprite: 'sable.sport' }),
        say('sd12', 'narr', 'Wind takes the rest of the conversation. What is left is her shoulder under your chin when the turn sharpens, the zip pull of her sport top warm against your jaw, and a laugh she does not bother to hide. She brings you back in a wide arc, slower at the end, as if the dock is a secret she is willing to share.'),
        choice('sd13', 'sable', [
          { text: 'Tell her you want the evening version of that ride.', aff: 5, sprite: 'sable.sport', reply: 'Evening version does not need an engine. Tiki bar, sunset, my stool. If you sit with someone else I will live, and I will also make you regret the upholstery. Come find me.' },
          { text: 'Say the cove was worth the grip.', aff: 3, sprite: 'sable.sport', reply: 'The cove is fine. The grip is what I will replay. You can buy me a drink later and pretend it is about the view. I will let you pretend for one sip.' },
          { text: 'Thank her for the lift and leave it there.', aff: 0, sprite: 'sable.sport', reply: 'Polite landing. Cute. The bar is there if your courage catches up with your hands. They were ahead of you today. I liked them.' }
        ], { sprite: 'sable.sport' }),
        say('sd14', 'narr', 'She kills the engine and the world gets loud with ordinary water again. Sable stays seated a moment longer than she needs to, looking at you over her shoulder, pleased and not humble about it. Then she hops to the dock and walks up the sand without checking whether you follow. She does not have to.'),
        say('sd14b', 'narr', 'By the time you reach the pool she has a cabana, a lounger and a waiter who already knows her order. She has also changed: a black one-shoulder swimsuit with a gold ring at the waist, gold hoops, aviators pushed up into her hair.', { sprite: 'sable.cabana', outfit: 'cabana', bg: 'pool' }),
        unlock('sd14c', 'sable', 'cabana', 'look_sable_cabana'),
        say('sd14d', 'sable', 'Red is for the sea. Black is for sitting still and being looked at. Sit on the end of my lounger. I will lower the sunglasses when I want you to see me looking. That will be soon.', { sprite: 'sable.cabana', outfit: 'cabana', bg: 'pool' }),
        presence('sd15', 'sable', 6)
      ]
    },

    dusk_open: {
      id: 'dusk_open', bg: 'night', when: 'Saturday night',
      steps: [
        say('do1', 'narr', 'Dusk folds the island along the waterline. The pool goes dark. The path lights wake up one by one, small moons somebody planted for people who are not ready to be indoors.'),
        say('do2', 'narr', 'Two invitations are still open, whether or not anyone wrote them down. The tiki bar is a thatched laugh at the end of the sand, bottles glowing, sunset doing indecent work on the tide. Down the other way, a bonfire is already talking to itself.'),
        say('do3', 'narr', 'You smell citrus, smoke, and salt. The weekend is halfway gone and not sorry. Pick the dark you want to stand in.')
      ]
    },

    tiki_gate: {
      id: 'tiki_gate', bg: 'tiki', when: 'Saturday night',
      steps: [
        say('tg1', 'narr', 'The tiki bar has no walls worth mentioning. String lights do the work of a roof. Aurelia is there in a wine-red slip of a dress, a champagne glass in one hand, the desk finally someone else\'s problem. She looks relieved and dangerous in equal amounts.'),
        say('tg2', 'narr', 'At the rail, Sable has sunglasses pushed into her hair in a black satin crop top and a skirt that clears the stool by a rumor, as if the red suit had only been the day shift. She catches your eye and pats the stool beside her, unhurried, certain you saw it. Both of them did.'),
        choice('tg3', 'narr', [
          { text: 'Sit with Aurelia at the bar.', scene: 'aurelia_night' },
          { text: 'Go to Sable.', scene: 'sable_night' }
        ])
      ]
    },

    aurelia_night: {
      id: 'aurelia_night', who: 'aurelia', bg: 'tiki', when: 'Saturday night', marks: 'night',
      outfit: { aurelia: 'slip' },
      steps: [
        say('an1', 'narr', 'She turns the neighboring stool with her ankle, a small competent magic, and waits. Up close the dress is the color of good wine held to the last light on the water. The glass sweats. So, quietly, do you.'),
        unlock('an2', 'aurelia', 'slip', 'aurelia_cocktail'),
        say('an2b', 'aurelia', 'Wine, not gold. Gold was daylight and the desk. This is what I wear when a sunset has been told it can leave. You may say something clever about the straps. I will pretend to be unmoved.'),
        say('an3', 'aurelia', 'I told them I was taking the evening for research. The research is whether you would come. Early results are promising. Sit, {name}. The sunset is officially off duty, which makes two of us.', { sprite: 'aurelia.cocktail' }),
        {
          op: 'video', id: 'an3b', video: 'aurelia.tiki', who: 'aurelia', sprite: 'aurelia.cocktail',
          fallback: 'She laughs, bright as the string lights, and glances sideways as if the sunset were in on it.'
        },
        say('an4', 'aurelia', 'I spent all day not texting the front desk to ask where you were. Growth. You may reward it with attention, a story, or the truth about who you thought about between breakfast and now. I can survive any of the three. I have preferences.', { sprite: 'aurelia.cocktail' }),
        choice('an5', 'aurelia', [
          { text: 'Tell her the afternoon kept turning into her.', aff: 5, sprite: 'aurelia.cocktail', reply: 'Good. I dislike being a detour. Come here, closer than the stool was built for. I will not kiss you over a bar. I want a door, a moon, and no audience. Tomorrow.' },
          { text: 'Ask what she drinks when nobody is ordering.', aff: 3, sprite: 'aurelia.cocktail', reply: 'This, slowly, and then water, because I intend to remember the way you look in this light. Flirting is better when I can quote it in the morning.' },
          { text: 'Keep the talk light, about the bar.', aff: 0, sprite: 'aurelia.cocktail', reply: 'The bar is charming. I am more so. We can discuss citrus for as long as you need. I am patient. I am also not blind, and you did sit down.' }
        ], { sprite: 'aurelia.cocktail' }),
        say('an6', 'narr', 'Music from somewhere with a worse roof drifts over the sand. Aurelia listens with her head tipped, then hooks one finger in the air between you, not quite touching, close enough that the not-touching is the touch.'),
        say('an7', 'aurelia', 'I am good at rooms. Lobbies, desks, the correct distance. I am less interested in the correct distance tonight. If you walk me as far as the path and no farther, I will still call it a win. I would like a larger win. I am saying so while I still have a professional vocabulary left.', { sprite: 'aurelia.cocktail' }),
        choice('an8', 'aurelia', [
          { text: 'Walk her as far as she wants, and say so.', aff: 5, sprite: 'aurelia.cocktail', reply: 'Careful. I want the balcony, your name said properly, and the kind of kiss that ends the sentence. Not here. I want to want it until Sunday and then stop wanting and start having. Stay in that future with me.' },
          { text: 'Tell her the correct distance can retire.', aff: 3, sprite: 'aurelia.cocktail', reply: 'Retirement party of one rule. I accept. Finish your drink. Look at me while you do it. There. That is already better customer service than I am supposed to give.' },
          { text: 'Offer to see her to the lobby, properly.', aff: 0, sprite: 'aurelia.cocktail', reply: 'Properly is a sweet little cage. I will walk in it for one path, because you asked nicely, and I will spend the walk thinking about the door I would rather open. You may join that thought whenever you are ready.' }
        ], { sprite: 'aurelia.cocktail' }),
        say('an9', 'narr', 'She finishes the glass and leaves it squared to the bar, a last bit of desk in her. On the path her hand finds the inside of your elbow, light, exact, and she does not kiss you. She lets the not-kissing stand between you like a promise with good posture.'),
        say('an9b', 'narr', 'The path ends at a driftwood fire someone built low and friendly on the sand. Aurelia says she needs two minutes and a cabana door, and returns with a denim shirt knotted over a teal bikini top, black shorts, and the posture of a woman who has stopped checking her watch.', { sprite: 'aurelia.bonfire', outfit: 'bonfire', bg: 'night' }),
        unlock('an9c', 'aurelia', 'bonfire', 'look_aurelia_bonfire'),
        say('an9d', 'aurelia', 'Wine is for sitting. Denim is for fires. I told the desk I was inspecting the beach, which is technically what I am doing. Sit, closer than the log was built for, and let me be bad at professional.', { sprite: 'aurelia.bonfire', outfit: 'bonfire', bg: 'night' }),
        say('an10', 'aurelia', 'Sunday. West balcony, after the resort pretends to sleep. Wear whatever makes you brave. I will wear the gold again, and less of my job. Good night, {name}. Try to dream in a way I would approve of. I have standards. You are meeting them.', { sprite: 'aurelia.bonfire', outfit: 'bonfire', bg: 'night' }),
        presence('an11', 'aurelia', 4)
      ]
    },

    sable_night: {
      id: 'sable_night', who: 'sable', bg: 'tiki', when: 'Saturday night', marks: 'night',
      outfit: { sable: 'bar' },
      steps: [
        say('sn1', 'narr', 'Sable does not wave. She shifts her weight along the rail so the space beside her becomes a fact. The sunset is doing its best behind her and losing. Sunglasses sit in her hair like she might need them for a sun that has already given up.', { sprite: 'sable.bar' }),
        unlock('sn2', 'sable', 'bar', 'sable_tiki'),
        say('sn2b', 'sable', 'Notice the change? The red had the daylight. Black gets the dark. A crop top, a short skirt, and a stool with your name on it. I dress for the room I intend to own.'),
        say('sn3', 'sable', 'You chose the interesting stool. I respect a person who can read a room, especially when I am the room. Drink whatever you like. I am drinking the view, and then I am drinking you in, which is tacky of me and also accurate.', { sprite: 'sable.bar' }),
        say('sn4', 'sable', 'Daylight was the jet ski. This is the part with less wind and more honesty. If you are shy, say so. I like shy when it is honest. I do not like shy worn as a costume. You do not look costumed. You look interested, and you are trying to be polite about it.', { sprite: 'sable.bar' }),
        choice('sn5', 'sable', [
          { text: 'Tell her the daylight grip has not worn off.', aff: 5, sprite: 'sable.bar', reply: 'Good. I was going to be offended if you treated the sea like a one-time stunt. Come closer. The rail is a suggestion. My hip is a better landmark.' },
          { text: 'Ask what she does when the bar closes.', aff: 3, sprite: 'sable.bar', reply: 'I find a pool the resort thinks is locked, and I sit in the steam until my thoughts behave. Tomorrow I might want company in that crime. Tonight I want you to stand here and mean it.' },
          { text: 'Order something simple and keep your distance.', aff: 0, sprite: 'sable.bar', reply: 'Simple is allowed. Distance is boring, and you are not, which is why the distance will lose. I can wait one drink. I do not wait two.' }
        ], { sprite: 'sable.bar' }),
        say('sn6', 'narr', 'She talks about the island the way some people talk about a lover they have already decided to keep: fond, a little cruel, entirely sure. When she laughs, she tips her face toward you so you get the laugh first and the bar second.'),
        say('sn7', 'sable', 'I am not a riddle, {name}. I am a woman at a bar who likes the way you look at her and intends to do something about it when there is less of an audience. If that scares you, good. If it does not, better. Either way, do not look away while I am being this clear.', { sprite: 'sable.bar' }),
        choice('sn8', 'sable', [
          { text: 'Hold her gaze and say you will be there tomorrow.', aff: 5, sprite: 'sable.bar', reply: 'Tomorrow, the closed pool, after dark. I will not send a map. If you want me, you will find the steam. Kiss me then, not as a maybe. I dislike maybes. I like you. That is the whole brief.' },
          { text: 'Say you like her clear, and you are still catching up.', aff: 3, sprite: 'sable.bar', reply: 'Catch up. I am a good view and a poor habit of waiting. One night of it, for you. Then I want the lights low, your attention close, and a kiss that is not a performance for the bar. I am not careless. I am certain.' },
          { text: 'Smile, and let the moment stay unfinished.', aff: 0, sprite: 'sable.bar', reply: 'Unfinished is a style. It is not mine. I will leave the door unlocked in the only way I know how: I will be there, and if you are not, I will swim anyway and think of your hands on the grip. Your loss. Maybe mine too.' }
        ], { sprite: 'sable.bar' }),
        say('sn9', 'narr', 'She finishes her drink without rushing, sets the glass down where the bartender will see it, and brushes two fingers along your wrist on her way past. It is not an accident. She does not do accidents. The string lights buzz. The ocean takes the sun the rest of the way down.'),
        say('sn9b', 'narr', 'She does not let you go to bed yet. A service stair, a door that should be locked, and the hotel roof opens up under string lights and a black sea. She has swapped the crop top for a crimson satin halter mini with no back to speak of, gold heels, a cocktail she carried up three floors without spilling.', { sprite: 'sable.rooftop', outfit: 'rooftop', bg: 'night' }),
        unlock('sn9c', 'sable', 'rooftop', 'look_sable_rooftop'),
        say('sn10', 'sable', 'Sleep if you can. I do not plan to be forgettable. And {name}? Wear something you can stand to have remembered. I remember everything I decide to keep.', { sprite: 'sable.rooftop', outfit: 'rooftop', bg: 'night' }),
        presence('sn11', 'sable', 4)
      ]
    },

    celeste_night: {
      id: 'celeste_night', who: 'celeste', bg: 'night', when: 'Saturday night', marks: 'night',
      outfit: { celeste: 'hoodie' },
      steps: [
        say('cn1', 'narr', 'The night beach is a different country from the one you swam in. Palms are black cutouts. The moon has put a road on the water. A bonfire snaps inside a ring of stones, and Celeste is on a blanket in a heather-gray cropped hoodie, the zipper down just enough, black shorts, sparks in her hair, already grinning like you are the second half of a joke she likes.', { sprite: 'celeste.hoodie' }),
        unlock('cn2', 'celeste', 'hoodie', 'celeste_bonfire'),
        unlock('cn2b', 'celeste', 'hoodie', 'look_celeste_hoodie'),
        say('cn3', 'celeste', 'You came! I told the fire you would, and it did a little pop, which I am counting as science. Sit. The blanket is clean. I am not. I smell like smoke and victory and a little like the sunscreen I missed, behind my ear, you may not look for it yet.', { sprite: 'celeste.hoodie' }),
        say('cn3b', 'narr', 'Firelight finds her smile, and she blows you a kiss like it is the easiest thing she has done all day. The hoodie is new. The zipper, she would like you to notice, is a deliberate choice.', { sprite: 'celeste.hoodie' }),
        say('cn4', 'celeste', 'Daytime me is cardio. Nighttime me is still cardio, but the feelings kind. I get loud when I mean something. I mean I had a really good day with you, {name}, and I want a really good night that does not end in me chickening out. So. Hi. Officially.', { sprite: 'celeste.hoodie' }),
        choice('cn5', 'celeste', [
          { text: 'Sit close and say the day was your favorite too.', aff: 5, sprite: 'celeste.hoodie', reply: 'Favorite! I am going to do a small victory lap in my soul. Shoulder. Give me shoulder. There. We are a team blanket now. The fire is jealous. It can cope.' },
          { text: 'Ask what nighttime cardio for feelings looks like.', aff: 3, sprite: 'celeste.hoodie', reply: 'Talking until the truth falls out, then maybe a kiss if the truth is nice, then the stars, then me pretending I am chill about the kiss, which I will not be. Chill is not in my training plan.' },
          { text: 'Sit on the other corner of the blanket.', aff: 0, sprite: 'celeste.hoodie', reply: 'Far corner. Okay. I will stretch. I am very good at stretching toward things I want. Watch me be subtle. I am not subtle. This is me scooting. Alert the press.' }
        ], { sprite: 'celeste.hoodie' }),
        say('cn6', 'narr', 'The fire settles into a working glow. She tells you about a wave she still dreams about and a race she lost on purpose so a kid would win, then admits she has never lost on purpose to an adult and is not starting with you. Her knee finds yours and stays, warm from the fire and from her.'),
        say('cn7', 'celeste', 'Tomorrow the tide goes way out. It is pretty in a way I do not have a joke for. I want to show you, and I want to kiss you before I lose my nerve and challenge you to sprints instead. Sprints are my backup flirting. You should know the competition.', { sprite: 'celeste.hoodie' }),
        choice('cn8', 'celeste', [
          { text: 'Tell her to save the kiss for the starlight, and you will be there.', aff: 5, sprite: 'celeste.hoodie', reply: 'Starlight. Low tide. You, me, no sprinting unless the kiss goes so well I have to run around. Deal. I am going to be unbearable about this until then. Starting now. Yay.' },
          { text: 'Say her backup flirting is cute, and her first plan is better.', aff: 3, sprite: 'celeste.hoodie', reply: 'First plan is the kiss. Backup is athletics. You picked the final. I could float. I will not, because the fire would gossip. Hold my hand on the walk back so I do not sprint from joy.' },
          { text: 'Say the fire is enough for tonight.', aff: 0, sprite: 'celeste.hoodie', reply: 'Enough is a full plate. I can live with full. I would rather live with more, and I will ask again when the sky is bigger. If you say no then, I will still high-five you, and I will mean the high-five. I will also mope, athletically.' }
        ], { sprite: 'celeste.hoodie' }),
        say('cn9', 'narr', 'You stay until the fire is a red thought and the moon is high enough to trip over. Celeste walks you back barefoot, swinging her shoes, bumping you on purpose every ten steps and apologizing none of the times. At the path she bounces once, like a start line.'),
        say('cn10', 'celeste', 'Sunday. Low tide. I will be the bright thing on the blanket that is not a star. If you kiss me, {name}, do it like you are glad, because I am going to be so glad I might yell. Fair warning. Sweet dreams. Dream of waves. Dream of me. Both is allowed and encouraged.', { sprite: 'celeste.hoodie' }),
        presence('cn11', 'celeste', 4)
      ]
    }
  };

  function endingChoice(id, who, sprite) {
    return choice(id, who, [
      { text: 'Close the last inch yourself.', aff: 0, sprite: sprite, reply: 'You do. The weekend narrows to her mouth, her hands, and the dark that is about to be kind.' },
      { text: 'Ask her to say it once, plainly, then kiss her.', aff: 0, sprite: sprite, reply: 'She says your name like a decision. The kiss that follows is not a maybe.' },
      { text: 'Admit you are nervous, and stay.', aff: 0, sprite: sprite, reply: 'Nerves and all, you stay. She is gentle for one breath and certain for the rest.' }
    ], { sprite: sprite });
  }

  const ENDINGS = {
    aurelia: {
      id: 'ending_aurelia', who: 'aurelia', bg: 'night', when: 'Sunday',
      outfit: { aurelia: 'gala' },
      steps: [
        say('ea0', 'narr', 'Sunday evening, dinner is a table for two on the terrace, string lights overhead and the sea doing its slow work below. Aurelia is in royal-blue satin with a gold chain at her throat and a clutch she has not once opened, the whole weekend arranged in one candle between you.', { sprite: 'aurelia.date', outfit: 'date' }),
        unlock('ea0b', 'aurelia', 'date', 'look_aurelia_date'),
        say('ea0c', 'aurelia', 'Royal blue for dinner, because I wanted to be looked at while we pretend to eat. Order anything. I will steal half of it and none of the credit. After this, the balcony. I am saving the emerald for that.', { sprite: 'aurelia.date', outfit: 'date' }),
        say('ea1', 'narr', 'After dinner the resort practices being asleep. The west balcony holds a moon, two lanterns, and Aurelia in strapless emerald, hands on the stone, hair down, the job finally set on a chair inside.', { sprite: 'aurelia.gala' }),
        unlock('ea2', 'aurelia', 'gala', 'look_aurelia_gala'),
        say('ea2b', 'aurelia', 'Emerald. Gold was for the guests and the desk. This is the one I wore for nobody until the balcony. You are looking at it, which is the whole point of a dress that fits like a decision.'),
        say('ea3', 'aurelia', 'You came. I would have waited past sensible and then past proud. I am glad I do not have to. The key in your pocket can keep working. I would like the rest of you to keep working here too.', { sprite: 'aurelia.evening' }),
        {
          op: 'branch', id: 'ea4', who: 'aurelia', below: 16, sprite: 'aurelia.evening',
          high: { text: 'You kept finding me. I kept letting you. That is the whole romance, {name}, and I am done pretending it is a service standard. Come here.', sprite: 'aurelia.evening' },
          low: { text: 'You were careful all weekend. I noticed. I am done being careful for both of us. The balcony is off the record. So is this. Come here anyway.', sprite: 'aurelia.evening' }
        },
        endingChoice('ea5', 'aurelia', 'aurelia.evening'),
        say('ea7', 'narr', 'Aurelia kisses you. It is slow, and sure, and her fingers curl at your waist as the balcony, the moon, and the rest of the night fade to black.', { sprite: 'aurelia.evening', fade: true }),
        say('ea7a', 'narr', 'Later, her suite is candlelight and sea air and a door she locked herself. Aurelia stands by the carved bedpost in crimson satin and solid crimson stockings, a black robe slipping off one shoulder, hair loose, every inch of the composure from the desk set aside.', { sprite: 'aurelia.corset', outfit: 'corset' }),
        unlock('ea7u1', 'aurelia', 'corset', 'look_aurelia_corset'),
        say('ea7b', 'aurelia', 'Crimson. I ordered it in March and told myself it was for nobody. Come closer. Closer than that. I spent all weekend leaning over a desk at strangers. Tonight I am leaning toward you on purpose.', { sprite: 'aurelia.corlean', outfit: 'corlean' }),
        say('ea7c', 'aurelia', 'Do not laugh. I have wanted to do this since Friday: lie across a bed I did not have to make, chin on my hand, feet in the air, and simply look at you. Yes, I am kicking my feet. No, I will not be taking questions.', { sprite: 'aurelia.corlie', outfit: 'corlie' }),
        unlock('ea7u2', 'aurelia', null, 'look_aurelia_corset_bed'),
        say('ea7d', 'aurelia', 'Mm. The sheets are cool and you are warm, and I am done being the most organised person on this island. Let me stretch out. Let me take up the whole bed. You can have whatever part of it I leave you. Choose wisely.', { sprite: 'aurelia.corstretch', outfit: 'corstretch' }),
        say('ea7e', 'aurelia', 'Fine, one indignity. The mattress is absurdly bouncy and I am absurdly happy, and nobody from guest services will ever hear about this. Look at me laughing. Remember it. Then come here and stay until the candles give up.', { sprite: 'aurelia.corbounce', outfit: 'corbounce' }),
        say('ea8', 'narr', 'Sunday morning finds the ferry optional. Coffee waits. The shell key is still yours. So is the woman who gave it to you, now that the desk is someone else\'s and the light is for the two of you.', { bg: 'beach' }),
        unlock('ea9', 'aurelia', 'gala', 'end_aurelia')
      ]
    },
    mika: {
      id: 'ending_mika', who: 'mika', bg: 'night', when: 'Sunday',
      outfit: { mika: 'night' },
      steps: [
        say('em1', 'narr', 'Sunday night, the market lanterns are lit again and the loud stalls have gone home. Under a quiet canopy of white curtains and paper light, Mika kneels on the cushions in a lavender satin cami and tiny pajama shorts, shoes off, hands folded and then unfolded and then given up on.', { sprite: 'mika.night' }),
        unlock('em2', 'mika', 'night', 'look_mika_night'),
        say('em2b', 'mika', 'I changed. Into this. It is very soft and very short and I told myself it was for sleeping. Please do not look at the bows. Or look. I would survive. I think. Probably blushing, but alive.'),
        say('em3', 'mika', 'I saved the seat that faces the nothing view, because the something view is me, and I am trying to say that without combusting. You can sit. You should sit. I practiced this and then I forgot every word except your name.', { sprite: 'mika.evening' }),
        {
          op: 'branch', id: 'em4', who: 'mika', below: 16, sprite: 'mika.evening',
          high: { text: 'I like you. Present tense, no towel, no apology. I mean, one apology, for how long it took me to say it out loud. Okay. Said. Please do something about it before I hide in the curtains.', sprite: 'mika.evening' },
          low: { text: 'You were so polite I nearly gave up. Then I decided polite is not the same as no. I like you anyway. If I am wrong I will fall into the sea and become a cautionary lantern. If I am right, stay.', sprite: 'mika.evening' }
        },
        endingChoice('em5', 'mika', 'mika.evening'),
        say('em7', 'narr', 'Mika kisses you. It is soft, a little shaky, and then not shaky at all. Her hands stay on your shoulders as the lanterns blur and the night fades to black.', { sprite: 'mika.evening', fade: true }),
        say('em7a', 'narr', 'Later, in your suite, the candles are lit and the balcony door is open to the sea. Mika kneels on the end of the bed in a black satin corset with white frills at the neckline, a ribbon choker, her frilled headband and solid black stockings, a pale pink robe sliding off her shoulders. Her hands are folded in her lap and she cannot quite meet your eyes.', { sprite: 'mika.corset', outfit: 'corset' }),
        unlock('em7u1', 'mika', 'corset', 'look_mika_corset'),
        say('em7b', 'mika', 'I wore the headband on purpose. Is that strange? It is. Do not answer. I wanted to be the maid one more time, except only yours, and only tonight. Tell me where you want me, and I will be there. I will probably blush the whole way.', { sprite: 'mika.corbow', outfit: 'corbow' }),
        say('em7c', 'mika', 'Can I come closer? I am asking permission, which is very correct of me. I am also already leaning, which is less correct. You are looking at me like I am doing it right. Am I doing it right? Please say yes very quietly.', { sprite: 'mika.corlean', outfit: 'corlean' }),
        say('em7d', 'mika', 'I am lying on your bed with my feet in the air like a girl in a magazine. I practiced this in the linen closet. Not this exactly. Okay, this exactly. Do not laugh. You can look, though. I want you to look. That is new and I am keeping it.', { sprite: 'mika.corlie', outfit: 'corlie' }),
        unlock('em7u2', 'mika', null, 'look_mika_corset_bed'),
        say('em7e', 'mika', 'The mattress is so much bouncier than the staff beds. I am not being a professional anymore, I am being a person who is very happy and very shy and bouncing. Stay. Hold my hand until the candles give up. I will do whatever you ask, as long as it is that.', { sprite: 'mika.corbounce', outfit: 'corbounce' }),
        say('em8', 'narr', 'Monday is a rumor. She is off shift, barefoot, and done apologizing for wanting you beside her. The good stall will be there tomorrow. So will she, if you are.', { bg: 'beach' }),
        unlock('em9', 'mika', 'night', 'end_mika')
      ]
    },
    celeste: {
      id: 'ending_celeste', who: 'celeste', bg: 'night', when: 'Sunday',
      outfit: { celeste: 'starlit' },
      steps: [
        say('ec1', 'narr', 'Low tide has pulled the ocean back like a blanket. The stars are showing off. Celeste has traded the fire for a cobalt crop top and a tiny skirt, barefoot on the cool sand, hair loose, the fire a memory down the beach, her smile smaller than usual and somehow brighter.', { sprite: 'celeste.starlit' }),
        unlock('ec2', 'celeste', 'starlit', 'look_celeste_starlit'),
        say('ec2b', 'celeste', 'Okay, yes, I changed. Cobalt. I thought: stars, tide, you. I thought: dress for the cameo. Do not say anything smooth. I am very weak to smooth and very proud of this skirt.'),
        say('ec3', 'celeste', 'I did not sprint. I want that in the notes. I walked here like a person with a plan and a heartbeat doing parkour. You showed up. That is my favorite result of any race, and we were not even racing. Hi.', { sprite: 'celeste.evening' }),
        {
          op: 'branch', id: 'ec4', who: 'celeste', below: 16, sprite: 'celeste.evening',
          high: { text: 'I like you at volume. The ocean already knows. You should know too, {name}, before I challenge the moon to a duel for dramatic reasons. Kiss me. I am asking in letters you can hear.', sprite: 'celeste.evening' },
          low: { text: 'You played it cool. I do not own cool. I own this blanket and a very obvious crush, and I am spending both. If you want to leave, the tide will walk you out. If you want to stay, I am the brighter option. Kiss me or high-five me. I am hoping against the high-five.', sprite: 'celeste.evening' }
        },
        endingChoice('ec5', 'celeste', 'celeste.evening'),
        say('ec7', 'narr', 'Celeste kisses you, bright and sure, a happy sound caught between your mouths. The stars wheel, the tide stays out, and the rest of the night fades to black.', { sprite: 'celeste.evening', fade: true }),
        say('ec7a', 'narr', 'Later, the cabana is all candlelight and sea air. Celeste leans on the carved bedpost in midnight satin and an open robe, hair down, looking at you like she is deciding whether to say something clever and deciding not to.', { sprite: 'celeste.midnight', outfit: 'midnight' }),
        unlock('ec7u1', 'celeste', 'midnight', 'look_celeste_midnight'),
        say('ec7b', 'celeste', 'Midnight blue. I picked it on purpose, and I would like credit. Do not say anything smooth. I am wearing this robe like armor and it is doing absolutely nothing.', { sprite: 'celeste.midsway', outfit: 'midsway' }),
        unlock('ec7u2', 'celeste', null, 'look_celeste_midnight_close'),
        say('ec7c', 'celeste', 'Hi. Again. I know we did the big kiss already. I just wanted you to see me when I am not winning anything. Not racing, not joking. I am not fast right now. I am right here, and my heart is the one sprinting.', { sprite: 'celeste.midface', outfit: 'midface' }),
        say('ec7d', 'celeste', 'Stay close. The robe keeps slipping and I keep letting it, and I am not even a little sorry. You are looking at me like I am the brightest thing in the room, and this room has forty candles.', { sprite: 'celeste.midbust', outfit: 'midbust' }),
        say('ec7e', 'celeste', 'Okay, one more show-off and then I am done performing. Hair flip, a wink, the full routine. You are clapping on the inside, I can tell. I would like that on the record, next to the race.', { sprite: 'celeste.midtease', outfit: 'midtease' }),
        say('ec7f', 'celeste', 'Fine, I lied, one more. The bed is bouncy and I am not a serious person tonight. Look, I am laughing and my hair is everywhere and I do not care at all. Okay. Okay. I am done. Probably.', { sprite: 'celeste.midbounce', outfit: 'midbounce' }),
        say('ec7g', 'celeste', 'Come here. Slow. We have all night, and the tide is not going anywhere. Stay with me until the candles give up, and then stay a little longer.', { sprite: 'celeste.midreach', outfit: 'midreach' }),
        say('ec8', 'narr', 'Morning will be fruit, two boards, and a ferry that can leave without a legend. She is already planning the race after breakfast. The kiss, she says, does not count as a warmup. It counts as everything else.', { bg: 'beach' }),
        unlock('ec9', 'celeste', 'starlit', 'end_celeste')
      ]
    },
    sable: {
      id: 'ending_sable', who: 'sable', bg: 'night', when: 'Sunday',
      outfit: { sable: 'steam' },
      steps: [
        say('es0', 'narr', 'Sunday evening she takes the spa courtyard for herself: teak, stone, orchids, steam. She sits on a bench in a black satin kimono robe tied over a red bikini, hair pinned up loose, a glass of cucumber water held like it is champagne.', { sprite: 'sable.spa', outfit: 'spa', bg: 'pool' }),
        unlock('es0b', 'sable', 'spa', 'look_sable_spa'),
        say('es0c', 'sable', 'Warm-up. The real steam is after dark, at the pool they think is locked. Drink some water. You will want to be hydrated for the part where I stop being patient.', { sprite: 'sable.spa', outfit: 'spa', bg: 'pool' }),
        say('es1', 'narr', 'The sign on the garden pool says closed. Steam does not care. Lanterns burn low along the rocks. Sable sits at the edge in a black halter bikini, hair a dark river, feet in the water, looking up like she heard you decide a long time ago.', { sprite: 'sable.steam' }),
        unlock('es2', 'sable', 'steam'),
        say('es3', 'sable', 'You found the steam. Good. I do not reward almosts after sunset. Come down here. The water is warm, my patience is not, and I have spent a whole weekend being clearer than this island deserves.', { sprite: 'sable.evening' }),
        {
          op: 'branch', id: 'es4', who: 'sable', below: 16, sprite: 'sable.evening',
          high: { text: 'You kept up. I noticed every time. I do not say this twice, {name}, so listen while my voice is still lazy. I want you here. Not for another lap. For a kiss, and for the Sunday that follows it.', sprite: 'sable.evening' },
          low: { text: 'You held back. Cute, for a minute. The minute is over. I am not going to beg, and I am not going to pretend I do not want your mouth on mine. Stay, or go disappoint a perfectly good night. I think you will stay.', sprite: 'sable.evening' }
        },
        endingChoice('es5', 'sable', 'sable.evening'),
        say('es7', 'narr', 'Sable kisses you. It is deep, unhurried, and entirely sure. Her hand stays at your jaw as the lanterns smear into gold and the night fades to black.', { sprite: 'sable.evening', fade: true }),
        say('es7a', 'narr', 'Later, the suite. She lit the candles herself and left the balcony open to the sea. Sable leans on the tall bedpost in a black satin corset trimmed in red, solid black stockings and a gold choker, a red silk robe sliding off one shoulder. She does not pose. She waits, which on her is louder.', { sprite: 'sable.corset', outfit: 'corset', bg: 'room' }),
        unlock('es7u1', 'sable', 'corset', 'look_sable_corset'),
        say('es7b', 'sable', 'I told you to wear something you could stand to have remembered. I took my own advice. Look as long as you like, {name}. I dressed for exactly this much attention.', { sprite: 'sable.corset', outfit: 'corset', bg: 'room' }),
        say('es7c', 'sable', 'Come here. Closer. No, closer than polite. I have been patient all weekend, and I am finished being patient with you.', { sprite: 'sable.corlean', outfit: 'corlean', bg: 'room' }),
        say('es7d', 'narr', 'She stretches out on her stomach across the bed, chin on her hands, stockinged feet kicking lazily in the air, watching you like the night is a game she has already won.', { sprite: 'sable.corlie', outfit: 'corlie', bg: 'room' }),
        unlock('es7u2', 'sable', 'corset', 'look_sable_corset_bed'),
        say('es7e', 'sable', 'I raced you on the water, beat you at the bar and walked you into the steam. I am allowed to be lazy now. Watch me stretch. You are allowed to stare. I insist.', { sprite: 'sable.corstretch', outfit: 'corstretch', bg: 'room' }),
        say('es7f', 'sable', 'This bed is ridiculous. I approve. Stop smiling like that or I will make you bounce with me, and I do not lose at anything.', { sprite: 'sable.corbounce', outfit: 'corbounce', bg: 'room' }),
        say('es7g', 'sable', 'Last thing. Look at me, {name}. I do not say this to people. Stay. Not for the night. For as long as you can stand being kept.', { sprite: 'sable.corface', outfit: 'corface', bg: 'room' }),
        say('es8', 'narr', 'The pool opens to the public whenever the public is ready. The two of you are not in a hurry to be the public. Sunday can start when she says so. She says so against your shoulder, pleased, and not humble about it.', { bg: 'night' }),
        unlock('es9', 'sable', 'steam', 'end_sable')
      ]
    }
  };

  const CARDS = {
    aurelia: {
      kicker: 'AURELIA',
      title: 'The Key Stays Out',
      text: 'You do not take the afternoon ferry. Aurelia leaves the desk to someone else and meets you with coffee, the shell key still warm in your pocket. The island keeps both your names.'
    },
    mika: {
      kicker: 'MIKA',
      title: 'Lanterns for Two',
      text: 'Monday can wait. Mika is off shift and done apologizing for wanting you there. She saved you the seat with the better view, which is her, lantern-lit and finally sure.'
    },
    celeste: {
      kicker: 'CELESTE',
      title: 'Stay Through Sunday',
      text: 'Low tide, two boards, and a race after breakfast. Celeste kisses your cheek like it is part of the sport and tells the ferry to leave without a legend. She is keeping you for the next heat.'
    },
    sable: {
      kicker: 'SABLE',
      title: 'The Pool After Dark',
      text: 'The sign still says closed. Sable still does not care. Steam, black bikini, and a Sunday that starts when the two of you decide to be seen. She intends to take her time being seen with you.'
    }
  };

  const BONUS_AFF = 16;
  const BONUS = {
    aurelia: {
      id: 'bonus_aurelia', who: 'aurelia', bg: 'night', when: 'Sunday',
      outfit: { aurelia: 'market' },
      steps: [
        say('ba1', 'narr', 'Before the balcony lets the night go, Aurelia takes you down to the night market instead. Paper lanterns, grilled pineapple, and Aurelia in a black satin bandeau and an emerald mini, hair loose, one paper lantern swinging from her hand, the job nowhere in sight.', { sprite: 'aurelia.market' }),
        unlock('ba1b', 'aurelia', 'market', 'look_aurelia_market'),
        say('ba2', 'aurelia', 'That was the kiss. This is the part I do not put in a file. Stay in it with me for one more breath, {name}.', { sprite: 'aurelia.market' }),
        say('ba3', 'aurelia', 'Yes, emerald again. Gold was for the guests, and this is for the stalls, the lanterns, and you. Say one clever thing about the skirt. Quietly. I will pretend I am unmoved.', { sprite: 'aurelia.market' }),
        unlock('ba4', 'aurelia', 'gala', 'aurelia_smile')
      ]
    },
    mika: {
      id: 'bonus_mika', who: 'mika', bg: 'night', when: 'Sunday',
      steps: [
        say('bm1', 'narr', 'The lantern festival takes over the market lane after dark. Mika finds you at the first stall in a floral yukata cut short, a red obi tied in a big bow, a flower pinned in her hair, a paper fan in one hand and a candy apple in the other.', { sprite: 'mika.festival', outfit: 'festival' }),
        unlock('bm1b', 'mika', 'festival', 'look_mika_festival'),
        say('bm2', 'mika', 'My grandmother would say the bow is too big. My grandmother is not here. Hold the apple. No, hold my hand, the apple can fend for itself. One more lantern, {name}, and then I will be brave at the dock without hiding in a curtain.', { sprite: 'mika.festival', outfit: 'festival' }),
        say('bm3', 'narr', 'She fans you, then herself, then gives up and leans on your shoulder under the paper light.', { sprite: 'mika.festival', outfit: 'festival' }),
        unlock('bm4', 'mika', 'market', 'mika_market')
      ]
    },
    celeste: {
      id: 'bonus_celeste', who: 'celeste', bg: 'night', when: 'Sunday',
      outfit: { celeste: 'market' },
      steps: [
        say('bc1', 'narr', 'The tide is still out, so she takes you to the night market instead of letting the night end. Paper lanterns, grilled pineapple, and Celeste in a floral sundress with the straps she keeps pretending are an accident, hair loose, barefoot on warm stone.', { sprite: 'celeste.market' }),
        unlock('bc2', 'celeste', 'market', 'look_celeste_market'),
        say('bc3', 'celeste', 'Bonus heat. No trophy, no ferry, just you, a lantern, and the ridiculous fact that I like you this much. Yes, the dress is new. No, do not say anything smooth. I am very weak to smooth.', { sprite: 'celeste.market' }),
        say('bc4', 'celeste', 'Okay, say one smooth thing. Quietly. I will be fine. The lanterns will not tell.', { sprite: 'celeste.market' })
      ]
    },
    sable: {
      id: 'bonus_sable', who: 'sable', bg: 'beach', when: 'Sunday',
      steps: [
        say('bs1', 'narr', 'Sunday, she borrows a yacht the way other people borrow a pen. On deck she wears a red halter crop, high-waisted white linen trousers and a gold belt, sunglasses in her hair, and lets the wind do whatever it wants with the rest.', { sprite: 'sable.yacht', outfit: 'yacht' }),
        unlock('bs1b', 'sable', 'yacht', 'look_sable_yacht'),
        say('bs2', 'sable', 'You earned the version of me that does not perform. No jet ski, no bar, no audience. Just the deck, the wind, and me laughing at it. Watch. Then we sail back and I send you off properly.', { sprite: 'sable.yacht', outfit: 'yacht' }),
        say('bs3', 'narr', 'On the walk back up the pier she trades the linen for cut-off shorts and knots a white shirt over the red top instead of buttoning it, sunglasses still in her hair.', { sprite: 'sable.shirt', outfit: 'shirt' }),
        unlock('bs3b', 'sable', 'shirt', 'look_sable_shirt'),
        unlock('bs4', 'sable', 'palms', 'sable_palms')
      ]
    }
  };
  const CHECKOUT = {
    aurelia: {
      id: 'checkout_aurelia', who: 'aurelia', bg: 'beach', when: 'Monday',
      outfit: { aurelia: 'dock' },
      steps: [
        say('ca1', 'narr', 'Monday. The ferry noses the dock. Aurelia walks you down in a striped tie-front top and crisp white sailor shorts, a captain\'s cap pushed back on her hair, the desk someone else\'s problem.', { sprite: 'aurelia.dock' }),
        say('ca1b', 'aurelia', 'Yes, the cap is borrowed from a very confused boatman. A ferry deserves a proper send-off, and so do you. Look as long as it lets you, {name}.', { sprite: 'aurelia.dock' }),
        say('ca2', 'aurelia', 'The shell key still opens the room. I still open the weekend. Come back before both of us get professional about missing you.', { sprite: 'aurelia.pool' }),
        say('ca3', 'aurelia', 'Go on. I will be the one you see when you look back.', { sprite: 'aurelia.pool' }),
        { op: 'video', id: 'ca4', video: 'aurelia.kiss', who: 'aurelia', sprite: 'aurelia.evening', fallback: 'She blows you a kiss the lanterns would have been proud of, and the ferry takes the rest.' },
        unlock('ca5', 'aurelia', 'dock', 'look_aurelia_dock')
      ]
    },
    mika: {
      id: 'checkout_mika', who: 'mika', bg: 'beach', when: 'Monday',
      outfit: { mika: 'dock' },
      steps: [
        say('cm1', 'narr', 'The ferry horn is rude about it. Mika is at the dock in a lilac sundress with puffed sleeves and a straw boater tied with a lilac ribbon, one hand holding the hat against the wind, the other not quite sure where to be until it finds yours.', { sprite: 'mika.dock' }),
        unlock('cm1b', 'mika', 'dock', 'look_mika_dock'),
        say('cm2', 'mika', 'I am not going to cry in front of a boat. I might wave until my arm files a complaint. Text me when you can see the island as a speck. I will still be looking.', { sprite: 'mika.dock' }),
        say('cm3', 'narr', 'She steps back, finds her courage, and gives you the look she practiced.', { sprite: 'mika.dock' }),
        say('cm4', 'narr', 'She glances back, soft and sure, waves the boater once over her head, and lets that be the goodbye.', { sprite: 'mika.dock' }),
        unlock('cm5', 'mika', 'dock', 'end_mika')
      ]
    },
    celeste: {
      id: 'checkout_celeste', who: 'celeste', bg: 'beach', when: 'Monday',
      outfit: { celeste: 'dock' },
      steps: [
        say('cc1', 'narr', 'Celeste jogs the dock in a knotted white tee and the shortest denim on the island, then remembers she meant to walk. The board stays on the beach. You do not.', { sprite: 'celeste.dock' }),
        say('cc2', 'celeste', 'The next race is whenever you are back. I will save the blanket and the louder smile. This one is the goodbye, so watch it all the way to the boat.', { sprite: 'celeste.dock' }),
        say('cc3', 'narr', 'She blows you a kiss across the dock, warm as the fire that started it, then ties the knot of her tee tighter like that was the plan all along.', { sprite: 'celeste.dock' }),
        unlock('cc4', 'celeste', 'dock', 'look_celeste_dock')
      ]
    },
    sable: {
      id: 'checkout_sable', who: 'sable', bg: 'beach', when: 'Monday',
      outfit: { sable: 'dock' },
      steps: [
        say('cs1', 'narr', 'Sable does not hurry the gangway. Black linen halter jumpsuit, wide legs moving in the wind, a straw tote on one shoulder and oversized sunglasses she has no intention of keeping on, she walks you to the edge and stops where the dock still counts as hers.', { sprite: 'sable.dock' }),
        unlock('cs1b', 'sable', 'dock', 'look_sable_dock'),
        say('cs2', 'sable', 'Do not make me shout. I do not shout. I will do this once, and you will take it with you.', { sprite: 'sable.dock' }),
        say('cs3', 'narr', 'She lowers the sunglasses just enough to look at you over them, and blows the kiss like a decision. The ferry is lucky to leave with it.', { sprite: 'sable.dock' }),
        unlock('cs4', 'sable', 'dock')
      ]
    }
  };

  window.BEACH = {
    SPRITE_FILES: SPRITE_FILES,
    BG_FILES: BG_FILES,
    VIDEOS: VIDEOS,
    SHIP_LIST: SHIP_LIST,
    CAST: CAST,
    OUTFITS: OUTFITS,
    GALLERY: GALLERY,
    GALLERY_ORDER: GALLERY_ORDER,
    LOOP_FOR: {
      'aurelia.hostess': 'aurelia.hostess',
      'aurelia.pool': 'aurelia.pool',
      'aurelia.cocktail': 'aurelia.terrace',
      'aurelia.evening': 'aurelia.terrace',
      'mika.maid': 'mika.room',
      'mika.beach': 'mika.shore',
      'mika.market': 'mika.sundress',
      'mika.evening': 'mika.shore',
      'celeste.beach': 'celeste.string',
      'celeste.surf': 'celeste.cutout',
      'celeste.bonfire': 'celeste.firelight',
      'celeste.evening': 'celeste.cutout',
      'sable.palms': 'sable.stand',
      'sable.jetski': 'sable.stand',
      'sable.tiki': 'sable.stand',
      'sable.evening': 'sable.pool',
      'aurelia.slip': 'aurelia.slip',
      'aurelia.gala': 'aurelia.gala',
      'aurelia.travel': 'aurelia.travel',
      'aurelia.beach': 'aurelia.beach',
      'aurelia.market': 'aurelia.market',
      'aurelia.bonfire': 'aurelia.bonfire',
      'aurelia.date': 'aurelia.date',
      'aurelia.dock': 'aurelia.dock',
      'aurelia.corset': 'aurelia.corset',
      'aurelia.corlean': 'aurelia.corlean',
      'aurelia.corlie': 'aurelia.corlie',
      'aurelia.corstretch': 'aurelia.corstretch',
      'aurelia.corbounce': 'aurelia.corbounce',
      'mika.night': 'mika.night',
      'mika.shift': 'mika.shift',
      'mika.pool': 'mika.pool',
      'mika.boardwalk': 'mika.boardwalk',
      'mika.bonfire': 'mika.bonfire',
      'mika.festival': 'mika.festival',
      'mika.dock': 'mika.dock',
      'mika.corset': 'mika.corset',
      'mika.corbow': 'mika.corbow',
      'mika.corlean': 'mika.corlean',
      'mika.corlie': 'mika.corlie',
      'mika.corbounce': 'mika.corbounce',
      'celeste.starlit': 'celeste.starlit',
      'celeste.dock': 'celeste.dock',
      'celeste.market': 'celeste.market',
      'celeste.hoodie': 'celeste.hoodie',
      'celeste.midnight': 'celeste.midnight',
      'celeste.midface': 'celeste.midface',
      'celeste.midbust': 'celeste.midbust',
      'celeste.midreach': 'celeste.midreach',
      'celeste.midsway': 'celeste.midsway',
      'celeste.midtease': 'celeste.midtease',
      'celeste.midbounce': 'celeste.midbounce',
      'sable.bar': 'sable.bar',
      'sable.sport': 'sable.sport',
      'sable.steam': 'sable.steam',
      'sable.shirt': 'sable.shirt',
      'sable.cabana': 'sable.cabana',
      'sable.yacht': 'sable.yacht',
      'sable.run': 'sable.run',
      'sable.rooftop': 'sable.rooftop',
      'sable.spa': 'sable.spa',
      'sable.dock': 'sable.dock',
      'sable.corset': 'sable.corset',
      'sable.corlean': 'sable.corlean',
      'sable.corlie': 'sable.corlie',
      'sable.corstretch': 'sable.corstretch',
      'sable.corbounce': 'sable.corbounce',
      'sable.corface': 'sable.corface'
    },
    /* Fallback look by time of day, used only for lines that name no sprite
       and sit in a scene with no outfit field. */
    OUTFIT_BY_WHEN: {
      aurelia: { 'Saturday night': 'slip', 'Sunday': 'gala', 'Monday': 'dock' },
      mika: { 'Saturday night': 'market', 'Sunday': 'night', 'Monday': 'dock' },
      celeste: { 'Saturday night': 'hoodie', 'Sunday': 'starlit', 'Monday': 'dock' },
      sable: { 'Saturday night': 'bar', 'Sunday': 'steam', 'Monday': 'dock' }
    },
    SCENES: SCENES,
    ENDINGS: ENDINGS,
    CARDS: CARDS,
    BONUS: BONUS,
    CHECKOUT: CHECKOUT,
    BONUS_AFF: BONUS_AFF
  };
})();
