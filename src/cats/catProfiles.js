// Character profiles, authentic coat palettes, accessories, and personality specs
// for Rani, Raja, and Billie — matched to the Classic 90s Saturday-Morning Cel house style.

(function (global) {
const OUTLINE = '#2b1e15';

const CAT_PROFILES = {
  rani: {
    id: 'rani',
    name: 'Rani',
    title: 'Queen of the House',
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
    name: 'Raja',
    title: 'The Playful Joker',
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
    name: 'Billie',
    title: 'Strong Silent Guardian',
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
      summary: 'Old gruff stray with a heart of gold and a notched ear. Strong silent type who walks over to give Rani a quiet hello before strolling off to chill peacefully on his own.',
      favoriteSpots: ['kitchen_counter', 'armchair', 'kitchen_corner', 'stairs'],
      blepOnSleep: false,
    },
  },
};

const CAT_ORDER = ['rani', 'raja', 'billie'];

global.BiddyBoo = global.BiddyBoo || {};
global.BiddyBoo.OUTLINE = OUTLINE;
global.BiddyBoo.CAT_PROFILES = CAT_PROFILES;
global.BiddyBoo.CAT_ORDER = CAT_ORDER;
})(window);
