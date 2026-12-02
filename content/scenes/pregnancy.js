// STAGED only. Replace content/scenes/pregnancy.js when approved.
// Term scenes: the engine fires these in explore mode when a pregnancy you wear runs its course. The pregnancy is already cleared, so [if pregnant], [if eggs], and the pregnancy [belly] phrase are empty here. Flags preg_kind and preg_by are set ([if flag:preg_kind:eggs], [if flag:preg_by:<id>]).
FS.scene("preg_birth", { text: `The first tightening takes you without warning, a deep, hard close low in your middle, and you know. You find a quiet place and get down, [hands] braced, [legs] folded under you.[if tailed] Your [tail] curls out of the way, tight.[/if][if winged] Your [wings] fold in against the strain.[/if]
Another wave comes, heavier than the last, and you breathe through it with your teeth set. [if pussy]Your [sex] opens a little more with each one, a fierce, stretching pressure that runs all the way down your [legs].[else]The pressure bears down and down, and your body opens for it whether you are ready or not.[/if][if cock] Your [cock] hangs forgotten, soft, and leaks a thin thread onto the ground.[/if][if balls] Your [balls] draw up tight.[/if]
You push when the body tells you to push. The world narrows to the work of it: the stretch, the heat, the slow, slick crown of a small, wet shape against your [hands]. You bear down with a [sound], raw and long, [if breasts]and your [chest] lets down a sudden warm bead of milk[/if] and then there is a rush, and a release, and the child is in your arms, warm and wriggling and very new.
You hold it. For a long moment that is all there is: the small weight, the rise and fall of it, and your own breath coming back to you in pieces.`,
    fx: [{ k: "lust", n: -80 }, { k: "mental", n: 8 }],
    choices: [
      { text: "Rest, and keep it close.", fx: [{ k: "mental", n: 6 }] },
      { text: "Look at what you have done." }
    ] });

FS.scene("preg_lay", { text: `A low, insistent pressure gathers in you, deeper than a cramp and more certain, and you know the eggs are ready. You find a sheltered spot and lower yourself down, [hands] in the earth, [legs] spread to make room.[if tailed] Your [tail] lifts and arches out of the way.[/if][if winged] Your [wings] open for balance, then settle.[/if]
The first egg moves, a slow, inevitable slide. [if pussy]Your [sex] stretches around it, wide and wet, and you have to breathe in little gasps to let it come.[else]You open around it and breathe in little gasps to let it come.[/if] You push, and the egg crowns, a hard, glossy curve against your [hands], and then it slips free with a wet sound and rests, warm, in the nest of your [legs]. [if cock]Your [cock] twitches, untouched, and drips.[/if][if balls] Your [balls] are tight and aching.[/if]
Another follows, and another, each one a tide of strain and then of sudden, shaking relief. [if breasts]Your [chest] aches, heavy and warm, but it is the work below that takes all of you.[/if] You cum with a [sound] as the last one comes free, a long shudder that leaves you hollow and trembling.
When it is done you look down at the clutch, still wet and gleaming, and feel the quiet, satisfied emptiness where they had been.`,
    fx: [{ k: "lust", n: -80 }, { k: "mental", n: 8 }],
    choices: [
      { text: "Curl around them, spent.", fx: [{ k: "mental", n: 6 }] },
      { text: "Look at what you have done." }
    ] });
