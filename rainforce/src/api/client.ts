// API client: JSON envelope + error normalization to toasts; failures are
// surfaced, never silently swallowed. Offline writes raise, the app shell
// shows the offline banner.
import { toast } from "../ui/index.ts";

const state = { offline: false };

async function request(path: string, method = "GET", body?: any) {
  try {
    const res = await fetch(path, {
      method,
      headers: body === undefined ? undefined : { "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const kind = res.headers.get("content-type") || "";
    const data = kind.includes("json") ? await res.json().catch(() => ({})) : await res.text();
    if (!res.ok) {
      const message = (data && (data as any).error) || `Request failed (${res.status})`;
      if (res.status >= 500) { state.offline = true; throw new Error(message); }
      if (res.status >= 400 && res.status < 500) { toast(message, "err"); }
      const error: any = new Error(message);
      error.status = res.status;
      throw error;
    }
    state.offline = false;
    return data;
  } catch (e: any) {
    if (e instanceof TypeError) { state.offline = true; toast("Cannot reach the local Rainforce server.", "err"); }
    throw e;
  }
}

export const apiGet = <T = any>(path: string): Promise<T> => request(path) as Promise<T>;
export const apiPost = <T = any>(path: string, body: any): Promise<T> => request(path, "POST", body) as Promise<T>;
export const apiPatch = <T = any>(path: string, body: any): Promise<T> => request(path, "PATCH", body) as Promise<T>;
export const apiPut = <T = any>(path: string, body: any): Promise<T> => request(path, "PUT", body) as Promise<T>;
export const apiDelete = <T = any>(path: string): Promise<T> => request(path, "DELETE") as Promise<T>;
export const isOffline = () => state.offline;

// Download helper for export/CSV.
export function download(filename: string, text: string, mime = "application/json") {
  const blob = new Blob([text], { type: `${mime}; charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
