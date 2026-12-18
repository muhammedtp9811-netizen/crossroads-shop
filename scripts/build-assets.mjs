import { build } from "esbuild";
import { copyFile, mkdir, stat } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const assets = path.join(root, "assets");

await mkdir(assets, { recursive: true });

// Bootstrap 5 grid + utilities + components, served locally.
await copyFile(
  path.join(root, "node_modules", "bootstrap", "dist", "css", "bootstrap.min.css"),
  path.join(assets, "bootstrap.min.css")
);

// Tailwind v4 component utilities compiled to a tiny standalone stylesheet.
const tailwindBin = path.join(root, "node_modules", "@tailwindcss", "cli", "dist", "index.mjs");
execFileSync(
  process.execPath,
  [
    tailwindBin,
    "-i",
    path.join(root, "src", "tailwind.css"),
    "-o",
    path.join(assets, "tailwind.css"),
    "--minify",
  ],
  { cwd: root, stdio: "inherit" }
);

// React + MUI showcase island, bundled once and served as a static asset.
await build({
  entryPoints: [path.join(root, "src", "mui-island.jsx")],
  bundle: true,
  minify: true,
  format: "iife",
  target: ["es2020"],
  define: { "process.env.NODE_ENV": '"production"' },
  legalComments: "none",
  outfile: path.join(assets, "mui-island.js"),
});

for (const file of ["bootstrap.min.css", "tailwind.css", "mui-island.js"]) {
  const info = await stat(path.join(assets, file));
  console.log(`${file}: ${(info.size / 1024).toFixed(1)} KB`);
}
