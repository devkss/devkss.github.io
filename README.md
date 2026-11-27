# www.biddyboo.co.uk 🐾

A fun, living Saturday-morning cartoon homepage built around a cutaway illustration of home—starring **Rani** 👑, **Raja** 👼, and **Billie** 👼 roaming, napping, meowing, and getting up to authentic cat mischief.

## Cast & Personalities
- **Rani** *(Queen of the House — Golden Tiara)*: Fluffy tortoiseshell with her signature creamy-blonde front paw. Refuses to use the cat flap (loudly meows at the **KANDY** front door and kitchen back door for royal service!), naps on the PC desk keyboard, ignores Raja's play attempts before swatting him away, and accepts quiet hellos from Billie.
- **Raja** *(The Playful Joker — Golden Halo & Small Angel Wings)*: Sleek spotted tabby who zooms between rooms, knocks mugs/remotes/trophies onto the floor, pops out through the cat flap, does cartoon vertical spook-jumps if startled, tries to play with Rani, and sleeps on the sofa back with a tiny pink blep.
- **Billie** *(Strong Silent Guardian — Notched Ear, Golden Halo & Small Angel Wings)*: Chunky, wise old black tomcat who keeps mostly to himself, strolls over to give Rani a quiet affectionate hello before heading off to chill on the armchair or kitchen counter, and sneaks out the cat flap on calm patrols.

## Running Locally
Zero build step required! Just double-click `index.html` in any modern browser (Chrome, Edge, Firefox, Safari) — or serve the folder with any static server.

- `index.html` — Main living animated homepage
- `avatar-showcase.html` — Interactive character model sheet & pose tester

## Project Structure
```text
├── index.html                    # Main homepage
├── avatar-showcase.html          # Character model sheet & pose tester
├── assets/
│   └── master_background.png     # Locked-in 1376x768 Saturday-morning cel house cutaway
├── styles/
│   └── main.css                  # Responsive stage scaling, ambient overlays & HUD styles
└── src/
    ├── main.js                   # App bootstrapper, responsive stage & 60 FPS game loop
    ├── cats/
    │   ├── catProfiles.js        # Coat palettes, silhouettes, accessories & traits
    │   └── catSvgBuilder.js      # Articulated 2D cel-cartoon SVG character rig renderer
    ├── world/
    │   ├── roomMap.js            # Walkable zones, perches, depth scaling & Phase 3 portal map
    │   └── interactiveProps.js   # Knockable physics props, yarn/treats & living room overlays
    └── engine/
        ├── catAI.js              # Autonomous behavior AI & multi-cat social scripts
        └── soundFx.js            # Optional Web Audio API cartoon SFX synthesizer
```

## Deploying to `www.biddyboo.co.uk` (GitHub Pages + Porkbun)
1. Push this folder to a GitHub repository.
2. In GitHub **Settings → Pages**, enable deployment from the `main` branch (`/ (root)`).
3. Add `www.biddyboo.co.uk` as the Custom Domain in GitHub Pages (which creates a `CNAME` file).
4. In **Porkbun DNS**, point `www` (`CNAME`) to `<your-github-username>.github.io` and add GitHub Pages `A` records (or ALIAS/URL forward) for the apex domain `biddyboo.co.uk`.

## Phase 3 Roadmap
`src/world/roomMap.js` already pre-maps the **Trading Card Display Rack** and **Holiday Photo Collage Wall** in `FUTURE_PORTALS` so clickable links to sub-projects can be turned on whenever ready.
