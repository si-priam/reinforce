// Typed route table with {param} matching. The route table is data, not an
// if-chain; unknown /api/* paths return the 404 JSON envelope as before.
export type Handler = (ctx: { req: Request; url: URL; params: Record<string,string> }) => Promise<Response> | Response;
export type Route = { method: string; pattern: string; handler: Handler };

export class Router {
  routes: Route[] = [];

  route(method: string, pattern: string, handler: Handler) {
    this.routes.push({ method, pattern, handler });
    return this;
  }

  match(method: string, path: string): { handler: Handler; params: Record<string,string> } | { status: 404 | 405 } {
    let sawPath = false;
    for (const r of this.routes) {
      const params = matchPattern(r.pattern, path);
      if (params === null) continue;
      sawPath = true;
      if (r.method === method) return { handler: r.handler, params };
    }
    return { status: sawPath ? 405 : 404 };
  }
}

// Matches "/api/plan/day/:n" against "/api/plan/day/7" -> { n: "7" }.
function matchPattern(pattern: string, path: string): Record<string,string> | null {
  const pSeg = pattern.split("/").filter(Boolean);
  const sSeg = path.split("/").filter(Boolean);
  if (pSeg.length !== sSeg.length) return null;
  const params: Record<string,string> = {};
  for (let i = 0; i < pSeg.length; i++) {
    const p = pSeg[i];
    if (p.startsWith(":")) { params[p.slice(1)] = decodeURIComponent(sSeg[i]); continue; }
    if (p !== sSeg[i]) return null;
  }
  return params;
}
