// Client router: typed route table with params, history navigation, legacy
// redirect resolution (every 1.2.2 route resolves through the shared map).
import { route, navOpen, persistRoute } from "./state/store.ts";
import { resolveLegacyPath } from "./shared/redirects.ts";

export type RouteDef = { path: string; render: (params: Record<string, string>) => any; title: string; sub?: string };
const registry: RouteDef[] = [];

export function register(path: string, title: string, render: RouteDef["render"], sub?: string) {
  registry.push({ path, title, render, sub });
}

function match(pattern: string, path: string): Record<string, string> | null {
  const p = pattern.split("/").filter(Boolean);
  const s = path.split("/").filter(Boolean);
  if (p.length !== s.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < p.length; i++) {
    if (p[i].startsWith(":")) { params[p[i].slice(1)] = decodeURIComponent(s[i]); continue; }
    if (p[i] !== s[i]) return null;
  }
  return params;
}

export function navigate(path: string, replace = false) {
  if (replace) history.replaceState(null, "", path);
  else history.pushState(null, "", path);
  route.value = path;
  navOpen.value = false;
  persistRoute();
  window.scrollTo({ top: 0 });
}

export function resolve(pathname: string): { def: RouteDef; params: Record<string, string> } | { redirect: string } | null {
  // Legacy deep links redirect through the shared map first.
  const legacy = resolveLegacyPath(pathname, location.search || "");
  if (legacy && legacy !== pathname) return { redirect: legacy };
  for (const def of registry) {
    const params = match(def.path, pathname);
    if (params) return { def, params };
  }
  return null;
}

export function startRouter() {
  window.addEventListener("popstate", () => { route.value = location.pathname; });
  document.addEventListener("click", (e) => {
    const target = (e.target as HTMLElement)?.closest?.("a");
    if (!target) return;
    const href = target.getAttribute("href");
    if (!href || !href.startsWith("/") || href.startsWith("//")) return;
    if (target.hasAttribute("download") || target.getAttribute("target") === "_blank") return;
    e.preventDefault();
    navigate(href);
  });
}

export const currentRoute = route;
