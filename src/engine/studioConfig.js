// BiddyBoo Cartoon Studio — Shared Configuration, Overrides & Persistence Engine (V1.21)
// Drives BOTH the live cutaway house (index.html) AND the Saturday-morning Cartoon Admin Suite (admin.html).
// Zero external dependencies; works identically on file://, localhost, and GitHub Pages!

(function (global) {
const STORAGE_KEY = 'biddyboo_studio_config_v1';
const SESSION_UNLOCK_KEY = 'biddyboo_studio_unlocked_v1';
const PASS_SALT = 'biddyboo_studio_v1::';
const DEFAULT_PASSCODE = 'biddyboo';

// Compact, verified pure-JS SHA-256 (works everywhere including file:// where crypto.subtle is restricted!)
function sha256Hex(ascii) {
  function rightRotate(value, amount) {
    return (value >>> amount) | (value << (32 - amount));
  }
  const maxWord = Math.pow(2, 32);
  let result = '';
  const words = [];
  const asciiBitLength = ascii.length * 8;
  const hash = [];
  const k = [];
  let primeCounter = 0;
  const isComposite = {};
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
      hash[primeCounter] = (Math.pow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (Math.pow(candidate, 1 / 3) * maxWord) | 0;
    }
  }
  let msg = ascii + '\x80';
  while ((msg.length % 64) - 56) msg += '\x00';
  for (let i = 0; i < msg.length; i++) {
    const j = msg.charCodeAt(i);
    if (j >> 8) return '';
    words[i >> 2] |= j << ((3 - i) % 4) * 8;
  }
  words[words.length] = (asciiBitLength / maxWord) | 0;
  words[words.length] = asciiBitLength;

  for (let j = 0; j < words.length;) {
    const w = words.slice(j, (j += 16));
    const oldHash = hash.slice(0);
    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15], w2 = w[i - 2];
      const a = hash[0], e = hash[4];
      const temp1 = hash[7]
        + (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25))
        + ((e & hash[5]) ^ ((~e) & hash[6]))
        + k[i]
        + (w[i] = (i < 16) ? w[i] : (
            w[i - 16]
            + (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3))
            + w[i - 7]
            + (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))
          ) | 0);
      const temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22))
        + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
      hash.unshift((temp1 + temp2) | 0);
      hash[4] = (hash[4] + temp1) | 0;
      hash.pop();
    }
    for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
  }
  for (let i = 0; i < 8; i++) {
    for (let j = 3; j + 1; j--) {
      const b = (hash[i] >> (j * 8)) & 255;
      result += ((b < 16) ? '0' : '') + b.toString(16);
    }
  }
  return result;
}

function hashPasscode(plain) {
  return sha256Hex(PASS_SALT + String(plain || ''));
}

const DEFAULT_PASSCODE_HASH = hashPasscode(DEFAULT_PASSCODE);

// =========================================================================
// 1. CHARACTER RIG METADATA (Postures, Moods, Props, Relationships, Palettes)
// =========================================================================
const CHARACTER_STUDIO_META = {
  kandy: {
    group: 'Main Crew',
    ageRole: 'Pet Dad · Retired & Free',
    postures: ['stand', 'walk', 'coffee', 'wash_dishes', 'sit_pc', 'sit_tv', 'pet_pet', 'play_ball', 'open_door', 'bag_poop', 'drop_in_bin', 'spray_milo', 'jump_excited', 'open_cards', 'vr_play', 'hug', 'sit_armchair_coffee', 'party_drink_smoke', 'drunk_wander', 'high_five', 'armchair_lego', 'floor_puzzle', 'armchair_wine', 'jp_bow', 'armchair_game', 'armchair_movie', 'climb_stairs'],
    moods: ['happy', 'laugh', 'fond', 'excited'],
    props: ['', 'card', 'thumbsup', 'coffee', 'pint', 'wine', 'poo_bag', 'spray_bottle', 'gamepad', 'popcorn', 'lego_flower', 'puzzle_piece', 'cigarette', 'ball'],
    editablePalette: ['hoodie', 'hoodieLight', 'jeans', 'skin', 'glasses'],
    relationships: ['👑 Rani is openly his #1 favourite', '🎀 Devoted pet dad to Milo (cleans poops & sprays off teddy!)', '👼 Loves Raja & Billie', '⚒️ Football & Marvel rival to godson Max', '🪷 Teased by sister Suky about marriage'],
  },
  rani: {
    group: 'Main Crew',
    ageRole: 'Queen of the House · Tortie Cat',
    postures: ['sit', 'quadruped', 'sleep', 'stretch', 'jump', 'dance', 'catnip_roll'],
    moods: ['regal', 'happy', 'meow', 'groom', 'eat', 'swat', 'spook', 'greet', 'dazed'],
    props: [],
    editablePalette: ['base', 'baseLight', 'darkPatch', 'apricotFace', 'blondePaw', 'eye'],
    relationships: ['👓 Kandy drops everything for her', '👼 Accepts quiet hellos from Billie', '👼 Swats playful Raja away', '🎀 Scares Milo under sofa with MEOW!!!', '🌷 Storms out jealously when Lacy visits (even in rain/snow!)'],
  },
  raja: {
    group: 'Main Crew',
    ageRole: 'Playful Joker · Spotted Tabby Angel',
    postures: ['sit', 'quadruped', 'sleep', 'stretch', 'jump', 'dance', 'catnip_roll'],
    moods: ['playful', 'happy', 'chatter', 'spook', 'groom', 'eat', 'swat', 'greet', 'dazed'],
    props: [],
    editablePalette: ['base', 'baseLight', 'belly', 'stripe', 'eye', 'blep'],
    relationships: ['🎀 Best playmate to Milo', '👑 Tries to play with Rani & gets swatted', '🦋🌷 Smothers Hope & Lacy with love', '⚒️ Likes hanging out with Max', '🕶️ Hides on fridge from Gavin’s disco'],
  },
  billie: {
    group: 'Main Crew',
    ageRole: 'Strong Silent Guardian · Black Tomcat Angel',
    postures: ['sit', 'quadruped', 'sleep', 'stretch', 'jump', 'dance', 'catnip_roll'],
    moods: ['stoic', 'happy', 'greet', 'groom', 'eat', 'meow', 'dazed'],
    props: [],
    editablePalette: ['base', 'baseLight', 'eye', 'noseHighlight'],
    relationships: ['👑 Gives Rani quiet affectionate hellos', '🎀 Guards the cat bowls from Milo (HMPH.)', '🦋🌷 Adores Hope & Lacy', '🕶️ Surprisingly groovy disco dancer with Gavin'],
  },
  milo: {
    group: 'Main Crew',
    ageRole: 'Yappy Chihuahua · Blue-Merle Bow Tie',
    postures: ['sit', 'quadruped', 'sleep', 'party_trick', 'pee_mat', 'poop_squat', 'hump_teddy', 'sofa_hide', 'jump'],
    moods: ['happy', 'playful', 'yap', 'eat', 'wary', 'strain', 'relief', 'scared'],
    props: [],
    editablePalette: ['merleBase', 'merleLight', 'tan', 'bowtie', 'collar', 'blanketMain'],
    relationships: ['💐 Maggie’s beloved baby boy (leaps in arms!)', '⚒️ Ecstatically follows Max everywhere', '👼 Best zoomie pal to Raja', '👑 Terrified of Queen Rani’s loud MEOW!!!', '🧸 Carries & humps his brown teddy bear (until Kandy sprays him!)'],
  },
  max: {
    group: 'Special Visitor',
    ageRole: "Kandy's 24yo Godson · Maggie's Son",
    postures: ['stand', 'walk', 'jp_bow', 'pet_love', 'sofa_game', 'sofa_movie'],
    moods: ['happy', 'laugh', 'excited'],
    props: ['', 'gamepad', 'popcorn'],
    editablePalette: [],
    relationships: ['👓 Godson to Kandy (West Ham vs Man Utd!)', '💐 Son of Maggie', '🎀 Ecstatic mutual best pal to Milo', '👑👼 All 3 cats love having him around', '🇯🇵 Teaching English in Japan for 4 years'],
  },
  suky: {
    group: 'Special Visitor',
    ageRole: "Kandy's Sister · Turning 60!",
    postures: ['stand', 'walk', 'hug', 'clean_tidy', 'pet_startle', 'sofa_wine'],
    moods: ['happy', 'laugh', 'fond', 'startled'],
    props: ['', 'duster', 'wine'],
    editablePalette: [],
    relationships: ['👓 Older sister to Kandy (matchmaking!)', '🐾 Not animal-friendly — jumps startled at all pets!', '✨ Tidies & fixes cat-knocked props', '🍷 Reminisces lovingly about late Mum & Dad'],
  },
  lacy: {
    group: 'Special Visitor',
    ageRole: "Neighbour & Hope's Pretty Mum",
    postures: ['stand', 'walk', 'high_five', 'sofa_lego', 'floor_puzzle', 'pet_love'],
    moods: ['happy', 'laugh', 'fond'],
    props: ['', 'lego_flower', 'puzzle_piece'],
    editablePalette: [],
    relationships: ['🦋 Proud mum of Hope', '👓 High-fives Kandy, builds LEGO flower & jigsaw', '👼 Mutually adored by Raja & Billie', '👑 Makes Queen Rani storm out jealously!', '🎀 Milo politely keeps distance'],
  },
  gavin: {
    group: 'Special Visitor',
    ageRole: "Kandy's 59yo Best Friend",
    postures: ['stand', 'walk', 'party_watch_drink', 'party_drink_smoke', 'drunk_sway', 'drunk_crawl'],
    moods: ['laugh', 'happy', 'drunk'],
    props: ['', 'pint'],
    editablePalette: [],
    relationships: ['👓 Best mate to Kandy — loves music, proclaims he can’t dance & watches drinking/smoking!', '👑👼 Watches Rani & Billie boogie on their hind legs', '🎀👼 Milo & Raja hide from loud disco music', '🕶️ Dark sunglasses NEVER come off!'],
  },
  maggie: {
    group: 'Special Visitor',
    ageRole: "Milo's 68yo Mum & Dear Friend",
    postures: ['stand', 'walk', 'hug', 'make_tea', 'sofa_feet_up'],
    moods: ['happy', 'laugh', 'fond'],
    props: ['', 'tea'],
    editablePalette: [],
    relationships: ['🎀 Milo’s mum (carries him in her arm whole visit!)', '⚒️ Mum to Max', '👓 Dear friend to Kandy (new expensive kitchen chat!)', '🐾 Cats politely make room on the sofa'],
  },
  hope: {
    group: 'Special Visitor',
    ageRole: "Kandy's 10yo Goddaughter",
    postures: ['stand', 'walk', 'jump_excited', 'open_cards', 'vr_play', 'pet_love'],
    moods: ['excited', 'happy', 'laugh'],
    props: ['', 'pack', 'holo'],
    editablePalette: [],
    relationships: ['🌷 Daughter of Lacy', '👓 Calls him simply "Kandy" (never Uncle!)', '👼 Smothered with love by Raja & Billie', '👑🎀 Rani & Milo keep away from bouncy Hope'],
  },
};

// =========================================================================
// 2. COMPLETE SFX CATALOG (All 43 Procedural Web Audio Effects!)
// =========================================================================
const SFX_CATALOG = [
  { id: 'rani_meow', label: 'Rani Royal Meow', icon: '👑', group: 'Cats', play: (s) => s.playMeow('rani', { forced: true }) },
  { id: 'rani_loud', label: 'Rani Loud MEOW!!!', icon: '📢', group: 'Cats', play: (s) => s.playLoudMeow('rani', { forced: true }) },
  { id: 'rani_purr', label: 'Rani Regal Purr', icon: '♥', group: 'Cats', play: (s) => s.playPurr('rani', { forced: true }) },
  { id: 'raja_chirp', label: 'Raja Happy Chirp', icon: '👼', group: 'Cats', play: (s) => s.playChirp('raja', { forced: true }) },
  { id: 'raja_meow', label: 'Raja Cheeky Meow', icon: '🐱', group: 'Cats', play: (s) => s.playMeow('raja', { forced: true }) },
  { id: 'raja_chatter', label: 'Raja Bird Chatter', icon: '🐦', group: 'Cats', play: (s) => s.playChatter({ forced: true }) },
  { id: 'raja_spook', label: 'Raja Spook Jump!', icon: '⚡', group: 'Cats', play: (s) => s.playSpook('raja', { forced: true }) },
  { id: 'raja_purr', label: 'Raja Purr', icon: '💛', group: 'Cats', play: (s) => s.playPurr('raja', { forced: true }) },
  { id: 'billie_meow', label: 'Billie Deep Mrow', icon: '🐈‍⬛', group: 'Cats', play: (s) => s.playMeow('billie', { forced: true }) },
  { id: 'billie_grumble', label: 'Billie Bowl HMPH.', icon: '😤', group: 'Cats', play: (s) => s.playGrumble('billie', { forced: true }) },
  { id: 'billie_purr', label: 'Billie Deep Purr', icon: '💙', group: 'Cats', play: (s) => s.playPurr('billie', { forced: true }) },
  { id: 'milo_bark', label: 'Milo Bark (ARF!)', icon: '🎀', group: 'Milo', play: (s) => s.playBark({ forced: true }) },
  { id: 'milo_happy', label: 'Milo Happy Bark!', icon: '🎉', group: 'Milo', play: (s) => s.playHappyBark({ forced: true }) },
  { id: 'milo_yelp', label: 'Milo Yelp!', icon: '😱', group: 'Milo', play: (s) => s.playYelp({ forced: true }) },
  { id: 'milo_whimper', label: 'Milo Sofa Whimper', icon: '🥺', group: 'Milo', play: (s) => s.playWhimper({ forced: true }) },
  { id: 'ball_bounce', label: 'Tennis Ball Bounce', icon: '🎾', group: 'Milo', play: (s) => s.playBallBounce({ forced: true }) },
  { id: 'pee_trickle', label: 'Pee Mat Trickle', icon: '💦', group: 'Milo', play: (s) => s.playPeeTrickle({ forced: true }) },
  { id: 'poop_plop', label: 'Steaming Poop Plop', icon: '💩', group: 'Milo', play: (s) => s.playPoopPlop({ forced: true }) },
  { id: 'bag_rustle', label: 'Green Poo Bag Rustle', icon: '🛍️', group: 'Kandy & House', play: (s) => s.playBagRustle({ forced: true }) },
  { id: 'bin_clunk', label: 'Pedal Bin Clunk', icon: '🗑️', group: 'Kandy & House', play: (s) => s.playBinClunk({ forced: true }) },
  { id: 'bap', label: 'Mischief Prop Bap', icon: '💥', group: 'Kandy & House', play: (s) => s.playBap({ forced: true }) },
  { id: 'clink', label: 'Floor Clink', icon: '☕', group: 'Kandy & House', play: (s) => s.playClink({ forced: true }) },
  { id: 'flap', label: 'Cat Flap Swing', icon: '🚪', group: 'Kandy & House', play: (s) => s.playFlap({ forced: true }) },
  { id: 'door_open', label: 'House Door Open', icon: '🔓', group: 'Kandy & House', play: (s) => s.playDoorOpen({ forced: true }) },
  { id: 'door_close', label: 'House Door Close', icon: '🔒', group: 'Kandy & House', play: (s) => s.playDoorClose({ forced: true }) },
  { id: 'coffee_brew', label: 'Coffee & Kettle Steam', icon: '♨️', group: 'Kandy & House', play: (s) => s.playCoffeeBrew({ forced: true }) },
  { id: 'water_splash', label: 'Sink Water Splash', icon: '🫧', group: 'Kandy & House', play: (s) => s.playWaterSplash({ forced: true }) },
  { id: 'key_click', label: 'Keyboard Clicks', icon: '⌨️', group: 'Kandy & House', play: (s) => s.playKeyClick({ forced: true }) },
  { id: 'portal_open', label: 'Holo Vault Chime', icon: '✨', group: 'Kandy & House', play: (s) => s.playPortalOpen({ forced: true }) },
  { id: 'doorbell', label: 'Front Doorbell', icon: '🔔', group: 'Visitors', play: (s) => s.playDoorbell({ forced: true }) },
  { id: 'card_rip', label: 'Trading Card Rip', icon: '🃏', group: 'Visitors', play: (s) => s.playCardRip({ forced: true }) },
  { id: 'vr_whoosh', label: 'VR Co-Op Whoosh', icon: '🥽', group: 'Visitors', play: (s) => s.playVrWhoosh({ forced: true }) },
  { id: 'disco_bar', label: 'Kitchen Disco Beat', icon: '🪩', group: 'Visitors', play: (s) => s.playDiscoBar({ forced: true }) },
  { id: 'clink_cheers', label: 'Pint / Wine Cheers', icon: '🍻', group: 'Visitors', play: (s) => s.playClinkCheers({ forced: true }) },
  { id: 'hiccup', label: 'Tipsy Cartoon Hiccup', icon: '😵‍💫', group: 'Visitors', play: (s) => s.playHiccup({ forced: true }) },
  { id: 'lego_click', label: 'LEGO Brick Snap', icon: '🧱', group: 'Visitors', play: (s) => s.playLegoClick({ forced: true }) },
  { id: 'high_five', label: 'Crisp High Five', icon: '🙌', group: 'Visitors', play: (s) => s.playHighFive({ forced: true }) },
  { id: 'startle_jump', label: 'Suky Startle Boing', icon: '😱', group: 'Visitors', play: (s) => s.playStartleJump({ forced: true }) },
  { id: 'tidy_sparkle', label: 'Suky Tidy Sparkle', icon: '🧹', group: 'Visitors', play: (s) => s.playTidySparkle({ forced: true }) },
  { id: 'jp_chime', label: 'Max Japanese Chime', icon: '🇯🇵', group: 'Visitors', play: (s) => s.playJpChime({ forced: true }) },
  { id: 'game_blip', label: 'Video Game Blip', icon: '🎮', group: 'Visitors', play: (s) => s.playGameBlip({ forced: true }) },
  { id: 'hero_chime', label: 'Marvel Hero Fanfare', icon: '🦸', group: 'Visitors', play: (s) => s.playHeroChime({ forced: true }) },
  { id: 'rain_patter', label: 'British Rain Patter', icon: '🌧️', group: 'Weather', play: (s) => s.playRainPatter({ forced: true }) },
  { id: 'water_spray', label: 'Kandy Water Spray Bottle', icon: '💦', group: 'Kandy & House', play: (s) => s.playWaterSpray({ forced: true }) },
  { id: 'catnip_sprinkle', label: 'Catnip Sprinkle Rustle', icon: '🌿', group: 'Cats', play: (s) => s.playCatnipSprinkle({ forced: true }) },
  { id: 'catnip_dizzy', label: 'Catnip Dizzy Wobble', icon: '😵‍💫', group: 'Cats', play: (s) => s.playCatnipDizzy({ forced: true }) },
];

// =========================================================================
// 3. BUILT-IN CONVERSATION & DIALOGUE LIBRARY (Exact live speech keys!)
// =========================================================================
const DEFAULT_DIALOGUES = [
  // --- KANDY ---
  { id: 'k_door_coming', actor: 'kandy', category: 'Royal Door Service', context: 'Rushing to open door for Rani', original: 'Coming, Rani! 👑', reply: 'Rani: "MEOW!"', sfx: 'door_open' },
  { id: 'k_door_after', actor: 'kandy', category: 'Royal Door Service', context: 'Holding door open for Rani', original: 'After you, my favourite! 👑', reply: 'Rani: "finally! 👑"', sfx: 'door_open' },
  { id: 'k_door_welcome', actor: 'kandy', category: 'Royal Door Service', context: 'Letting Rani back indoors', original: 'Welcome back, my favourite ♥', reply: 'Rani: "purr~ ♥"', sfx: 'rani_purr' },
  { id: 'k_rani_rain', actor: 'kandy', category: 'Royal Door Service', context: 'Laughing at Rani refusing rain', original: 'Haha classic Rani! Too wet! 😂🌧️', reply: 'Rani: "Rain?! No chance, Kandy! 👑🌧️"', sfx: 'rain_patter' },
  { id: 'k_coffee', actor: 'kandy', category: 'Daily Life', context: 'Brewing kitchen coffee', original: 'Time for coffee! ☕', reply: 'Kettle & espresso steam rises', sfx: 'coffee_brew' },
  { id: 'k_wash', actor: 'kandy', category: 'Daily Life', context: 'Washing up beside sink', original: 'Washing up! 🫧', reply: 'Soap bubbles float up', sfx: 'water_splash' },
  { id: 'k_pc', actor: 'kandy', category: 'Daily Life', context: 'Working at PC desk', original: 'Coding BiddyBoo!', reply: 'Monitor types code', sfx: 'key_click' },
  { id: 'k_tv', actor: 'kandy', category: 'Daily Life', context: 'Relaxing on sofa watching TV', original: 'Telly time! 📺', reply: 'TV glows with cigarette wisps', sfx: 'portal_open' },
  { id: 'k_pet_rani', actor: 'kandy', category: 'Pet Affection', context: 'Fussing over Queen Rani', original: "Rani's my favourite ♥", reply: 'Rani: "purr~ ♥"', sfx: 'rani_purr' },
  { id: 'k_pet_billie', actor: 'kandy', category: 'Pet Affection', context: 'Petting chunky Billie', original: 'Good boy, Billie ♥', reply: 'Billie: "mrow ♥"', sfx: 'billie_purr' },
  { id: 'k_poop_react', actor: 'kandy', category: 'Milo Poop Cleanup', context: 'Reacting to Milo yelping about poop', original: 'Oh no Milo!! Lead the way! 😅💩', reply: 'Milo: "YIP YIP!! ACCIDENT!! 💩"', sfx: 'milo_yelp' },
  { id: 'k_poop_bag', actor: 'kandy', category: 'Milo Poop Cleanup', context: 'Scooping poop into green poo bag', original: 'Got the poo bag... 🤢🛍️', reply: 'Milo: "sorry Kandy! 🎀"', sfx: 'bag_rustle' },
  { id: 'k_poop_bin', actor: 'kandy', category: 'Milo Poop Cleanup', context: 'Dropping poo bag into kitchen bin', original: 'Into the bin! 🗑️', reply: 'Milo: "GOOD BOY KANDY!! ♥"', sfx: 'bin_clunk' },
  { id: 'k_spray_milo', actor: 'kandy', category: 'Teddy Bear Rescue', context: 'Spraying Milo off his brown teddy bear', original: 'PSST!! NO MILO!! Leave teddy alone! 💦', reply: 'Milo: "YIPE!! Sorry Kandy!! 🥺💦"', sfx: 'water_spray' },
  { id: 'k_plot_wonder', actor: 'kandy', category: 'Kitchen Cat Conspiracy', context: 'Standing by coffee table wondering what the cats are plotting', original: 'Wait... what are those three plotting?! 👀🤔', reply: 'Milo sprints to Kandy’s side promising to protect him!', sfx: 'milo_happy' },
  { id: 'k_drunk_1', actor: 'kandy', category: 'Post-Gavin Drunk', context: 'Tipsy wandering after Gavin leaves', original: "Whoa... room's spinning! 😵‍💫", reply: '30-second tipsy stagger', sfx: 'hiccup' },

  // --- RANI ---
  { id: 'r_door_meow', actor: 'rani', category: 'Royal Door Service', context: 'Demanding Kandy open the door', original: 'MEOW!', reply: 'Kandy: "Coming, Rani! 👑"', sfx: 'rani_meow' },
  { id: 'r_door_open', actor: 'rani', category: 'Royal Door Service', context: 'Strutting outside after door opens', original: 'finally! 👑', reply: 'Kandy: "After you, my favourite! 👑"', sfx: 'door_open' },
  { id: 'r_rain_nope', actor: 'rani', category: 'Weather Turn-Back', context: 'Refusing British rain at open door', original: 'Rain?! No chance, Kandy! 👑🌧️', reply: 'Kandy laughs & shuts door!', sfx: 'rain_patter' },
  { id: 'r_snow_nope', actor: 'rani', category: 'Weather Turn-Back', context: 'Refusing snow at open door', original: 'Snow?! Freeze my tiara?! NO! ❄️👑', reply: 'Kandy laughs & shuts door!', sfx: 'rain_patter' },
  { id: 'r_scare_milo', actor: 'rani', category: 'Pet Politics', context: 'Scaring Milo straight under the sofa', original: 'MEOW!!!', reply: 'Milo: "YIPE!!" -> bolts under sofa', sfx: 'rani_loud' },
  { id: 'r_swat_raja', actor: 'rani', category: 'Pet Politics', context: 'Swatting playful Raja away', original: 'BAP!', reply: 'Raja spook-jumps across room', sfx: 'bap' },
  { id: 'r_plot_1', actor: 'rani', category: 'Kitchen Cat Conspiracy', context: 'All 3 cats huddling in kitchen plotting to get rid of Kandy', original: 'Psst... Phase 1: lock Kandy out! 👑😈', reply: 'Raja & Billie join in while Milo rushes to protect Kandy!', sfx: 'rani_meow' },
  { id: 'r_lacy_jealous', actor: 'rani', category: 'Visitor Reactions', context: 'Storming out when pretty Lacy arrives', original: "HMPH! Lacy's too pretty! I'm leaving!! 👑😤", reply: 'Stays outside until Lacy leaves (even in rain/snow!)', sfx: 'rani_loud' },
  { id: 'r_lacy_return', actor: 'rani', category: 'Visitor Reactions', context: 'Returning indoors right after pretty Lacy leaves', original: 'Has she gone!', reply: 'Slips back in & carries on ruling the house!', sfx: 'rani_meow' },
  { id: 'r_disco', actor: 'rani', category: 'Gavin Disco', context: 'Boogieing on hind legs at disco', original: 'DISCO QUEEN!! 👑🎵', reply: 'Dances beside Gavin & Billie', sfx: 'disco_bar' },

  // --- RAJA ---
  { id: 'rj_bap', actor: 'raja', category: 'Mischief', context: 'Knocking mugs/remotes off tables', original: 'BAP!', reply: 'Prop clatters onto floorboards', sfx: 'bap' },
  { id: 'rj_birds', actor: 'raja', category: 'Daily Life', context: 'Chattering at garden birds', original: 'ek-ek-ek', reply: 'Tail twitches excitedly', sfx: 'raja_chatter' },
  { id: 'rj_cat_tv', actor: 'raja', category: 'Cat TV', context: 'Watching birdies & mouse on Cat TV in armchair', original: 'ek-ek-ek! Cat TV! 📺🐦', reply: 'TV switches to animated Cat TV!', sfx: 'raja_chatter' },
  { id: 'rj_catnip_roll', actor: 'raja', category: 'Catnip Chaos', context: 'First cat rolling wildly in green catnip', original: 'WHOA!! CATNIP ROLL!! 🌿✨', reply: 'Followed by 10s dazed & confused!', sfx: 'catnip_sprinkle' },
  { id: 'rj_catnip_dazed', actor: 'raja', category: 'Catnip Chaos', context: 'Wobbling dazed for 10s after catnip roll', original: 'whoa... the walls are purring... 🌿😵‍💫', reply: 'Spinning spiral eyes + orbiting stars', sfx: 'catnip_dizzy' },
  { id: 'rj_zoom', actor: 'raja', category: 'Play with Milo', context: 'Chasing Milo across rooms', original: 'ZOOM!', reply: 'Milo: "YAP! PLAY!"', sfx: 'raja_chirp' },
  { id: 'rj_play_rani', actor: 'raja', category: 'Pet Politics', context: 'Trying to invite Rani to play', original: 'PLAY?', reply: 'Rani ignores then swats!', sfx: 'raja_chirp' },
  { id: 'rj_love_guest', actor: 'raja', category: 'Visitor Love', context: 'Cuddling Hope or Lacy', original: 'prrr-ip ♥♥', reply: 'Hearts float around guest', sfx: 'raja_purr' },
  { id: 'rj_disco_hide', actor: 'raja', category: 'Gavin Disco', context: 'Hiding high on top of fridge', original: 'EEK! TOO LOUD!!', reply: 'Stays safe on fridge top', sfx: 'raja_spook' },

  // --- BILLIE ---
  { id: 'b_bowl_hmph', actor: 'billie', category: 'Guardian Duty', context: 'Warding Milo off cat food bowls', original: 'HMPH.', reply: 'Milo: "ulp! sorry!"', sfx: 'billie_grumble' },
  { id: 'b_hello_rani', actor: 'billie', category: 'Pet Affection', context: 'Quiet affectionate hello to Rani', original: '♥', reply: 'Rani: "♥"', sfx: 'billie_purr' },
  { id: 'b_love_guest', actor: 'billie', category: 'Visitor Love', context: 'Purring happily for Hope or Lacy', original: 'mrow ♥♥♥', reply: 'Deep rumbling purrs', sfx: 'billie_purr' },
  { id: 'b_disco', actor: 'billie', category: 'Gavin Disco', context: 'Grooving on hind legs at disco', original: 'GROOVY!! 🕺🎶', reply: 'Coolest cat in the kitchen', sfx: 'disco_bar' },

  // --- MILO ---
  { id: 'm_trick', actor: 'milo', category: 'Party Trick', context: 'Standing on 2 back legs waving paws', original: 'TA-DA!', reply: 'Bow tie jingles & tongue lolls!', sfx: 'milo_happy' },
  { id: 'm_plot_protect', actor: 'milo', category: 'Kitchen Cat Conspiracy', context: 'Rushing to Kandy’s side to protect him from the plotting cats', original: "Don't worry Kandy!! I'll protect you!! 🛡️🐶", reply: 'Kandy laughs & gives Milo a grateful thumbs up!', sfx: 'milo_happy' },
  { id: 'm_ball', actor: 'milo', category: 'Tennis Ball', context: 'Guarding his tennis ball from cats', original: 'MY BALL!', reply: 'Dashes over bouncing ball', sfx: 'ball_bounce' },
  { id: 'm_own_bowl', actor: 'milo', category: 'Own Food Bowl', context: '50/50 eating happily from his turquoise bowl', original: 'NOM NOM! My bowl! 🦴', reply: 'Safe from Billie’s bowl glare!', sfx: 'milo_happy' },
  { id: 'm_carry_teddy', actor: 'milo', category: 'Brown Teddy Bear', context: 'Trotting happily carrying his brown teddy bear', original: 'My teddy!! 🧸', reply: 'Drops teddy neatly on living room floor', sfx: 'milo_happy' },
  { id: 'm_hump_teddy', actor: 'milo', category: 'Brown Teddy Bear', context: 'Hilariously humping his poor brown teddy bear', original: 'OH TEDDY!! ♥🧸', reply: 'Kandy rushes over with water spray bottle!', sfx: 'water_spray' },
  { id: 'm_sprayed', actor: 'milo', category: 'Brown Teddy Bear', context: 'Whimpering away after Kandy sprays him', original: 'YIPE!! Sorry Kandy!! 🥺💦', reply: 'Sulks sheepishly in the corner', sfx: 'milo_whimper' },
  { id: 'm_pee_mat', actor: 'milo', category: 'Kitchen Pee Mat', context: 'Cocking hind leg on kitchen pee mat', original: 'Ahhh... much better! 💦', reply: 'Golden puddle dries naturally', sfx: 'pee_trickle' },
  { id: 'm_poop_squat', actor: 'milo', category: 'House Poop', context: 'Squatting to do steaming house poop', original: 'uhhh... hnnngh!! 💩', reply: 'Spawns steaming cartoon poop!', sfx: 'poop_plop' },
  { id: 'm_poop_yelp', actor: 'milo', category: 'House Poop', context: 'Yelping at Kandy to follow him', original: 'YIP YIP!! ACCIDENT!! 💩', reply: 'Kandy: "Oh no Milo!! Lead the way!"', sfx: 'milo_yelp' },
  { id: 'm_poop_lead', actor: 'milo', category: 'House Poop', context: 'Leading Kandy back to steaming poop', original: 'OVER HERE!! ARF!! 💩', reply: 'Sits sheepishly beside poop', sfx: 'milo_bark' },
  { id: 'm_poop_sorry', actor: 'milo', category: 'House Poop', context: 'Looking guilty while Kandy bags it', original: 'sorry Kandy! 🎀', reply: 'Kandy scoops into green bag', sfx: 'bag_rustle' },
  { id: 'm_sofa_hide', actor: 'milo', category: 'Scared of Rani', context: 'Hiding underneath navy sofa', original: 'is she gone?!', reply: 'Radar ears peek from under sofa', sfx: 'milo_whimper' },
  { id: 'm_maggie_bark', actor: 'milo', category: 'Mum Maggie', context: 'Barking 10s at front door after Maggie leaves', original: 'MUM!! ARF!!', reply: 'Faithfully misses Maggie', sfx: 'milo_bark' },
  { id: 'm_max_ecstatic', actor: 'milo', category: 'Max Reunion', context: 'Sprinting ecstatically to Maggie’s son Max', original: 'MAX!! ARF ARF!! 🎀♥', reply: 'Follows Max everywhere until he leaves!', sfx: 'milo_happy' },

  // --- MAX ---
  { id: 'mx_bow', actor: 'max', category: 'Japanese Welcome', context: 'Mutual Japanese welcome bow', original: 'Konnichiwa Kandy!! Back from Japan! 🇯🇵⚒️', reply: 'Kandy: "Okaeri, Max-san!! Konnichiwa! 🇯🇵"', sfx: 'jp_chime', pairKey: 'Okaeri, Max-san!! Konnichiwa! 🇯🇵', pairActor: 'kandy' },
  { id: 'mx_game_1', actor: 'max', category: 'TV Gaming Rivalry', context: 'West Ham vs Man Utd football banter', original: 'West Ham are miles better, Kandy!! ⚒️', reply: 'Kandy: "20 league titles mate! Man Utd!! 🔴🏆"', sfx: 'game_blip', pairKey: '20 league titles mate! Man Utd!! 🔴🏆', pairActor: 'kandy' },
  { id: 'mx_game_2', actor: 'max', category: 'TV Gaming Rivalry', context: 'Scoring goal in video game', original: 'GOAL!! Come on you Irons!! ⚒️⚽', reply: 'Kandy: "Lucky deflection!! Rematch!! 😂🎮"', sfx: 'game_blip', pairKey: 'Lucky deflection!! Rematch!! 😂🎮', pairActor: 'kandy' },
  { id: 'mx_marvel_1', actor: 'max', category: 'Marvel Movie Night', context: 'Excited for Avengers: Doomsday', original: 'Cannot WAIT for Avengers: Doomsday!! 🎬', reply: 'Kandy: "Doomsday is gonna be EPIC!! ✨🍿"', sfx: 'hero_chime', pairKey: 'Doomsday is gonna be EPIC!! ✨🍿', pairActor: 'kandy' },
  { id: 'mx_bye', actor: 'max', category: 'Japanese Goodbye', context: 'Heading back to Japan', original: 'Mata ne! Come on Irons! 🇯🇵⚒️', reply: 'Kandy: "Sayonara Max! Glory Man Utd! 🔴"', sfx: 'jp_chime', pairKey: 'Sayonara Max! Glory Man Utd! 🔴', pairActor: 'kandy' },

  // --- SUKY ---
  { id: 'sk_arrive', actor: 'suky', category: 'Arrival', context: 'Arriving at the front door', original: "Kandy!! It's your younger more beautiful sister! 🪷", reply: 'Kandy: "SUKY!! Come in sis!! 🪷"', sfx: 'doorbell' },
  { id: 'sk_hug_kandy', actor: 'kandy', category: 'Suky Welcome', context: 'Replying to Suky during welcome hug', original: 'Single and Happy, Suky!! ♥', reply: 'Suky: "Still single, Kandy?! 😂🪷"', sfx: 'tidy_sparkle' },
  { id: 'sk_startle_milo', actor: 'suky', category: 'Pet Startle', context: 'Jumping startled when Milo comes close', original: 'EEK!! Milo!! Watch my sari!! 😱', reply: "Kandy: \"Relax sis, they're harmless! 😂\"", sfx: 'startle_jump' },
  { id: 'sk_clean', actor: 'suky', category: 'Cleaning & Tidying', context: 'Dusting & righting knocked props', original: 'Dusting & tidying this place! ✨', reply: 'Kandy: "You\'re a cleaning tornado, sis! 😂"', sfx: 'tidy_sparkle', pairKey: "You're a cleaning tornado, sis! 😂", pairActor: 'kandy' },
  { id: 'sk_wine_parents', actor: 'suky', category: 'Wine & Family', context: 'Missing late Mum & Dad over wine', original: 'Really miss Mum & Dad today... ♥', reply: 'Kandy: "Me too sis, every single day ♥"', sfx: 'clink_cheers', pairKey: 'Me too sis, every single day ♥', pairActor: 'kandy' },
  { id: 'sk_marriage', actor: 'suky', category: 'Matchmaking', context: 'Trying to arrange Kandy a marriage', original: 'So... Auntie knows a lovely girl! 💍😂', reply: 'Kandy: "NOT AN ARRANGED MARRIAGE!! 😂🙈"', sfx: 'clink_cheers', pairKey: 'NOT AN ARRANGED MARRIAGE!! 😂🙈', pairActor: 'kandy' },

  // --- LACY ---
  { id: 'lc_hi5', actor: 'lacy', category: 'Arrival', context: 'Front-door High Five with Kandy', original: 'High five, Kandy!! 🙌', reply: 'Kandy: "Up top, Lacy!! 🙌"', sfx: 'high_five', pairKey: 'Up top, Lacy!! 🙌', pairActor: 'kandy' },
  { id: 'lc_lego_hope', actor: 'lacy', category: 'LEGO Flower', context: 'Chatting about wonderful Hope', original: "Hope's such a wonderful kid! ♥", reply: 'Kandy: "Best goddaughter ever!! ✨"', sfx: 'lego_click', pairKey: 'Best goddaughter ever!! ✨', pairActor: 'kandy' },
  { id: 'lc_lego_retired', actor: 'lacy', category: 'LEGO Flower', context: 'Teasing Kandy about retirement', original: 'So lucky being retired & free!! 😅', reply: 'Kandy: "Haha no alarm clock for me! 😎"', sfx: 'lego_click', pairKey: 'Haha no alarm clock for me! 😎', pairActor: 'kandy' },
  { id: 'lc_puzzle', actor: 'lacy', category: 'Floor Jigsaw', context: 'Solving floor jigsaw puzzle together', original: 'Last piece... PUZZLE DONE!! 🎉', reply: 'Kandy: "Dream team, Lacy!! 🙌"', sfx: 'portal_open', pairKey: 'Dream team, Lacy!! 🙌', pairActor: 'kandy' },
  { id: 'lc_bye', actor: 'lacy', category: 'Goodbye', context: 'Taking completed LEGO flower home', original: 'Taking my LEGO flower home! 🌷', reply: 'Kandy: "Bye Lacy! Enjoy work tomorrow! 😂"', sfx: 'door_open', pairKey: 'Bye Lacy! Enjoy work tomorrow! 😂', pairActor: 'kandy' },

  // --- GAVIN ---
  { id: 'gv_arrive', actor: 'gavin', category: 'Kitchen Disco', context: 'Starting loud disco music & lights', original: 'TURN THE TUNES UP!! 🎶🕶️', reply: 'Kandy: "KITCHEN DISCO TIME!! 🍻🕺"', sfx: 'disco_bar', pairKey: 'KITCHEN DISCO TIME!! 🍻🕺', pairActor: 'kandy' },
  { id: 'gv_no_dancer', actor: 'gavin', category: 'Kitchen Disco', context: 'Proclaiming he is no dancer while watching Kandy & cats boogie', original: "Love this tune — I'm no dancer tho! 🍻🕶️", reply: 'Kandy: "Leave the dancing to me & the cats, Gav!! 🕺🍻"', sfx: 'clink_cheers', pairKey: 'Leave the dancing to me & the cats, Gav!! 🕺🍻', pairActor: 'kandy' },
  { id: 'gv_cheers', actor: 'gavin', category: 'Kitchen Disco', context: 'Drinking & smoking while watching Rani & Billie dance', original: "LOOK AT BILLIE & RANI GO!! Wish I could dance! 😂🎶", reply: 'Kandy: "Show Gav how it\'s done, cats!! 🕺✨"', sfx: 'clink_cheers', pairKey: "Show Gav how it's done, cats!! 🕺✨", pairActor: 'kandy' },
  { id: 'gv_drunk', actor: 'gavin', category: 'Drunk Finale', context: 'Getting hammered with spinning stars', original: "Whoa... I'm hammered! *hic* 🕶️", reply: 'Kandy: "One pint too many... *hic* 😵‍💫"', sfx: 'hiccup', pairKey: 'One pint too many... *hic* 😵‍💫', pairActor: 'kandy' },
  { id: 'gv_crawl', actor: 'gavin', category: 'Drunk Finale', context: 'Crawling on hands & knees out door', original: 'Crawling home... *hic* 🕶️', reply: 'Kandy: "Mind the step, Gav! *hic* 🍺"', sfx: 'hiccup', pairKey: 'Mind the step, Gav! *hic* 🍺', pairActor: 'kandy' },

  // --- MAGGIE ---
  { id: 'mg_milo', actor: 'maggie', category: 'Milo Reunion', context: 'Scooping sprinting Milo into her arm', original: 'Aww my baby boy Milo!! ♥', reply: 'Milo leaps straight into Maggie’s arm!', sfx: 'milo_happy' },
  { id: 'mg_tea', actor: 'maggie', category: 'Kitchen Tea', context: 'Boiling kettle while holding Milo', original: "Kettle's on for tea! ☕", reply: 'Kandy: "Fresh coffee! ☕"', sfx: 'coffee_brew', pairKey: 'Fresh coffee! ☕', pairActor: 'kandy' },
  { id: 'mg_kitchen_1', actor: 'maggie', category: 'New Kitchen Chat', context: 'Feet up on coffee table bragging about new kitchen', original: 'Italian quartz worktops & black taps!! 😍', reply: 'Kandy: "Sounds dead posh, Maggie! 😂"', sfx: 'coffee_brew', pairKey: 'Sounds dead posh, Maggie! 😂', pairActor: 'kandy' },
  { id: 'mg_kitchen_2', actor: 'maggie', category: 'New Kitchen Chat', context: 'Soft-close cupboards & boiling tap', original: 'Soft-close cupboards & boiling tap!! ✨', reply: 'Kandy: "Cost a small fortune then! 😅"', sfx: 'portal_open', pairKey: 'Cost a small fortune then! 😅', pairActor: 'kandy' },

  // --- HOPE ---
  { id: 'hp_arrive', actor: 'hope', category: 'Arrival', context: 'Jumping up & down excited (calls him Kandy!)', original: 'YAY!! KANDY!! ✨', reply: 'Kandy: "HOPE IS HERE!! 🎉"', sfx: 'portal_open', pairKey: 'HOPE IS HERE!! 🎉', pairActor: 'kandy' },
  { id: 'hp_cards_1', actor: 'hope', category: 'Trading Cards', context: 'Spotting a numbered card in pack', original: 'Ooh numbered card!! 🦋', reply: 'Kandy: "Ripping Marvel packs!! ✨"', sfx: 'card_rip' },
  { id: 'hp_cards', actor: 'hope', category: 'Trading Cards', context: 'Pulling a clawed card', original: 'OMG CLAWED CARD!! 🌈', reply: 'Kandy: "ACE 10 PULL!! ✨"', sfx: 'card_rip', pairKey: 'ACE 10 PULL!! ✨', pairActor: 'kandy' },
  { id: 'hp_vr', actor: 'hope', category: 'VR Co-Op', context: 'Flying & defeating VR boss together', original: 'WE BEAT THE BOSS!! 🏆', reply: 'Kandy: "HIGH SCORE!! 🎮✨"', sfx: 'vr_whoosh', pairKey: 'HIGH SCORE!! 🎮✨', pairActor: 'kandy' },
];

// =========================================================================
// 4. BUILT-IN ACTIONS CATALOG (Inspect, Enable/Disable, Weight, Duration, Preview!)
// =========================================================================
const DEFAULT_BUILTIN_ACTIONS = [
  // Kandy
  { id: 'kandy_coffee', actor: 'kandy', name: 'Make Kitchen Coffee', weight: 16, duration: 5.5, posture: 'coffee', mood: 'happy', prop: 'coffee', spotId: 'kitchen_coffee', status: 'Making coffee in kitchen', speech: 'Time for coffee! ☕', sfx: 'coffee_brew', builtin: true },
  { id: 'kandy_wash', actor: 'kandy', name: 'Wash Up at Kitchen Sink', weight: 15, duration: 5.5, posture: 'wash_dishes', mood: 'happy', prop: '', spotId: 'kitchen_sink', status: 'Washing up at the sink', speech: 'Washing up! 🫧', sfx: 'water_splash', builtin: true },
  { id: 'kandy_pc', actor: 'kandy', name: 'Code BiddyBoo at PC', weight: 16, duration: 6.5, posture: 'sit_pc', mood: 'happy', prop: '', spotId: 'pc_work', status: 'Working at the PC', speech: 'Coding BiddyBoo!', sfx: 'key_click', builtin: true },
  { id: 'kandy_tv', actor: 'kandy', name: 'Watch TV & Smoke on Sofa', weight: 15, duration: 6.8, posture: 'sit_tv', mood: 'happy', prop: 'cigarette', spotId: 'sofa_tv', status: 'Watching TV & having a smoke', speech: 'Telly time! 📺', sfx: 'portal_open', builtin: true },
  { id: 'kandy_stairs', actor: 'kandy', name: 'Pop Upstairs & Back Down', weight: 14, duration: 6.0, posture: 'climb_stairs', mood: 'happy', prop: '', spotId: 'stairs_bottom', status: 'Going up the stairs', speech: 'Popping upstairs!', sfx: 'door_open', builtin: true },
  { id: 'kandy_pet_rani', actor: 'kandy', name: 'Fuss Over Rani (Favourite!)', weight: 22, duration: 4.5, posture: 'pet_pet', mood: 'fond', prop: '', spotId: 'living_center', status: 'Petting Rani (his favourite!)', speech: "Rani's my favourite ♥", sfx: 'rani_purr', builtin: true },
  { id: 'kandy_play_ball', actor: 'kandy', name: 'Play Ball with Milo & Raja', weight: 20, duration: 5.0, posture: 'play_ball', mood: 'laugh', prop: 'ball', spotId: 'living_center', status: 'Playing ball with Milo & Raja!', speech: 'Fetch, Milo & Raja! 🎾', sfx: 'ball_bounce', builtin: true },
  { id: 'kandy_pet_billie', actor: 'kandy', name: 'Pet Chunky Old Billie', weight: 17, duration: 4.5, posture: 'pet_pet', mood: 'fond', prop: '', spotId: 'living_center', status: 'Giving Billie gentle pets', speech: 'Good boy, Billie ♥', sfx: 'billie_purr', builtin: true },
  { id: 'kandy_cards', actor: 'kandy', name: 'Admire Holo Trading Cards', weight: 7, duration: 3.6, posture: 'stand', mood: 'laugh', prop: 'card', spotId: 'trading_cards', status: 'Admiring a holo trading card!', speech: 'Mint holo! ✨', sfx: 'portal_open', builtin: true },

  // Milo
  { id: 'milo_party_trick', actor: 'milo', name: '2-Leg Waving Party Trick!', weight: 20, duration: 4.0, posture: 'party_trick', mood: 'happy', spotId: 'sunny_floor_center', status: 'Doing his 2-leg party trick! 🎀', speech: 'TA-DA!', sfx: 'milo_happy', builtin: true },
  { id: 'milo_ball', actor: 'milo', name: 'Chase & Guard Tennis Ball', weight: 22, duration: 3.5, posture: 'quadruped', mood: 'playful', spotId: 'sunny_floor_center', status: 'Chasing his tennis ball! 🎾', speech: 'MY BALL!', sfx: 'ball_bounce', builtin: true },
  { id: 'milo_blanket', actor: 'milo', name: 'Nap Under Sky-Blue Blanket', weight: 16, duration: 6.5, posture: 'sleep', mood: 'happy', spotId: 'milo_blanket', status: 'Napping under his blanket', speech: 'Zzz', sfx: 'milo_whimper', builtin: true },
  { id: 'milo_pee_mat', actor: 'milo', name: 'Cock Leg & Wee on Pee Mat', weight: 16, duration: 3.6, posture: 'pee_mat', mood: 'relief', spotId: 'milo_pee_mat', status: 'Cocking his leg on his pee mat! 💦', speech: 'Ahhh... much better! 💦', sfx: 'pee_trickle', builtin: true },
  { id: 'milo_poop_accident', actor: 'milo', name: 'Steaming Poop + Yelp to Kandy!', weight: 13, duration: 12.0, posture: 'poop_squat', mood: 'strain', spotId: 'sunny_floor_center', status: 'Doing a sneaky poop on the floor!! 💩', speech: 'uhhh... hnnngh!! 💩', sfx: 'poop_plop', builtin: true },
  { id: 'milo_sneak_food', actor: 'milo', name: '50/50 Own Bowl vs Cat Bowl', weight: 16, duration: 4.5, posture: 'quadruped', mood: 'eat', spotId: 'milo_bowl', status: 'Hungry — own bowl or cat bowl!', speech: 'NOM NOM! My bowl! 🦴', sfx: 'milo_happy', builtin: true },
  { id: 'milo_carry_teddy', actor: 'milo', name: 'Carry Favourite Brown Teddy Bear', weight: 12, duration: 5.5, posture: 'quadruped', mood: 'happy', spotId: 'milo_teddy', status: 'Carrying his favourite brown teddy bear! 🧸', speech: 'My teddy!! 🧸', sfx: 'milo_happy', builtin: true },
  { id: 'milo_hump_teddy', actor: 'milo', name: 'Hump Teddy Bear (Kandy Sprays!)', weight: 10, duration: 9.0, posture: 'hump_teddy', mood: 'playful', spotId: 'milo_teddy', status: 'Humping his poor brown teddy bear!! 🧸😳', speech: 'OH TEDDY!! ♥🧸', sfx: 'water_spray', builtin: true },
  { id: 'milo_play_raja', actor: 'milo', name: 'Zoomie Play Chase with Raja', weight: 18, duration: 5.0, posture: 'quadruped', mood: 'playful', spotId: 'sunny_floor_left', status: 'Playing chase with Raja!', speech: 'YAP! PLAY!', sfx: 'milo_bark', builtin: true },

  // Rani
  { id: 'rani_door_service', actor: 'rani', name: 'Demand Royal Door Service', weight: 26, duration: 4.5, posture: 'sit', mood: 'meow', spotId: 'front_door_mat', status: 'Demanding Kandy open the door! 👑', speech: 'MEOW!', sfx: 'rani_meow', builtin: true },
  { id: 'rani_pc_nap', actor: 'rani', name: 'Type Gibberish & Nap on PC', weight: 18, duration: 5.5, posture: 'sit', mood: 'regal', spotId: 'pc_desk', status: 'Typing gibberish on Kandy’s PC!', speech: 'tap tap', sfx: 'key_click', builtin: true },
  { id: 'rani_scare_milo', actor: 'rani', name: 'Roar MEOW!!! Scaring Milo', weight: 16, duration: 4.0, posture: 'sit', mood: 'meow', spotId: 'sunny_floor_center', status: 'Sending Milo under the sofa! 👑', speech: 'MEOW!!!', sfx: 'rani_loud', builtin: true },
  { id: 'rani_groom', actor: 'rani', name: 'Regal Groom & Lounge', weight: 20, duration: 5.0, posture: 'sit', mood: 'groom', spotId: 'sofa_seat', status: 'Grooming her royal tortie coat', speech: 'purr~', sfx: 'rani_purr', builtin: true },
  { id: 'cat_kitchen_plot', actor: 'rani', name: 'Cats Kitchen Plot (Milo Protects Kandy!)', weight: 14, duration: 11.0, posture: 'sit', mood: 'swat', spotId: 'kitchen_floor', status: 'Huddled in the kitchen plotting against Kandy! 😈', speech: 'Psst... Phase 1: lock Kandy out! 👑😈', sfx: 'rani_meow', builtin: true },

  // Raja
  { id: 'raja_knock', actor: 'raja', name: 'Knock Props Off Tables (BAP!)', weight: 26, duration: 3.5, posture: 'sit', mood: 'swat', spotId: 'coffee_table', status: 'Plotting mischief on Coffee Table!', speech: 'BAP!', sfx: 'bap', builtin: true },
  { id: 'raja_flap', actor: 'raja', name: 'Pop Out Kitchen Cat Flap', weight: 16, duration: 8.0, posture: 'quadruped', mood: 'playful', spotId: 'cat_flap', status: 'Zooming out the cat flap!', speech: 'im back!', sfx: 'flap', builtin: true },
  { id: 'raja_birds', actor: 'raja', name: 'Chatter at Garden Birds', weight: 18, duration: 4.5, posture: 'sit', mood: 'chatter', spotId: 'window_sill', status: 'Chattering at garden birds!', speech: 'ek-ek-ek', sfx: 'raja_chatter', builtin: true },
  { id: 'raja_blep_nap', actor: 'raja', name: 'Sofa-Back Nap (Pink Blep!)', weight: 18, duration: 6.5, posture: 'sleep', mood: 'happy', spotId: 'sofa_back', status: 'Napping with tiny pink blep', speech: 'Zzz', sfx: 'raja_purr', builtin: true },

  // Billie
  { id: 'billie_flap', actor: 'billie', name: 'Calm Cat-Flap Garden Patrol', weight: 16, duration: 9.0, posture: 'quadruped', mood: 'stoic', spotId: 'cat_flap', status: 'Stepping out for calm patrol', speech: 'mrow', sfx: 'flap', builtin: true },
  { id: 'billie_hello_rani', actor: 'billie', name: 'Quiet Affectionate Hello to Rani', weight: 20, duration: 4.5, posture: 'sit', mood: 'greet', spotId: 'sunny_floor_center', status: 'Giving Rani a quiet hello ♥', speech: '♥', sfx: 'billie_purr', builtin: true },
  { id: 'billie_counter_chill', actor: 'billie', name: 'Stoic Kitchen Counter Chill', weight: 22, duration: 6.0, posture: 'sit', mood: 'stoic', spotId: 'kitchen_counter', status: 'Keeping peaceful watch', speech: 'mrow ♥', sfx: 'billie_meow', builtin: true },

  // Special Visitors (Signature Visit Beats — inspect & preview!)
  { id: 'max_bow', actor: 'max', name: 'Japanese Welcome Bow', weight: 10, duration: 3.6, posture: 'jp_bow', mood: 'happy', spotId: 'front_door_service', status: 'Bowing Japanese style to Kandy! 🇯🇵', speech: 'Konnichiwa Kandy!! Back from Japan! 🇯🇵⚒️', sfx: 'jp_chime', builtin: true, visitorScene: true },
  { id: 'max_gaming', actor: 'max', name: 'TV Gaming — West Ham vs Man Utd', weight: 10, duration: 15, posture: 'sofa_game', mood: 'excited', spotId: 'sofa_maggie', status: 'Playing video games — West Ham vs Man Utd! 🎮', speech: 'West Ham are miles better, Kandy!! ⚒️', sfx: 'game_blip', builtin: true, visitorScene: true },
  { id: 'max_marvel', actor: 'max', name: 'Marvel Doomsday Movie Night', weight: 10, duration: 15, posture: 'sofa_movie', mood: 'laugh', spotId: 'sofa_maggie', status: 'Watching Marvel films — hyped for Doomsday! 🎬', speech: 'Cannot WAIT for Avengers: Doomsday!! 🎬', sfx: 'hero_chime', builtin: true, visitorScene: true },
  { id: 'suky_clean', actor: 'suky', name: 'Feather-Duster Tidying Tornado', weight: 10, duration: 15, posture: 'clean_tidy', mood: 'happy', spotId: 'living_center', status: 'Cleaning & tidying Kandy’s house! ✨', speech: 'Dusting & tidying this place! ✨', sfx: 'tidy_sparkle', builtin: true, visitorScene: true },
  { id: 'suky_startle', actor: 'suky', name: 'Dynamic Pet-Startle Jump!', weight: 10, duration: 2.0, posture: 'pet_startle', mood: 'startled', spotId: 'living_center', status: 'Jumping startled at nearby pet! 😱', speech: 'EEK!! Milo!! Watch my sari!! 😱', sfx: 'startle_jump', builtin: true, visitorScene: true },
  { id: 'suky_wine', actor: 'suky', name: 'Sofa Wine — Mum/Dad & Marriage', weight: 10, duration: 16, posture: 'sofa_wine', mood: 'fond', spotId: 'sofa_maggie', status: 'Drinking wine & reminiscing with Kandy ♥', speech: 'Really miss Mum & Dad today... ♥', sfx: 'clink_cheers', builtin: true, visitorScene: true },
  { id: 'lacy_hi5', actor: 'lacy', name: 'Front-Door High Five', weight: 10, duration: 3.2, posture: 'high_five', mood: 'happy', spotId: 'front_door_service', status: 'High-fiving Kandy at the door! 🙌', speech: 'High five, Kandy!! 🙌', sfx: 'high_five', builtin: true, visitorScene: true },
  { id: 'lacy_lego', actor: 'lacy', name: 'Sofa LEGO Botanical Flower Build', weight: 10, duration: 15, posture: 'sofa_lego', mood: 'happy', spotId: 'sofa_maggie', status: 'Building a LEGO flower to take home! 🌷', speech: "Hope's such a wonderful kid! ♥", sfx: 'lego_click', builtin: true, visitorScene: true },
  { id: 'lacy_puzzle', actor: 'lacy', name: 'Sunny Floor Jigsaw Puzzle', weight: 10, duration: 15, posture: 'floor_puzzle', mood: 'laugh', spotId: 'living_center', status: 'Doing a jigsaw puzzle on the floor! 🧩', speech: 'Last piece... PUZZLE DONE!! 🎉', sfx: 'portal_open', builtin: true, visitorScene: true },
  { id: 'gavin_disco', actor: 'gavin', name: 'Kitchen Disco — Watches (No Dancer!)', weight: 10, duration: 16, posture: 'party_watch_drink', mood: 'laugh', spotId: 'living_center', status: 'Watching Kandy & cats dance (drinking & smoking!)', speech: "Love this tune — I'm no dancer tho! 🍻🕶️", sfx: 'disco_bar', builtin: true, visitorScene: true },
  { id: 'gavin_crawl', actor: 'gavin', name: 'Hilarious Drunk Crawl Home', weight: 10, duration: 6, posture: 'drunk_crawl', mood: 'drunk', spotId: 'front_door_service', status: 'Crawling home drunk (shades on!) 🕶️', speech: 'Crawling home... *hic* 🕶️', sfx: 'hiccup', builtin: true, visitorScene: true },
  { id: 'maggie_tea', actor: 'maggie', name: 'Kitchen Kettle Tea (Holding Milo)', weight: 10, duration: 6, posture: 'make_tea', mood: 'happy', spotId: 'kitchen_tea', status: 'Popping the kettle on (holding Milo!) ☕', speech: "Kettle's on for tea! ☕", sfx: 'coffee_brew', builtin: true, visitorScene: true },
  { id: 'maggie_sofa', actor: 'maggie', name: 'Sofa Feet Up — New Kitchen Chat', weight: 10, duration: 18, posture: 'sofa_feet_up', mood: 'laugh', spotId: 'sofa_maggie', status: 'Gushing about her new expensive kitchen! ✨', speech: 'Italian quartz worktops & black taps!! 😍', sfx: 'portal_open', builtin: true, visitorScene: true },
  { id: 'hope_cards', actor: 'hope', name: 'Rip Marvel Trading Card Packs', weight: 10, duration: 15, posture: 'open_cards', mood: 'excited', spotId: 'trading_cards', status: 'Opening Marvel trading cards with Kandy! ✨', speech: 'OMG CLAWED CARD!! 🌈', sfx: 'card_rip', builtin: true, visitorScene: true },
  { id: 'hope_vr', actor: 'hope', name: 'Glowing Cyan VR Co-Op Adventure', weight: 10, duration: 15, posture: 'vr_play', mood: 'excited', spotId: 'living_center', status: 'Playing VR headset co-op with Kandy! 🥽', speech: 'WE BEAT THE BOSS!! 🏆', sfx: 'vr_whoosh', builtin: true, visitorScene: true },
];

// =========================================================================
// 5. OUTDOOR BACKDROP & INDOOR THEME PRESETS
// =========================================================================
const OUTDOOR_BACKDROP_PRESETS = [
  {
    id: 'classic_garden',
    name: 'Classic British Garden & Street',
    desc: "Kandy's original patio, sage-green summer house, and British terrace street",
    url: './assets/outdoor_backdrop.svg',
    skyColor: '#58aee6',
    badge: 'Default',
  },
  {
    id: 'seaside_boardwalk',
    name: 'Sunny Seaside Boardwalk',
    desc: 'Bright British coastal boardwalk, striped beach huts, sailboats & ocean horizon!',
    url: './assets/backdrops/seaside_boardwalk.svg',
    skyColor: '#48b8f0',
    badge: 'Summer',
  },
  {
    id: 'autumn_park',
    name: 'Cosy Golden Autumn Park',
    desc: 'Warm amber foliage, drifting maple leaves, harvest sky & cosy park benches!',
    url: './assets/backdrops/autumn_park.svg',
    skyColor: '#f2a65a',
    badge: 'Autumn',
  },
  {
    id: 'winter_village',
    name: 'Festive Winter Wonderland',
    desc: 'Snow-capped pines, frosted fences, warm fairy lights & snowy rooftops!',
    url: './assets/backdrops/winter_village.svg',
    skyColor: '#6f9ed1',
    badge: 'Festive',
  },
  {
    id: 'tokyo_sakura',
    name: 'Tokyo Cherry Blossom Street 🌸',
    desc: 'Nod to Max in Japan! Pink sakura trees, Mount Fuji silhouette & paper lanterns!',
    url: './assets/backdrops/tokyo_sakura.svg',
    skyColor: '#9cd2f7',
    badge: 'Japan',
  },
];

const INDOOR_GRADE_PRESETS = [
  { id: 'original', name: 'Original Cel Cartoon', desc: 'Crisp Saturday-morning master colors', filter: 'none' },
  { id: 'warm_golden', name: 'Warm Golden Hour', desc: 'Sun-drenched honey glow across rooms', filter: 'sepia(0.14) saturate(1.18) brightness(1.03)' },
  { id: 'cosy_candle', name: 'Cosy Evening Amber', desc: 'Rich, warm late-night hearth vibe', filter: 'sepia(0.24) contrast(1.06) brightness(0.92) saturate(1.12)' },
  { id: 'crisp_morning', name: 'Crisp Spring Morning', desc: 'Bright airy daylight pop', filter: 'brightness(1.06) contrast(1.04) saturate(1.08)' },
  { id: 'retro_vhs', name: 'Retro 90s Saturday TV', desc: 'Nostalgic CRT cartoon warmth & punch', filter: 'contrast(1.1) saturate(1.22) hue-rotate(-4deg)' },
];

const DEFAULT_RULES = {
  visitorCooldown: 42,
  raniMaxOutside: 60,
  miloPeeCooldown: 30,
  miloPoopCooldown: 64,
  speechScale: 1.0,
  defaultWeather: 'auto',      // 'auto' | 'clear' | 'rain' | 'snow'
  defaultClockMode: 'live',    // 'live' | 'pinned'
  defaultClockTime: '14:00',
  kitchenDiscoAlwaysOn: false,
  visitorOrder: ['max', 'suky', 'lacy', 'gavin', 'maggie', 'hope'],
  enabledVisitors: { max: true, suky: true, lacy: true, gavin: true, maggie: true, hope: true },
};

function createEmptyState() {
  return {
    schemaVersion: 1,
    updatedAt: null,
    passcodeHash: DEFAULT_PASSCODE_HASH,
    profiles: {},            // { [id]: { name, title, badgeIcon, scale, defaultMood, summary, palette: {} } }
    dialogueOverrides: {},   // { [dlgId]: { variants: ['...'], muted: false } }
    customDialogues: [],     // [{ id, actor, category, context, original, variants: [...], reply, sfx }]
    builtinActionEdits: {},  // { [actId]: { enabled, weight, duration, speech, status } }
    customActions: [],       // [{ id, actor, name, enabled, spotId, posture, mood, prop, speech, status, sfx, particle, burst, duration, weight }]
    backgrounds: {
      outdoorPreset: 'classic_garden',
      outdoorCustomUrl: '',
      indoorCustomUrl: '',
      indoorGrade: 'original',
    },
    rules: Object.assign({}, DEFAULT_RULES, {
      visitorOrder: DEFAULT_RULES.visitorOrder.slice(),
      enabledVisitors: Object.assign({}, DEFAULT_RULES.enabledVisitors),
    }),
  };
}

function deepMergeState(base, incoming) {
  if (!incoming || typeof incoming !== 'object') return base;
  const out = createEmptyState();
  out.schemaVersion = 1;
  out.updatedAt = incoming.updatedAt || null;
  out.passcodeHash = typeof incoming.passcodeHash === 'string' && incoming.passcodeHash.length === 64
    ? incoming.passcodeHash
    : DEFAULT_PASSCODE_HASH;
  out.profiles = Object.assign({}, incoming.profiles || {});
  out.dialogueOverrides = Object.assign({}, incoming.dialogueOverrides || {});
  out.customDialogues = Array.isArray(incoming.customDialogues) ? incoming.customDialogues.slice() : [];
  out.builtinActionEdits = Object.assign({}, incoming.builtinActionEdits || {});
  out.customActions = Array.isArray(incoming.customActions) ? incoming.customActions.slice() : [];
  out.backgrounds = Object.assign({}, out.backgrounds, incoming.backgrounds || {});
  out.rules = Object.assign({}, out.rules, incoming.rules || {});
  if (!Array.isArray(out.rules.visitorOrder) || out.rules.visitorOrder.length === 0) {
    out.rules.visitorOrder = DEFAULT_RULES.visitorOrder.slice();
  }
  out.rules.enabledVisitors = Object.assign({}, DEFAULT_RULES.enabledVisitors, (incoming.rules && incoming.rules.enabledVisitors) || {});
  return out;
}

class StudioConfigStore {
  constructor() {
    this._state = createEmptyState();
    this._speechIndex = new Map();
    this._listeners = new Set();
    this._channel = null;

    this.reload();

    // Live cross-tab sync so editing in admin.html immediately updates open homepage tabs!
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        this._channel = new BroadcastChannel('biddyboo_studio_sync');
        this._channel.onmessage = () => {
          this.reload();
          this._notify();
        };
      }
    } catch (_) {}
    try {
      window.addEventListener('storage', (e) => {
        if (e.key === STORAGE_KEY) {
          this.reload();
          this._notify();
        }
      });
    } catch (_) {}
  }

  reload() {
    let base = createEmptyState();
    if (global.BIDDYBOO_PUBLISHED_CONFIG && typeof global.BIDDYBOO_PUBLISHED_CONFIG === 'object') {
      base = deepMergeState(base, global.BIDDYBOO_PUBLISHED_CONFIG);
    }
    try {
      const raw = global.localStorage && global.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        base = deepMergeState(base, parsed);
      }
    } catch (_) {}
    this._state = base;
    this._rebuildSpeechIndex();
    return this._state;
  }

  save(silent = false) {
    this._state.updatedAt = new Date().toISOString();
    this._rebuildSpeechIndex();
    try {
      if (global.localStorage) {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(this._state));
      }
    } catch (err) {
      return { ok: false, error: err && err.message ? err.message : 'Storage quota exceeded' };
    }
    try {
      if (this._channel) this._channel.postMessage({ type: 'updated', ts: Date.now() });
    } catch (_) {}
    if (!silent) this._notify();
    return { ok: true };
  }

  onChange(fn) {
    if (typeof fn !== 'function') return () => {};
    this._listeners.add(fn);
    return () => this._listeners.delete(fn);
  }

  _notify() {
    for (const fn of this._listeners) {
      try { fn(this._state); } catch (_) {}
    }
  }

  getState() {
    return this._state;
  }

  // ---------- PASSWORD / ACCESS GATE ----------
  verifyPasscode(plain) {
    return hashPasscode(plain) === this._state.passcodeHash;
  }

  isSessionUnlocked() {
    try {
      return global.sessionStorage && global.sessionStorage.getItem(SESSION_UNLOCK_KEY) === this._state.passcodeHash;
    } catch (_) {
      return false;
    }
  }

  unlockSession(plain) {
    if (!this.verifyPasscode(plain)) return false;
    try {
      if (global.sessionStorage) global.sessionStorage.setItem(SESSION_UNLOCK_KEY, this._state.passcodeHash);
    } catch (_) {}
    return true;
  }

  lockSession() {
    try {
      if (global.sessionStorage) global.sessionStorage.removeItem(SESSION_UNLOCK_KEY);
    } catch (_) {}
  }

  changePasscode(currentPlain, nextPlain) {
    if (!this.verifyPasscode(currentPlain)) {
      return { ok: false, error: 'Current passcode is incorrect.' };
    }
    const clean = String(nextPlain || '').trim();
    if (clean.length < 4) {
      return { ok: false, error: 'New passcode must be at least 4 characters.' };
    }
    this._state.passcodeHash = hashPasscode(clean);
    const res = this.save();
    if (res.ok) {
      try {
        if (global.sessionStorage) global.sessionStorage.setItem(SESSION_UNLOCK_KEY, this._state.passcodeHash);
      } catch (_) {}
    }
    return res;
  }

  // ---------- PROFILE OVERRIDES ----------
  applyProfileOverrides(catProfilesObj) {
    if (!catProfilesObj) return;
    // Capture clean factory snapshots once so Reset Profile works reliably!
    if (!this._factoryProfiles) {
      this._factoryProfiles = JSON.parse(JSON.stringify(catProfilesObj));
    }
    for (const id of Object.keys(this._factoryProfiles)) {
      const factory = this._factoryProfiles[id];
      const target = catProfilesObj[id];
      if (!target) continue;
      // Restore factory baseline first
      target.name = factory.name;
      target.title = factory.title;
      target.badgeIcon = factory.badgeIcon;
      target.scale = factory.scale;
      target.defaultMood = factory.defaultMood;
      if (factory.personality && target.personality) {
        target.personality.summary = factory.personality.summary;
      }
      if (factory.palette && target.palette) {
        Object.assign(target.palette, factory.palette);
      }
      // Apply studio override if present
      const ov = this._state.profiles[id];
      if (!ov) continue;
      if (typeof ov.name === 'string' && ov.name.trim()) target.name = ov.name.trim();
      if (typeof ov.title === 'string' && ov.title.trim()) target.title = ov.title.trim();
      if (typeof ov.badgeIcon === 'string' && ov.badgeIcon.trim()) target.badgeIcon = ov.badgeIcon.trim();
      if (typeof ov.scale === 'number' && ov.scale >= 0.5 && ov.scale <= 1.5) target.scale = ov.scale;
      if (typeof ov.defaultMood === 'string' && ov.defaultMood) target.defaultMood = ov.defaultMood;
      if (typeof ov.summary === 'string' && ov.summary.trim() && target.personality) {
        target.personality.summary = ov.summary.trim();
      }
      if (ov.palette && target.palette) {
        for (const [k, v] of Object.entries(ov.palette)) {
          if (typeof v === 'string' && /^#[0-9a-f]{3,8}$/i.test(v)) target.palette[k] = v;
        }
      }
    }
  }

  getFactoryProfile(id) {
    return this._factoryProfiles ? this._factoryProfiles[id] : (global.BiddyBoo && global.BiddyBoo.CAT_PROFILES && global.BiddyBoo.CAT_PROFILES[id]);
  }

  updateProfile(id, patch) {
    const cur = Object.assign({}, this._state.profiles[id] || {});
    if (patch.palette) {
      cur.palette = Object.assign({}, cur.palette || {}, patch.palette);
      const rest = Object.assign({}, patch);
      delete rest.palette;
      Object.assign(cur, rest);
    } else {
      Object.assign(cur, patch);
    }
    this._state.profiles[id] = cur;
    if (global.BiddyBoo && global.BiddyBoo.CAT_PROFILES) {
      this.applyProfileOverrides(global.BiddyBoo.CAT_PROFILES);
    }
    return this.save();
  }

  resetProfile(id) {
    delete this._state.profiles[id];
    if (global.BiddyBoo && global.BiddyBoo.CAT_PROFILES) {
      this.applyProfileOverrides(global.BiddyBoo.CAT_PROFILES);
    }
    return this.save();
  }

  // ---------- CONVERSATION / DIALOGUE EDITOR & LIVE SPEECH RESOLVER ----------
  getAllDialogues() {
    const built = DEFAULT_DIALOGUES.map((d) => {
      const ov = this._state.dialogueOverrides[d.id];
      const variants = (ov && Array.isArray(ov.variants) && ov.variants.length)
        ? ov.variants.slice()
        : [d.original];
      return Object.assign({}, d, {
        variants,
        muted: Boolean(ov && ov.muted),
        edited: Boolean(ov),
        isCustom: false,
      });
    });
    const custom = (this._state.customDialogues || []).map((c) => Object.assign({}, c, {
      variants: Array.isArray(c.variants) && c.variants.length ? c.variants.slice() : [c.original || 'Hello!'],
      muted: Boolean(c.muted),
      edited: true,
      isCustom: true,
    }));
    return built.concat(custom);
  }

  saveDialogueOverride(dlgId, variants, muted = false) {
    const clean = (Array.isArray(variants) ? variants : [variants])
      .map((s) => String(s || '').trim())
      .filter(Boolean);
    const base = DEFAULT_DIALOGUES.find((d) => d.id === dlgId);
    if (base) {
      if (!muted && clean.length === 1 && clean[0] === base.original) {
        delete this._state.dialogueOverrides[dlgId];
      } else {
        this._state.dialogueOverrides[dlgId] = { variants: clean.length ? clean : [base.original], muted: Boolean(muted) };
      }
      return this.save();
    }
    const idx = this._state.customDialogues.findIndex((c) => c.id === dlgId);
    if (idx >= 0) {
      this._state.customDialogues[idx] = Object.assign({}, this._state.customDialogues[idx], {
        variants: clean.length ? clean : ['Hello!'],
        original: clean[0] || 'Hello!',
        muted: Boolean(muted),
      });
      return this.save();
    }
    return { ok: false, error: 'Dialogue entry not found.' };
  }

  addCustomDialogue(entry) {
    const id = 'cdlg_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
    const variants = (Array.isArray(entry.variants) ? entry.variants : [entry.original || 'Hello!'])
      .map((s) => String(s || '').trim())
      .filter(Boolean);
    const item = {
      id,
      actor: entry.actor || 'kandy',
      category: String(entry.category || 'Custom Banter').trim(),
      context: String(entry.context || 'Random household quip').trim(),
      original: variants[0] || 'Hello!',
      variants: variants.length ? variants : ['Hello!'],
      reply: String(entry.reply || '').trim(),
      sfx: entry.sfx || '',
      muted: false,
      isCustom: true,
    };
    this._state.customDialogues.push(item);
    const res = this.save();
    return Object.assign(res, { item });
  }

  deleteCustomDialogue(dlgId) {
    this._state.customDialogues = this._state.customDialogues.filter((c) => c.id !== dlgId);
    return this.save();
  }

  resetDialogue(dlgId) {
    delete this._state.dialogueOverrides[dlgId];
    return this.save();
  }

  _rebuildSpeechIndex() {
    this._speechIndex.clear();
    for (const d of DEFAULT_DIALOGUES) {
      const ov = this._state.dialogueOverrides[d.id];
      if (!ov) continue;
      this._speechIndex.set(d.actor + '::' + d.original, ov);
    }
    // Also index built-in action speech overrides!
    for (const act of DEFAULT_BUILTIN_ACTIONS) {
      const ed = this._state.builtinActionEdits[act.id];
      if (ed && typeof ed.speech === 'string' && ed.speech.trim() && ed.speech.trim() !== act.speech) {
        const variants = ed.speech.split('|').map((s) => s.trim()).filter(Boolean);
        if (variants.length) {
          this._speechIndex.set(act.actor + '::' + act.speech, { variants, muted: false });
        }
      }
    }
  }

  resolveSpeech(actorId, rawText) {
    if (!rawText) return '';
    const key = actorId + '::' + rawText;
    const entry = this._speechIndex.get(key);
    if (!entry) return rawText;
    if (entry.muted) return '';
    if (!entry.variants || !entry.variants.length) return rawText;
    return entry.variants[Math.floor(Math.random() * entry.variants.length)];
  }

  getRandomCustomLine(actorId) {
    const pool = (this._state.customDialogues || []).filter((c) => c.actor === actorId && !c.muted && c.variants && c.variants.length);
    if (!pool.length) return null;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    return {
      text: pick.variants[Math.floor(Math.random() * pick.variants.length)],
      sfx: pick.sfx || '',
    };
  }

  // ---------- ACTIONS STUDIO (Built-in Overrides + Full Custom Action CRUD) ----------
  getAllActions(actorFilter = 'all') {
    const built = DEFAULT_BUILTIN_ACTIONS.map((a) => {
      const ed = this._state.builtinActionEdits[a.id] || {};
      return Object.assign({}, a, {
        enabled: ed.enabled !== undefined ? Boolean(ed.enabled) : true,
        weight: typeof ed.weight === 'number' ? ed.weight : a.weight,
        duration: typeof ed.duration === 'number' ? ed.duration : a.duration,
        speech: typeof ed.speech === 'string' && ed.speech.trim() ? ed.speech : a.speech,
        status: typeof ed.status === 'string' && ed.status.trim() ? ed.status : a.status,
        edited: Object.keys(ed).length > 0,
        isCustom: false,
      });
    });
    const custom = (this._state.customActions || []).map((c) => Object.assign({}, c, {
      enabled: c.enabled !== undefined ? Boolean(c.enabled) : true,
      isCustom: true,
      builtin: false,
    }));
    const merged = built.concat(custom);
    return actorFilter === 'all' ? merged : merged.filter((a) => a.actor === actorFilter);
  }

  updateBuiltinAction(actId, patch) {
    const cur = Object.assign({}, this._state.builtinActionEdits[actId] || {}, patch);
    this._state.builtinActionEdits[actId] = cur;
    return this.save();
  }

  resetBuiltinAction(actId) {
    delete this._state.builtinActionEdits[actId];
    return this.save();
  }

  getActionWeight(actId, fallbackWeight) {
    const ed = this._state.builtinActionEdits[actId];
    if (!ed) return fallbackWeight;
    if (ed.enabled === false) return 0;
    return typeof ed.weight === 'number' ? Math.max(0, ed.weight) : fallbackWeight;
  }

  getActionDuration(actId, fallbackDuration) {
    const ed = this._state.builtinActionEdits[actId];
    if (ed && typeof ed.duration === 'number' && ed.duration >= 1) return ed.duration;
    return fallbackDuration;
  }

  getActionStatus(actId, fallbackStatus) {
    const ed = this._state.builtinActionEdits[actId];
    if (ed && typeof ed.status === 'string' && ed.status.trim()) return ed.status.trim();
    return fallbackStatus;
  }

  getCustomActions(actorId) {
    return (this._state.customActions || []).filter((a) => a.actor === actorId && a.enabled !== false);
  }

  getActionById(actId) {
    return this.getAllActions('all').find((a) => a.id === actId) || null;
  }

  createCustomAction(spec) {
    const id = 'cact_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
    const meta = CHARACTER_STUDIO_META[spec.actor] || CHARACTER_STUDIO_META.milo;
    const item = {
      id,
      actor: spec.actor || 'milo',
      name: String(spec.name || 'New Cartoon Action').trim(),
      enabled: spec.enabled !== false,
      spotId: spec.spotId || (spec.actor === 'kandy' ? 'living_center' : 'sunny_floor_center'),
      posture: spec.posture || meta.postures[0] || 'sit',
      mood: spec.mood || meta.moods[0] || 'happy',
      prop: spec.prop || '',
      speech: String(spec.speech || 'Yay! ✨').trim(),
      status: String(spec.status || spec.name || 'Doing custom action!').trim(),
      sfx: spec.sfx || '',
      particle: spec.particle || 'none',
      burst: String(spec.burst || '').trim(),
      duration: Math.max(1.5, Math.min(30, Number(spec.duration) || 5.0)),
      weight: Math.max(1, Math.min(50, Number(spec.weight) || 18)),
    };
    this._state.customActions.push(item);
    const res = this.save();
    return Object.assign(res, { item });
  }

  updateCustomAction(actId, patch) {
    const idx = this._state.customActions.findIndex((a) => a.id === actId);
    if (idx < 0) return { ok: false, error: 'Custom action not found.' };
    this._state.customActions[idx] = Object.assign({}, this._state.customActions[idx], patch, { id: actId });
    return this.save();
  }

  deleteCustomAction(actId) {
    this._state.customActions = this._state.customActions.filter((a) => a.id !== actId);
    return this.save();
  }

  // ---------- BACKGROUNDS & HOUSE ATMOSPHERE ----------
  getActiveBackgrounds() {
    const bg = this._state.backgrounds || {};
    const preset = OUTDOOR_BACKDROP_PRESETS.find((p) => p.id === bg.outdoorPreset) || OUTDOOR_BACKDROP_PRESETS[0];
    const grade = INDOOR_GRADE_PRESETS.find((g) => g.id === bg.indoorGrade) || INDOOR_GRADE_PRESETS[0];
    return {
      outdoorPreset: preset.id,
      outdoorUrl: bg.outdoorCustomUrl || preset.url,
      outdoorSkyColor: preset.skyColor,
      outdoorCustomUrl: bg.outdoorCustomUrl || '',
      indoorCustomUrl: bg.indoorCustomUrl || '',
      indoorUrl: bg.indoorCustomUrl || './assets/master_background.png',
      indoorGrade: grade.id,
      indoorFilter: grade.filter,
    };
  }

  updateBackgrounds(patch) {
    this._state.backgrounds = Object.assign({}, this._state.backgrounds, patch);
    return this.save();
  }

  applyBackgroundsToDocument() {
    if (typeof document === 'undefined') return;
    const bg = this.getActiveBackgrounds();
    const safeUrl = bg.outdoorUrl.replace(/"/g, '%22');
    document.documentElement.style.backgroundColor = bg.outdoorSkyColor;
    document.body.style.backgroundColor = bg.outdoorSkyColor;
    document.documentElement.style.backgroundImage = `url("${safeUrl}")`;
    document.body.style.backgroundImage = `url("${safeUrl}")`;
    const bgImg = document.querySelector('.house-bg-img');
    if (bgImg) {
      const targetSrc = bg.indoorUrl;
      if (bgImg.getAttribute('src') !== targetSrc) {
        bgImg.setAttribute('src', targetSrc);
      }
      bgImg.style.filter = bg.indoorFilter === 'none' ? '' : bg.indoorFilter;
    }
  }

  // ---------- HOUSEHOLD PACING RULES & VISITOR ROTATION ----------
  getRule(key, fallback) {
    if (this._state.rules && this._state.rules[key] !== undefined) {
      return this._state.rules[key];
    }
    return fallback !== undefined ? fallback : DEFAULT_RULES[key];
  }

  updateRules(patch) {
    if (patch.enabledVisitors) {
      this._state.rules.enabledVisitors = Object.assign({}, this._state.rules.enabledVisitors, patch.enabledVisitors);
      const rest = Object.assign({}, patch);
      delete rest.enabledVisitors;
      Object.assign(this._state.rules, rest);
    } else {
      Object.assign(this._state.rules, patch);
    }
    return this.save();
  }

  getVisitorRoster() {
    const order = Array.isArray(this._state.rules.visitorOrder) ? this._state.rules.visitorOrder : DEFAULT_RULES.visitorOrder;
    const enabledMap = this._state.rules.enabledVisitors || DEFAULT_RULES.enabledVisitors;
    const active = order.filter((id) => enabledMap[id] !== false);
    return active.length ? active : ['max']; // Always keep at least 1 visitor if user toggled all off
  }

  // ---------- SFX PLAYBACK HELPER ----------
  playSfxById(sfxId, soundFxInstance) {
    const sfx = soundFxInstance || (global.BiddyBoo && global.BiddyBoo.soundFx);
    if (!sfx || !sfxId) return false;
    const prevEnabled = sfx.enabled;
    const item = SFX_CATALOG.find((x) => x.id === sfxId);
    if (!item) return false;
    try {
      item.play(sfx);
      return true;
    } catch (_) {
      sfx.enabled = prevEnabled;
      return false;
    }
  }

  // ---------- EXPORT / IMPORT / DIFF / RESET ----------
  getOverrideStats() {
    const s = this._state;
    const bg = s.backgrounds || {};
    let bgEdits = 0;
    if (bg.outdoorPreset && bg.outdoorPreset !== 'classic_garden') bgEdits++;
    if (bg.outdoorCustomUrl) bgEdits++;
    if (bg.indoorCustomUrl) bgEdits++;
    if (bg.indoorGrade && bg.indoorGrade !== 'original') bgEdits++;

    let ruleEdits = 0;
    for (const k of ['visitorCooldown', 'raniMaxOutside', 'miloPeeCooldown', 'miloPoopCooldown', 'speechScale', 'defaultWeather', 'defaultClockMode', 'kitchenDiscoAlwaysOn']) {
      if (s.rules[k] !== DEFAULT_RULES[k]) ruleEdits++;
    }
    const disabledVisitors = Object.values(s.rules.enabledVisitors || {}).filter((v) => v === false).length;

    const profiles = Object.keys(s.profiles || {}).length;
    const dialogues = Object.keys(s.dialogueOverrides || {}).length + (s.customDialogues || []).length;
    const builtinActEdits = Object.keys(s.builtinActionEdits || {}).length;
    const customActs = (s.customActions || []).length;

    return {
      profiles,
      dialogues,
      builtinActEdits,
      customActs,
      bgEdits,
      ruleEdits: ruleEdits + disabledVisitors,
      total: profiles + dialogues + builtinActEdits + customActs + bgEdits + ruleEdits + disabledVisitors,
    };
  }

  exportJson() {
    const copy = Object.assign({}, this._state);
    // Keep passcodeHash safe (or omit when sharing — keep for full backup)
    return JSON.stringify(copy, null, 2);
  }

  exportPublishableJs() {
    const copy = Object.assign({}, this._state);
    delete copy.passcodeHash; // Never expose custom passcode hash in public JS bundle!
    return `// Published BiddyBoo Cartoon Studio Overrides — Generated ${new Date().toISOString()}\n`
      + `window.BIDDYBOO_PUBLISHED_CONFIG = ${JSON.stringify(copy, null, 2)};\n`;
  }

  importJson(rawText) {
    try {
      const parsed = JSON.parse(rawText);
      if (!parsed || typeof parsed !== 'object') {
        return { ok: false, error: 'Invalid JSON structure.' };
      }
      // Preserve current passcodeHash unless explicitly included
      const keepHash = this._state.passcodeHash;
      this._state = deepMergeState(createEmptyState(), parsed);
      if (!parsed.passcodeHash) this._state.passcodeHash = keepHash;
      if (global.BiddyBoo && global.BiddyBoo.CAT_PROFILES) {
        this.applyProfileOverrides(global.BiddyBoo.CAT_PROFILES);
      }
      return this.save();
    } catch (err) {
      return { ok: false, error: 'Could not parse JSON: ' + (err.message || err) };
    }
  }

  resetAll(keepPasscode = true) {
    const keepHash = this._state.passcodeHash;
    this._state = createEmptyState();
    if (keepPasscode) this._state.passcodeHash = keepHash;
    if (global.BiddyBoo && global.BiddyBoo.CAT_PROFILES) {
      this.applyProfileOverrides(global.BiddyBoo.CAT_PROFILES);
    }
    return this.save();
  }
}

const studioConfig = new StudioConfigStore();

global.BiddyBoo = global.BiddyBoo || {};
global.BiddyBoo.studioConfig = studioConfig;
global.BiddyBoo.STUDIO_META = {
  DEFAULT_PASSCODE,
  CHARACTER_STUDIO_META,
  SFX_CATALOG,
  DEFAULT_DIALOGUES,
  DEFAULT_BUILTIN_ACTIONS,
  OUTDOOR_BACKDROP_PRESETS,
  INDOOR_GRADE_PRESETS,
  DEFAULT_RULES,
};
})(window);
