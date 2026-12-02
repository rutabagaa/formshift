// The pig pirate's equipment, for the Gloryhole's cursed outcome (see content/events/perryn/p_gloryhole.js). Only worn through the hex: genitals are pinned until the hex is dispelled.
// It carries its own shape (a very thick chode) instead of a species one: shape = { girth, ball, flare, flareName } as ratios of cock length (new cocks of this type).
FS.organ("cock", "pigpirate", { color: "sweaty pink", name: "pig pirate's chode", noun: "cock", species: "pig", tags: ["cock", "male", "pig"],
  shape: { girth: 0.5, ball: 0.3, flare: 1, flareName: "" },
  desc: `Between your legs hangs a pierced, circumcised chode, [cockcolor], [cockadj] and [girthadj], with a steel ring through the tip.[if balls] Your [ballcount] [ballsadj] balls, the size of [ballobj], hang sweaty under it, and stay sweaty however often you wash.[/if]`,
  tf: `Your genitals are gone, and a thick, pierced chode with a steel ring through the tip hangs in their place[if balls], over [ballcount] sweaty balls[/if].` });
