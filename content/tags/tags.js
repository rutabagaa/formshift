// Card / curse / status keywords. Shown in a card's tooltip (long hover, or long press on a phone) with this rules line.
// Fields: text (the rules line), boosts (effect kinds this tag's stat adds to: dmg lust mental block), stat (+1 per STAT_CARD_DIV points),
// overrides (wins over the plain tags for the stat: Hex, Potion), resist (the TARGET's stat that takes 1 off per STAT_CARD_DIV), plusNoBlock (+n vs a target with no block),
// plusWillBelow [under, +n], scaleSp / per / cap (+1 per `per` parts of that species, up to cap). Most tags just explain; few change numbers. See docs/FORMATS.md.

// ---- kinds of card (most are read off what the card does)
FS.tag("Physical", { boosts: ["dmg"], stat: "might", text: "A blow. Block soaks it. +1 damage per 20 Might." });
FS.tag("Lust", { boosts: ["lust"], stat: "charm", text: "Teasing. +1 lust per 20 Charm. Who the target fancies matters." });
FS.tag("Defence", { boosts: ["block"], stat: "grace", text: "Block lasts until your next turn. +1 block per 20 Grace." });
FS.tag("Mental", { boosts: ["mental"], stat: "wit", resist: "will", text: "Erodes Will, which ignores block. +1 per 20 Wit; the target's Will takes 1 off per 20. The drain clears after the fight, but Will worn down to 3 loses it." });
FS.tag("Hex", { boosts: ["dmg", "lust"], stat: "will", overrides: true, resist: "will", text: "Lust magic. Uses Will instead of Might or Charm (+1 per 20); the target's Will takes 1 off per 20. Brands and wards key off Hexes." });
FS.tag("Ranged", { boosts: ["dmg"], stat: "luck", overrides: true, text: "A shot from range. +1 damage per 20 Luck instead of Might." });
FS.tag("Potion", { boosts: ["dmg", "lust"], stat: null, overrides: true, plusNoBlock: 2, text: "Thrown or drunk. No stat bonus. Splash: +2 against a target with no block." });
FS.tag("Hypnosis", { plusWillBelow: [8, 2], text: "A trance trick. +2 against a target whose Will is under 8." });
FS.tag("Transformation", { text: "A rare TF card: it progresses your form or your affinity for it, or transforms you further. Marked with a Transformation frame." });
FS.tag("Unwanted", { text: "You didn't pick this card. It took a slot, and it is not doing you any favours." });
FS.tag("Item", { text: "From your pack. Playing it uses one up." });
FS.tag("Gear", { text: "This card belongs to an item. Put the item away and the card goes with it, just as it is." });
FS.tag("Takeover", { text: "Lust put this in your head. Focus can clear some of it." });
FS.tag("Kink", { text: "A fantasy this foe sets off. It can't be played." });
// ---- keywords
FS.tag("Pierce", { text: "Ignores block." });
FS.tag("Telegraph", { text: "A foe winds it up a turn before it lands, so you can see it coming." });
FS.tag("Cooldown", { text: "After you play it, it needs some turns before it can be played again." });
FS.tag("Clear", { text: "Clears your head: two flooded cards turn back, and a compelled card no longer has to come first." });
FS.tag("Exhaust", { text: "Gone for the rest of the fight once played." });
FS.tag("Unplayable", { text: "Can't be played." });
// ---- families (species and the like)
FS.tag("Human", { text: "Plain human know-how." });
FS.tag("Demon", { text: "Demonic. Demon's Brand makes these hit you harder, and your own harder too." });
FS.tag("Rat", { text: "Rat-kind. Quick and dirty." });
FS.tag("Stag", { text: "Stag-kind. Antlers and pride." });
FS.tag("Corvid", { text: "Corvid-kind. Clever and grabby." });
FS.tag("Goblin", { text: "Goblin-kind. Swarms and dirty tricks." });
FS.tag("Fennec", { text: "Fennec-kind. Cunning and hypnotic." });
FS.tag("Gnoll", { text: "Gnoll-kind. A laughing pack." });
FS.tag("Otter", { text: "Otter-kind. Slippery and playful." });
FS.tag("Pig", { text: "Pig-kind. Mud, snout and rush." });
FS.tag("Seal", { text: "Seal-kind. Blubber and slick dodge." });
FS.tag("Eel", { text: "Eel-kind. Coil and shock." });
FS.tag("Walrus", { text: "Walrus-kind. Tusks and bulk." });
FS.tag("Cow", { scaleSp: "bull", per: 2, cap: 2, text: "Of the herd. +1 per 2 cow parts the user has (up to +2)." });
FS.tag("Musk", { text: "A scent. Lust that hangs in the air." });
FS.tag("Bimbo", { text: "Empty-headed and pleased about it." });
FS.tag("Milk", { text: "Fresh from the herd. Fattening, in every sense." });
FS.tag("Conditioning", { text: "Herd training. It wears down who you were." });
// ---- curse and status tags
FS.tag("Curse", { text: "A lasting condition. A healer can lift most of them." });
FS.tag("Brand", { text: "A mark burned into you by something that wants you back." });
FS.tag("Lock", { text: "Holds parts of the matching species as they are, and the cards they changed: no cleansing those while it is worn." });
FS.tag("Herd", { text: "Part of belonging to the herd. The bulls notice." });
FS.tag("Instinct", { text: "A body urge. It wins arguments with you." });
