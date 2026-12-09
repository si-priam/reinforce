// UI component library: primitives, overlays, forms, data, charts.
// htm templates + signals for internal state only; props per design doc §6.
import { html } from "htm/preact";
import { signal } from "@preact/signals";
import { ICONS } from "./icons.ts";
const nz = (v: any, f: any) => (v === null || v === undefined ? f : v);

export type Props = Record<string, any>;

// ------------------------------------------------------------------ Icon
export const Icon = ({ name, size = 20, label }: { name: string; size?: number; label?: string }) => html`
  <svg width=${size} height=${size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"
    aria-hidden=${label ? undefined : "true"} role=${label ? "img" : undefined} aria-label=${label}
    dangerouslySetInnerHTML=${{ __html: ICONS[name] || ICONS.square }}></svg>`;

// ------------------------------------------------------------------ Buttons
export const Button = ({ variant = "subtle", size = "md", loading, disabled, icon, children, ...rest }: Props) => html`
  <button class=${["btn", `btn-${variant}`, size === "sm" ? "btn-sm" : "", size === "lg" ? "btn-lg" : "", loading ? "loading" : ""].join(" ")}
    disabled=${disabled || loading} aria-busy=${loading ? "true" : "false"} ...${rest}>
    ${icon ? Icon({ name: icon, size: size === "sm" ? 14 : 16 }) : null}${children}
  </button>`;

export const IconButton = ({ name, label, size = 18, ...rest }: Props) => html`
  <button class="icon-btn" aria-label=${label} title=${label} ...${rest}>${Icon({ name, size })}</button>`;

// ------------------------------------------------------------------ Badges
export const Badge = ({ variant = "", children, ...rest }: Props) => html`
  <span class=${["badge", variant ? `badge-${variant}` : ""].join(" ")} ...${rest}>${children}</span>`;

export const STATUS_VARIANT: Record<string, string> = { "not-started": "", learned: "accent", practised: "warning", mastered: "success", needs: "danger", uncertain: "warning", missed: "danger", completed: "success" };

// ------------------------------------------------------------------ Progress
export const Progress = ({ value, max = 100, variant = "" }: Props) => html`
  <div class=${["progress", variant].join(" ")} role="progressbar" aria-valuenow=${Math.round(value)} aria-valuemin="0" aria-valuemax=${max}>
    <span style=${"width:" + Math.max(0, Math.min(100, (value / max) * 100)) + "%"}></span>
  </div>`;

// ------------------------------------------------------------------ Cards + stats
export const Card = ({ pad = true, children, ...rest }: Props) => html`<div class="card ${pad ? "card-pad" : ""}" ...${rest}>${children}</div>`;
export const CardHeader = ({ title, actions, kicker }: Props) => html`
  <div class="card-header">
    <div><span class="kicker">${kicker}</span><h3>${title}</h3></div>
    ${actions ? html`<div class="row">${actions}</div>` : null}
  </div>`;

export const StatCard = ({ label, value, unit, delta, icon, empty }: Props) => html`
  <div class="card stat">
    ${icon ? html`<div class="row muted">${Icon({ name: icon, size: 16 })}</div>` : null}
    <span class="kicker">${label}</span>
    <b class="num">${empty ? "—" : value}${unit ? html`<span class="xs muted"> ${unit}</span>` : null}</b>
    ${delta !== undefined ? html`<span class="delta">${delta}</span>` : null}
  </div>`;

// ------------------------------------------------------------------ Tabs
export const Tabs = ({ tabs, active, onSelect }: Props) => html`
  <div class="tabs" role="tablist">
    ${tabs.map((t: any) => html`
      <button class="tab" role="tab" aria-selected=${String(active === t.id)} onClick=${() => onSelect(t.id)}>${t.label}</button>`)}
  </div>`;

// ------------------------------------------------------------------ States
export const Spinner = () => html`<span class="spin" role="status" aria-label="Loading"></span>`;
export const Skeleton = ({ lines = 3 }: Props) => html`<div aria-hidden="true">${Array.from({ length: lines }, () => html`<div class="skeleton" style=${"height:14px;margin:8px 0"}>·</div>`)}</div>`;
export const EmptyState = ({ icon = "info", title, body, action }: Props) => html`
  <div class="empty">
    ${Icon({ name: icon, size: 28 })}
    <b>${title}</b>
    ${body ? html`<p class="small">${body}</p>` : null}
    ${action || null}
  </div>`;

// ------------------------------------------------------------------ Forms
export const Field = ({ label, help, error, children }: Props) => html`
  <div class="field">
    ${label ? html`<label>${label}</label>` : null}
    ${children}
    ${help && !error ? html`<span class="help">${help}</span>` : null}
    ${error ? html`<span class="error" role="alert">${error}</span>` : null}
  </div>`;

export const Input = (props: Props) => html`<input class="input" ...${props} />`;
export const Textarea = (props: Props) => html`<textarea class="textarea" ...${props}></textarea>`;
export const Select = ({ options, ...rest }: Props) => html`
  <select class="select" ...${rest}>
    ${options.map((o: any) => html`<option value=${o.value} selected=${o.value === rest.value ? true : undefined}>${o.label}</option>`)}
  </select>`;
export const Checkbox = ({ label, ...rest }: Props) => html`<label class="check"><input type="checkbox" ...${rest} /> ${label}</label>`;
export const Switch = ({ checked, label, onChange }: Props) => html`
  <label class="row"><button class="switch" type="button" role="switch" aria-checked=${String(checked)} aria-label=${label} onClick=${() => onChange(!checked)}></button><span class="small">${label}</span></label>`;

export const SearchInput = ({ value, onInput, placeholder, ...rest }: Props) => html`
  <div class="search">
    <span class="search-icon">${Icon({ name: "search", size: 14 })}</span>
    <input class="input" type="search" value=${value} placeholder=${placeholder || "Search…"} onInput=${(e: any) => onInput(e.target.value)} ...${rest} />
  </div>`;

// ------------------------------------------------------------------ Table
export const Table = ({ columns, rows, rowKey, empty }: Props) => html`
  ${rows.length === 0 && empty ? empty : html`
  <div class="table-wrap"><table class="data">
    <thead><tr>${columns.map((c: any) => html`<th class=${c.sortable ? "sortable" : ""} style=${c.align ? "text-align:" + c.align : ""} title=${c.sortable ? "Sort" : undefined}>${c.title}</th>`)}</tr></thead>
    <tbody>${rows.map((r: any, i: number) => html`<tr>${columns.map((c: any) => html`<td class=${c.mono ? "mono" : ""}>${c.render ? c.render(r, i) : nz(r[c.key], "—")}</td>`)}</tr>`)}</tbody>
  </table></div>`}`;

export const Pagination = ({ page, pages, total, onPage }: Props) => html`
  <nav class="pagination" aria-label="Pagination">
    <button class="icon-btn" aria-label="Previous page" disabled=${page <= 1} onClick=${() => onPage(page - 1)}>${Icon({ name: "chevronLeft", size: 16 })}</button>
    <span class="num">${total === 0 ? 0 : (page - 1) * 1 + 1}–${Math.min(page * 1, pages)} / ${pages} pages · ${total}</span>
    <button class="icon-btn" aria-label="Next page" disabled=${page >= pages} onClick=${() => onPage(page + 1)}>${Icon({ name: "chevronRight", size: 16 })}</button>
  </nav>`;

// ------------------------------------------------------------------ Overlays
const focusTrap = (el: HTMLElement) => {
  if (!el) return;
  const focusables = el.querySelectorAll<HTMLElement>("button, input, select, textarea, a[href], [tabindex]:not([tabindex='-1'])");
  (focusables[0] as HTMLElement)?.focus();
};
export const Dialog = ({ open, title, onClose, children, footer, width }: Props) => open ? html`
  <div class="overlay-scrim" role="presentation" onClick=${(e: any) => { if (e.target === e.currentTarget) onClose(); }}>
    <div class="dialog" role="dialog" aria-modal="true" aria-label=${title} ref=${focusTrap} style=${width ? "width:min(" + width + ",100%)" : ""}>
      <div class="dialog-head"><h2>${title}</h2>${IconButton({ name: "x", label: "Close", onClick: onClose })}</div>
      <div class="dialog-body">${children}</div>
      ${footer ? html`<div class="dialog-foot">${footer}</div>` : null}
    </div>
  </div>` : null;

export const Drawer = ({ open, title, onClose, children }: Props) => open ? html`
  <div class="drawer-scrim" role="presentation" onClick=${onClose}></div>
  <aside class="drawer" role="dialog" aria-modal="true" aria-label=${title} ref=${focusTrap}>
    <div class="drawer-head"><h3>${title}</h3>${IconButton({ name: "x", label: "Close", onClick: onClose })}</div>
    <div class="drawer-body">${children}</div>
  </aside>` : null;

// ------------------------------------------------------------------ Toasts
type Toast = { id: number; text: string; kind: "ok" | "err" };
const toasts = signal<Toast[]>([]);
let toastId = 0;
export function toast(text: string, kind: "ok" | "err" = "ok") {
  const id = ++toastId;
  toasts.value = [...toasts.value, { id, text, kind }];
  setTimeout(() => { toasts.value = toasts.value.filter((t) => t.id !== id); }, 3600);
}
export const ToastRoot = () => html`<div class="toast-root" aria-live="polite" aria-atomic="true">
  ${toasts.value.map((t) => html`<div class=${["toast", t.kind].join(" ")} key=${t.id}>${t.text}</div>`)}
</div>`;

// ------------------------------------------------------------------ Tooltip (title-based, keyboard accessible)
export const Tooltip = ({ text, children }: Props) => html`<span class="tip" tabIndex="0" title=${text}>${children}</span>`;

// ------------------------------------------------------------------ Charts (SVG, token-colored)
export const ChartLine = ({ series, labels, width = 560, height = 180, yMax }: Props) => {
  const n = labels.length;
  if (!n) return EmptyState({ title: "No data yet", body: "Charts appear after your first attempts." });
  const max = yMax || Math.max(1, ...series.flatMap((s: number[]) => s.map((v: number) => v || 0)));
  const x = (i: number) => (i / Math.max(1, n - 1)) * (width - 40) + 30;
  const y = (v: number) => height - 24 - ((v || 0) / max) * (height - 40);
  return html`<svg class="chart" viewBox=${"0 0 " + width + " " + height} role="img" aria-label="Line chart">
    ${[0, 0.5, 1].map((f) => html`<line class="grid-line" x1="30" x2=${width - 10} y1=${height - 24 - f * (height - 40)} y2=${height - 24 - f * (height - 40)} />`)}
    ${series.map((s: number[], si: number) => html`<polyline class="series" style=${"stroke:var(--chart-" + ((si % 6) + 1) + ")"} points=${s.map((v: number, i: number) => x(i) + "," + y(v)).join(" ")} />`)}
    ${series.length === 1 ? series[0].map((v: number, i: number) => html`<circle cx=${x(i)} cy=${y(v)} r="2.5" style=${"fill:var(--accent)"} />`) : null}
    ${labels.map((l: string, i: number) => (n <= 14 || i % Math.ceil(n / 8) === 0) && i > 0 ? html`<text x=${x(i)} y=${height - 8} text-anchor="middle">${l}</text>` : null)}
  </svg>`;
};

export const ChartBar = ({ values, labels, width = 560, height = 180, color = 1 }: Props) => {
  const n = values.length;
  if (!n) return EmptyState({ title: "No data yet" });
  const max = Math.max(1, ...values);
  const bw = (width - 40) / n;
  const y = (v: number) => height - 24 - (v / max) * (height - 40);
  return html`<svg class="chart" viewBox=${"0 0 " + width + " " + height} role="img" aria-label="Bar chart">
    ${values.map((v: number, i: number) => html`<rect class="bar" x=${20 + i * bw + bw * 0.15} y=${y(v)} width=${bw * 0.7} height=${Math.max(1, height - 24 - y(v))} style=${"fill:var(--chart-" + color + ")"} />`)}
    ${labels.map((l: string, i: number) => (n <= 12 || i % Math.ceil(n / 8) === 0) ? html`<text x=${20 + i * bw + bw / 2} y=${height - 8} text-anchor="middle">${l}</text>` : null)}
  </svg>`;
};

export const ChartDonut = ({ value, max = 100, size = 96, label }: Props) => {
  const pct = Math.max(0, Math.min(1, (value || 0) / max));
  const r = size / 2 - 8;
  const c = 2 * Math.PI * r;
  return html`<svg width=${size} height=${size} viewBox=${"0 0 " + size + " " + size} role="img" aria-label=${label + ": " + Math.round(pct * 100) + "%"}>
    <circle cx=${size / 2} cy=${size / 2} r=${r} fill="none" stroke="var(--surface-3)" stroke-width="8" />
    <circle cx=${size / 2} cy=${size / 2} r=${r} fill="none" stroke="var(--accent)" stroke-width="8" stroke-dasharray=${(c * pct) + " " + c} stroke-linecap="round" transform=${"rotate(-90 " + (size / 2) + " " + (size / 2) + ")"} />
    <text x=${size / 2} y=${size / 2 + 4} text-anchor="middle" style=${"font-size:13px;fill:var(--ink);font-weight:600"}>${Math.round(pct * 100)}%</text>
  </svg>`;
};
