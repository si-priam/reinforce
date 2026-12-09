// Build: bundle the Preact client with Bun's bundler into static assets.
// Runtime resolves nothing — all library code is compiled in at build time.
import { mkdir, writeFile } from "node:fs/promises";
import { readFileSync } from "node:fs";
import { existsSync } from "node:fs";

// Build-time dependency bootstrap. Fresh checkouts — CI runners, release
// verification, and the source/release installers — invoke `bun run build`
// directly; the client bundle resolves preact/htm/@preact/signals from
// node_modules, so install them first when they are not present yet.
if (!existsSync("node_modules")) {
  console.log("Installing build-time dependencies (bun install)…");
  const install = Bun.spawnSync(["bun", "install"], { stdout: "inherit", stderr: "inherit" });
  if (install.exitCode !== 0) {
    console.error("bun install failed: the Preact client bundle needs the build-time dependencies listed in package.json.");
    process.exit(install.exitCode ?? 1);
  }
  // A process's module resolver does not see node_modules created during
  // its own lifetime, so re-exec the build in a fresh process.
  if (process.env.RAINFORCE_BUILD_BOOTSTRAPPED !== "1") {
    const rerun = Bun.spawnSync(["bun", "run", "scripts/build.ts"], {
      env: { ...process.env, RAINFORCE_BUILD_BOOTSTRAPPED: "1" },
      stdout: "inherit", stderr: "inherit",
    });
    process.exit(rerun.exitCode ?? 0);
  }
}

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
