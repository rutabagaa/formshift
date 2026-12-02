// A placeholder random-bounty pool (docs/WORLD.md "Bounties"). The board rolls `open` contracts from this every `refresh` days; accepting one freezes the rolled values.
// Writer fills poster / hint / found / accept / here / title and the name pool. Tokens in those strings are filled at roll and then frozen: {name} {title} {reward} {issuer} {place}.
FS.bountyPool("crown_notices", {
  open: 2, refresh: 5,
  targets: [
    "goblin_m", "goblin_f", "orc", "imp", "otter", "fennec",
    { species: "goblin", enemy: "goblin_m", names: ["[placeholder name] Nix", "[placeholder name] Skee", "[placeholder name] Brin"] }
  ],
  rewards: { min: 25, max: 80 },
  issuers: ["crown"],
  leadZones: [{ tier: "inner" }],
  leads: { min: 1, max: 2 },
  title: ["[placeholder] {name}, wanted", "[placeholder] A notice on {name}"],
  poster: ["[placeholder poster: WANTED by {issuer}: {name}. Reward {reward} coin. Last seen around {place}.]"],
  hint: ["[placeholder: ask around {place}.]", "[placeholder: someone saw them near {place}.]"],
  found: ["[placeholder: the trail picks up at {place}.]"],
  here: "[placeholder: they are here.]",
  accept: "[placeholder: you take the notice down and fold it into your pocket.]"
});
