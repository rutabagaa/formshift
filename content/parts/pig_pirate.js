// The pig pirate's equipment, for the Gloryhole's cursed outcome (see content/events/perryn/p_gloryhole.js). Only worn through the hex: the slot is pinned until the hex is dispelled.
// It carries its own shape (a very thick chode) instead of a species one: PART.shape = { girth, ball, flare, flareName } as ratios of cock length.
FS.part("genitals", "pigpirate_m", { name: "pig pirate's chode", noun: "cock", species: "human", tags: ["cock", "male", "human"],
  shape: { girth: 0.5, ball: 0.3, flare: 1, flareName: "" },
  desc: `[placeholder: a pierced, circumcised, humanlike chode, [cocklen] inches long and [cockgirth] inches thick, with big sweaty [balls]-inch balls under it]`,
  tf: `[placeholder: your genitals are the pig pirate's now, pierced and all]` });
