// Rainforce server — composition root.
// Boot order: open DB -> base schema -> migrations (v4 + pre-upgrade backup)
// -> content packs (version-gated) -> route normalization -> serve.
// The loopback-only security model is preserved byte-for-byte: bind 127.0.0.1,
// exact CSP/nosniff/no-referrer headers, path-traversal guard.
import { readFile } from "node:fs/promises";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { openDatabase } from "./db/connection.ts";
import { ensureBaseSchema } from "./db/schema.ts";
import { applyMigrations } from "./db/migrations.ts";
import { loadContent } from "./db/content.ts";
import { buildRouter, normalizeLegacyRouteState } from "./routes.ts";
import { ensureSessionLinks } from "./domain/sessions.ts";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
const PUBLIC = join(ROOT, "public");
const PORT = Number(process.env.PORT || 4173);
const HOST = "127.0.0.1";

const { db, dbPath } = await openDatabase();
ensureBaseSchema(db);
const migrationResult = await applyMigrations(db, dbPath);
if (migrationResult.backupPath) console.log(`Pre-upgrade backup written: ${migrationResult.backupPath}`);
ensureSessionLinks(db);
const contentResult = loadContent(db);
if (contentResult.seeded.length) console.log(`Content packs installed: ${contentResult.seeded.join(", ")}`);
normalizeLegacyRouteState(db);
const router = buildRouter(db, dbPath);

const SECURITY_HEADERS = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
  "content-security-policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
};

const mime:Record<string,string>={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".svg":"image/svg+xml",".webmanifest":"application/manifest+json",".json":"application/json; charset=utf-8",".png":"image/png",".ico":"image/x-icon"};

async function fetchHandler(req:Request):Promise<Response> {
  const url=new URL(req.url);
  if(url.pathname.startsWith("/api/")) {
    try {
      const matched = router.match(req.method, url.pathname);
      if ("status" in matched) {
        if (matched.status === 404) return json404();
        return new Response(JSON.stringify({error:"Method not allowed."}),{status:405,headers:{"content-type":"application/json; charset=utf-8"}});
      }
      return await matched.handler({ req, url, params: matched.params });
    } catch (error:any) {
      console.error("API error:",error);
      return new Response(JSON.stringify({error:error?.message || "Unexpected server error."}),{status:500,headers:{"content-type":"application/json; charset=utf-8"}});
    }
  }
  let requested=decodeURIComponent(url.pathname);
  if(requested==="/") requested="/index.html";
  let file=resolve(PUBLIC,`.${normalize(requested)}`);
  if(file!==PUBLIC&&!file.startsWith(PUBLIC+sep)) return new Response("Forbidden",{status:403});
  try {
    const body=await readFile(file);
    return new Response(body,{headers:{"content-type":mime[extname(file)]||"application/octet-stream","cache-control":file.includes("/assets/")?"no-cache":"no-store",...SECURITY_HEADERS}});
  } catch {
    // History API deep links resolve to the application shell; unknown static assets remain 404.
    if(!extname(requested)||requested.endsWith(".html")) {
      try { return new Response(await readFile(join(PUBLIC,"index.html")),{headers:{"content-type":"text/html; charset=utf-8","cache-control":"no-store",...SECURITY_HEADERS}}); } catch {}
    }
    return new Response("Not found",{status:404});
  }
}

const json404 = () => new Response(JSON.stringify({error:"API endpoint not found."}),{status:404,headers:{"content-type":"application/json; charset=utf-8"}});

Bun.serve({hostname:HOST,port:PORT,fetch:fetchHandler});
console.log(`Rainforce listening at http://${HOST}:${PORT} (Bun)`);
console.log(`Database: ${dbPath}`);
