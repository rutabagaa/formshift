# Formshift prose style

Scope: every string a player reads. This file is the rule; `docs/banned_phrases.txt` is the machine-readable list the
smoke test greps. The masturbate text (`RELIEVE`), the takeover loss text (`TAKEOVER_LOSS`) and card `flavor` lines are
already rewritten to this guide and are linted **strictly**. All other prose is under a **ratchet**: the number of banned
hits may not go up (see the "style lint" test). When the setting is rewritten, new text must start clean, and the ratchet
baseline gets lowered, never raised.

## Voice
Write like Fenoxo or Dormaus Valley: concrete, direct, horny, specific. The narrator reports what is on the body, what the
character is doing, what it feels like in physical terms. Characters talk like individuals. The humour comes from the
situation (a taur trying to reach his own cock, a rat who is far too pleased to lose) and from what people say, never
from the narrator stepping outside the scene to be clever about it. References to popular media and other games are welcome.

Do:
- Name the part and the number: "your 11 inch cock", "34C", "wet down the inside of one thigh".
- Use the verb a person would use. Pull, stroke, grind, shove, squeeze, soak, spread, clench, pound.
- Give each NPC a speech habit (clipped, chatty, formal, filthy, shy) and keep it.
- One specific detail beats three general ones. Pick the detail that is odd or particular to this body or this person.
- Let a scene end on an action, a line of dialogue, or a plain fact. Then stop.
- Keep sentences short to medium. Vary length by feel, not by formula.
- Second person, present tense for scenes the player is in.
- Be explicit when the scene is sexual: use body words ("cock", "pussy", "ass", "cum") and say what goes where.
- For the climax verb, always write "cum", "cums", "cumming", or "cummed" ("You cum with a groan", "when he cums", "keep from cumming"). Never use "come", "comes", "coming", or "came" for orgasm. The ordinary verb is unchanged ("come here", "comes back", "when you come round").

Do not:
- Use "come" as the climax verb. Write "cum" (see above). Leave the ordinary verb alone.
- Explain the joke, wink at the reader, or comment on the scene as a narrator.
- Close a paragraph on a quip or a rhetorical flourish.
- Pad with hedged similes ("something like", "almost as if", "a bit like").
- Stack three adjectives or three clauses by reflex (rule of three). Two is fine. One is fine.
- Use dash cascades. No em dashes at all. Use a comma, a full stop, or a colon.
- Describe a feeling by naming its category ("a mix of X and Y"). Say what the body does instead.
- Write "it's not X, it's Y" corrections.
- Make a character say "Oh." as a narrator beat, or open with "Ah," "Well,".

## Banned list (see `docs/banned_phrases.txt`; the test enforces it)
- `somehow`
- "the least X in the world / city / ward" superlative quips
- `and yet`
- em dashes and en dashes
- "a testament to"
- "something primal / ancient / deep / old / hungry / wild" (unnamed stuff stirring)
- "can't help but", "couldn't help but", "can't help yourself"
- "every fiber / nerve ending / inch of you"
- "it's not X, it's Y" and "it isn't X, it's Y"
- narrator "Oh."
- "a mix / blend / mixture / cocktail of"
- "a shiver / shudder / tingle runs / races / crawls up / down / through"
- "a symphony / tapestry / dance of", "ministrations"
- "delectable", "exquisite", "unmistakable / unmistakably"
- "the air was thick / heavy / charged with"
- "for what felt like", "in a way that makes you"
- "because you are a [noun] who ..." (narrator winking at the player)
- "naughty / wicked / filthy / delicious / cheeky little ..."
- "which is the whole point", "which is more than ..."
- "isn't strictly respectable / necessary / clinical"
- "orbs" for eyes, "core" for body
- "a low / soft / long moan / sigh / groan escapes you"

## Cards

**Card text**
- Rules only. The name carries the flavour.
- Every number on the card is the real effect.
- Use the fixed verbs: Deal N damage, Gain N block, Apply N lust, Erode N Will (the target), Lose N Will (yourself), Win back up to N Will, plus Exhaust, Cooldown N and Stacks.
- Effect first, then conditions, then keywords.
- No tags or variables; card text is shown raw.
- Each stat has one name everywhere: Will, Might, Grace.

**Card names**
- One person doing one thing, in one or two words: a verb, or a verb plus a noun.
- Species cards use the body's own action (Gnaw, Peck, Tail Slap). Base cards use plain fighting verbs (Strike, Jab, Sidestep). Junk cards are something that happens to you (Giggle, Intrusive Thought).
- The name hints at the type: blunt for Physical, underhand for Trick, preparation for Strategy, flirty for Lust.
- A replacement reads as a version of the card it replaces.
- Light puns are welcome when they fit the effect (e.g. Raise Spirits).
- Sound cards like CAW! and Moo stay rare.
- Avoid: promises of scale ("Swarm Poke"), a species name stuck on a generic action ("Rat Strike"), grand or ornate phrasing ("Flirt of the Demons"), and pirate clichés like grog.

## Examples
Bad (v0.3 masturbate opener):
> You duck into a quiet alley behind the foundry, check twice for Constables, and then, because you are a responsible adult
> who pays its taxes, take matters into your own hands.

Good:
> You find a quiet corner and get your hand on yourself.

Bad (card flavor):
> It is the least sexy ballet in the world, and, somehow, it still works.

Good:
> You can't reach, so you rear up against a tree and get a hand under your barrel. A hoof slips. You swear and keep going.
