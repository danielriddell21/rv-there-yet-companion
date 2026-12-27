// What the page remembers: the loaded save, the map and stop picked, and the filters.
// The rv-* keys in the visitor's browser keep their names and shape, so nobody has to load their save again.
import { mapOf, nextStop, stopExists, type Item, type ItemType, type MapId } from './catalogue.ts';
import { readSave, type Progress } from './save.ts';

export type TypeFilter = 'all' | ItemType;
export type ShowFilter = 'all' | 'missing' | 'found';

function stored(key: string) {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
}
function store(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // a private window may not keep anything, and the page works without it
  }
}

const prefs = stored('rv-prefs2'), last = stored('rv-last');

class Tracker {
  save = $state.raw<Progress | null>(last?.tokens ? { tokens: new Set(last.tokens), cps: last.cps ?? {}, file: last.file } : null);
  mapId = $state<MapId>(mapOf(prefs?.map).id);
  stop = $state<number | null>(null);
  type = $state<TypeFilter>(prefs?.type || 'all');
  show = $state<ShowFilter>(prefs?.show || 'all');
  /** the item open in the popup */
  item = $state.raw<Item | null>(null);
  reading = $state('');
  error = $state('');
  map = $derived(mapOf(this.mapId));

  #savePrefs() {
    store('rv-prefs2', { map: this.mapId, type: this.type, show: this.show });
  }

  pickMap(id: MapId) {
    this.mapId = id;
    this.stop = null;
    this.#savePrefs();
  }
  pickType(type: TypeFilter) {
    this.type = type;
    this.#savePrefs();
  }
  pickShow(show: ShowFilter) {
    this.show = show;
    this.#savePrefs();
  }
  pickStop(stop: number | null) {
    this.stop = stop !== null && stopExists(this.map, stop) ? stop : null;
  }
  toggleStop(stop: number) {
    this.pickStop(this.stop === stop ? null : stop);
  }
  step(by: 1 | -1) {
    this.pickStop(nextStop(this.map, this.stop, by));
  }

  async load(file: File) {
    this.error = '';
    this.reading = file.name;
    try {
      const save = readSave(await file.arrayBuffer(), file.name);
      this.save = save;
      store('rv-last', { tokens: [...save.tokens].filter(t => /^(SM_|MSS_|Level\.)/.test(t)), cps: save.cps, file: save.file });
    } catch (e) {
      this.error = (e as Error).message || 'Couldn’t read that file.';
    } finally {
      this.reading = '';
    }
  }
}

export const tracker = new Tracker();
