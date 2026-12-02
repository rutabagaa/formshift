// Generic bodies for the TF-able species (docs/BODY_SYSTEM.md): a base for NPCs and foes of that species, one per sex. Dimorphic species carry their sexed head
// part here, because a variant is a fixed body (goals pick it by femininity instead, via the form's `dimorph`).
FS.variant("horse_stallion", { base: "horse", sex: "m", parts: { head: "horse_stallion" } });
FS.variant("horse_mare", { base: "horse", sex: "f" });
FS.variant("lion_male", { base: "lion", sex: "m", parts: { head: "lion_maned" } });
FS.variant("lion_female", { base: "lion", sex: "f" });
FS.variant("tanuki_male", { base: "tanuki", sex: "m" });
FS.variant("tanuki_female", { base: "tanuki", sex: "f" });
FS.variant("dog_male", { base: "dog", sex: "m" });
FS.variant("dog_female", { base: "dog", sex: "f" });
