# www.biddyboo.co.uk 🐾 (`V1.24`)

Created by **BiddyBoo Software** — a living Saturday-morning cartoon homepage built around a cutaway illustration of home (framed by a cartoon back garden on the left and front street view on the right), starring **Kandy** 👓, **Rani** 👑, **Raja** 👼, **Billie** 👼, and **Milo** 🎀.

## What's New in V1.24
- **4-Stage Sideboard Dimmer Lamp (`Off` → `Low` → `Medium` → `High` → `Off`)**:
  - Clicking the living-room sideboard lamp now cycles smoothly through **4 lighting stages**: **Off (0)** → **Small Glow (1)** → **Medium Glow (2)** → **High Glow (3, matching the classic full glow)** → back to **Off**, with dusk/night auto-sync setting High Glow and daylight switching Off!
- **Perspective-Matched `KITCHEN DISCO` Sign Glow**:
  - Aligned the pulsing neon pink/gold glow (`skewY(14deg)`) precisely to the askew kitchen wall sign so the glow hugs the angled plaque cleanly at idle and during Gavin's Kitchen Disco!
- **First-Entry 4-Second Golden Sound Button Glow**:
  - On first entry to the homepage, the **`🔇 Sound`** button pulses with a gentle **4-second golden glow** (`sound-intro-glow`) inviting visitors to turn audio on (stopping cleanly after 4s or the instant Sound is clicked!).
- **3 New Animated Widescreen TV Channels (`music`, `news`, `documentary`) + Gavin Music TV**:
  - Added **Music Channel (`MUSIC TV` — spinning disco ball, spotlight beams, bouncing equalizer bars & musical notes)**, **News Channel (`LIVE` studio desk, news anchor, world globe & `BREAKING NEWS · UK` ticker)**, and **Wildlife Documentary Channel (`WILD DOC` golden savannah sunset, acacia tree, giraffe & prowling lion)** — bringing the clickable flat-screen TV to **7 animated cartoon channels**!
  - Whenever **Gavin** visits, the TV automatically tunes to the **Music Channel** for his entire visit (and switches off cleanly when he heads home!). Kandy also mixes **Action**, **News**, and **Documentary** channels during sofa TV time!
- **Cats' Kitchen Conspiracy & Milo Bodyguard (`cat_kitchen_plot`)**:
  - Randomly, **Rani**, **Raja**, and **Billie** sneak into a secret huddle in the kitchen plotting how to get rid of Kandy and take over the fridge (`"Psst... Phase 1: lock Kandy out! 👑😈"`). **Kandy** stands by the coffee table watching suspiciously (`"Wait... what are those three plotting?! 👀🤔"`), and little **Milo** sprints straight to Kandy's side promising to protect him (`"Don't worry Kandy!! I'll protect you!! 🛡️🐶"`) until the busted cats play innocent!

## What's New in V1.23
- **Gavin Loves Music, Can't Dance (`party_watch_drink`)**:
  - Updated **Gavin's** Kitchen Disco animation and dialogue! While **Kandy**, **Rani**, and **Billie** boogie up a storm, Gavin stands chilled with his shades on, doing a relaxed head-nod & subtle toe-tap while drinking his frothy pint and puffing his cigarette — proclaiming `"Love this tune — I'm no dancer tho! 🍻🕶️"` and `"Two left feet mate — I'll drink & watch! 🍺🚬"` before getting tipsy and crawling home!
- **Milo Open-Floor Poop Spots + Persistent Cleanup**:
  - Relocated all of Milo's house poop spots strictly onto wide-open sunlit living-room floorboards (completely away from the kitchen cat bowls!).
  - Milo's steaming poop now **remains on the floor until Kandy actually scoops it into a green poo bag and drops it in the kitchen pedal bin** — even if interrupted mid-way by a visitor or Rani's door service (plus you can click a lingering poop to call Kandy straight over!).
- **Relocated Trading Card Display & New Larger Widescreen Flat-Screen Wall TV**:
  - Seamlessly removed the small photos next to the action-figure shelf (never touching `assets/master_background.png`!) and mounted the glowing **Marvel Trading Card Display** (plus double-click **Marvel Card Vault** portal and Kandy's card-admiring spot!) cleanly in that space.
  - Erased the old tiny angled TV under the stairs and mounted a **3.9× larger front-facing widescreen flat-screen TV** (`152×98px`) in the old trading card space — complete with upgraded widescreen animated scenes for **Football**, **Superheroes vs Doctor Doom**, **Action Film**, and **Cat TV**!
  - Added a **TV Keep-Clear Obstacle Guard** to `speechLayout.js` so Kandy & Max's gaming/movie speech bubbles frame the sides cleanly and NEVER hide the TV picture!

## What's New in V1.22
- **Milo's Own Turquoise Food Bowl (50/50 Hungry Choice)**:
  - Placed Milo's own turquoise bone-emblem dog bowl right beside his kitchen pee mat. Whenever hungry, Milo has a **50/50 chance** of happily munching from his own bowl (`eat_own_bowl`) or sneaking a cat bowl (where stoic **Billie** still marches over to warn him off!).
- **Milo's Favourite Brown Teddy Bear + Kandy's Water Spray Bottle (`hump_teddy`, `spray_milo`, `playWaterSpray`)**:
  - Added Milo's scruffy brown soft teddy bear on the living-room floorboards! Milo happily carries it around in his mouth — and hilariously humps the blushing teddy until **Kandy** hurries over with his sky-blue **water spray bottle** (`"PSST!! NO MILO!! 💦"`), sending Milo whimpering sheepishly away!
- **Rani & Lacy Rain/Snow-Proof Jealousy + All-Cast Visitor Recall**:
  - **Rani** now ALWAYS storms out when pretty **Lacy** arrives — **even in British rain or snow** — making it crystal clear why she's leaving, without interrupting Kandy to open the door! If Rani was already outside, she stays out and makes a jealous comment on Lacy's entry. Only once Lacy has actually left does Rani slip right back inside remarking **`"Has she gone!"`** before carrying on about her business.
  - Whenever ANY visitor arrives, all outdoor cats (`Raja`, `Billie`, and `Rani` for every guest except Lacy) promptly return indoors so the full cast is present for every scene!
- **4-Channel Animated Wall TV**:
  - **Football Video Game** (`football` — WHU vs MUN pitch & animated ball!) when Kandy & Max play video games.
  - **Superheroes Fighting** (`superheroes` — crimson hero vs Doctor Doom laser clash!) when Kandy & Max watch Marvel movies.
  - **Action Film** (`action` — explosion, chase car & helicopter spotlight!) when Kandy watches TV.
  - **Cat TV** (`cat_tv` — fluttering cartoon birds & darting mouse!) whenever a cat hops into the armchair to watch TV!
- **Auto-Glowing Sideboard Lamp**:
  - Upgraded the living-room sideboard lamp with a warm glowing shade & ambient light cone when ON (and crisp unlit state when OFF) — **automatically switching ON at sunset/night** and **automatically switching OFF when daylight returns** (plus clickable manual toggle!).
- **Catnip Action Button (`🌿 Catnip`)**:
  - Added a **`🌿 Catnip`** button to the bottom bar! Sprinkle catnip onto the floor (`playCatnipSprinkle`) and watch the first cat to reach it roll wildly on their back (`catnip_roll`), then stagger up **dazed and confused for 10 full seconds** (`catnip_dazed` — spinning green spiral eyes, orbiting stars & leaves, and `playCatnipDizzy`) until it wears off!

## What's New in V1.21
- **Password-Protected BiddyBoo Cartoon Studio & Admin Suite (`admin.html`, `src/engine/studioConfig.js`, `src/admin/adminApp.js`)**:
  - Accessible discreetly from the **About** popup (`🎬 Open Cartoon Studio Admin`) or directly at `/admin.html`, styled 100% in the Saturday-morning cel-shaded cartoon aesthetic behind a salted SHA-256 passcode gate (default passcode: `biddyboo`, changeable in Settings!).
  - **📊 Dashboard & Household Pacing**: Live studio stats, 1-click Demo Scene Launchpad, real-time sliders for Guest Visit Gap, Speech Bubble Size, Rani's Outdoor Cap, Milo Pee/Poop Cooldowns, Default British Weather, Kitchen Disco Always-On toggle, and Visitor Auto-Rotation toggles!
  - **🐾 Cast Profiles & Live 60fps Rig Turntable**: Inspect all **11 cast members** (5 Main Crew + 6 Special Visitors), scrub every real SVG posture, facial mood & held prop live, customize display names/titles/scales/bios, and live-recolor coat/outfit palettes!
  - **💬 Live Conversation & Dialogue Script Editor**: Search & edit every speech bubble line across the cast, add multiple rotating random variants (`|`), mute lines, or add custom lines — wired straight into the live house via `studioConfig.resolveSpeech()`!
  - **🎬 Action Studio (Inspect · Edit · Create · Duplicate · Delete)**: View and live-preview every built-in action, toggle enabled/disabled, tune frequency weights & durations, or **create brand-new custom autonomous cartoon actions** (target house spot, SVG posture, mood, held prop, speech variants, sound FX, particle FX, comic burst) that execute LIVE in the house (plus 1-click **`▶ Test Live in House`**)!
  - **🎨 Backgrounds & Atmosphere Studio**: Switch between **5 handcrafted Saturday-morning cartoon outdoor backdrops** (*Classic British Garden*, *Sunny Seaside Boardwalk*, *Cosy Golden Autumn Park*, *Festive Winter Wonderland*, *Tokyo Cherry Blossom Street 🌸*), upload custom outdoor/indoor artwork safely (never touching `assets/master_background.png` on disk!), and apply 5 indoor color-grade presets!
  - **🔊 Complete 43-Sound Procedural Soundboard & 🚀 Publishable GitHub Pages Export**: Audition all 43 Web Audio SFX, back up/import JSON configs, or export `src/engine/studioOverrides.js` to publish edits permanently for all visitors!

## Cast & Personalities
- **Kandy** *(Friendly Pet Dad & Butler to Rani — Glasses, Beard & Beige Hoodie)*: Loves all the pets, remarks that **Rani is his favourite**, immediately stops whatever he is doing to open the **KANDY Front Door** or **Kitchen Back Door** whenever Rani meows to go out or come back in, walks up and down the stairs, makes coffee in the kitchen, washes up at the sink, works sitting at the PC, sits watching TV, plays ball with Milo & Raja, pets Billie, cleans up Milo's sneaky house poops in a green poo bag into the kitchen pedal bin, and shows off a shiny holo trading card!
- **Rani** *(Queen of the House — Golden Tiara)*: Fluffy tortoiseshell with her signature creamy-blonde front paw. Refuses to use the cat flap (loudly meows at the **KANDY** front door and kitchen back door for royal service!), naps on the PC desk keyboard, ignores Raja's play attempts before swatting him away, accepts quiet hellos from Billie, and scares Milo under the sofa with a single loud `MEOW!!!`.
- **Raja** *(The Playful Joker — Golden Halo & Small Angel Wings)*: Sleek spotted tabby who zooms between rooms, knocks mugs/remotes/trophies onto the floor, pops out through the cat flap, does cartoon vertical spook-jumps if startled, plays and chases happily with Milo, and sleeps on the sofa back with a tiny pink blep.
- **Billie** *(Strong Silent Guardian — Notched Ear, Golden Halo & Small Angel Wings)*: Chunky, wise old black tomcat who keeps mostly to himself, strolls over to give Rani a quiet affectionate hello before heading off to chill, calmly wards Milo away whenever Milo sneaks food from the cat bowl, and sneaks out the cat flap on calm patrols.
- **Milo** *(Energetic Chihuahua — Turquoise Bow Tie & Bell)*: Blue-merle & tan Chihuahua who is always yapping, gets along and plays with Raja, is wary of Billie (especially around the cat bowls!), runs and hides under the navy sofa if Rani meows loudly at him, sleeps snuggled underneath his own sky-blue plaid blanket, guards his own lime-yellow tennis ball from the cats, uses his kitchen **pee mat** (cocking his hind leg!), occasionally has a **steaming house poop** before sprinting to Kandy yelping to lead him back for poo-bag & bin cleanup, and shows off his signature **party trick** — standing up on his two back legs with front paws waving and tongue out!

## What's New in V1.20
- **Kitchen Pedal Bin & Milo's Quilted Pee Mat (next to Kitchen Back Door on the left)**:
  - Mounted a brushed stainless-steel **Kitchen Pedal Bin** (with animated flip-top domed lid & clickable `CLUNK!` pedal) and **Milo's Sky-Blue Quilted Pee Mat** (with printed paw emblem & fading wee puddle, clickable to invite Milo over!) neatly beside the Kitchen Back Door on the left without touching `master_background.png`.
- **Milo Action #1 — Pee Mat Leg-Cock (`pee_mat` + `playPeeTrickle`)**:
  - Milo occasionally trots over to his kitchen pee mat, cocks his hind leg high, wees with an animated golden stream & splash onto the pad (`"Ahhh... much better! 💦"`), leaving a wet puddle that dries cleanly over time!
- **Milo Action #2 — Steaming House Poop, Yelp-to-Kandy, Lead Back & Poo Bag Cleanup (`poop_squat`, `bag_poop`, `drop_in_bin` + `playPoopPlop`, `playBagRustle`, `playBinClunk`)**:
  - Randomly in the house, Milo squats (`"uhhh... hnnngh!! 💩"`) and drops a **steaming cartoon poop swirl** with continuously rising steam wisps (`PLOP! 💩`).
  - Milo immediately sprints to **Kandy**, hops on his hind legs yelping (`"YIP YIP!! ACCIDENT!! 💩"`), and leads Kandy straight back to the steaming poop!
  - **Kandy** crouches down with a bright **green poo bag** (`"Got the poo bag... 🤢🛍️"`), scoops up the steaming poop (`BAGGED! 🛍️`), carries the knotted bag into the kitchen, steps on the **Kitchen Pedal Bin** so the flip-top lid pops open, drops it inside (`CLEAN! ✨`), and closes the lid!

## What's New in V1.19
- **A.1 — Real-Time UK Day/Night Lighting & British Weather (`weatherSystem.js`)**:
  - Syncs the outdoor sky, starry night crescent moon, golden sunset veil, and cosy indoor sideboard lamp & `KITCHEN DISCO` neon lighting directly to the live or simulated **Kitchen Wall Clock** (with realistic seasonal UK sunrise/sunset hours!).
  - Adds animated 60fps cartoon **British Rain** (with puddle splash rings!) and **Winter Snow** falling both outdoors and visibly clipped through every kitchen & living-room window — selectable inside the Kitchen Wall Clock modal (`🌦️ Auto UK`, `☀️ Clear`, `🌧️ Rain`, `❄️ Snow`) or via `?weather=rain|snow|clear`.
  - **Quirky Queen Rani Weather Turn-Back**: Whenever Kandy opens the Front or Back Door into rain or snow, Rani peeks out, shivers (`"Rain?! No chance, Kandy! 👑🌧️"` / `"Snow?! Freeze my tiara?! NO! ❄️👑"`), plays `playRainPatter()`, and dramatically struts straight back indoors while Kandy laughs!
- **B.3 — "Invite a Guest" Quick-Picker Popover (`🔔 Guests`)**:
  - Tap the new **`🔔 Guests`** button in the action bar (or click the **KANDY Front Door**) to pick **Max ⚒️**, **Suky 🪷**, **Lacy 🌷**, **Gavin 🕶️**, **Maggie 💐**, or **Hope 🦋** directly and ring the front doorbell immediately!

## What's New in V1.18
- **Always-Visible Version Badge on the About Pill**: The top-right **About** pill now displays the live release badge (`ℹ️ About V1.18`) synced straight from `APP_VERSION` across desktop, portrait mobile, and landscape cinema mode so you can verify the live version at a glance without clicking!
- **Interactive Kitchen Wall Digital Clock & Time-Travel Control (`houseClock.js`)**: Mounted a live digital LED clock & date display cleanly on the kitchen wall to the left of the cooker hood (never touching `master_background.png`). Click it anytime to open the **House Date & Time** controller to test any custom date/time (plus quick Morning / Afternoon / Evening / Night / Christmas presets) or revert to **Live Time** with one click!
- **Upgraded Back Garden Outdoor Backdrop (`outdoor_backdrop.svg`)**:
  - Added **Kandy's sage-green pent-roof summer house** on grooved wooden decking right in front of the big back-garden tree (3 warm orange-lit glazed French doors + side storage shed door!).
  - Upgraded the front of the back garden with **Kandy's Indian-slate patio area**, twin stone steps, light-grey slatted coffee table (with blue lantern & turquoise dish), woven rattan lounge armchair with grey cushion, and charcoal-grey outdoor patio sofa!

## What's New in V1.17
- Completed the 11-character cast with Special Visitor #6: **Max** ⚒️ (*Kandy's 24-year-old godson & Maggie's son — teaching English in Japan for 4 years*, `maxSvgBuilder.js`), dressed in his claret & sky-blue **West Ham United shirt** (with golden crossed-hammers crest), knee-length olive-sage cargo shorts, dark crew socks, crisp white trainers, short dark textured hair, neat moustache, and tiny ear studs!
- Choreographed Max's full visit and interactions with Kandy & all 4 pets:
  - **Japanese-Style Welcome Bow (`jp_bow` + `playJpChime`)**: Kandy greets Max Japanese style (`"Okaeri, Max-san!! Konnichiwa! 🇯🇵"`) and both perform a synchronized respectful Japanese bow!
  - **Ecstatic Milo Reunion & Loyal Follower**: Milo is ecstatic to see Max (Maggie's son!) and vice versa — sprinting straight over and following Max around the house everywhere until he leaves!
  - **Friendly Cats**: Max loves the cats and all three (**Rani, Raja & Billie**) warmly like having him around!
  - **TV Video Games + West Ham vs Man Utd Rivalry (`15s`, `sofa_game` / `armchair_game` + `playGameBlip`)**: Both sit on the navy sofa and armchair playing video games on TV while hilariously arguing who's the better club — West Ham vs Man Utd!
  - **Marvel Movie Marathon & Doomsday Hype (`15s`, `sofa_movie` / `armchair_movie` + `playHeroChime`)**: Both munch cinema popcorn buckets watching Marvel films on TV and hyping up *Avengers: Doomsday*!

## What's New in V1.16
- **Mobile Landscape Cinema Mode**: Redesigned phone landscape layout (`max-height: 540px`) from stacked top/bottom bars into sleek **Left Cast Rail + 100% Full-Height Maximized House Stage + Right Action Rail** — nearly **doubling** house size with the browser bar visible, and **2.6× larger** in fullscreen!
- **1-Tap Fullscreen URL-Bar Toggle (`⛶ Full` / `✕ Exit`)**: Landscape-only button uses the native Fullscreen API (`navigationUI: 'hide'`) on Android Chrome / Pixel devices to hide Chrome's URL bar on demand and restore it with one tap (plus automatic restore when rotating back to portrait and a clean PWA `manifest.webmanifest` for Add-to-Home-Screen standalone mode!).

## What's New in V1.15
- **Large, Effortless-to-Read Speech Bubbles + Collision-Free Layout Engine (`speechLayout.js`)**:
  - Upgraded all live house speech bubbles to a dedicated top-stage overlay (`16.5px` bold comic text — crisp and consistent regardless of character scale or room depth!), plus enlarged standalone SVG bubbles for `avatar-showcase.html`.
  - Built a real-time **2D Anti-Overlap Resolver** so Kandy, every Special Visitor, and nearby pets NEVER clash or cover each other's dialogue (smart horizontal parting for side-by-side conversations, crisp vertical staggering for sofa/armchair scenes, wall-edge clamping, and dynamically aimed speech tails!).
- **Smart Smooth-Scrolling Character Action Pills**:
  - Top roof cast pills (`Rani`, `Raja`, `Billie`, `Milo`, `Kandy`), the floating Visitor pill, and mobile cards now automatically detect overflowing action text and smoothly glide left & back with soft edge fades so long status text is always 100% readable (short statuses stay calmly still, and hovering pauses the scroll!).

## What's New in V1.14
- Added Special Visitor #5: **Suky** 🪷 (*Kandy's 60-year-old sister*, `sukySvgBuilder.js`), dressed in a vibrant colourful pink & gold Indian silk sari with draped diagonal pallu, shimmering zari borders, gold hoop earrings, crimson bindi, gold bangles, and sleek shoulder-length dark hair!
- Choreographed Suky's full visit and interactions with Kandy & all 4 pets:
  - **Dynamic Pet-Startle Jump (`pet_startle` + `playStartleJump`)**: Not animal-friendly — whenever Milo or any of the cats walks near her, Suky leaps startled into the air (`"EEK!! Milo!! Watch my sari!! 😱"`) while Kandy laughs!
  - **Cleaning & Tidying (`15s`, `clean_tidy` + `playTidySparkle`)**: Enthusiastically dusts and tidies around the house with her feather duster — automatically putting any cat-knocked props right back upright!
  - **Sofa Red Wine & Sibling Chat (`16s`, `sofa_wine` + `armchair_wine`)**: Sits on the navy sofa drinking ruby red wine with Kandy, warmly reminiscing about how much they miss their late Mum & Dad, before launching straight into her classic mission to set Kandy up with an arranged marriage!

## What's New in V1.13
- Completed all 4 Special Visitors by adding **Lacy** 🌷 (*Kandy's neighbour & Hope's pretty mum*, `lacySvgBuilder.js`), dressed stylishly in her white lace-collar black knit sweater, pleated burgundy-rose skirt, knee-high leather boots, and dark cat-eye glasses!
- Choreographed Lacy's full visit and pet reactions:
  - **High Five at the Front Door** (`playHighFive`) + **Jealous Queen Rani** storming out of the house as soon as pretty Lacy arrives and refusing to come back inside until Lacy leaves!
  - **Raja & Billie Adore Lacy** (and vice versa!) with heartfelt cuddles & purrs, while **Milo** carries on as usual while keeping a polite distance.
  - **Sofa & Armchair LEGO Flower Build (`15s`)** (`playLegoClick`): Kandy & Lacy build a colourful LEGO Botanical Flower chatting about wonderful Hope and Kandy's lucky retired life while Lacy still works — and **Lacy proudly takes her completed LEGO flower home every time she leaves!**
  - **Floor Jigsaw Puzzle (`15s`)**: Both sit on the sunny living-room floorboards putting together a colourful jigsaw puzzle mat (`#floorPuzzleOverlay`).
- Updated Hope's dialogue so she calls Kandy simply **Kandy** (not "Uncle Kandy").

## What's New in V1.12
- Added Special Visitor #3: **Gavin** 🕶️ (*Kandy's 59-year-old best friend*, `gavinSvgBuilder.js`), slim build in his striped short-sleeved button-down shirt, blue jeans, and permanent dark sunglasses!
- Built a full **Kitchen Disco Party Mode** (`world.setDiscoMode` + `playDiscoBar`, `playClinkCheers`, `playHiccup`):
  - Drops a spinning silver mirror disco ball with rotating colored spotlight beams and funky 4-on-the-floor disco music!
  - **Kandy & Gavin** drink frothy pints, smoke cigarettes, and dance together — while **Queen Rani & Billie** stand up on their hind legs boogieing alongside them (`posture: 'dance'`) and **Milo & Raja** hide from the loud noise (Milo under the sofa, Raja high on the fridge!).
  - **Hilarious Finale**: Both get tipsy with spinning dizzy stars; **Gavin crawls on hands & knees all the way out the KANDY Front Door** (shades still on!) while **Kandy wanders around hilariously drunk for 30 seconds** before returning cleanly to normal!

## What's New in V1.11
- Added Special Visitor #2: **Maggie** 💐 (*Milo's 68-year-old mum & Kandy's dear friend*, `maggieSvgBuilder.js`), dressed in her ocean-teal & cobalt blue floral V-neck dress with shoulder-length honey-blonde hair and silver bangles.
- Choreographed Maggie's full heartwarming visit:
  - Rings the **KANDY Front Door** → warm welcome **hug** with Kandy (`posture: 'hug'`).
  - **Milo sprints over and leaps straight up into Maggie's arms** and stays snuggled in one arm for her entire visit (`renderHeldMilo` right inside Maggie's arm!).
  - **Tea & New Expensive Kitchen Chat**: Maggie boils the kitchen kettle for tea (still holding Milo!) while Kandy makes coffee, cats politely hop off the sofa/armchair to make room while going about their own business, and Maggie kicks her legs up on the coffee table from the navy sofa excitedly gushing about her new expensive kitchen while Kandy sips coffee in the navy armchair!
  - **Faithful Goodbye**: Before Maggie leaves, Milo jumps back down onto the floor, stays inside, and **barks loyally at the front door for 10 seconds** (`door_bark_maggie`) once she's gone!

## What's New in V1.10
- **Rock-Solid Door & Visitor State Machines**: Fixed Kandy's waypoint arrival callback during visitor hosting so Hope and Kandy never stall at the front door or while opening trading cards, and serialized Rani's Royal Door Service vs. Hope's front doorbell so simultaneous requests never collide or deadlock.
- **Upgraded 15-Second Flagship Hope Interactions**: Opening trading cards (`15s`) and VR headset co-op (`15s`) now run synchronized multi-beat choreography (pack rip → rainbow holo reveal → bonus pack rip → vault finale; VR launch → dodging/flying → boss victory!) with glowing cyan VR controller arcs and watchdog safeguards across every phase.
- **Max 1-Minute Outdoor Guarantee**: Fixed a social-script race that could interrupt a cat leaving through the cat flap, and enforced a hard **60-second maximum outdoor ceiling** for Rani, Raja, and Billie so every pet always returns cleanly inside.

## What's New in V1.9
- Built the reusable **One-at-a-Time Visitor System** (`visitorManager.js`) so friends and family can pop round without crowding the main 5 crew or cluttering the HUD (displays a temporary floating visitor status pill only while a guest is visiting; click the **KANDY Front Door** anytime to ring the doorbell and summon a guest!).
- Added our first special visitor: **Hope** 🦋 (*Kandy's 10-year-old goddaughter*, `hopeSvgBuilder.js`)—modeled from her cartoon portrait at age-appropriate child height (ponytail with lavender tie, rainbow butterfly navy sweater, blue jeans, pink canvas sneakers).
- Choreographed Hope's full visit with Kandy & all 4 pets:
  - Rings the doorbell (`DING-DONG!`) → Kandy opens the KANDY Front Door → **both jump up & down excitedly** with confetti!
  - **Opening Trading Cards Together**: Kandy & Hope excitedly rip booster packs (`playCardRip`) and cheer over gleaming rainbow holo pulls.
  - **VR Headset Co-Op**: Both slip on glowing cyan-visor VR headsets and wave VR controllers (`playVrWhoosh`).
  - **Authentic Pet Reactions**: **Raja & Billie** smother Hope with love, purrs & floating pink hearts, while **Rani & Milo** keep their distance!

## What's New in V1.8
- Activated the reusable **Wall Portal Hotspot** system (`ROOM.PORTALS`), wiring the **Trading Card Display** on the wall between the fridge and TV to **Kandy & Hope's Marvel Card Vault** (`/kandy-and-hope-marvel-vault/` → `https://www.biddyboo.co.uk/kandy-and-hope-marvel-vault/`).
- Added a subtle periodic holographic gleam, rainbow hover/focus border + cartoon tooltip, desktop double-click + mobile double-tap support, keyboard accessibility, and sparkle chime SFX (`playPortalOpen`).

## What's New in V1.7
- Added Kandy's realistic TV-watching cigarette puff animation with glowing ember tip and gentle curling cartoon smoke wisps while lounging on the navy sofa.

## What's New in V1.6
- Upgraded Kandy's face to **Option 2 (Clean 90s Cel)** — smooth solid dark charcoal beard with a clean chin cel-highlight matching the cats & house 1:1.
- Moved Kandy's washing-up position right beside the kitchen sink basin and tap (matching his coffee-making stance).
- Added a dedicated `being_petted` state so pets sit happily and stay completely still throughout Kandy's petting interactions (and release cleanly if Rani calls Kandy to a door).

## What's New in V1.5
- Added **Kandy** (`kandySvgBuilder.js` + `kandyAI.js`) modeled directly from his cartoon portrait (glasses, salt-and-pepper beard & buzz cut, beige pullover hoodie, blue jeans, and sparkly holo card easter egg!).
- Built **Royal Door Service for Rani**: Kandy immediately drops whatever he is doing (even hurrying down from upstairs!) to swing open the animated **KANDY Front Door** or **Kitchen Back Door** whenever Rani meows to go out OR meows from outside to come back in!
- Added Kandy's full daily life & pet interactions: climbing up/down the stairs with ceiling stairwell clipping, making coffee (with steam & brew SFX), washing up at the sink (with soap bubbles & splash SFX), working at the PC (with developer screen text & keyboard clicks), watching TV on the sofa, petting Rani (*"Rani's my favourite ♥"*), playing ball with Milo & Raja, and petting Billie.
- Updated desktop, tablet, and phone HUDs cleanly for all 5 cast members and bumped the About popup to `V1.5`.

## What's New in V1.4
- Upgraded [soundFx.js](src/engine/soundFx.js) from raw cartoon oscillators to a **vocal-tract bioacoustic voice synthesizer** (dynamic 3-formant resonators, glottal harmonics, breath airflow & cozy room acoustics) giving every animal its own distinct, realistic, short-and-sweet sounds:
  - **Rani** 👑: Silky expressive female meow, assertive scolding meow, and velvety purr.
  - **Raja** 👼: Rolling tabby chirrup (`prrr-ip!`), curious meow, birdwatching `ek-ek-ek` chatter, startled cat yelp, and light nimble purr.
  - **Billie** 👼: Deep warm baritone tomcat mrow, stoic warning grumble (`HMPH.`), and deep rumbling engine purr.
  - **Milo** 🎀: Crisp percussive small-dog barks (zero squeakiness!), excited happy barks with subtle collar-bell tint, startled Chihuahua yelp (`YIPE!!`), soft nervous whimper, and realistic rubber tennis-ball bounce.

## What's New in V1.3
- Added **Milo the Chihuahua** with bespoke articulated cel-cartoon rig, props (nap blanket & guarded ball), yapping/squeak SFX, and 5 coordinated multi-pet social scripts.
- Added the **Cartoon Outdoor Backdrop** (`assets/outdoor_backdrop.svg`) featuring the back garden on the left, front street view on the right, and pitched slate roof & patio merging seamlessly behind the untouched house cutaway.
- Added the top **About** button and popup modal featuring *"Created by BiddyBoo Software"*, logo (`assets/biddyboo_logo.png`), and version number (`V1.3`).
- Smoothed movement velocity easing, added elastic jump squash-and-stretch springs, and updated mobile/tablet layouts for all 4 pets.

## Running Locally
Zero build step required! Just double-click `index.html` in any modern browser (Chrome, Edge, Firefox, Safari) — or serve the folder with any static server.

- `index.html` — Main living animated homepage
- `avatar-showcase.html` — Interactive 4-pet character model sheet & pose tester

## Project Structure
```text
├── index.html                    # Main homepage + About V1.3 modal
├── avatar-showcase.html          # Character model sheet & pose tester
├── assets/
│   ├── master_background.png     # Locked-in 1376x768 Saturday-morning cel house cutaway
│   ├── outdoor_backdrop.svg      # Cartoon back garden (left) + front street (right) panorama
│   └── biddyboo_logo.png         # BiddyBoo Software logo
├── styles/
│   └── main.css                  # Outdoor framing, responsive 4-pet HUD, About modal & mobile layouts
└── src/
    ├── main.js                   # App bootstrapper, responsive stage, About modal & 60 FPS loop
    ├── cats/
    │   ├── catProfiles.js        # APP_VERSION ('V1.3'), coat palettes, silhouettes & traits
    │   ├── miloSvgBuilder.js     # Articulated cel-cartoon Chihuahua rig (sit, trot, party trick, blanket, sofa hide)
    │   └── catSvgBuilder.js      # Articulated 2D cel-cartoon cat rig renderer & dispatcher
    ├── world/
    │   ├── roomMap.js            # Walkable zones, perches, Milo's blanket/under-sofa spots & portals
    │   └── interactiveProps.js   # Knockable physics props, Milo's blanket & ball, yarn/treats & overlays
    └── engine/
        ├── catAI.js              # Autonomous 4-pet behavior AI & 5 multi-pet social scripts
        └── soundFx.js            # Optional Web Audio API cartoon SFX (meows, purrs, yaps, squeaks)
```

## Deploying to `www.biddyboo.co.uk`
Commit and push changes to the `main` branch on GitHub (`devkss/BiddyBooCoUK`) via GitHub Desktop — GitHub Pages automatically publishes updates live to `https://www.biddyboo.co.uk`.
