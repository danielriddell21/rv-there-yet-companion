# RV There Yet? Companion: notes for agents

Fan-made tools for *RV There Yet?*: a collectibles tracker (`site/`, Svelte 5 on plain Vite), a golf mod (`mods/GolfBallReset/`, Lua) and checkpoint saves (`tools/checkpoint-saves/`, Python). How to run each is in [README.md](README.md#development).

## Ground rules

- A push to `trunk` is live for every visitor once its tests pass.
- Commits are authored and committed by Dan Riddell, with no AI mentions or co-author lines.

## What must stay true

- **Addresses don't change.** The site, `saves/*.zip` and the release downloads are linked from posts outside this repo.
- **Loaded saves stay loaded.** Visitors' progress is in the `rv-last` and `rv-prefs2` keys in their browser. The keys keep their names and shape.
- **Saves never leave the browser.** Nothing is uploaded.
- **The first load stays small.** The 3D viewer and the models are fetched only when an item is opened.
- **No player data in the repo.** Saves and golf score files hold names and Steam IDs.

## Code in site/

- Components draw, and the `.ts` files in `src/lib/` decide.
- The first line of each file says what it owns.
- What comes from the game files is in `src/data/` and `public/models/`. Names people read are in `names.json` and `tapes.json`.
