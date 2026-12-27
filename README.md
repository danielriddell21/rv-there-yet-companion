# RV There Yet? Companion

Unofficial tools for *RV There Yet?*. The main one is a collectibles tracker — every hat, pair of glasses and cassette tape, placed on a road-trip map at the checkpoint or stretch of road where you'll find it.

Also here: the [GolfBallReset](mods/GolfBallReset/), a small mod for Golf Heaven that resets a lost ball and saves your scores.

**Live:** https://danielriddell21.github.io/rv-there-yet-companion/

## Using it

Load your save to see which stops still have something for you: drop `PlayerProgression--1.sav` onto the page (or click to choose it). It lives at:

```
%LOCALAPPDATA%\Ride\Saved\SaveGames\<Steam ID>\
```

The save is read entirely in your browser and never uploaded.

## Checkpoint saves

Pick a stop on the map and use the download button in the bar below it. With "All checkpoints" selected, it downloads every save for that map. For all three maps at once: **[rv-checkpoint-saves.zip](https://github.com/danielriddell21/rv-there-yet-companion/releases/download/v1.1.0/rv-checkpoint-saves.zip)**. There are 56 run saves, one per checkpoint (CP00 is the start), each with the RV stocked with 49 kinds of item: tools, food and drink, supplies and roof gear. Nitroglycerin, treasure, crates, sunbeds, boats, tapes and golf gear aren't included.

| Map | Saves |
|---|---|
| Mabutts Valley | `MV-CP00` to `MV-CP17` |
| Mt. Yurbuttsk | `YB-CP00` to `YB-CP14` |
| St. Búttin Bay | `SB-CP00` to `SB-CP22` |

Golf Heaven isn't included, but the [GolfBallReset mod](mods/GolfBallReset/) can save and reload your scores there. To install, close the game, back up your save folder, and copy both files for each save you want (`MV-CP05.sav` and `MV-CP05.meta.sav`) into `%LOCALAPPDATA%\Ride\Saved\SaveGames\<Steam ID>\`. Full steps are in `INSTALL.txt` in the zip.

- Starting at a checkpoint may unlock its "reach checkpoint" achievement if you don't have it yet.
- The saves contain no player data and don't touch `PlayerProgression--1.sav`, which holds your unlocks.
- `tools/checkpoint-saves/generate.py` builds the page's downloads and the full zip.
- Unofficial and fan-made. Use at your own risk.

## Development

| Folder | What it is |
|---|---|
| `site/` | The tracker: Svelte 5 and TypeScript, built with Vite |
| `mods/GolfBallReset/` | The golf mod, with its own [README](mods/GolfBallReset/README.md#development) |
| `tools/checkpoint-saves/` | Makes the checkpoint saves |

The site needs Node 22.18 or newer, and Python 3.10 or newer for the saves:

```
python tools/checkpoint-saves/generate.py   # the downloads, once
cd site
npm ci
npm run dev         # the site on your computer, updating as you save
npm run check       # types
npm test            # the save reader and the maps
npm run build       # what goes live, in site/dist/, then: npm run test:page
```

A push to `trunk` runs every test (`.github/workflows/tests.yml`). When they pass, `deploy-site.yml` beside it builds the site and puts it on GitHub Pages.

## License

The code is [MIT](LICENSE). The 3D models, names and map data in `site/public/models/` and `site/src/data/` come from *RV There Yet?* and belong to its makers, so the license doesn't cover them.
