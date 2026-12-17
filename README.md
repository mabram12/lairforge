# Lairforge

A browser prototype of a boss-battle game. You walk around a hub, step through portals, and fight bosses in different genres. Winning earns embers, which you spend in the Forge on abilities that carry into every fight.

## Play

Open `index.html` in a browser. It loads Three.js r149 from jsDelivr, so it needs an internet connection. If your browser blocks ES modules on `file://`, serve the folder instead, for example with `python3 -m http.server`.

Controls are listed in-game, top right. Keyboard and mouse work best. Touch controls appear on phones and tablets.

## What's in it

| World | Boss | Style |
|---|---|---|
| Ashen Bastion | Warden of Cinders | 3D soulslike, high-detail showpiece, 3 phases, about 14 moves |
| Moonlit Cloister | The Pale Duelist | 3D soulslike, fast fencer with a parry stance |
| Hollowroot Depths | Lanternmaw | 2D metroidvania, douse your lantern to find its true eye |
| Orrery Spire | Orrery Tyrant | 2D bullet hell |
| Tidebell Reef | Choir Leviathan | 2D rhythm |

Every phase change plays a short cinematic. Embers are in-game currency only. There are 11 abilities: 6 general ones, plus 5 Echoes that unlock when you beat the boss they come from.

All art and textures are generated in code. There are no external assets apart from Three.js and Google Fonts.

## Code layout

The game is one page. It's split into files in `src/`, which `build.sh` joins in filename order into `index.html`:

| File | Contents |
|---|---|
| `00-head.html` | Markup, CSS, import map |
| `10-core.js` | Helpers, save data, audio, input, renderer |
| `20-hub.js` | Hub world, portals, world list |
| `30-souls-world.js` | Procedural textures, armoured models, gothic arena |
| `31-souls-combat.js` | 3D combat, boss movesets, phase cinematics |
| `40-metroidvania.js` | Lanternmaw fight |
| `50-bullet-hell.js` | Orrery Tyrant fight |
| `60-rhythm.js` | Choir Leviathan fight |
| `70-shop.js` | Abilities, Forge shop, rewards |
| `90-flow.js` | Touch controls, mode switching, main loop |

Edit the files in `src/`, run `./build.sh`, and commit both the sources and `index.html`.

Save data lives in the browser's localStorage under `lairforge-proto`.

## The Thorn-Crowned Regent (showpiece fight)

`sovereign/` is a standalone 3D boss fight against Auremond, the Thorn-Crowned Regent. It has a two-phase boss with 11 moves, a phase cinematic, a shield parry with a riposte, a lock-on camera, touch controls and gamepad support. You can reach it from the title screen or at `/sovereign/`.

- Models: `blender/build_models.py` builds the knight, the boss and the arena procedurally in Blender. Run `blender/export.sh` to rebuild `sovereign/assets/sovereign.glb` (needs `pip install bpy` and `npm i -g @gltf-transform/cli`).
- Code: `sovereign/src/*`. Run `sovereign/build.sh` to build `sovereign/index.html`.
