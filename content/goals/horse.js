// TF goal "horse": horse parts and organ types (template), then an optional chance at a stallion crest (trait horse_mane, femMod -20).
// Same rule as the lion mane: grantable, not presentation-picked (docs/BODY_SYSTEM.md "Dimorphism is trait-driven").
FS.goal("horse", { template: "horse",
  steps: [
    { id: "mane", extra: true, chance: 0.4, fx: [{ k: "trait", id: "horse_mane" }] }
  ] });
