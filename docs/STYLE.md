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

### Three registers (they should contrast, not blend)
Formshift has three voices. Pick the one the text belongs to, and keep it clean; do not average them.

1. **Game text** (system lines, check results, card and item text, menu lines, choice labels). Methodical, plain, mechanical.
   "Luck check (DC 80): rolled 52 + 24 = 76. Failure." No flavour, no similes.
2. **Storybook narration** (place, scale, weather, a stranger arriving, the lead-in to an event). Earnest and flowing: long sentences
   joined by commas and semicolons, Oxford commas, a spaced " - " aside now and then, specific names and counts. This is where the
   Pencreak sample lives. It is calm and concrete, not twee. Open on place and scale, then people, then trouble.
3. **Loud furry fiction** (sex, vore, TF, transformation, kinks, and characters who are loud, crude or horny). Expressive,
   physical, raunchy and left-field, Fenoxo and Dormaus style: sounds (*GLLK*), sizes, wet detail, what the body does, what the
   character yells while it happens. Sentences run short to medium and punchy, or build and pile up when the scene is
   escalating. Characters here are boisterous, rude, greedy, filthy, smug, shy or dim, never polite by default.

Move between registers on purpose: a calm storybook paragraph that sets the scene, then a character bursting in at full volume,
is the intended rhythm. Check lines stay game text even in the middle of a raunchy scene.

### Contractions and formality
- Use contractions by default in narration and dialogue: didn't, doesn't, it's, you're, I'm, can't, won't, couldn't, wasn't.
  The stiff "did not / does not / is not / could not / was not / do not / I am / it is" register is not part of this guide.
- The light old-fashioned edge of the Pencreak sample (a word like "amongst", "the odd magically-adept folk", "every which way")
  is a seasoning used rarely. It is not a licence for stiff, genteel or whimsical sentences.
- A formal or stiff way of speaking belongs to one NPC who has that habit (a porter, a clerk, a noble), written once and kept. It never
  belongs to the narrator, and it is not the default for a character.

### Phrasing
Do:
- Write plainly: say what happens, in the order it happens.
- Use ellipses for rhythm, trailing speech, a pause, a sound fading... They are welcome.
- Let a character swear, boast, mock and ramble when that is who they are.
- Give the player's body and the scene a physical beat (a sound, a movement, a sensation) before any comment.

Do not:
- Write twee, whimsical or wry-understatement phrasing: "the whole world is very glad of it", "as if you had only been a little late for tea",
  "and she is a white shape and then a smaller one and then not anywhere", "and in the morning there is the heap, and a corner
  of oilcloth, and a new runner". If a sentence sounds like a children's book narrator winking, rewrite it plainly.
- Chain "and... and... and" (polysyndeton) to fake lyricism. Use commas and a full stop.
- Close a paragraph on a gentle flourish; close on an action, a line of dialogue or a plain fact.
- Lean on one off-hand example line the owner gave as a catchphrase. An example of dialogue shows the flavour; the cast should say varied, natural things. A speech tag like "ey, baws" is used once, or not at all.
- Make everyone in a faction talk in the same line. Gang members, guards, sailors and so on each have their own phrasing.

### Length and pages
Prose can run far longer when the scene earns it: a first meeting, a swallow, a transformation, a bad end. Split it into pages
instead of one wall of text: each page is a scene with a single "Continue" choice (the blinking arrow in PC-98 mode), chained to the next with
`next`. Aim for 80 to 200 words a page, and break at a change of beat. Keep the player's actual choices at the ends of pages.

### Content notes
- Events: when a check fails, the fail simply happens; do not add escape or "fight it" choices afterwards. Keep an event to one check, or two at most. The player's main choice is whether to do the event.
- Text-only characters (a guest, a stranger, a one-scene NPC) need no part files.
- Every detail about the player's body comes from a tag or sits inside an [if] (docs/BODY_SYSTEM.md). Prefer size words and adjective tags. A body number, given through its tag and never typed literally, is fine in longer paragraph prose when appropriate.

### Do and Do not
Do:
- Name the part, and prefer size words and adjective tags: "your [cockadj] cock", "wet down the inside of one thigh". A body number is fine in longer paragraph prose when appropriate, but it comes from its tag and is never typed literally, and words are preferred.
- Use the verb a person would use. Pull, stroke, grind, shove, squeeze, soak, spread, clench, pound.
- Give each NPC a speech habit (clipped, chatty, formal, filthy, shy) and keep it. Most NPCs are not formal.
- One specific detail beats three general ones. Pick the detail that is odd or particular to this body or this person.
  - Too specific can hurt, though. In ambient, repeatable flavour (rest lines, area and island flavour, background wildlife) use the plain general word: "A bird lands on a mooring post", "You sit and rest for a while", not a pick list of gulls, cormorants and kites. A named species or a fussy detail is for what the scene is about: a person, a creature, a body, an object the player looks at or deals with. The specific detail earns its place there; in the background it only draws attention to nothing.
- Let a scene end on an action, a line of dialogue, or a plain fact. Then stop.
- In game text and raunchy scenes keep sentences short to medium; in storybook narration long sentences are right. Vary length by feel, not by formula.
- Second person, present tense for scenes the player is in.
- Be explicit when the scene is sexual: use body words ("cock", "pussy", "ass", "cum") and say what goes where.
- For the climax verb, always write "cum", "cums", "cumming", or "cummed" ("You cum with a groan", "when he cums", "keep from cumming"). Never use "come", "comes", "coming", or "came" for orgasm. The ordinary verb is unchanged ("come here", "comes back", "when you come round").

Do not:
- Use "come" as the climax verb. Write "cum" (see above). Leave the ordinary verb alone.
- Explain the joke, wink at the reader, or comment on the scene as a narrator.
- Close a paragraph on a quip or a rhetorical flourish.
- Pad with hedged similes ("something like", "almost as if", "a bit like").
- Stack three adjectives or three clauses by reflex (rule of three). Two is fine. One is fine. (Storybook narration may build a longer list when the place earns it.)
- Use dash cascades. No em dashes at all. Use a comma, a full stop, or a colon. A single spaced " - " aside is allowed in storybook narration only.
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
