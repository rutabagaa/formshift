#!/usr/bin/env node
// Headless screenshot of the built game at a #dev hook.   Usage: node scripts/shot.js <hook> <out.png> [width] [height]
//   node scripts/shot.js fight:orc docs/screens/orc.png
//   node scripts/shot.js "island:perryn:underbridge&set:lust=60&kink:footpaws&fight:fennec" /tmp/kink.png 1280 900
//   node scripts/shot.js launcher docs/screens/launcher.png 1100 1500
// <hook> is whatever follows "#dev=" (see src/dev.js). Needs google-chrome or chromium on the PATH (or CHROME=/path/to/chrome). Run ./build.sh first.
const cp = require("child_process"), fs = require("fs"), path = require("path");
const [hook, out, w = "1280", h = "900"] = process.argv.slice(2);
if (!hook || !out) { console.error("usage: node scripts/shot.js <hook> <out.png> [width] [height]"); process.exit(2); }
const file = path.join(__dirname, "..", "formshift_prototype.html");
if (!fs.existsSync(file)) { console.error("formshift_prototype.html is missing: run ./build.sh first"); process.exit(2); }
const chrome = process.env.CHROME || ["google-chrome", "chromium", "chromium-browser", "chrome"].find(c => cp.spawnSync("which", [c]).status === 0);
if (!chrome) { console.error("no chrome/chromium found (set CHROME=/path/to/chrome)"); process.exit(2); }
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
const url = "file://" + file + "#dev=" + hook;
const r = cp.spawnSync(chrome, ["--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars", `--window-size=${w},${h}`, "--virtual-time-budget=4000", `--screenshot=${path.resolve(out)}`, url], { encoding: "utf8", timeout: 60000 });
if (r.status !== 0 || !fs.existsSync(out)) { console.error(r.stderr || "screenshot failed"); process.exit(1); }
console.log("wrote " + out + "  (" + url + ")");
