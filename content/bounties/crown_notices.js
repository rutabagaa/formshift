// The random-bounty pool (docs/WORLD.md "Bounties"). The board rolls `open` contracts from this every `refresh` days; accepting one freezes the rolled values.
// Prose by the Writer. Pool strings: tokens {name} {title} {reward} {issuer} {place} are filled at roll and then frozen; a LIST is one-of (frozen); [pick] inside a string is cosmetic and may reshuffle each time the notice is read.
// Titles are crime-neutral on purpose (the title is picked independently of the poster). Names are species-appropriate people's names; the notice never states the target's species.
FS.bountyPool("crown_notices", {
  open: 2, refresh: 5,
  targets: [
    { enemy: "goblin_m", names: ["Grik", "Jib", "Tog", "Bodkin", "Skee", "Brin", "Pook", "Nix"] },
    { enemy: "goblin_f", names: ["Mibb", "Kree", "Wimble", "Tizzy", "Nettle", "Skritch", "Pim", "Fennel"] },
    { enemy: "orc", names: ["Brog", "Thrum", "Gorm", "Harg", "Drog", "Morga", "Grond", "Ulf", "Bruk", "Hrath"] },
    { enemy: "imp", names: ["Zizz", "Pib", "Glint", "Wick", "Cinder", "Snikk", "Quillon", "Tizzo", "Brimble", "Sooty"] },
    { enemy: "otter", names: ["Rill", "Tarn", "Mere", "Corrie", "Teasel", "Wyn", "Marl", "Brennan", "Isolde", "Alder"] },
    { enemy: "fennec", names: ["Siro", "Kiva", "Rumi", "Taji", "Safiya", "Idris", "Zaina", "Tarik", "Nadir", "Yusra"] }
  ],
  rewards: { min: 25, max: 80 },
  issuers: ["crown"],
  leadZones: [{ tier: "inner" }],
  leads: { min: 1, max: 2 },
  title: ["{name}, Wanted by the Crown", "Notice: {name}", "{name}, Absconder", "The Fugitive {name}", "{name}, Wanted for Questioning", "Warrant on {name}", "{name}, Fugitive from the Harbour Court", "{name}, Person of Interest"],
  poster: [
    `WANTED, by order of the {issuer}.\n{name} stands charged with [pick]the forging of harbour stamps[|]the unlicensed sale of mooring berths[|]the issue of false certificates of seaworthiness[/pick], contrary to the Harbour Regulations, and has [pick]left the jurisdiction of this Office[|]failed to answer a summons[/pick]. The accused was last reported in the neighbourhood of {place}.\nA reward of {reward} coin is offered to any citizen who delivers the accused to a Crown officer. Receipts will be issued.`,
    `NOTICE. The Harbour Office requires the apprehension of {name} in connection with [pick]a quantity of uncustomed cargo[|]a missing consignment of mana crystals[|]several skiffs that are no longer where they were moored[/pick]. Persons with knowledge of {name} are directed to {place}, where the last sighting was entered in the ledger.\nThe sum of {reward} coin is offered, with the thanks of the {issuer}.`,
    `BY ORDER. {name} has been found in breach of the Quay Peace on [pick]three occasions[|]several occasions[|]repeated occasions[/pick], and has failed to answer the summons. The Company is informed that {name} may now be found at or near {place}.\nSuch citizens as bring the offender to the Harbour Office will receive {reward} coin, on delivery of the offender.`,
    `A REWARD of {reward} coin, offered by the {issuer} for the apprehension of {name}, wanted on a charge of [pick]impersonating a Crown officer[|]collecting dues in the Company's name[|]wearing the Company's uniform without leave[/pick]. Last seen about {place}.`,
    `HARBOUR OFFICE, PERRYN. The undermentioned person, {name}, is sought for [pick]evasion of mooring dues[|]salvaging without a licence[|]the removal of Company rope[/pick], and has ignored all warnings issued by this Office. Information touching their whereabouts, believed to be {place}, will be rewarded with {reward} coin from the funds of the {issuer}.`,
    `CROWN NOTICE. Whereas {name} has [pick]absconded from the Harbour Court[|]eluded two Crown cutters[|]been the subject of repeated complaints from the ferry-masters[/pick], and whereas the Company wishes the matter closed, the sum of {reward} coin is hereby offered. The person is thought to be lurking near {place}. Signed and sealed, the {issuer}.`
  ],
  hint: [
    `A ferryman [pick]swears[|]is almost sure[/pick] that {name} was last seen near {place}.`,
    `The Harbour Office ledger has an entry for {place}, and it's underlined twice.`,
    `[pick]Somebody on the quay[|]A fisherman at the float[|]A stall-keeper[/pick] says the trail goes to {place}.`,
    `A scrap of the notice has been annotated in a clerk's hand: "{place}?"`,
    `Ask around {place}; someone there will have seen {name}.`,
    `A Crown cutter's logbook mentions {place}, and a boat that didn't answer its hail.`,
    `Word on the quay is that {name} has been seen at {place}, and in a hurry.`,
    `Try {place}; the Company's last report on {name} came from there.`
  ],
  found: [
    `At {place}, [pick]a shopkeeper nods at the notice[|]a boatman looks away[|]a child points down the street[/pick].`,
    `People at {place} know {name} by sight, but nobody wants to be the first to say so.`,
    `You find what the notice promised at {place}: a boat-hook left behind, a half-eaten loaf, a [pick]muddy footprint[|]torn scrap of ribbon[/pick].`,
    `At {place}, the trail gets fresher.`,
    `The people of {place} know the name {name}, and they look at the notice in your hand.`,
    `At {place}, you find the place the ledger describes.`
  ],
  here: [
    `{name} is close now; the trail has nowhere left to go.`,
    `Somewhere near here, {name} is hiding.`,
    `This is the place the ledger named, and {name} is close.`,
    `Something moves close by, and a boat-hook clatters on the boards; {name} has heard you.`,
    `The last lead ends here, and {name} can't be far.`
  ],
  accept: [
    `You work the pin free and fold the notice away: {name}, {reward} coin, by order of the {issuer}.`,
    `The notice comes down with a small, dry rip, and the clerk behind the window stamps something in the ledger without looking up.`,
    `You read the notice twice, and then tuck it inside your coat, where the wind can't get at it.`,
    `A Crown clerk glances over and marks a tick against {name}'s name in the ledger.`,
    `The ink's barely dry, and the Company's red seal is still tacky. You fold the notice and go.`
  ]
});
