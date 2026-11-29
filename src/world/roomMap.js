// Exact spatial map of the 1376x768 master_background.png house cutaway.
// Defines walkable zones, perspective scaling, jumpable perches, interactive prop spots,
// and pre-mapped (disabled for Phase 2) Phase 3 project portal regions.

(function (global) {
const STAGE_W = 1376;
const STAGE_H = 768;

// Perspective depth scale: cats closer to bottom foreground appear slightly larger,
// cats further back near walls/doorways appear slightly smaller.
function depthScale(y) {
  const t = Math.max(0, Math.min(1, (y - 520) / (745 - 520)));
  return 0.84 + t * 0.24; // 0.84 at back wall -> 1.08 at front foreground
}

// Check if (x, y) lies inside walkable floor (kitchen dark tiles + doorway + living room floorboards)
// while steering smoothly around solid furniture footprints (navy sofa, coffee table legs, desk legs).
function clampToWalkableFloor(x, y) {
  let cx = Math.max(108, Math.min(1250, x));
  let cy = Math.max(562, Math.min(738, y));

  // Kitchen left back wall diagonal slope (door/stool/washing machine)
  if (cx < 275) {
    const minKitchenY = 665 - ((cx - 108) / (275 - 108)) * 90; // 665 near back door -> 575 near washer
    if (cy < minKitchenY) cy = minKitchenY;
  } else if (cx < 495) {
    // Back kitchen cabinets stop around y=565
    if (cy < 568) cy = 568;
  }

  // Cutaway wall divider around x=495..535 only blocks above y=585
  if (cx >= 485 && cx <= 540 && cy < 588) cy = 588;

  // Living room right wall diagonal skirting line
  if (cx > 1100) {
    const wallY = 548 + 0.67 * (cx - 1125);
    if (cy < wallY + 18) cy = wallY + 18;
  }

  // Softly push out of the navy sofa & armchair footprint (x: 590..825, y: 555..655)
  if (cx > 588 && cx < 828 && cy < 660) {
    if (cx < 630) cx = 588;
    else cy = 660;
  }

  // Softly push out of coffee table footprint (x: 822..950, y: 585..658)
  if (cx > 820 && cx < 952 && cy > 580 && cy < 658) {
    cy = cy < 620 ? 580 : 660;
  }

  // Keep clear of chair/desk base on far right
  if (cx > 1168 && cy > 625) {
    cx = 1168;
  }

  return { x: cx, y: Math.min(738, cy) };
}

// Named interactive spots & jumpable furniture perches (coords = cat's paws resting point!)
const SPOTS = {
  back_door: {
    id: 'back_door',
    room: 'kitchen',
    x: 126,
    y: 656,
    facing: -1,
    elevated: false,
    label: 'Kitchen Back Door',
    actions: ['door_meow', 'sit', 'groom'],
  },
  cat_flap: {
    id: 'cat_flap',
    room: 'kitchen',
    x: 112,
    y: 646,
    flapX: 78,
    flapY: 592,
    facing: -1,
    elevated: false,
    label: 'Cat Flap',
    actions: ['use_flap'],
  },
  bowl_food_1: {
    id: 'bowl_food_1',
    room: 'kitchen',
    x: 244,
    y: 676,
    facing: 1,
    elevated: false,
    label: 'Food Bowl',
    actions: ['eat'],
  },
  bowl_food_2: {
    id: 'bowl_food_2',
    room: 'kitchen',
    x: 344,
    y: 678,
    facing: -1,
    elevated: false,
    label: 'Food Bowl',
    actions: ['eat'],
  },
  bowl_water: {
    id: 'bowl_water',
    room: 'kitchen',
    x: 388,
    y: 682,
    facing: -1,
    elevated: false,
    label: 'Water Bowl',
    actions: ['drink'],
  },
  litter_tray: {
    id: 'litter_tray',
    room: 'kitchen',
    x: 426,
    y: 660,
    facing: 1,
    elevated: false,
    label: 'Litter Tray',
    actions: ['litter'],
  },
  kitchen_floor: {
    id: 'kitchen_floor',
    room: 'kitchen',
    x: 315,
    y: 615,
    facing: 1,
    elevated: false,
    label: 'Kitchen Floor',
    actions: ['sit', 'stretch', 'groom', 'sleep'],
  },
  kitchen_stool: {
    id: 'kitchen_stool',
    room: 'kitchen',
    x: 176,
    y: 514,
    jumpFrom: { x: 215, y: 635 },
    scale: 0.90,
    facing: 1,
    elevated: true,
    label: 'Wooden Stool',
    actions: ['sit', 'groom', 'watch_window'],
  },
  kitchen_counter: {
    id: 'kitchen_counter',
    room: 'kitchen',
    x: 396,
    y: 422,
    jumpFrom: { x: 395, y: 585 },
    scale: 0.85,
    facing: -1,
    elevated: true,
    propId: 'kitchen_cup',
    label: 'Kitchen Counter',
    actions: ['sit', 'knock', 'groom', 'sleep'],
  },
  fridge_top: {
    id: 'fridge_top',
    room: 'living',
    x: 600,
    y: 294,
    jumpFrom: { x: 562, y: 592 },
    scale: 0.84,
    facing: 1,
    elevated: true,
    label: 'Top of the Fridge',
    actions: ['sit', 'sleep', 'groom'],
  },
  sofa_top: {
    id: 'sofa_top',
    room: 'living',
    x: 642,
    y: 462,
    jumpFrom: { x: 576, y: 638 },
    scale: 0.88,
    facing: 1,
    elevated: true,
    label: 'Sofa Backrest',
    actions: ['sleep', 'sit', 'groom'],
  },
  sofa_seat: {
    id: 'sofa_seat',
    room: 'living',
    x: 706,
    y: 544,
    jumpFrom: { x: 678, y: 675 },
    scale: 0.94,
    facing: 1,
    elevated: true,
    label: 'Navy Sofa',
    actions: ['sleep', 'sit', 'groom', 'stretch'],
  },
  armchair: {
    id: 'armchair',
    room: 'living',
    x: 800,
    y: 522,
    jumpFrom: { x: 778, y: 666 },
    scale: 0.88,
    facing: -1,
    elevated: true,
    label: 'Navy Armchair',
    actions: ['sleep', 'sit', 'groom', 'watch_cat_tv'],
  },
  coffee_table: {
    id: 'coffee_table',
    room: 'living',
    x: 882,
    y: 562,
    jumpFrom: { x: 892, y: 676 },
    scale: 0.94,
    facing: -1,
    elevated: true,
    propId: 'coffee_mug',
    altPropId: 'tv_remote',
    label: 'Coffee Table',
    actions: ['knock', 'sit', 'stretch'],
  },
  tv_watch: {
    id: 'tv_watch',
    room: 'living',
    x: 770,
    y: 688,
    facing: -1,
    elevated: false,
    label: 'Watching TV',
    actions: ['watch_tv', 'sit', 'stretch'],
  },
  stairs_step: {
    id: 'stairs_step',
    room: 'living',
    x: 944,
    y: 546,
    jumpFrom: { x: 966, y: 608 },
    scale: 0.86,
    facing: -1,
    elevated: true,
    label: 'Bottom Stair',
    actions: ['sit', 'groom', 'sleep'],
  },
  sideboard_top: {
    id: 'sideboard_top',
    room: 'living',
    x: 1068,
    y: 426,
    jumpFrom: { x: 1046, y: 586 },
    scale: 0.84,
    facing: 1,
    elevated: true,
    propId: 'mini_trophy',
    label: 'Wicker Sideboard',
    actions: ['knock', 'sit', 'sleep'],
  },
  front_door_mat: {
    id: 'front_door_mat',
    room: 'living',
    x: 1122,
    y: 590,
    facing: 1,
    elevated: false,
    label: 'KANDY Front Door',
    actions: ['door_meow', 'sit', 'groom'],
  },
  office_chair: {
    id: 'office_chair',
    room: 'living',
    x: 1210,
    y: 610,
    jumpFrom: { x: 1142, y: 672 },
    scale: 0.94,
    facing: 1,
    elevated: true,
    label: 'Office Chair',
    actions: ['sleep', 'sit', 'groom'],
  },
  pc_desk: {
    id: 'pc_desk',
    room: 'living',
    x: 1292,
    y: 542,
    jumpFrom: { x: 1152, y: 670 },
    scale: 0.90,
    facing: -1,
    elevated: true,
    propId: 'desk_pen',
    label: 'PC Desk',
    actions: ['sleep', 'knock', 'sit', 'type_keyboard'],
  },
  sunny_floor_center: {
    id: 'sunny_floor_center',
    room: 'living',
    x: 965,
    y: 695,
    facing: -1,
    elevated: false,
    label: 'Sunny Floorboards',
    actions: ['sleep', 'stretch', 'groom', 'sit'],
  },
  sunny_floor_left: {
    id: 'sunny_floor_left',
    room: 'living',
    x: 595,
    y: 702,
    facing: 1,
    elevated: false,
    label: 'Living Room Floor',
    actions: ['sit', 'stretch', 'sleep', 'groom'],
  },
  milo_blanket: {
    id: 'milo_blanket',
    room: 'living',
    x: 1018,
    y: 718,
    facing: 1,
    elevated: false,
    label: "Milo's Blanket",
    actions: ['sleep', 'sit'],
  },
  under_sofa: {
    id: 'under_sofa',
    room: 'living',
    x: 684,
    y: 656,
    facing: 1,
    elevated: false,
    label: 'Under the Sofa',
    actions: ['sofa_hide'],
  },
  milo_pee_mat: {
    id: 'milo_pee_mat',
    room: 'kitchen',
    x: 152,
    y: 716,
    facing: -1,
    elevated: false,
    label: "Milo's Pee Mat",
    actions: ['pee_mat'],
  },
  milo_bowl: {
    id: 'milo_bowl',
    room: 'kitchen',
    x: 300,
    y: 724,
    facing: -1,
    elevated: false,
    label: "Milo's Food Bowl",
    actions: ['eat_own_bowl'],
  },
  milo_teddy: {
    id: 'milo_teddy',
    room: 'living',
    x: 768,
    y: 720,
    facing: 1,
    elevated: false,
    label: "Milo's Teddy Bear",
    actions: ['carry_teddy', 'hump_teddy'],
  },
};

// Dedicated human-scale activity & navigation spots for Kandy (V1.5)
const KANDY_SPOTS = {
  kitchen_bin: {
    id: 'kitchen_bin',
    room: 'kitchen',
    x: 106,
    y: 696,
    facing: -1,
    label: 'Kitchen Bin',
  },
  kitchen_sink: {
    id: 'kitchen_sink',
    room: 'kitchen',
    x: 312,
    y: 588,
    facing: -1,
    label: 'Kitchen Sink',
  },
  kitchen_coffee: {
    id: 'kitchen_coffee',
    room: 'kitchen',
    x: 344,
    y: 584,
    facing: -1,
    label: 'Coffee Machine',
  },
  kitchen_tea: {
    id: 'kitchen_tea',
    room: 'kitchen',
    x: 428,
    y: 578,
    facing: -1,
    label: 'Kitchen Kettle',
  },
  pc_work: {
    id: 'pc_work',
    room: 'living',
    x: 1196,
    y: 660,
    facing: 1,
    label: 'PC Desk',
  },
  sofa_tv: {
    id: 'sofa_tv',
    room: 'living',
    x: 696,
    y: 626,
    facing: 1,
    label: 'Navy Sofa',
  },
  sofa_maggie: {
    id: 'sofa_maggie',
    room: 'living',
    x: 704,
    y: 632,
    facing: 1,
    label: 'Navy Sofa',
  },
  armchair_coffee: {
    id: 'armchair_coffee',
    room: 'living',
    x: 820,
    y: 584,
    facing: -1,
    label: 'Navy Armchair',
  },
  stairs_bottom: {
    id: 'stairs_bottom',
    room: 'living',
    x: 964,
    y: 604,
    facing: -1,
    label: 'Stairs',
  },
  front_door_service: {
    id: 'front_door_service',
    room: 'living',
    x: 1084,
    y: 606,
    facing: 1,
    label: 'KANDY Front Door',
  },
  back_door_service: {
    id: 'back_door_service',
    room: 'kitchen',
    x: 164,
    y: 650,
    facing: -1,
    label: 'Kitchen Back Door',
  },
  trading_cards: {
    id: 'trading_cards',
    room: 'living',
    x: 1054,
    y: 636,
    facing: 1,
    label: 'Trading Cards',
  },
};

// Exact staircase diagonal coordinates for Kandy walking smoothly up & down!
const STAIRS_PATH = {
  approachX: 966,
  approachY: 604,
  bottomX: 954,
  bottomY: 548,
  topX: 774,
  topY: 224,
  ceilingY: 136,
};

// Interactive Wall Portals (reusable hotspot registry for linking sub-projects from the house!)
const PORTALS = [
  {
    id: 'trading_cards',
    label: "Kandy & Hope's Marvel Card Vault",
    shortHint: 'Marvel Card Vault · Double-click to open! ✨',
    touchHint: 'Marvel Card Vault · Tap again to open! ✨',
    x: 1018, y: 253, w: 96, h: 112,
    href: '/kandy-and-hope-marvel-vault/',
    fallbackHref: 'https://www.biddyboo.co.uk/kandy-and-hope-marvel-vault/',
    accent: 'holo',
    enabled: true,
  },
  {
    id: 'holiday_photos',
    label: 'Holiday With Friends',
    shortHint: 'Coming soon!',
    touchHint: 'Coming soon!',
    x: 1014, y: 254, w: 102, h: 102,
    href: null,
    fallbackHref: null,
    accent: 'warm',
    enabled: false,
  },
];

// Backward-compatibility alias
const FUTURE_PORTALS = PORTALS;

// Helper to compute clean room-to-room waypoints (avoids walking straight through cutaway partition!)
function buildFloorPath(fromX, fromY, toX, toY) {
  const fromKitchen = fromX < 495;
  const toKitchen = toX < 495;
  const pts = [];

  if (fromKitchen !== toKitchen) {
    // Route smoothly through the open lower doorway corridor (x: 505, y: 640..695)
    const doorY = Math.max(610, Math.min(705, (fromY + toY) * 0.5));
    pts.push({ x: fromKitchen ? 470 : 542, y: doorY });
    pts.push({ x: fromKitchen ? 542 : 470, y: doorY });
  } else if (!fromKitchen) {
    // If crossing horizontally across the sofa/coffee table band in living room, dip smoothly into foreground lane!
    const crossesObstacleBand = (fromY < 650 || toY < 650) && Math.abs(toX - fromX) > 190 &&
      ((Math.min(fromX, toX) < 940) && (Math.max(fromX, toX) > 600));
    if (crossesObstacleBand) {
      pts.push({ x: fromX, y: 682 });
      pts.push({ x: toX, y: 682 });
    }
  }
  pts.push({ x: toX, y: toY });
  return pts;
}

global.BiddyBoo = global.BiddyBoo || {};
global.BiddyBoo.ROOM = {
  STAGE_W,
  STAGE_H,
  depthScale,
  clampToWalkableFloor,
  buildFloorPath,
  SPOTS,
  KANDY_SPOTS,
  STAIRS_PATH,
  PORTALS,
  FUTURE_PORTALS,
};
})(window);
