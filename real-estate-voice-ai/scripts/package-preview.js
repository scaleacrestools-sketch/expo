/* Builds netlify-preview.zip (static site at root) and source-code.zip (no node_modules/out). */
const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const out = path.join(root, "out");
if (!fs.existsSync(path.join(out, "index.html"))) { console.error("Run `npm run build` first."); process.exit(1); }
const dist = process.env.DIST_DIR || path.join(root, "preview", "deliverables");
fs.mkdirSync(dist, { recursive: true });
const zipSite = path.join(dist, "netlify-preview.zip");
const zipSrc = path.join(dist, "source-code.zip");
for (const z of [zipSite, zipSrc]) if (fs.existsSync(z)) fs.unlinkSync(z);
execSync(`cd "${out}" && zip -qr "${zipSite}" . -x "*.DS_Store"`, { stdio: "inherit" });
execSync(`cd "${root}" && zip -qr "${zipSrc}" . -x "node_modules/*" "out/*" ".next/*" "preview/*" "test-results/*" "playwright-report/*" "*.zip" "public/assets/videos/*.mp4" "public/assets/videos/*.webm"`, { stdio: "inherit" });
for (const z of [zipSite, zipSrc]) console.log(z, (fs.statSync(z).size / 1024 / 1024).toFixed(1) + " MB");
