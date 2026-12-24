// Tam's rare-item ship story (content/dialogue/otter_deckhand.js): retrieving the Runed Brass Sextant
// from a half-sunk Crown survey barge in the Tsuzumi Swamp (different island from Tam in Port Perryn).
// Multi-angle self-contained salvage instance. Placeholder prose for the Writer.
FS.event("t_tam_sextant", { r: "local", at: "tsuzumi", area: "swamp", w: 4, cooldown: 4, h: 1,
  cond: { flag: "tam_relic_quest", notFlag: "tam_relic_got" },
  title: "[placeholder] Sunken Survey Barge",
  blurb: "[placeholder] A half-sunk brass barge in the reeds.",
  text: `[placeholder: off the boardwalk, the canted hull of an old Crown survey barge sits half-swallowed by black mud. Just inside the busted chart-locker glints the brass case Tam described - a runed sextant - while a lean swamp scavenger crouches on a root nearby, eyeing the same locker.]`,
  choices: [
    { text: "[placeholder] Wade in and pry the brass locker open by force", check: { stat: "might", dc: 55 },
      pass: { text: "[placeholder: the rusted hasp groans and snaps. You haul the Runed Brass Sextant free before the mud can claim your boots.]", fx: [{ k: "item", id: "tam_runed_sextant" }, { k: "flag", f: "tam_relic_got" }] },
      fail: { text: "[placeholder: the iron shears back and slices your palm before you wrench the case loose - bruised and muddy, you still come away with the Runed Brass Sextant.]", fx: [{ k: "hp", n: -10 }, { k: "item", id: "tam_runed_sextant" }, { k: "flag", f: "tam_relic_got" }] } },
    { text: "[placeholder] Disarm the old ward-clasp and pick the lock cleanly", check: { stat: "wit", dc: 55 },
      pass: { text: "[placeholder: you trace the salt-crusted rune and pop the latch without a spark, lifting out the Runed Brass Sextant and a small pouch of old survey silver beside it.]", fx: [{ k: "item", id: "tam_runed_sextant" }, { k: "coin", n: 15 }, { k: "flag", f: "tam_relic_got" }] },
      fail: { text: "[placeholder: the ward spits a hot blue jolt up your wrist, forcing you to yank back before you can open it. The locker stays wedged for now.]", fx: [{ k: "hp", n: -8 }, { k: "lust", n: 8 }] } },
    { text: "[placeholder] Deal with the swamp scavenger watching the wreck", check: { stat: "charm", dc: 50 },
      pass: { text: "[placeholder: you talk them into splitting the salvage - they take the loose brass fittings and help you haul out the Runed Brass Sextant untouched.]", fx: [{ k: "item", id: "tam_runed_sextant" }, { k: "flag", f: "tam_relic_got" }] },
      fail: { text: "[placeholder: they scoff and step down off the root with a knife out - looks like you'll have to fight for it or back off.]", fx: [{ k: "combat", enemy: "kitsune_rogue" }] } },
    { text: "[placeholder] Pay the scavenger 20 coin to fish the case out for you", cond: { coinGte: 20 }, ifUnmet: "hide",
      fx: [{ k: "coin", n: -20 }, { k: "item", id: "tam_runed_sextant" }, { k: "flag", f: "tam_relic_got" }],
      text: "[placeholder: they pocket your coin, slip into the reeds like an eel, and toss the muddy brass case onto the boardwalk at your feet.]" },
    { text: "Leave the wreck for now" }
  ] });
