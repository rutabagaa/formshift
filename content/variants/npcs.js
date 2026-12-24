// NPC bodies: every NPC's body is a named variant (base form + overrides), the same schema as the player (docs/BODY_SYSTEM.md).
// The NPC def points at it with body: { variant }. Hole stretch numbers below carry over the old fit sizes (nums) exactly.
FS.variant("clydesdale", { base: "horse", sex: "m", traits: ["horse_mane"], height: 240, size: "huge", build: "stocky", frame: { stretchA: 0.1, stretchM: 0 }, organs: { cock: { len: 11.25, girth: 2.12 } } });
FS.variant("crown_officer", { base: "lion", sex: "m", traits: ["lion_mane"], height: 195, size: "average", build: "muscular", frame: { stretchA: 0, stretchM: 0 }, organs: { cock: { len: 6, girth: 1.5 } } });
FS.variant("krayne", { base: "human", sex: "m", race: "heron", height: 200, size: "average", build: "lean", frame: { stretchA: -0.1, stretchM: -0.2 }, organs: { cock: { len: 5, girth: 1.2 } } }); // placeholder species: no form yet (brandy's call); human-shaped, race label only
FS.variant("lantern_fixer", { base: "goblin", sex: "f", height: 105, size: "tiny", build: "wiry", frame: { stretchV: 0, stretchA: 0.05, stretchM: 0 } });
FS.variant("marrow", { base: "seal", sex: "f", height: 185, size: "large", build: "chubby", frame: { stretchV: 0.4, stretchA: 0.04, stretchM: 0.08 } });
FS.variant("nuki", { base: "tanuki", sex: "m", size: "small", frame: { stretchA: -0.02, stretchM: 0 }, organs: { cock: { girth: 1.5 } } });
FS.variant("otter_deckhand", { base: "otter", sex: "m", height: 160, size: "small", build: "wiry", frame: { stretchA: -0.02, stretchM: 0 }, organs: { cock: { len: 6.25, girth: 1.5 } } });
FS.variant("perryn_local", { base: "human", sex: "m", height: 175, size: "average", build: "stocky", frame: { stretchA: 0, stretchM: 0 }, organs: { cock: { len: 6, girth: 1.5 } } });
FS.variant("retriever", { base: "dog", sex: "m", height: 180, size: "average", build: "muscular", frame: { stretchA: 0.2, stretchM: 0.3 }, organs: { cock: { len: 7, girth: 1.9 } } });
FS.variant("rughar", { base: "human", sex: "m", origin: "orc", height: 230, size: "huge", build: "muscular", frame: { stretchA: 0.23, stretchM: 0.12 }, organs: { cock: { len: 8.75, girth: 2.25 } } });
FS.variant("tanuki_porter", { base: "tanuki", sex: "m", size: "small", frame: { stretchA: -0.02, stretchM: 0 }, organs: { cock: { girth: 1.38 } } });
FS.variant("trixie", { base: "goblin", build: "soft", sex: "f", height: 124, size: "tiny", frame: { ass: 9, hips: 9, stretchV: 0, stretchA: 0.05, stretchM: 0 }, organs: { breasts: 5 }, pro: "she", libido: 95, traits: ["goblin_breeder"], bodyStats: { might: -10, grace: 15, will: -15, charm: 15, luck: 10 } });
FS.variant("alyssa", { base: "fennec", build: "soft", sex: "f", height: 94, size: "tiny", frame: { ass: 7, hips: 7, stretchV: 0.68, stretchA: 0.24, stretchM: 0.18 }, organs: { breasts: 4, pussy: { type: "fennec_vulpine" } }, pro: "she", libido: 70, traits: ["vixen_heat", "small_paws", "gold_ring"], bodyStats: { wit: 20, charm: 15, might: -20, will: -10 } });
FS.variant("mudge", { base: "gnoll", build: "obese", sex: "m", height: 190, size: "large", frame: { ass: 10, stretchA: 0.36, stretchM: 0.24 }, organs: { cock: { girth: 1.68 } }, pro: "he", libido: 75, traits: ["stank", "pithair", "butthair", "slob"], bodyStats: { might: 25, will: 10, wit: -20, grace: -10, charm: -15 } });
FS.variant("ren", { base: "human", sex: "f", race: "kitsune", height: 170, size: "average", build: "lean" }); // placeholder (faction stub)
FS.variant("nokot", { base: "human", sex: "m", race: "ogre", height: 240, size: "huge", build: "stocky" }); // placeholder (faction stub)
FS.variant("seal_man", { base: "seal", sex: "m", height: 165, size: "large", build: "fat", frame: { belly: 7, stretchA: 0.1, stretchM: 0 }, organs: { cock: { len: 8.5, girth: 2 } } }); // [proposal] Selki, beach seal-man

// En, Merrin, Rhess (swap drafts, approved)
FS.variant("en", { base: "fox", sex: "f", parts: { tail: "kitsune_tails" }, height: 165, size: "average", build: "obese", frame: { stretchV: 0.2, stretchA: 0.05, stretchM: 0 } });
FS.variant("merrin", { base: "ram", sex: "m", height: 185, size: "large", build: "stocky", frame: { stretchA: 0.1, stretchM: 0 }, organs: { cock: { len: 9, girth: 2 } } });
FS.variant("rhess", { base: "corvid", sex: "f", height: 172, size: "average", build: "lean", frame: { stretchV: 0.1, stretchA: 0, stretchM: 0 } });
FS.variant("beppo", { base: "feral_monkey", sex: "m", height: 120, size: "small", build: "wiry" }); // [proposal] Beppo, feral monkey trickster (animal-bodied)
FS.variant("centauress_hunter", { base: "horse", plan: "taur", sex: "f", pro: "she", parts: { head: "human", arms: "human" }, height: 215, size: "large", build: "lean", frame: { stretchV: 0.1, stretchA: 0.05, stretchM: 0 } }); // Maren, shy centauress hunter (St. Angus)
