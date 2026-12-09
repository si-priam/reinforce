// Session state store: bootstrap shell signal, theme, save-state indicator.
import { signal, computed } from "@preact/signals";
import { apiGet, apiPost } from "../api/client.ts";

export const boot = signal<any>(null);
export const booted = signal<boolean>(false);
export const saveState = signal<"idle" | "saving" | "saved" | "failed">("idle");
export const themeMode = signal<"system" | "light" | "dark">("system");
export const route = signal<string>("/");
export const navOpen = signal<boolean>(false);

export async function loadBootstrap() {
  try {
    boot.value = await apiGet("/api/bootstrap");
    booted.value = true;
    themeMode.value = (boot.value?.settings?.theme as any) || "system";
    applyTheme();
  } catch {
    booted.value = false;
  }
}

export function applyTheme() {
  const mode = themeMode.value;
  const dark = mode === "dark" || (mode === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
  document.documentElement.setAttribute("data-density", (boot.value?.settings?.density as any) || "standard");
  document.documentElement.setAttribute("data-text", (boot.value?.settings?.text_size as any) === "large" ? "large" : "standard");
}

export async function setTheme(mode: "system" | "light" | "dark") {
  themeMode.value = mode;
  applyTheme();
  await persistSettings({ theme: mode });
}

async function persistSettings(patch: any) {
  saveState.value = "saving";
  try {
    await apiPatchSettings(patch);
    saveState.value = "saved";
    setTimeout(() => { if (saveState.value === "saved") saveState.value = "idle"; }, 1800);
  } catch {
    saveState.value = "failed";
  }
}

const apiPatchSettings = async (patch: any) => {
  const res = await fetch("/api/settings", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(patch) });
  if (!res.ok) throw new Error("Settings update failed");
};

export function markSaving() { saveState.value = "saving"; }
export function markSaved() { saveState.value = "saved"; setTimeout(() => { if (saveState.value === "saved") saveState.value = "idle"; }, 1800); }
export function markFailed() { saveState.value = "failed"; }

// Route persistence (app_state) — debounced via caller.
export function persistRoute() {
  apiPost("/api/state/route", { route: route.value, selectedDay: boot.value?.state?.selected_day ?? 2, anchor: null }).catch(() => {});
}

export const counters = computed(() => boot.value?.counters ?? null);
