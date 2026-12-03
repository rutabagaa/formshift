// Random TF pools (docs/BODY_SYSTEM.md §19, engine src/tfrandom.js). fx { k: "randomTf", pool: "wild", count: 2 }.
// An entry is { w, fx: [..] } (hand-made), { w, gen: "parts" | "organs" | "grow" | "forms" } (built from the live tables; noTf parts / forms are skipped) or { w, pool } (another pool).
// Add a pool for a theme (a cursed spring, a sea witch's brew) by listing hand-made entries or mixing these.
FS.tfPool("wild", { entries: [{ w: 3, gen: "parts" }, { w: 3, gen: "organs" }, { w: 2, gen: "grow" }] });   // anything at all (the beach orgy mess)
FS.tfPool("parts", { entries: [{ w: 1, gen: "parts" }] });
FS.tfPool("organs", { entries: [{ w: 1, gen: "organs" }] });
FS.tfPool("grow", { entries: [{ w: 1, gen: "grow" }] });
FS.tfPool("plump", { entries: [{ w: 2, fx: [{ k: "grow", what: "hips", n: 1 }] }, { w: 2, fx: [{ k: "grow", what: "ass", n: 1 }] }, { w: 3, fx: [{ k: "grow", what: "weight", n: 1 }] }, { w: 1, fx: [{ k: "grow", what: "belly", n: 1 }] }] });
