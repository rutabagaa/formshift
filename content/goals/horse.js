// TF goal "horse": parts, organ types and colours of the horse form, in TF_PRIORITY order (src/goals.js). Dimorphic (head: stallion by masc presentation, via form.dimorph); no gender push, so a mane / stallion head can sit on any body.
// Add `gender: "male" | "female" | {...}` or `steps: [...]` here to push the path somewhere specific (docs/BODY_SYSTEM.md "Goals", "Gender targets").
FS.goal("horse", { template: "horse" });
