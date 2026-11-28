# www.biddyboo.co.uk 🐾 (`V1.8`)

Created by **BiddyBoo Software** — a living Saturday-morning cartoon homepage built around a cutaway illustration of home (framed by a cartoon back garden on the left and front street view on the right), starring **Kandy** 👓, **Rani** 👑, **Raja** 👼, **Billie** 👼, and **Milo** 🎀.

## Cast & Personalities
- **Kandy** *(Friendly Pet Dad & Butler to Rani — Glasses, Beard & Beige Hoodie)*: Loves all the pets, remarks that **Rani is his favourite**, immediately stops whatever he is doing to open the **KANDY Front Door** or **Kitchen Back Door** whenever Rani meows to go out or come back in, walks up and down the stairs, makes coffee in the kitchen, washes up at the sink, works sitting at the PC, sits watching TV, plays ball with Milo & Raja, pets Billie, and shows off a shiny holo trading card!
- **Rani** *(Queen of the House — Golden Tiara)*: Fluffy tortoiseshell with her signature creamy-blonde front paw. Refuses to use the cat flap (loudly meows at the **KANDY** front door and kitchen back door for royal service!), naps on the PC desk keyboard, ignores Raja's play attempts before swatting him away, accepts quiet hellos from Billie, and scares Milo under the sofa with a single loud `MEOW!!!`.
- **Raja** *(The Playful Joker — Golden Halo & Small Angel Wings)*: Sleek spotted tabby who zooms between rooms, knocks mugs/remotes/trophies onto the floor, pops out through the cat flap, does cartoon vertical spook-jumps if startled, plays and chases happily with Milo, and sleeps on the sofa back with a tiny pink blep.
- **Billie** *(Strong Silent Guardian — Notched Ear, Golden Halo & Small Angel Wings)*: Chunky, wise old black tomcat who keeps mostly to himself, strolls over to give Rani a quiet affectionate hello before heading off to chill, calmly wards Milo away whenever Milo sneaks food from the cat bowl, and sneaks out the cat flap on calm patrols.
- **Milo** *(Energetic Chihuahua — Turquoise Bow Tie & Bell)*: Blue-merle & tan Chihuahua who is always yapping, gets along and plays with Raja, is wary of Billie (especially around the cat bowls!), runs and hides under the navy sofa if Rani meows loudly at him, sleeps snuggled underneath his own sky-blue plaid blanket, guards his own lime-yellow tennis ball from the cats, and shows off his signature **party trick** — standing up on his two back legs with front paws waving and tongue out!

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
