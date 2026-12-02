// TF goal "lion": lion parts and organ types (template), then an optional chance at a mane.
// The mane is a trait (lion_mane, femMod -45): granted here, or by an item / event { k: "trait", id: "lion_mane" }, never auto-picked from presentation.
// extra: it does not block "complete". chance is item-mode only; in pick mode the step sits after the part steps, so it is only among the first open ones once most parts are already lion.
FS.goal("lion", { template: "lion",
  steps: [
    { id: "mane", extra: true, chance: 0.4, fx: [{ k: "trait", id: "lion_mane" }] }
  ] });
