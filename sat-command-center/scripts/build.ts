import { mkdir, copyFile } from "node:fs/promises";

await mkdir("public/assets", { recursive: true });
// client.ts uses erasable TypeScript syntax, so the browser entry stays dependency-free.
await copyFile("src/client.ts", "public/assets/app.js");
await copyFile("src/styles.css", "public/assets/styles.css");
console.log("Built public/assets/app.js and styles.css (no third-party dependencies). ");
