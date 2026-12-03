# ORDINARY-DEFENSE-TWO
THIS IS GONNA BE A RIOT !!

## Main game scripts

`index.html` loads these classic scripts in order; they share the game's global state:

- `obstacles.js` — obstacle models, layouts, and cleanup.
- `biomes.js` — biome terrain, textures, definitions, and loading.
- `enemies.js` — enemy classes and shared `BaseEnemy` behavior.
- `menu-backrooms.js` — main-menu background and Backrooms simulation.
- `spaceflight.js` — spaceflight mode, controls, and rendering.
- `skybox.js` — shared shader sky and Gen 2 biome weather/day-night effects.

Tower specifications and the generated construction-card presentation remain in `index.html`.

## Gen 2 environments

`gen2.html` builds higher-detail procedural ground materials and randomized, pad-safe routes. Its tutorial uses the best available English browser speech voice; Gemini narration needs a protected server-side TTS endpoint and is not configured in this client-only project.
