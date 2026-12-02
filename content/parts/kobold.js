// The kobold species. Label is exactly "Kobold" (no "-folk"). Small and scaled. ALL PROSE IS PLACEHOLDER.
FS.part("head", "kobold", { name: "kobold head", noun: "muzzle", species: "kobold", tags: ["kobold"], flags: ["muzzled", "scaled"],
    desc: `Your face is a Kobold's: a narrow, scaled snout with slit nostrils, [pick]bright, quick eyes[|]round, wary eyes[/pick] set to either side, and a pair of short horns at your brow.`,
    tf: `Your face narrows into a scaled snout; your nostrils shrink to slits, your eyes move outward and brighten, and a pair of short horns pushes out at your brow.` });
FS.part("covering", "kobold", { name: "kobold scales", noun: "scales", color: "earth-brown", species: "kobold", tags: ["kobold", "scaled"], flags: ["scaled"],
    desc: `Small, tight [skincolor] scales cover you, dull and close-fitting, overlapping in neat rows that [pick]rasp softly against each other when you move[|]catch the light only in a faint, dusty gleam[/pick].`,
    tf: `Small, tight scales push up through your skin and overlap in neat rows, [skincolor] and dull, until your whole body is covered.` });
FS.part("arms", "kobold", { name: "kobold arms", noun: "claws", species: "kobold", tags: ["kobold", "clawed"], flags: ["taloned"],
    desc: `Your arms are thin and wiry, scaled to the knuckle, and end in small, clever hands with sharp, curved claws; [pick]they hold themselves close and ready[|]they are rarely still[/pick].`,
    tf: `Your arms thin and tighten into wiry, scaled limbs; your fingers lengthen a little, and your nails thicken and curve into sharp little claws.` });
FS.part("lowerBody", "kobold", { name: "kobold legs", noun: "legs", feet: "claws", species: "kobold", tags: ["kobold", "biped"], flags: ["taloned", "padded"], heightMod: -8,
    desc: `You stand short on scaled, digitigrade legs that lift your heels and end in clawed feet; your steps are [pick]quick and sure on loose ground[|]light and a little furtive[/pick].`,
    tf: `Your legs shorten and scale over; your heels lift as the joints bend back, and your feet narrow into clawed toes. The ground rises to meet you, and you stand much closer to it than before.` });
FS.part("tail", "kobold", { name: "kobold tail", noun: "tail", species: "kobold", tags: ["kobold", "tailed"], flags: ["scaled", "long"],
    desc: `A long, tapered, scaled tail balances behind you, [pick]swaying to keep your weight over your feet[|]curling at its tip when you stand still[/pick].`,
    tf: `A tail pushes out above your rump, long and tapered, and scales run down it in neat rows until it sways behind you to balance your weight.` });
FS.genitals("kobold", {
  m: ["kobold cock", "cock", ["cock", "male", "kobold"], `Your Kobold cock is [cockadj] and [girthadj], tapered to a narrow tip and kept inside a scaled slit until you are aroused, when it slides out warm and slick[if balls]; [ballcount] [ballsadj] balls, the size of [ballobj], ride snug beneath the slit[/if].`, `Your cock draws back inside you and a scaled slit closes over it; when it slides out again it is tapered, [cockadj] and [girthadj], and [cockcolor] along its length, slick with the warmth of your own arousal[if balls], while [ballcount] [ballsadj] balls, the size of [ballobj], settle snugly beneath the slit[/if].`],
  f: ["kobold pussy", "pussy", ["pussy", "female", "kobold"], `Your Kobold pussy is a tight slit between smooth scales, [vdepth] and [vloose], that goes slick and warm when you are aroused.`, `Your sex smooths over into a tight slit between small scales, [vdepth] and [vloose], that goes slick and warm at the lightest touch.`],
  cards: []
});
FS.species("kobold", {
  label: "Kobold",
  endow: {"cockLen":4,"vagDepth":4,"vagLoose":1},
  shape: {"girth":0.18,"ball":0.22,"flare":1,"flareName":""},
  tfPriority: ["head","covering","arms","lowerBody","tail","horns","genitals"],
  form: { name: "Kobold", species: "kobold", height: 128, build: "wiry",
    parts: { head: "kobold", covering: "kobold", arms: "kobold", lowerBody: "kobold", tail: "kobold", wings: "none" },
    desc: "A small, wiry Kobold with a scaled body, a narrow snout, clawed hands, and a long tapered tail; the name is Kobold, not kobold-folk." },
  relieve: {
    cock: ["[placeholder][x]You take your [cock] in your [hand] and stroke until the edge is off.[if balls] Your [balls] hang below.[/if][|]You take the edge off.[/x]"],
    pussy: ["[placeholder][x]You rub your [pussy] with your [hand] until the edge is off.[|]You take the edge off.[/x]"],
    climaxCock: "[placeholder][x]You cum with a [sound], over your [hand].[|]You finish.[/x]",
    climaxPussy: "[placeholder][x]You cum with a [sound], thighs tight on your [hand].[|]You finish.[/x]"
  }
});
