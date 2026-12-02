// Fox is the base species. Kitsune is a form that reuses every fox part and adds a multi-tail (no duplicated fox parts). ALL PROSE IS PLACEHOLDER.
// The name is Kitsune, not kitsune-folk. Species id stays "fox"; the multi-tail is tagged kitsune, so [if kitsune] works once you have it.
FS.part("head", "fox", { name: "fox head", noun: "muzzle", species: "fox", tags: ["fox"], flags: ["muzzled", "furred"],
    desc: `Your face is a fox's: a narrow, delicate muzzle ending in a small black nose, with large pointed ears that [pick]swivel toward every sound[|]turn on their own to catch the faintest noise[/pick] and bright, slanted eyes that miss very little.`,
    tf: `Your face narrows and lengthens into a fox's muzzle; your nose shrinks and turns black, your ears slide up and sharpen to points, and your eyes tilt at the corners.` });
FS.part("covering", "fox", { name: "fox fur", noun: "fur", color: "russet", species: "fox", tags: ["fox", "furred"], flags: ["furred"],
    desc: `Short, dense [furcolor] fur covers you, [pick]sleek along the back and sides[|]soft and glossy[/pick], and paler along the throat, chest, and muzzle.`,
    tf: `[furcolor] fur grows in over your skin, short, dense, and glossy, and as it fills in it pales along the throat, chest, and muzzle.` });
FS.part("arms", "fox", { name: "fox paws", noun: "paws", species: "fox", tags: ["fox"], flags: ["pawed", "padded"],
    desc: `Your hands are slender, padded paws tipped with dark, curved claws; they are neat and precise, [pick]quick to close on whatever they reach for[|]delicate enough to lift a latch[/pick].`,
    tf: `Your hands slim and soften into padded paws; your fingers shorten, your nails darken and curve into small claws, and thick pads form beneath them.` });
FS.part("lowerBody", "fox", { name: "fox legs", noun: "legs", feet: "paws", species: "fox", tags: ["fox", "biped"], flags: ["pawed", "padded"],
    desc: `You stand on slender, digitigrade legs that lift your heels well off the ground and end in neat, padded paws; your steps are [pick]light and nearly silent[|]quick and springy[/pick].`,
    tf: `Your legs slim and your heels lift, the joints bending back as your feet narrow into padded paws; you settle onto your toes, light and ready to spring.` });
FS.part("tail", "fox", { name: "fox tail", noun: "tail", species: "fox", tags: ["fox", "tailed"], flags: ["furred", "fluffy", "long"],
    desc: `A long, bushy fox tail follows you, thick with [furcolor] fur, and it [pick]sways behind you with every step[|]lifts and curls when you are pleased[/pick].`,
    tf: `A tail pushes out above your rump and lengthens, fur fluffing along it until it is long, full, and bushy, and it sways behind you as if it had always been there.` });
FS.part("tail", "kitsune_tails", { name: "many tails", noun: "tails", species: "fox", tags: ["fox", "kitsune", "tailed"], flags: ["furred", "fluffy", "long"],
    desc: `A fan of fluffy tails spreads behind you, each as full and [furcolor] as a fox's own, and they [pick]sway and weave with a grace that is not quite natural[|]move together in a slow, unhurried ripple[/pick].`,
    tf: `Your tail trembles and parts along its length, and each new tail fills out with fur until a fan of them spreads behind you, [pick]moving a little out of step with one another[|]swaying together as if they shared a single thought[/pick].` });
FS.genitals("fox", {
  m: ["fox cock", "cock", ["cock", "male", "fox"], `Your fox cock is [cockadj] and [girthadj], tapered to a point and kept in a furred sheath until you are aroused, with a knot at the base that swells as you near the edge[if balls]; [ballcount] [ballsadj] balls, the size of [ballobj], hang in a furred sac beneath it[/if].`, `Your cock reshapes, tapering to a point as it becomes [cockadj] and [girthadj], and [cockcolor] along its length; a furred sheath forms to hold it, and a knot gathers at the base, thickening as the change settles[if balls], while [ballcount] [ballsadj] balls, the size of [ballobj], drop into a furred sac below[/if].`],
  f: ["fox pussy", "pussy", ["pussy", "female", "fox"], `Your fox pussy is a neat, furred slit, [vdepth] and [vloose], warm and quick to go damp when you are aroused.`, `Your sex tucks itself into a neat, furred slit, [vdepth] and [vloose], with short [furcolor] fur around its edges; it is warm already, and goes damp at the lightest touch.`],
  cards: []
});
FS.species("fox", {
  label: "fox",
  endow: {"cockLen":6,"vagDepth":5,"vagLoose":1},
  shape: {"girth":0.2,"ball":0.25,"flare":1.4,"flareName":"knot"},
  tfPriority: ["head","covering","arms","lowerBody","tail","horns","genitals"],
  form: { name: "Fox", species: "fox", height: 170, build: "lean",
    parts: { head: "fox", covering: "fox", arms: "fox", lowerBody: "fox", tail: "fox", wings: "none" },
    desc: "A lean, sharp-faced fox-folk with a dense coat and a long, bushy tail; the generic fox body, which Kitsune builds on." },
  relieve: {
    cock: ["[placeholder][x]You take your [cock] in your [hand] and stroke until the edge is off.[if balls] Your [balls] hang below.[/if][|]You take the edge off.[/x]"],
    pussy: ["[placeholder][x]You rub your [pussy] with your [hand] until the edge is off.[|]You take the edge off.[/x]"],
    climaxCock: "[placeholder][x]You cum with a [sound], over your [hand].[|]You finish.[/x]",
    climaxPussy: "[placeholder][x]You cum with a [sound], thighs tight on your [hand].[|]You finish.[/x]"
  }
});
FS.form("kitsune", { name: "Kitsune", species: "fox", height: 170, build: "lean",
  parts: { head: "fox", covering: "fox", arms: "fox", lowerBody: "fox", tail: "kitsune_tails", wings: "none" },
  desc: "A Kitsune: a lean, sharp-faced fox with a fan of fluffy tails; every other part is a fox's own." });
