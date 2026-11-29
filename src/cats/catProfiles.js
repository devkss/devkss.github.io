// Character profiles, authentic coat palettes, accessories, and personality specs
// for Rani, Raja, and Billie — matched to the Classic 90s Saturday-Morning Cel house style.

(function (global) {
const APP_VERSION = 'V1.24';
const OUTLINE = '#2b1e15';

const CAT_PROFILES = {
  rani: {
    id: 'rani',
    species: 'cat',
    name: 'Rani',
    title: 'Queen of the House',
    badgeIcon: '👑',
    gender: 'female',
    coatType: 'fluffy-tortie',
    accessory: 'tiara',
    scale: 1.0,
    build: {
      bodyWidth: 1.04,
      bodyHeight: 1.04,
      headScale: 1.0,
      cheekFluff: true,
      chestRuff: true,
      earSize: 1.0,
      earNotch: false,
      tailFluff: 1.55,
      legThick: 1.0,
    },
    palette: {
      base: '#8c4c24',        // richer, deeper roasted-chestnut tortie brown
      baseLight: '#b36b38',   // warm amber-chestnut highlight (darker than before)
      baseDark: '#5b3016',    // deep mahogany cel shadow
      darkPatch: '#423631',   // softer velvety warm charcoal-espresso (lighter than stark black!)
      darkPatchSoft: '#57443a',
      apricotFace: '#cfa06c', // richer warm caramel-apricot right cheek
      creamChin: '#e8c696',
      blondePaw: '#edd0a4',   // signature creamy-blonde front-left paw tip!
      farLeg: '#4d3a30',
      earInner: '#8a5d52',
      eye: '#a4ca94',         // piercing pale sage-green eyes
      eyeRim: '#261b14',
      nose: '#3a2e29',
      whiskers: '#f7f1e6',
    },
    defaultMood: 'regal',
    personality: {
      summary: 'Aloof queen who demands royal door service (refuses the cat flap!), meows loudly for food/attention, ignores Raja then swats him away, and accepts quiet hellos from Billie.',
      favoriteSpots: ['desk', 'sofa', 'front_door', 'back_door'],
      blepOnSleep: false,
    },
  },

  raja: {
    id: 'raja',
    species: 'cat',
    name: 'Raja',
    title: 'The Playful Joker',
    badgeIcon: '👼',
    gender: 'male',
    coatType: 'sleek-tabby',
    accessory: 'angel',
    scale: 0.97,
    build: {
      bodyWidth: 1.06,
      bodyHeight: 0.92,       // sleeker, athletic body
      headScale: 0.96,
      cheekFluff: false,
      chestRuff: false,
      earSize: 1.14,          // tall alert pointed ears
      earNotch: false,
      tailFluff: 0.9,         // slender ringed tabby tail
      legThick: 0.9,
    },
    palette: {
      base: '#958b7e',        // cool silver-brown tabby coat
      baseLight: '#b5aa9b',   // soft light tabby highlight
      baseDark: '#6b6257',    // tabby belly/far shadow
      belly: '#ddd3c4',       // creamy spotted underside & chin
      muzzle: '#d8c5a8',      // warm cream/fawn whisker pads
      stripe: '#292421',      // crisp dark mackerel stripes & spots
      tailTip: '#231f1d',     // solid black tail tip
      farLeg: '#6e655b',
      earInner: '#cfa098',
      eye: '#c8df5c',         // wide bright chartreuse yellow-green eyes
      eyeRim: '#241e19',
      nose: '#c87c65',        // warm terracotta-pink nose outlined in dark
      whiskers: '#f8f5ef',
      blep: '#ee7c91',        // iconic sleeping pink tongue blep!
    },
    defaultMood: 'playful',
    personality: {
      summary: 'Energetic troublemaker who zooms around knocking objects off tables, does cartoon spook-jumps when startled, tries to play with sister Rani (and gets chased off!), and naps with a tiny pink blep.',
      favoriteSpots: ['sofa_top', 'coffee_table', 'counter', 'shelves'],
      blepOnSleep: true,
    },
  },

  billie: {
    id: 'billie',
    species: 'cat',
    name: 'Billie',
    title: 'Strong Silent Guardian',
    badgeIcon: '👼',
    gender: 'male',
    coatType: 'chunky-black',
    accessory: 'angel',
    scale: 1.06,
    build: {
      bodyWidth: 1.14,        // broad stocky old tomcat build
      bodyHeight: 1.12,
      headScale: 1.08,        // broad jowly tomcat cheeks
      cheekFluff: true,
      chestRuff: false,
      earSize: 0.98,
      earNotch: true,         // signature V-shaped battle notch on left ear!
      tailFluff: 1.15,
      legThick: 1.16,
    },
    palette: {
      base: '#2a2629',        // velvety charcoal-black (readable against dark backgrounds!)
      baseLight: '#493c37',   // warm espresso-brown sunlight sheen (from photos!)
      baseDark: '#191619',    // deep shadow
      farLeg: '#1b181b',
      earInner: '#4c3e3c',
      eye: '#9dcab1',         // wise stoic pale seafoam-mint green eyes
      eyeRim: '#141114',
      nose: '#3a3438',
      noseHighlight: '#62595f',
      whiskers: '#5e565c',    // subtle dark whiskers with light sheen
    },
    defaultMood: 'stoic',
    personality: {
      summary: 'Old gruff stray with a heart of gold and a notched ear. Strong silent type who walks over to give Rani a quiet hello before strolling off to chill peacefully on his own, and guards the cat bowls from Milo.',
      favoriteSpots: ['kitchen_counter', 'armchair', 'kitchen_corner', 'stairs'],
      blepOnSleep: false,
    },
  },

  milo: {
    id: 'milo',
    species: 'dog',
    name: 'Milo',
    title: 'Yappy Bow-Tie Chihuahua',
    badgeIcon: '🎀',
    gender: 'male',
    coatType: 'blue-merle-tan',
    accessory: 'bowtie',
    scale: 0.86,
    build: {
      bodyWidth: 0.96,
      bodyHeight: 0.88,
      headScale: 1.04,
      earSize: 1.38,          // Huge iconic Chihuahua radar ears!
      legThick: 0.78,         // Slender nimble Chihuahua legs
    },
    palette: {
      merleBase: '#9097a2',   // cool silver-blue merle coat
      merleLight: '#bbc2cc',  // light silvery merle dapple
      merleDark: '#3f4550',   // dark charcoal merle spots & ear tips
      tan: '#d4ab7c',         // warm sandy-tan legs, cheeks & eyebrows
      tanDark: '#aa8055',     // shaded tan far legs / cel shadow
      whiteChest: '#f6f2ea',  // crisp white throat & chest patch
      earInner: '#d8a898',    // soft fawn-pink inner ear
      eye: '#241914',         // big glossy dark espresso Chihuahua eyes
      nose: '#1e1918',
      tongue: '#f0748c',      // happy pink lolling dog tongue
      collar: '#1f9ea8',      // bright turquoise collar
      bowtie: '#36c2cc',      // jaunty turquoise/teal bow tie
      bowtieDark: '#1c7c85',
      bowtieKnot: '#ec6d88',  // cute tiny pink/coral plaid accent
      bell: '#32b85c',        // tiny glossy green collar bell (from photos!)
      blanketMain: '#4f96c4', // Milo's cosy sky-blue plaid nap blanket
      blanketStripe: '#2e6b94',
      blanketAccent: '#90d0f0',
    },
    defaultMood: 'happy',
    personality: {
      summary: 'Energetic little blue-merle Chihuahua in a bow tie who loves yapping, doing his two-leg waving party trick, playing with Raja, guarding his own ball, sneaking cat food (until Billie wards him off!), hiding under the sofa from Rani, and napping under his blanket.',
      favoriteSpots: ['milo_blanket', 'sunny_floor_center', 'sofa_seat'],
      blepOnSleep: false,
    },
  },

  kandy: {
    id: 'kandy',
    species: 'human',
    name: 'Kandy',
    title: 'Friendly Pet Dad & Butler to Rani',
    badgeIcon: '👓',
    gender: 'male',
    coatType: 'beige-hoodie-jeans',
    accessory: 'glasses',
    scale: 1.0,
    palette: {
      skin: '#e09b6c',        // warm golden-tan skin tone from portrait
      skinLight: '#f1b88a',   // bright sunlit skin highlight
      skinDark: '#bc764c',    // warm cel shadow
      hairDark: '#363232',    // close-cropped dark salt-and-pepper hair
      beardDark: '#353232',   // neatly trimmed dark beard
      beardGrey: '#9aa0a6',   // signature silver-grey salt-and-pepper beard streaks
      glasses: '#1d1816',     // bold black rectangular frames
      hoodie: '#d5ba94',      // signature warm sand/beige pullover hoodie
      hoodieLight: '#e9d6b8', // soft hoodie highlight
      hoodieDark: '#ab906b',  // cel hoodie fold & cuffs
      jeans: '#4f7da6',       // classic medium blue jeans
      jeansDark: '#35597a',   // shaded back leg jeans
      shoe: '#363b47',        // dark casual trainers
      shoeDark: '#23262e',
    },
    defaultMood: 'happy',
    personality: {
      summary: 'Friendly, cheerful human who loves all the pets (especially Rani — his favourite!), drops everything to open the front or back door whenever Rani meows to go out or come in, makes coffee, washes up, works at his PC, watches TV, goes up and down stairs, plays ball with Milo & Raja, and gives Billie gentle pets.',
      favoriteSpots: ['kitchen_coffee', 'kitchen_sink', 'pc_work', 'sofa_tv', 'stairs'],
      blepOnSleep: false,
    },
  },

  hope: {
    id: 'hope',
    species: 'visitor',
    name: 'Hope',
    title: "Kandy's 10-Year-Old Goddaughter",
    badgeIcon: '🦋',
    gender: 'female',
    coatType: 'butterfly-sweater-jeans',
    accessory: 'butterfly',
    scale: 0.78, // Age-appropriate 10-year-old child height next to Kandy!
    defaultMood: 'excited',
    personality: {
      summary: 'Fun, energetic 10-year-old goddaughter who rings the doorbell so she and Kandy jump up and down excited, opens trading card packs and plays VR headset with Kandy, gets smothered with love by Raja & Billie, while Rani & Milo keep their distance!',
      favoriteSpots: ['living_center', 'trading_cards'],
      blepOnSleep: false,
    },
  },

  maggie: {
    id: 'maggie',
    species: 'visitor',
    name: 'Maggie',
    title: "Milo's Mum & Dear Friend",
    badgeIcon: '💐',
    gender: 'female',
    coatType: 'blue-floral-dress',
    accessory: 'floral',
    scale: 0.93, // Natural adult height slightly shorter than Kandy!
    defaultMood: 'happy',
    personality: {
      summary: "Milo's beloved 68-year-old mum in her blue floral dress! Hugs Kandy at the front door, scoops Milo right into her arms for her whole visit, makes tea in the kitchen, kicks her legs up on the coffee table from the sofa excitedly chatting about her new expensive kitchen while Kandy drinks coffee in the armchair, and leaves Milo barking at the door for 10 seconds when she heads home!",
      favoriteSpots: ['kitchen_tea', 'sofa_maggie'],
      blepOnSleep: false,
    },
  },

  gavin: {
    id: 'gavin',
    species: 'visitor',
    name: 'Gavin',
    title: "Kandy's Best Friend",
    badgeIcon: '🕶️',
    gender: 'male',
    coatType: 'striped-short-sleeve-jeans',
    accessory: 'shades',
    scale: 0.99, // Slim 59-year-old best mate build, always wearing dark sunglasses!
    defaultMood: 'laugh',
    personality: {
      summary: "Kandy's 59-year-old best friend in his striped short-sleeve shirt, jeans & ever-present dark sunglasses! Turns on loud disco music & flashing disco lights to drink, smoke & dance with Kandy while Billie & Rani boogie alongside them and Milo & Raja hide from the noise — before crawling hilariously drunk to the front door while Kandy wanders around tipsy for 30 seconds!",
      favoriteSpots: ['living_center'],
      blepOnSleep: false,
    },
  },

  lacy: {
    id: 'lacy',
    species: 'visitor',
    name: 'Lacy',
    title: "Neighbour & Hope's Mum",
    badgeIcon: '🌷',
    gender: 'female',
    coatType: 'pretty-skirt-boots',
    accessory: 'flower',
    scale: 0.94, // Pretty stylish neighbour in skirt & knee-high leather boots!
    defaultMood: 'happy',
    personality: {
      summary: "Kandy's lovely neighbour & Hope's pretty mum in her lace-collar knit top, pleated burgundy skirt & knee-high boots! High-fives Kandy at the door, gets adored by Raja & Billie (while Milo keeps his distance and jealous Queen Rani storms out of the house until Lacy leaves!), builds a LEGO flower on the sofa to take home, and does a floor jigsaw puzzle chatting about wonderful Hope and Kandy's lucky retired life!",
      favoriteSpots: ['sofa_maggie', 'living_center'],
      blepOnSleep: false,
    },
  },

  suky: {
    id: 'suky',
    species: 'visitor',
    name: 'Suky',
    title: "Kandy's Sister (Turning 60!)",
    badgeIcon: '🪷',
    gender: 'female',
    coatType: 'pink-indian-sari',
    accessory: 'sari',
    scale: 0.94, // Elegant sister in colourful pink & gold Indian sari!
    defaultMood: 'happy',
    personality: {
      summary: "Kandy's stylish 60-year-old sister in a colourful pink & gold Indian sari! Not very animal-friendly — jumps startled whenever Milo or any of the cats come near her! Loves cleaning and tidying Kandy's house with her feather duster, sits on the navy sofa drinking red wine with Kandy reminiscing lovingly about their late Mum & Dad, and can never resist trying to arrange a marriage for Kandy!",
      favoriteSpots: ['living_center', 'sofa_maggie'],
      blepOnSleep: false,
    },
  },

  max: {
    id: 'max',
    species: 'visitor',
    name: 'Max',
    title: "Kandy's 24-Year-Old Godson (Maggie's Son!)",
    badgeIcon: '⚒️',
    gender: 'male',
    coatType: 'west-ham-shirt-shorts',
    accessory: 'westham',
    scale: 1.03, // Tall friendly 24yo godson in West Ham jersey & knee-length olive cargo shorts!
    defaultMood: 'happy',
    personality: {
      summary: "Kandy's 24-year-old godson & Maggie's son — studied Japanese at uni and moved to Japan teaching English! Kandy welcomes him with a Japanese bow ('Konnichiwa!'). Ecstatic Milo follows Max around his entire visit, and all 3 cats love having Max around! Wears his claret & sky-blue West Ham shirt and knee-length shorts to play video games on TV arguing West Ham vs Man Utd, and watch Marvel films hyped for Avengers: Doomsday!",
      favoriteSpots: ['sofa_maggie', 'living_center'],
      blepOnSleep: false,
    },
  },
};

const CAT_ORDER = ['rani', 'raja', 'billie', 'milo'];
const CAST_ORDER = ['rani', 'raja', 'billie', 'milo', 'kandy'];
const VISITOR_ORDER = ['max', 'suky', 'lacy', 'gavin', 'maggie', 'hope'];

global.BiddyBoo = global.BiddyBoo || {};
global.BiddyBoo.APP_VERSION = APP_VERSION;
global.BiddyBoo.OUTLINE = OUTLINE;
global.BiddyBoo.CAT_PROFILES = CAT_PROFILES;
global.BiddyBoo.CAT_ORDER = CAT_ORDER;
global.BiddyBoo.CAST_ORDER = CAST_ORDER;
global.BiddyBoo.VISITOR_ORDER = VISITOR_ORDER;
})(window);
