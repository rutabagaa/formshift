#!/usr/bin/env node
// Heuristic scan of scene/event prose for hardcoded player-body words that
// sit outside a [tag] or an [if ...]...[/if] block.
// Does not fail the build. Usage: node scripts/lint_body.js
//
// Escape: `// lint-ok` at the end of a source line suppresses every hit on
// that line; `// lint-ok: cock, green` suppresses only those words.
const fs = require("fs"), path = require("path");

const ROOT = path.join(__dirname, "..");
const SCAN = ["content/scenes", "content/events", "content/sea_events", "content/bad_ends"];

// Anatomy / features that may be absent or that vary by form. Matched as words.
const WORDS = [
  "cock", "cocks", "pussy", "cunt", "clit", "clitoris",
  "tits", "tit", "breasts", "breast", "boobs", "boob", "nipples", "nipple",
  "balls", "ballsack", "scrotum",
  "tail", "tails",
  "paw", "paws",
  "hoof", "hooves", "hooved",
  "claw", "claws", "clawed",
  "fur", "furred", "furry", "pelt",
  "scale", "scales", "scaled", "scaly",
  "feather", "feathers", "feathered", "plumage",
  "muzzle", "snout", "beak", "beaks",
  "talon", "talons",
  "horn", "horns", "antler", "antlers",
  "wing", "wings", "winged",
  "earrings", "tusk", "tusks"
];
const WORD_RE = new RegExp("\\b(" + WORDS.join("|") + ")\\b", "gi");

// Species (and common labels) only flag in a player-body collocation.
const SPECIES = [
  "goblin", "fennec", "gnoll", "otter", "otters",
  "rat", "rats", "pig", "pigs", "stag", "stags", "doe",
  "bull", "minotaur", "cowgirl", "cow-girl",
  "corvid", "demon", "imp",
  "orc", "elf", "canine", "vulpine", "porcine", "equine", "bovine",
  "kobold", "dragon", "reptile"
];
const SPECIES_RE = new RegExp("\\b(" + SPECIES.join("|") + ")\\b", "gi");

// Colour words only flag next to a body noun, and only in player context.
const COLOR_RE = /\b(green|pink|grey|gray|brown|tawny|ember|crimson)\b(?=\s*[- ]?(skin|fur|hide|flesh|hands?|paws?|arms?|legs?|body|bodies|tits?|breasts?|cock|pussy|scales?|feathers?))/gi;

// Size + feet/paws/hands: "small feet", "tiny paws".
const FEET_RE = /\b(small|tiny|little|big|large|huge)\s+(feet|foot|paws?|hands?)\b/gi;

const PLAYER_LEFT = /\b(your|you(?:'|’)re|yours)\b/i;
const PLAYER_COLLOC = /\b(?:your|you(?:'|’)re)\s+(?:a\s+|an\s+)?$|\b(?:as\s+a|into\s+a|in\s+a)\s+$/i;
const SPECIES_BODY = /\s+(?:body|bodies|form|flesh|skin|fur|hide|paws?|hands?|feet|cock|pussy|tits?|breasts?|ears?|tail|horns?)\b/i;

function walk(rel) {
  const abs = path.join(ROOT, rel);
  if (!fs.existsSync(abs)) return [];
  const st = fs.statSync(abs);
  if (st.isDirectory()) {
    return fs.readdirSync(abs).sort().flatMap(n => n.startsWith(".") ? [] : walk(path.join(rel, n)));
  }
  return rel.endsWith(".js") ? [rel] : [];
}

function extractStrings(src) {
  const out = [];
  let i = 0, line = 1;
  const startOf = i0 => {
    let l = 1;
    for (let k = 0; k < i0; k++) if (src[k] === "\n") l++;
    return l;
  };
  while (i < src.length) {
    const c = src[i];
    if (c === "/" && src[i + 1] === "/") {
      while (i < src.length && src[i] !== "\n") i++;
      continue;
    }
    if (c === "/" && src[i + 1] === "*") {
      i += 2;
      while (i < src.length && !(src[i] === "*" && src[i + 1] === "/")) i++;
      i = Math.min(src.length, i + 2);
      continue;
    }
    if (c === "'" || c === '"') {
      const q = c, from = i, sl = startOf(i);
      i++;
      let s = "";
      while (i < src.length && src[i] !== q) {
        if (src[i] === "\\") { s += src[i] + (src[i + 1] || ""); i += 2; continue; }
        s += src[i++];
      }
      if (i < src.length) i++;
      out.push({ text: s, line: sl, end: i, quote: q });
      continue;
    }
    if (c === "`") {
      const from = i, sl = startOf(i);
      i++;
      let s = "";
      while (i < src.length && src[i] !== "`") {
        if (src[i] === "\\") { s += src[i] + (src[i + 1] || ""); i += 2; continue; }
        if (src[i] === "$" && src[i + 1] === "{") {
          s += "  ";
          i += 2;
          let depth = 1;
          while (i < src.length && depth) {
            if (src[i] === "{") depth++;
            else if (src[i] === "}") depth--;
            s += src[i] === "\n" ? "\n" : " ";
            i++;
          }
          continue;
        }
        s += src[i++];
      }
      if (i < src.length) i++;
      out.push({ text: s, line: sl, end: i, quote: "`" });
      continue;
    }
    i++;
  }
  return out;
}

function lineCommentAt(src, end) {
  // Comment on the same physical line as the end of this string (or the next
  // non-space on that line).
  let i = end;
  while (i < src.length && src[i] !== "\n" && /\s/.test(src[i])) i++;
  if (src.startsWith("//", i)) {
    const c = src.slice(i, src.indexOf("\n", i) === -1 ? src.length : src.indexOf("\n", i));
    const m = /lint-ok(?:\s*:\s*([^\n]+))?/.exec(c);
    if (!m) return null;
    if (!m[1]) return true;
    return new Set(m[1].split(/[,\s]+/).map(w => w.toLowerCase()).filter(Boolean));
  }
  return null;
}

function maskProtected(s) {
  const chars = s.split("");
  const mask = (a, b) => { for (let i = a; i < b && i < chars.length; i++) if (chars[i] !== "\n") chars[i] = " "; };
  const stack = [];
  const re = /\[if\s+!?[^\s\]]+\]|\[\/if\]/g;
  let m;
  while ((m = re.exec(s))) {
    if (m[0].startsWith("[if")) stack.push(m.index);
    else if (stack.length) {
      const start = stack.pop();
      if (stack.length === 0) mask(start, m.index + m[0].length);
    }
  }
  const reTag = /\[[^\]]+\]/g;
  while ((m = reTag.exec(s))) mask(m.index, m.index + m[0].length);
  return chars.join("");
}

function lineOf(str, startLine, index) {
  let l = startLine;
  for (let i = 0; i < index && i < str.length; i++) if (str[i] === "\n") l++;
  return l;
}

function left(s, i, n) { return s.slice(Math.max(0, i - n), i); }
function around(s, i, n) { return s.slice(Math.max(0, i - n), Math.min(s.length, i + n)); }

function isNpcOwned(orig, i) {
  const L = left(orig, i, 60);
  // A generic "mare's pussy" after "you have" is the player's; a name or pronoun 's is not.
  if (/\b(?:his|her|their|its)\s+$/i.test(L)) return true;
  if (/\w+(?:'s|’s)\s+$/i.test(L) && !/\byou\b/i.test(L)) return true;
  return false;
}

// The word itself must be in a player noun-phrase, not merely near a "you" in the same sentence.
function hasPlayerCue(orig, i) {
  const L = left(orig, i, 80);
  if (/\b(?:his|her|their|its)\s+$/i.test(L)) return false;
  if (/your(?:(?:\s|,|and)+[\w'-]+){0,6}\s+$/i.test(L)) return true;
  if (/\byou(?:\s+are|\s+'re|['’]re)?\s+(?:have|had|has|grow|grew|sprout|sprouted|gain|gained|sport|feel|plant|shove|tuck|stretch|spread|flex)\b(?:\s+[\w'-]+){0,8}\s+$/i.test(L)) return true;
  return false;
}

function skipAnatomyResidue(masked, i, word) {
  // "[cup] cup tits" / "[cup]-cup chest" leave the word "cup" beside breasts.
  const L = left(masked, i, 16).toLowerCase();
  if (/^(tits?|breasts?|boobs?|chest)$/.test(word) && /cup[\s-]*$/.test(L)) return true;
  return false;
}

function allowedBy(ok, word) {
  if (ok === true) return true;
  if (ok instanceof Set) return ok.has(word.toLowerCase());
  return false;
}

function scanString(file, src, str) {
  const hits = [];
  const okLine = {}; // line -> lint-ok result, filled lazily
  const escapeFor = (line) => {
    if (okLine[line] === undefined) {
      // Find a // lint-ok on this source line anywhere in the file.
      const lines = src.split("\n");
      const text = lines[line - 1] || "";
      const m = /\/\/\s*lint-ok(?:\s*:\s*(.*))?/.exec(text);
      if (!m) okLine[line] = lineCommentAt(src, str.end);
      else if (!m[1]) okLine[line] = true;
      else okLine[line] = new Set(m[1].split(/[,\s]+/).map(w => w.toLowerCase()).filter(Boolean));
    }
    return okLine[line];
  };

  // Whole-string second person gate: skip pure NPC look/desc with no "you".
  if (!/\b(you|your|yours|yourself|you(?:'|’)re)\b/i.test(str.text)) return hits;

  const masked = maskProtected(str.text);
  const add = (index, word, kind) => {
    const line = lineOf(str.text, str.line, index);
    const w = word.toLowerCase();
    if (allowedBy(escapeFor(line), w)) return;
    if (isNpcOwned(str.text, index)) return;
    if (!hasPlayerCue(str.text, index)) return;
    if (skipAnatomyResidue(masked, index, w)) return;
    hits.push({ file, line, word: w, kind });
  };

  let m;
  WORD_RE.lastIndex = 0;
  while ((m = WORD_RE.exec(masked))) add(m.index, m[1], "word");

  SPECIES_RE.lastIndex = 0;
  while ((m = SPECIES_RE.exec(masked))) {
    const L = left(str.text, m.index, 40);
    const R = str.text.slice(m.index + m[0].length, m.index + m[0].length + 24);
    const playerSpecies = PLAYER_COLLOC.test(L) || (PLAYER_LEFT.test(L) && SPECIES_BODY.test(" " + m[0] + R)) ||
      SPECIES_BODY.test(R) && hasPlayerCue(str.text, m.index) ||
      /\b(?:body|form|flesh)\b/i.test(around(str.text, m.index, 24)) && hasPlayerCue(str.text, m.index);
    if (!playerSpecies) continue;
    // Species still need a "your/you have" cue, except "goblin body" after your, already in playerSpecies.
    if (!hasPlayerCue(str.text, m.index) && !PLAYER_COLLOC.test(left(str.text, m.index, 40))) continue;
    add(m.index, m[1], "species");
  }

  COLOR_RE.lastIndex = 0;
  while ((m = COLOR_RE.exec(masked))) add(m.index, m[1], "color");

  FEET_RE.lastIndex = 0;
  while ((m = FEET_RE.exec(masked))) {
    if (!hasPlayerCue(str.text, m.index)) continue;
    add(m.index, m[0].toLowerCase(), "feet");
  }

  return hits;
}

function main() {
  const files = SCAN.flatMap(walk);
  const hits = [];
  for (const rel of files) {
    const src = fs.readFileSync(path.join(ROOT, rel), "utf8");
    for (const str of extractStrings(src)) hits.push(...scanString(rel, src, str));
  }
  // De-dupe identical file:line:word
  const seen = new Set(), uniq = [];
  for (const h of hits) {
    const k = h.file + ":" + h.line + ":" + h.word;
    if (seen.has(k)) continue;
    seen.add(k);
    uniq.push(h);
  }
  uniq.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line || a.word.localeCompare(b.word));
  for (const h of uniq) console.log(h.file + ":" + h.line + ": " + h.word);

  const byFile = {};
  for (const h of uniq) byFile[h.file] = (byFile[h.file] || 0) + 1;
  const top = Object.entries(byFile).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  console.error("");
  console.error(uniq.length + " hit(s) in " + top.length + " file(s)");
  if (top.length) {
    console.error("Top files:");
    top.slice(0, 15).forEach(([f, n]) => console.error("  " + n + "  " + f));
  }
}

if (require.main === module) main();
module.exports = { maskProtected, extractStrings };
