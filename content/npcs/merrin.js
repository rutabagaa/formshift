// [proposal] Merrin, a St. Angus ram-man stud. Event-only. Trickster: no offer, no lease; the swap is sprung on you.
FS.npc("merrin", { body: { variant: "merrin" }, name: "Merrin", unknownName: "Big ram-man", pro: "he", level: 2,
    desc: "A bulky, woolly ram-man stud with an honest face and a liar's easy charm.",
    look: `[Npcname] is built like a haystack that has learned to stand: big, stocky, and dense with muscle under thick cream wool, with a pair of tight-curled horns and a heavy, comfortable stance. There is a brass ring on one horn, polished from handling. His eyes are a pale, friendly amber, and his smile arrives a little before the rest of him does.[if bigger_than_npc] He has to look up to find your eyes, and he seems to enjoy the angle.[/if][if smaller_than_npc] He looks down at you with frank, easy interest.[/if][if stank] [Npche] does not seem to mind your smell at all.[/if]`,
    smell: `He smells of clean wool and cut clover, with a warm, thick musk underneath, the smell of a ram who is always very slightly in rut.[if inheat] Your body notices [npchis] scent far too much.[/if]`,
    intro: `A big ram-man is leaning on a gate beside the lane, arms folded, brass ring glinting on one horn, with the look of someone who has just thought of something delightful.`,
    note: "[proposal] Cheerful shameless liar, always a little in rut. Tricks travellers into a swap for a holiday in their skin. Never admits it beforehand.",
    affection: { start: 0 }, stages: [{ id: "stranger" }] });
