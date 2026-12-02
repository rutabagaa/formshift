// TF goal "lion": parts, organ types and colours of the lion form, in TF_PRIORITY order (src/goals.js). Dimorphic (head: mane by masc presentation, via form.dimorph); no gender push, so the mane can sit on a feminine body (presentation fights the body).
// Add `gender: "male" | "female" | {...}` or `steps: [...]` here to push the path somewhere specific (docs/BODY_SYSTEM.md "Goals", "Gender targets").
FS.goal("lion", { template: "lion" });
