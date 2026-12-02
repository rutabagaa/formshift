// Foe body variants (docs/BODY_SYSTEM.md): an enemy's body spec or one of its `variants` entries points here with variant: "<id>".
// The imp is a demon variant; its two builds override legs, wings and the cock / balls. Numbers carried over from the old per-variant numbers.
FS.variant("imp", { base: "demon", label: "Imp", parts: { head: "imp", horns: "imp_horns", covering: "imp_skin", arms: "imp", tail: "imp" } });
FS.variant("imp_hooved", { base: "imp", parts: { lowerBody: "imp_goat", wings: "none" }, organs: { cock: { len: 3 }, balls: { size: 3.6 } } });
FS.variant("imp_smooth", { base: "imp", parts: { lowerBody: "imp_clawed", wings: "imp" }, organs: { cock: { len: 2 }, balls: { size: 0.45 } } });
// The pig pirate himself: the pig form with his own chode (organ type pigpirate) and big balls.
FS.variant("pig_grunt", { base: "pig", organs: { cock: { type: "pigpirate", len: 4, girth: 2 }, balls: { size: 2.6 } } });
