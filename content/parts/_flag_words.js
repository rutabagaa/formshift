// PART FLAGS: the small shared set (13) and each flag's ONE global word pool. Writer fills this file once; every part that lists the flag draws from it.
// adj: adjectives [covering:adj] / [face:adj] / [hand:adj] ... may draw (added to the part's colour, size word and any species `words.adj`).
// nouns: alternative nouns [covering:word] / [face:word] may draw, keyed by slot (only covering and head use them).
// Rule: NO new flag (and no new feature noun) without a line that needs it. Prefer another word in an existing pool. Placeholder words below.
// Which parts have which flag: `flags: [...]` on a part, or content/parts/_flags.js. Docs: docs/BODY_SYSTEM.md "Part words".
FS.flag("furred",     { adj: ["coarse", "thick", "soft", "dense"],            nouns: { covering: ["fur", "pelt"] } });
FS.flag("scaled",     { adj: ["glossy", "tough", "overlapping"],              nouns: { covering: ["scales", "hide"] } });
FS.flag("feathered",  { adj: ["glossy", "ruffled", "sleek"],                  nouns: { covering: ["feathers", "plumage"] } });
FS.flag("smooth",     { adj: ["smooth", "bare", "supple"],                    nouns: { covering: ["skin", "hide"] } });
FS.flag("muzzled",    { adj: ["broad", "wet", "blunt", "long"],               nouns: { head: ["muzzle", "snout"] } });
FS.flag("beaked",     { adj: ["hooked", "sharp", "glossy"],                   nouns: { head: ["beak"] } });
FS.flag("fluffy",     { adj: ["fluffy", "plush", "bushy"] });
FS.flag("long",       { adj: ["long", "lithe", "trailing"] });
FS.flag("padded",     { adj: ["padded", "broad", "soft-soled"] });
FS.flag("prehensile", { adj: ["supple", "grasping", "curling"] });
FS.flag("pawed",      { adj: ["broad", "blunt-clawed", "heavy"] });
FS.flag("hoofed",     { adj: ["heavy", "cloven", "stamping"] });
FS.flag("taloned",    { adj: ["scaly", "curved", "needle-sharp"] });
