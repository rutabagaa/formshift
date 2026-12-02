// PART FLAGS: the small shared set (13) and each flag's ONE global word pool. Writer fills this file once; every part that lists the flag draws from it.
// adj: adjectives [covering:adj] / [face:adj] / [hand:adj] ... may draw (added to the part's colour, size word and any species `words.adj`).
// nouns: alternative nouns [covering:word] / [face:word] may draw, keyed by slot (only covering and head use them).
// Rule: NO new flag (and no new feature noun) without a line that needs it. Prefer another word in an existing pool.
// All 13 pools are filled (relieve pass). Add words here, not new flags.
// Note: 'cloven' is not in the global hoofed pool (horses are not cloven); put it on bull/stag/pig part words if a line needs it.
// Which parts have which flag: `flags: [...]` on a part, or content/parts/_flags.js. Docs: docs/BODY_SYSTEM.md "Part words".
FS.flag("furred",     { adj: ["soft", "thick", "coarse", "dense", "warm", "sleek", "shaggy", "downy"], nouns: { covering: ["fur", "pelt", "coat"] } });
FS.flag("scaled",     { adj: ["glossy", "tough", "overlapping", "slick", "cool", "gleaming"],            nouns: { covering: ["scales", "hide"] } });
FS.flag("feathered",  { adj: ["glossy", "ruffled", "sleek", "soft", "dark", "downy"],                nouns: { covering: ["feathers", "plumage"] } });
FS.flag("smooth",     { adj: ["smooth", "bare", "supple", "soft", "warm", "unmarked"],             nouns: { covering: ["skin"] } });
FS.flag("muzzled",    { adj: ["broad", "wet", "blunt", "long", "whiskered", "sensitive"],         nouns: { head: ["muzzle", "snout"] } });
FS.flag("beaked",     { adj: ["hooked", "sharp", "glossy", "curved", "dark"],                     nouns: { head: ["beak"] } });
FS.flag("fluffy",     { adj: ["fluffy", "plush", "bushy", "puffed", "soft"] });
FS.flag("long",       { adj: ["long", "lithe", "trailing", "sinuous"] });
FS.flag("padded",     { adj: ["padded", "broad", "soft-soled", "warm", "tender"] });
FS.flag("prehensile", { adj: ["supple", "grasping", "curling", "nimble"] });
FS.flag("pawed",      { adj: ["broad", "padded", "soft", "deft", "sure", "warm"] });
FS.flag("hoofed",     { adj: ["heavy", "hard", "solid", "sure", "smooth"] });
FS.flag("taloned",    { adj: ["curved", "sharp", "hooked", "keen", "scaly"] });
