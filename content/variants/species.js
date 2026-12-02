// Generic bodies for the TF-able species (docs/BODY_SYSTEM.md): a base for NPCs and foes of that species, one per sex.
// Dimorphic extras are traits on the body (lion_mane, horse_mane), not a second head: presentation never picks them.
FS.variant("horse_stallion", { base: "horse", sex: "m", traits: ["horse_mane"] });
FS.variant("horse_mare", { base: "horse", sex: "f" });
FS.variant("lion_male", { base: "lion", sex: "m", traits: ["lion_mane"] });
FS.variant("lion_female", { base: "lion", sex: "f" });
FS.variant("tanuki_male", { base: "tanuki", sex: "m" });
FS.variant("tanuki_female", { base: "tanuki", sex: "f" });
FS.variant("dog_male", { base: "dog", sex: "m" });
FS.variant("dog_female", { base: "dog", sex: "f" });
