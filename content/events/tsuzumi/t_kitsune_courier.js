// Tsuzumi Swamp: delayed Kitsune Courier event.
// Appears ONLY after you have visited tsuzumi:swamp at least once, 4+ days (96h) have elapsed since that first visit,
// and you have still not discovered Ren's House (notFlag: "rens_house_found").
// Multi-angle interception event that reveals and unlocks tsuzumi:rens_house. Placeholder prose for the Writer.
FS.event("t_kitsune_courier", { r: "local", at: "tsuzumi", area: "swamp", w: 3, cooldown: 12, h: 1,
  cond: { notFlag: "rens_house_found", visitedHoursGte: { area: "tsuzumi:swamp", hours: 96 } },
  title: "[placeholder] Kitsune Courier",
  blurb: "[placeholder] A fox-eared runner slipping off the path.",
  text: `[placeholder: a slim kitsune courier with a wax-sealed parcel tucked under one arm steps off the swamp boardwalk onto a narrow plank trail you never noticed before, glancing over their shoulder before disappearing into the reeds.]`,
  choices: [
    { text: "[placeholder] Tail them quietly through the reeds", check: { stat: "grace", dc: 50 },
      pass: { text: "[placeholder: you keep downwind and follow their lantern-glow through three false turns until paper screens and warm incense open out of the mist - Madame Ren's House. You mark the path before stepping back. (Ren's House unlocked!)]", fx: [{ k: "flag", f: "rens_house_found" }] },
      fail: { text: "[placeholder: your boot slips on a wet root and by the time you look up, the lantern is gone and only mist hangs over the reeds.]", fx: [{ k: "hp", n: -4 }] } },
    { text: "[placeholder] Step out and bluff that you're expected at the house", check: { stat: "charm", dc: 52 },
      pass: { text: "[placeholder: the courier eyes you up, shrugs with a sly smile, and waves you toward the hidden lantern-post. 'Don't keep Madame Ren waiting, then.' (Ren's House unlocked!)]", fx: [{ k: "flag", f: "rens_house_found" }, { k: "rep", f: "madame_ren", n: 1 }] },
      fail: { text: "[placeholder: the courier laughs softly, bows far too low, and melts into the tall reeds before you can grab their sleeve.]" } },
    { text: "[placeholder] Corner them and demand where the path leads", check: { stat: "might", dc: 55 },
      pass: { text: "[placeholder: you block the plank bridge; the courier hisses, tosses a few coins to distract you, and spits out the turns to Ren's House before bolting. (Ren's House unlocked!)]", fx: [{ k: "flag", f: "rens_house_found" }, { k: "coin", n: 15 }, { k: "rep", f: "madame_ren", n: -1 }] },
      fail: { text: "[placeholder: they flick a sting of fox-fire across your knuckles and vault cleanly over the reeds, gone in a heartbeat.]", fx: [{ k: "hp", n: -6 }] } },
    { text: "[placeholder] Offer 25 coin for directions", cond: { coinGte: 25 }, ifUnmet: "hide",
      fx: [{ k: "coin", n: -25 }, { k: "flag", f: "rens_house_found" }],
      text: "[placeholder: the courier bites a coin, grins, and draws the lantern-turns in the mud with the toe of their sandal before hurrying on. (Ren's House unlocked!)]" },
    { text: "Let them go" }
  ] });
