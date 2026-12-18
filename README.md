# THE LAST ROOM — 3D Mystery Escape Room

A complete 3D first-person puzzle, mystery, and escape room browser game built with **HTML5, CSS3, TypeScript, React, Vite, and Three.js**, optimized for desktop browsers, Android mobile browsers, **CrazyGames**, and **itch.io**.

## Six Playable 3D Chapters (Matched to Visual References 1–6)

1. **Level I — The Entrance** (`/assets/aistudio/1797234189923_d1d68381.jpg`): Abandoned mansion hallway with slate-blue wainscoting, warm ochre plaster, flickering brass chandeliers, potted ferns, field radio, stone wall urn, Estate Brass Key, and an unlockable 4-digit brass combination door (`1894`).
2. **Level II — The Forgotten Library** (`/assets/aistudio/1797234192931_d7c59442.jpg`): Octagonal mahogany library rotunda with towering bookcases, scholar desk with emerald banker lamp & glowing blue cipher terminal, twin marble busts, golden jester portrait, and rotating 4-lobed Zodiac Vault wheel.
3. **Level III — The Clock Room** (`/assets/aistudio/1797234195857_cc7e30c9.jpg`): Sunlit horologist workshop centered around a towering mahogany grandfather clock with spinning brass gears, cluttered gear workbenches, stacked leather horology tomes, and hidden sub-level passage (`11:45`).
4. **Level IV — The Secret Laboratory** (`/assets/aistudio/1797234199588_a260b9ed.jpg`): Emerald and cyan lit industrial laboratory with a heavy dome pendant lamp, round metal flask table, overhead glowing fume hoods, barred misty window, Emerald Catalyst Vial, and reagent synthesis console.
5. **Level V — The Underground Chamber** (`/assets/aistudio/1797234202214_49a0eb63.jpg`): Ancient subterranean cavern with stalactites, glowing cyan crystal pedestals, carved stone altars, rune obelisk, and a colossal hieroglyphic Stargate vortex portal.
6. **Level VI — The Last Room** (`/assets/aistudio/1797234204404_3f588219.jpg`): Monumental warm-gold sandstone sanctuary with towering pilasters, geometric ceremonial floor, embossed golden vault doors, the Hooded Guardian, and **3 distinct endings**.

## Controls

- **Desktop**: `WASD` or Arrow keys to move · Click canvas for Mouse Look (or click & drag fallback) · `E` or Click to interact · `ESC` to pause.
- **Mobile (Android / iOS)**: Bottom-left virtual joystick to move · Swipe anywhere on the screen to look · Tap objects or the **Interact** button to inspect/collect/solve.

## Running Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Production Build (CrazyGames & itch.io)

```bash
npm run build
```

This creates a self-contained static build inside `dist/` with relative asset paths (`base: './'` in `vite.config.ts`):

- **itch.io**: Zip the contents of `dist/` and upload as an HTML5 project (set viewport to 1280×720 or fullscreen, enable Mobile Friendly).
- **CrazyGames**: Include the official CrazyGames SDK v3 script tag in `index.html` when publishing to CrazyGames (`<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>`). `src/sdk/crazyGamesAdapter.ts` automatically connects to `window.CrazyGames.SDK` for `init`, `sdkGameLoadingStart/Stop`, `gameplayStart/Stop`, `happytime`, and midgame ad muting, while running cleanly without the SDK in local development.

## Optional External GLB/GLTF Assets

All 3D models, PBR textures, and audio are procedurally generated with zero external 404s. To swap in custom optimized `.glb` models, place them in `public/models/` and load them through `MansionAssetLoader` (`src/engine/gltfLoader.ts`).
