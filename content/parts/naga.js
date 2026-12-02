// Naga: a snake lower body (plan naga). ALL PROSE IS PLACEHOLDER.
// No feet: [feet] falls back to "coils". Genital slit is the pussy type; hemipenes is an optional cock type (the system already supports types).
FS.part("head", "naga", { name: "naga head", noun: "muzzle", species: "naga", tags: ["naga"], flags: ["muzzled", "scaled"],
    desc: `Your face is a naga's: smooth and finely scaled, with a flat, blunt muzzle, narrow slit nostrils, and still, unblinking eyes; [pick]your tongue is long and forked, and it flickers out to taste the air when you are curious[|]a forked tongue slips out of your mouth to taste the air whenever you pause[/pick].`,
    tf: `Your face smooths and flattens; your nose shrinks to two narrow slits, your eyes stop blinking, and fine scales spread across your skin as your tongue splits at the tip and learns to taste the air.` });
FS.part("covering", "naga", { name: "naga scales", noun: "scales", color: "green", species: "naga", tags: ["naga", "scaled"], flags: ["scaled"],
    desc: `Smooth [skincolor] scales cover you, [pick]cool and dry to the touch[|]overlapping in neat, close rows[/pick], and they catch the light with a slow shimmer when you move.`,
    tf: `Scales spread over your skin in neat, overlapping rows, [skincolor] and smooth, until you are wrapped in a close, cool coat that slides easily against itself.` });
FS.part("arms", "naga", { name: "naga arms", noun: "hands", species: "naga", tags: ["naga"],
    desc: `Your arms are lean and finely scaled, ending in long, supple fingers tipped with short claws; you move them with a [pick]slow, deliberate grace[|]smooth, unhurried care[/pick].`,
    tf: `Your arms scale over and slim; your fingers lengthen and gain an extra smoothness of motion, and your nails sharpen to short, neat claws.` });
FS.part("lowerBody", "naga", { name: "naga coils", noun: "coils", feet: "coils", foot: "coil", species: "naga", tags: ["naga"], plan: "naga",
    desc: `Below the waist you have no legs at all: your body runs on as one long, muscled snake's length that coils behind you and over itself; you have no feet, and you move by [pick]rippling forward in smooth, gliding pushes[|]pushing and gliding over the ground with a quiet hiss of scales[/pick]. A genital slit sits in the smooth scales where your hips would be, and you can raise yourself on your coils to stand eye to eye with anyone.`,
    tf: `Your legs press together and fuse; the bones lengthen and lose their joints, your feet draw in and are gone, and your lower body stretches out behind you into one long, strong, coiling length of snake that obeys you as easily as legs ever did.` });
FS.part("tail", "naga_tip", { name: "naga tail-tip", noun: "tail", species: "naga", tags: ["naga", "tailed"],
    desc: `The last length of your coils tapers to a slender, flexible tip that [pick]curls and uncurls on its own when you are idle[|]you can twitch and flick as easily as a finger[/pick].`,
    tf: `Your coils narrow toward the end and taper to a fine, whip-thin tip that curls when you tell it to.` });
FS.organ("cock", "hemipenes", { color: "dark", name: "hemipenes", noun: "hemipenes", species: "naga", tags: ["cock", "male", "naga"],
    desc: `Your cock is a pair of hemipenes, each [cockadj] and [girthadj], with ridges along its length, kept hidden inside your genital slit until you are aroused; then they slide out together, slick and [cockcolor], and curl against each other[if balls]. Your [ballcount] [ballsadj] balls, the size of [ballobj], stay tucked inside your body beside them[/if].`,
    tf: `Your cock draws back inside you, and a slit opens in your scales to take it; when it slides out again it has split into a pair of ridged hemipenes, slick and [cockcolor], that curl together as they feel the air.` });
FS.organ("pussy", "slit", { color: "dark", name: "genital slit", noun: "slit", species: "naga", tags: ["pussy", "female", "naga"],
    desc: `Your sex is a genital slit in your scales: closed and smooth until it is touched, then warm and damp inside, [vdepth] and [vloose], with muscle that ripples and grips whatever slides into it.`,
    tf: `Your sex closes over and smooths into a narrow genital slit in your scales; it parts at a touch, warm and damp, and clings to whatever slides into it.` });
FS.species("naga", {
  label: "naga",
  endow: {"cockLen":9,"vagDepth":8,"vagLoose":2},
  shape: {"girth":0.22,"ball":0.22,"flare":1,"flareName":""},
  tfPriority: ["lowerBody","head","covering","arms","tail","horns","genitals"],
  organs: { cock: "hemipenes", pussy: "slit" },
  form: { name: "Naga", species: "naga", height: 180, build: "lithe",
    parts: { head: "naga", covering: "naga", arms: "naga", lowerBody: "naga", tail: "naga_tip", wings: "none" },
    desc: "A naga: a scaled, slender upper body rising from long, muscled snake coils, with a genital slit, no feet, and a slow, gliding way of moving." },
  relieve: {
    cock: ["[placeholder][x]You work your [cock] from its slit and stroke until the edge is off.[if balls] Your [balls] hang below.[/if][|]You take the edge off.[/x]"],
    pussy: ["[placeholder][x]You slip a [hand] into your [pussy] and work it until the edge is off.[|]You take the edge off.[/x]"],
    climaxCock: "[placeholder][x]You cum with a [sound], over your [hand].[|]You finish.[/x]",
    climaxPussy: "[placeholder][x]You cum with a [sound], coils tightening on your [hand].[|]You finish.[/x]"
  }
});
