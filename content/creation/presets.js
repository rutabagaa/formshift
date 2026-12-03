// Character creation options (data-driven; docs/FORMATS.md "Creation presets"). ALL copy here is [placeholder]: Brandy is the content source.
//   FS.createOpt("sex", id, { label, line, base: "f" | "m" | "herm", flat?, def, shapes: { <shape id>: { label, line, ass, breasts?, len?, thick?, balls?, depth?, loose? } } })
//     A flavoured sex pick (TiTS style). `base` is the body the engine builds; `flat`: no chest. `shapes` batch the sexual sizes, chest and rear into a few presets;
//     `def` is the shape picked when none was (skipIntro, dev). Shape numbers: ass (also hips), breasts (cups), len (cock inches), thick (girth multiplier), balls (size multiplier),
//     depth / loose (pussy). Presence of len = a cock, of depth = a pussy, of breasts = a chest. Add a sex option or a shape = one entry; no code.
//   FS.createOpt("background", id, { label, line, stats: {stat: n}, coin, flag }): an origin story (stat lean, a little coin, a flag a scene can read).
//   FS.createOpt("prompt", step id, { text }): overrides the step prompt (US.create.prompt has the old ones).
FS.createOpt("prompt", "sex", { text: "[placeholder] Select your sex. What are you packing?" });
FS.createOpt("prompt", "shape", { text: "[placeholder] Select your shape." });
FS.createOpt("prompt", "background", { text: "[placeholder] Select your origin: how you came to be on the Pencreak docks." });

FS.createOpt("sex", "f", { label: "Woman", line: "[placeholder] A pussy and a chest.", base: "f", def: "curvy", shapes: {
  slight: { label: "Slight", line: "[placeholder] Small chest, narrow hips, tight.", ass: 3, breasts: 1, depth: 4, loose: 1 },
  curvy:  { label: "Curvy", line: "[placeholder] Middling in every direction.", ass: 5, breasts: 3, depth: 6, loose: 2 },
  full:   { label: "Full", line: "[placeholder] Big chest, wide hips, roomy.", ass: 7, breasts: 6, depth: 8, loose: 3 } } });
FS.createOpt("sex", "m", { label: "Man", line: "[placeholder] A cock, balls and a flat chest.", base: "m", def: "average", shapes: {
  slim:    { label: "Slim", line: "[placeholder] Small and neat, narrow hips.", ass: 3, len: 3.5, thick: 0.85, balls: 0.7 },
  average: { label: "Average", line: "[placeholder] Nothing to apologise for.", ass: 5, len: 6, thick: 1, balls: 1 },
  hung:    { label: "Hung", line: "[placeholder] Long, thick, and heavy.", ass: 5, len: 8, thick: 1.15, balls: 1.4 } } });
FS.createOpt("sex", "cuntboy", { label: "Cuntboy", line: "[placeholder] A pussy and a flat chest.", base: "f", flat: true, def: "average", shapes: {
  slim:    { label: "Slim", line: "[placeholder] Narrow, tight.", ass: 3, depth: 4, loose: 1 },
  average: { label: "Average", line: "[placeholder] Middling.", ass: 5, depth: 6, loose: 2 },
  full:    { label: "Full", line: "[placeholder] Wide hips, roomy.", ass: 7, depth: 8, loose: 3 } } });
FS.createOpt("sex", "herm", { label: "Herm", line: "[placeholder] The full set: a cock, a pussy, and a chest.", base: "herm", def: "average", shapes: {
  slight:  { label: "Slight", line: "[placeholder] Small all round.", ass: 3, breasts: 1, len: 3.5, thick: 0.85, balls: 0.7, depth: 4, loose: 1 },
  average: { label: "Average", line: "[placeholder] Middling all round.", ass: 5, breasts: 3, len: 6, thick: 1, balls: 1, depth: 6, loose: 2 },
  full:    { label: "Full", line: "[placeholder] Generous all round.", ass: 7, breasts: 6, len: 8, thick: 1.15, balls: 1.4, depth: 8, loose: 3 } } });

FS.createOpt("background", "hauler", { label: "Hauler", line: "You worked as a hauler.", stats: { luck: 5 }, coin: 0, flag: "bg_fisher" });  
FS.createOpt("background", "fisher", { label: "Fisher", line: "You worked as a fisher.", stats: { luck: 5 }, coin: 0, flag: "bg_fisher" });
FS.createOpt("background", "slacker", { label: "Slacker", line: "You always worked as little as you could get away with.", stats: {}, coin: 0, flag: "bg_slacker" });
