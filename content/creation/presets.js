// Character creation options (data-driven; docs/FORMATS.md "Creation presets"). ALL copy here is [placeholder]: Brandy is the content source.
//   FS.createOpt("sex", id, { label, line, base: "f" | "m" | "herm", flat?, def, shapes: { <shape id>: { label, line, ass, breasts?, len?, thick?, balls?, depth?, loose? } } })
//     A flavoured sex pick (TiTS style). `base` is the body the engine builds; `flat`: no chest. `shapes` batch the sexual sizes, chest and rear into a few presets;
//     `def` is the shape picked when none was (skipIntro, dev). Shape numbers: ass (also hips), breasts (cups), len (cock inches), thick (girth multiplier), balls (size multiplier),
//     depth / loose (pussy). Presence of len = a cock, of depth = a pussy, of breasts = a chest. Add a sex option or a shape = one entry; no code.
//   FS.createOpt("background", id, { label, line, stats: {stat: n}, coin, flag }): an origin story (stat lean, a little coin, a flag a scene can read).
//   FS.createOpt("prompt", step id, { text }): overrides the step prompt (US.create.prompt has the old ones).
FS.createOpt("prompt", "sex", { text: "Select your sex." });
FS.createOpt("prompt", "shape", { text: "Select your shape. Each option sets your hips and the size of your other parts." });
FS.createOpt("prompt", "background", { text: "Select your work on the Pencreak docks, before the storm." });

FS.createOpt("sex", "f", { label: "Woman", line: "A pussy and breasts.", base: "f", def: "curvy", shapes: {
  slight: { label: "Slight", line: "A small chest, narrow hips, and a tight pussy.", ass: 3, breasts: 1, depth: 4, loose: 1 },
  curvy:  { label: "Curvy", line: "A medium chest, rounded hips, and an average pussy.", ass: 5, breasts: 3, depth: 6, loose: 2 },
  full:   { label: "Full", line: "A big chest, wide hips, and a roomy pussy.", ass: 7, breasts: 6, depth: 8, loose: 3 } } });
FS.createOpt("sex", "m", { label: "Man", line: "A cock, balls, and a flat chest.", base: "m", def: "average", shapes: {
  slim:    { label: "Slim", line: "A small cock and balls, and narrow hips.", ass: 3, len: 3.5, thick: 0.85, balls: 0.7 },
  average: { label: "Average", line: "An average cock and balls.", ass: 5, len: 6, thick: 1, balls: 1 },
  hung:    { label: "Hung", line: "A long, thick cock and heavy balls.", ass: 5, len: 8, thick: 1.15, balls: 1.4 } } });
FS.createOpt("sex", "cuntboy", { label: "Cuntboy", line: "A pussy and a flat chest.", base: "f", flat: true, def: "average", shapes: {
  slim:    { label: "Slim", line: "Narrow hips and a tight pussy.", ass: 3, depth: 4, loose: 1 },
  average: { label: "Average", line: "Rounded hips and an average pussy.", ass: 5, depth: 6, loose: 2 },
  full:    { label: "Full", line: "Wide hips and a roomy pussy.", ass: 7, depth: 8, loose: 3 } } });
FS.createOpt("sex", "herm", { label: "Herm", line: "A cock, balls, a pussy, and breasts.", base: "herm", def: "average", shapes: {
  slight:  { label: "Slight", line: "Small all over: chest, cock, balls, and a tight pussy.", ass: 3, breasts: 1, len: 3.5, thick: 0.85, balls: 0.7, depth: 4, loose: 1 },
  average: { label: "Average", line: "Average all over: chest, cock, balls, and pussy.", ass: 5, breasts: 3, len: 6, thick: 1, balls: 1, depth: 6, loose: 2 },
  full:    { label: "Full", line: "Generous all over: a big chest, a big cock, heavy balls, and a roomy pussy.", ass: 7, breasts: 6, len: 8, thick: 1.15, balls: 1.4, depth: 8, loose: 3 } } });

FS.createOpt("background", "hauler", { label: "Hauler", line: "You worked as a hauler.", stats: { luck: 5 }, coin: 0, flag: "bg_hauler" });  
FS.createOpt("background", "fisher", { label: "Fisher", line: "You worked as a fisher.", stats: { luck: 5 }, coin: 0, flag: "bg_fisher" });
FS.createOpt("background", "slacker", { label: "Slacker", line: "You always worked as little as you could get away with.", stats: {}, coin: 0, flag: "bg_slacker" });
