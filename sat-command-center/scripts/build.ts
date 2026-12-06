import { mkdir, copyFile } from "node:fs/promises";

await mkdir("public/assets", { recursive: true });
// client.ts is intentionally written as TypeScript with erasable/no runtime-only syntax,
// so the bundled browser entry stays dependency-free and can also be served in Node smoke tests.
await copyFile("src/client.ts", "public/assets/app.js");
await copyFile("src/styles.css", "public/assets/styles.css");
console.log("Built public/assets/app.js and styles.css (no third-party dependencies). ");
