// Build: bundle the Preact client with Bun's bundler into static assets.
// Runtime resolves nothing — all library code is compiled in at build time.
import { mkdir, writeFile } from "node:fs/promises";
import { readFileSync } from "node:fs";

await mkdir("public/assets", { recursive: true });

const result = await Bun.build({
  entrypoints: ["src/entry.ts"],
  target: "browser",
  outdir: "public/assets",
  naming: { entry: "app.js" },
  minify: true,
});
if (!result.success) {
  for (const log of result.logs) console.error(log);
  process.exit(1);
}

// Concatenate the token-driven stylesheets into one cache-busted file.
const sheets = ["src/design/tokens.css", "src/design/base.css", "src/design/components.css"];
let css = "";
for (const sheet of sheets) css += readFileSync(sheet, "utf8") + "\n";
await writeFile("public/assets/styles.css", css);

console.log(`Built public/assets/app.js (${result.outputs[0]?.kind ?? "entry-point"}) and styles.css (Preact + htm + signals bundled at build).`);
