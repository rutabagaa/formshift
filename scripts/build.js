#!/usr/bin/env node
// Builds formshift_prototype.html from src/ + content/**. Usage: node scripts/build.js [--no-lint] [--quiet]
// Order is fixed and stable: head, registry, constants, content (dirs in CONTENT_ORDER, files sorted by name), engine, ui, tail.
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, ".."), rd = p => fs.readFileSync(path.join(root, p), "utf8");
const CONTENT_ORDER = ["parts", "cards", "curses", "items", "kinks", "bad_ends", "scenes", "enemies", "islands", "events", "sea_events", "ship.js"];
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
const content = listContent();
const wrap = f => `CUR_FILE = ${JSON.stringify(f.rel)};\n${f.text}`;
const dataBundle = [rd("src/registry.js"), rd("src/constants.js"), ...content.map(wrap)].join("\n");   // everything the lint needs (no DOM, no engine)
if (!args.includes("--no-lint")) {
  const { lintBundle } = require("./lint_content.js");
  const errors = lintBundle(dataBundle);
  if (errors.length) { console.error("\ncontent lint: " + errors.length + " problem(s)\n  " + errors.join("\n  ") + "\n"); process.exit(1); }
}
const html = [rd("src/head.html"), rd("src/registry.js"), rd("src/constants.js"), ...content.map(wrap), rd("src/engine1.js"), rd("src/engine2.js"), rd("src/ui.js"), rd("src/dev.js"), rd("src/tail.html")].join("");
fs.writeFileSync(path.join(root, "formshift_prototype.html"), html);
if (!quiet) console.log(`built ${html.split("\n").length} lines from ${content.length} content files`);
