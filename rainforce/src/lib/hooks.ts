// Data-fetching helpers on signals.
// dataSignal / cachedSignal memoize per key so component re-renders reuse the
// same signal (no refetch storm, no state loss). Entries are marked stale on
// route change and lazily refreshed on next access.
import { signal, effect } from "@preact/signals";
import { apiGet } from "../api/client.ts";
import { route } from "../state/store.ts";

type Entry = { s: any; run: () => Promise<void>; stale: boolean };
const entries = new Map<string, Entry>();
let routeSnapshot = "";
const MAX_ENTRIES = 64;

effect(() => {
  const r = route.value;
  if (r !== routeSnapshot) {
    routeSnapshot = r;
    for (const e of entries.values()) e.stale = true;
  }
});

export function cachedSignal(key: string, loader: (s: any) => Promise<void>): any {
  let e = entries.get(key);
  if (!e) {
    const s = signal<any>({ loading: true, data: null, error: null });
    const run = async () => {
      try { await loader(s); }
      catch (err: any) { s.value = { loading: false, data: null, error: err?.message || "Failed to load" }; }
    };
    e = { s, run, stale: false };
    if (entries.size > MAX_ENTRIES) entries.clear();
    entries.set(key, e);
    queueMicrotask(run);
  } else if (e.stale) {
    e.stale = false;
    queueMicrotask(e.run);
  }
  return e.s;
}

export function refreshKey(key: string) {
  const e = entries.get(key);
  if (e) queueMicrotask(e.run);
}

export function dataSignal<T = any>(path: string) {
  return cachedSignal(`api:${path}`, async (s) => {
    const data = await apiGet<T>(path);
    s.value = { loading: false, data, error: null };
  });
}

export function multiSignal(paths: string[]) {
  return cachedSignal(`multi:${paths.join("|")}`, async (s) => {
    const out: Record<string, any> = {};
    for (const p of paths) out[p] = await apiGet(p);
    s.value = { loading: false, data: out, error: null };
  });
}

export const fmtDate = (iso: string | null | undefined) => (iso ? String(iso).slice(0, 10) : "—");
export const pct = (n: number | null | undefined, total?: number) => (n === null || n === undefined ? "—" : `${Math.round(n)}%${total !== undefined ? ` (${total})` : ""}`);
export const minutes = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`);
export const dayPhase = (n: number) => n <= 7 ? "Foundation" : n === 8 ? "Checkpoint 1" : n <= 14 ? "Correction" : n === 15 ? "Checkpoint 2" : n <= 18 ? "Consolidation" : "Taper";
