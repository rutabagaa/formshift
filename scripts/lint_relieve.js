#!/usr/bin/env node
// Lists hardcoded body-part words in RELIEVE text: the per-species `relieve` blocks (content/parts/*.js) and the shared RELIEVE table (src/constants.js).
// Relief prose may name a part ONLY through a tag ([hand] [cock] [pussy] [tail] ...) or inside an [if ...]...[/if]. Does not fail the build (a report for Writer).
// Usage: node scripts/lint_relieve.js [--count]. Escape: `// lint-ok` at the end of a source line (or `// lint-ok: paw, cock` for those words only).
const fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, "..");
const WORDS = ["cock", "cocks", "pussy", "cunt", "clit", "tits", "breasts", "nipples", "balls", "paw", "paws", "hand", "hands", "finger", "fingers", "thumb", "palm", "claw", "claws",
  "hoof", "hooves", "foot", "feet", "toes", "muzzle", "snout", "beak", "fur", "scales", "feathers", "tail", "wings", "horns", "tusks", "mane"];
const RE = new RegExp("\\b(" + WORDS.join("|") + ")\\b", "gi");
const strip = t => t.replace(/\[if [^\]]*\][\s\S]*?\[\/if\]/g, " ").replace(/\[[^\]]*\]/g, " ");   // drop [if]..[/if] blocks, then any [tag] / [x] markers
function hits(file, lines, from, to) {
  const out = [];
  for (let i = from; i <= to && i < lines.length; i++) {
    const L = lines[i], ok = L.match(/\/\/\s*lint-ok(?::\s*(.*))?$/); if (ok && !ok[1]) continue; const skip = ok ? ok[1].split(",").map(x => x.trim().toLowerCase()) : [];
    const strs = (L.match(/(`[^`]*`|"(?:[^"\\]|\\.)*")/g) || []).filter(x => / /.test(x)); const text = strip(strs.join(" "));
    (text.match(RE) || []).forEach(w => { if (!skip.includes(w.toLowerCase())) out.push(`${file}:${i + 1}: ${w}`); });
  }
  return out;
}
const found = [];
const partsDir = path.join(ROOT, "content/parts");
fs.readdirSync(partsDir).filter(n => n.endsWith(".js")).sort().forEach(n => {
  const lines = fs.readFileSync(path.join(partsDir, n), "utf8").split("\n"); let i = lines.findIndex(l => /\brelieve:\s*\{/.test(l)); if (i < 0) return;
  let depth = 0, j = i; do { depth += (lines[j].match(/\{/g) || []).length - (lines[j].match(/\}/g) || []).length; j++; } while (depth > 0 && j < lines.length);
  found.push(...hits("content/parts/" + n, lines, i + 1, j - 1));
});
{ const lines = fs.readFileSync(path.join(ROOT, "src/constants.js"), "utf8").split("\n"), a = lines.findIndex(l => /^const RELIEVE = \{/.test(l)), b = lines.findIndex((l, k) => k > a && /^\};/.test(l));
  found.push(...hits("src/constants.js", lines, a + 1, b - 1)); }
if (process.argv.includes("--count")) console.log(found.length); else { console.log(found.join("\n")); console.log(`\n${found.length} hardcoded part word(s) in relief text`); }
