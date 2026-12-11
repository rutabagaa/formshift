#!/usr/bin/env node
// Builds formshift_prototype.html from src/ + content/**. Usage: node scripts/build.js [--no-lint] [--quiet]
// Order is fixed and stable: head, registry, constants, content (dirs in CONTENT_ORDER, files sorted by name), engine (ENGINE_FILES), ui, tail.
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, ".."), rd = p => fs.readFileSync(path.join(root, p), "utf8");
const CONTENT_ORDER = ["tags", "lore", "parts", "variants", "goals", "cards", "templates", "games", "rumours", "curses", "items", "kinks", "creation", "bad_ends", "scenes", "npcs", "dialogue", "enemies", "bounties", "islands", "areas", "zones", "events", "sea_events", "ship.js"];
// engine files in load order (all one script: declarations only, plus the init call at the end of world.js)
const ENGINE_FILES = ["state.js", "anatomy.js", "body.js", "goals.js", "player.js", "wear.js", "npc.js", "prose.js", "create.js", "swap.js", "bounty.js", "combat.js", "deck.js", "tfrandom.js", "trade.js", "scenes.js", "dialogue.js", "world.js", "places.js"];
const args = process.argv.slice(2), quiet = args.includes("--quiet");

function listContent() {   // [{rel, text}] in stable order; sub-folders (events/<island>/) are sorted by name too
  const files = [];
  const walk = rel => {
    const abs = path.join(root, "content", rel); const st = fs.statSync(abs);
    if (st.isDirectory()) fs.readdirSync(abs).sort().forEach(n => { if (!n.startsWith(".")) walk(path.join(rel, n)); });
    else if (rel.endsWith(".js")) files.push(rel);
  };
  CONTENT_ORDER.forEach(e => { if (fs.existsSync(path.join(root, "content", e))) walk(e); });
  const known = new Set(CONTENT_ORDER);   // anything else in content/ would be silently ignored: refuse instead
  fs.readdirSync(path.join(root, "content")).forEach(n => { if (!known.has(n) && !/^(README\.md|\.)/.test(n)) throw new Error(`content/${n} is not a known content folder (known: ${CONTENT_ORDER.join(", ")}). Add it to CONTENT_ORDER in scripts/build.js.`); });
  return files.map(rel => ({ rel: "content/" + rel.split(path.sep).join("/"), text: rd("content/" + rel) }));
}
const wrap = f => `CUR_FILE = ${JSON.stringify(f.rel)};\n${f.text}`;
function collect() {   // everything the lint and the build need; the lint gets one entry per file so errors can name it
  const content = listContent(); content.push({ rel: "(finish)", text: "FS.finish();\n" });   // resolves zone aliases / links after every content file (registry.js FS.finish)
  const lintParts = [{ file: "src/registry.js", text: rd("src/registry.js") }, { file: "src/constants.js", text: rd("src/constants.js") }, ...content.map(f => ({ file: f.rel, text: wrap(f) }))];
  return { content, lintParts };
}
module.exports = { collect };

if (require.main === module) {
  const { content, lintParts } = collect();
  if (!args.includes("--no-lint")) {
    const errors = require("./lint_content.js").lintParts(lintParts);
    if (errors.warnings && errors.warnings.length && !quiet) console.warn("content lint: " + errors.warnings.length + " warning(s)\n  " + errors.warnings.join("\n  "));
    if (errors.length) { console.error("\ncontent lint: " + errors.length + " problem(s)\n  " + errors.join("\n  ") + "\n"); process.exit(1); }
  }
  const font = (fam, file) => `@font-face { font-family: "${fam}"; src: url(data:font/woff2;base64,${fs.readFileSync(path.join(root, "assets/fonts", file)).toString("base64")}) format("woff2"); font-display: swap; }\n`;
  const fonts = "/* Embedded fonts (Latin subsets, woff2), SIL Open Font License 1.1: see assets/fonts/OFL-*.txt.\n   DotGothic16: Copyright 2020 The DotGothic16 Project Authors. VT323: Copyright 2011 The VT323 Project Authors. Jacquard 24: Copyright 2023 The Soft Type Project Authors. */\n" +
    font("FS Dot", "DotGothic16-latin.woff2") + font("FS Term", "VT323-latin.woff2") + font("FS Black", "Jacquard24-latin.woff2");
  const head = rd("src/head.html").replace("/*@FONTS*/\n", fonts).replace("/*@THEME*/\n", rd("src/theme.css")).replace("/*@LAYOUT*/\n", rd("src/layout.css")).replace("/*@PC98*/\n", rd("src/theme_pc98.css") + rd("src/layout_pc98.css"));   // CSS: fonts, classic theme and layout, then the PC-98 theme and layout (scoped to html.theme-pc98)   // CSS: theme (colours, fonts, radii) then layout
  const html = [head, rd("src/registry.js"), rd("src/constants.js"), ...content.map(wrap), ...ENGINE_FILES.map(f => rd("src/" + f)), rd("src/strings.js"), rd("src/ui.js"), rd("src/ui_pc98.js"), rd("src/menu.js"), rd("src/dev.js"), rd("src/boot.js"), rd("src/tail.html")].join("");
  fs.writeFileSync(path.join(root, "formshift_prototype.html"), html);
  if (!quiet) console.log(`built ${html.split("\n").length} lines from ${content.length} content files`);
}
