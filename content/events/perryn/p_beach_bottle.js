// Perryn Beach: a bottle with a letter, a potion, or a purse in it. Notes each have their own flavour (note_d is a small luck bump).
FS.event("p_beach_bottle", { r: "local", at: "perryn", area: "beach", cooldown: 12, h: 1,
    blurb: "A green bottle rolls in with the tide.", title: "A Message in a Bottle",
    text: `A green glass bottle rides in on the last of a wave and rolls up the shingle to rest against your [foot], stoppered with wax and tarred cord. Something is inside it.`,
    choices: [
      { text: "Pull the cork", roll: [
        { id: "potion_tonic", w: 3, text: `There is no note. The bottle holds a small measure of cold blue tonic, the sort a healer sells for settling a fever, still sealed against the salt.`, fx: [{ k: "item", id: "cooling_tonic" }] },
        { id: "potion_salt", w: 2, text: `Inside, folded small, is a twist of paper with a pinch of grey salt in it, cold to the touch, and a thumbprint of tar on the paper.`, fx: [{ k: "item", id: "binding_salt" }] },
        { id: "coins", w: 3, text: `A little stream of coin spills out into your palm, with two small pearls rolling after it, as if somebody had sent their savings to sea in the hope of finding a kind hand.`, fx: [{ k: "coin", n: 15 }] },
        { id: "note_a", w: 1, text: `A single sheet, written in a neat hand that has gone brown at the edges: "Dearest Tamsin, I have written this letter eleven times and posted none of them. I am not a brave man, but I am putting this one in the sea, and the sea can be brave for me. I think of you whenever the lamps come on." There is no address, and the ink has run at the bottom.`, fx: [{ k: "mental", n: 2 }] },
        { id: "note_b", w: 1, text: `A page torn from a copybook, with a drawing of a long-legged bird and a lopsided ship in blue crayon. Underneath, in painstaking capitals: "I AM SEVEN. IF YOU FIND THIS PLEASE WRITE BACK. I LIVE AT THE LIGHTHOUSE. I HAVE A CAT." You fold it carefully and tuck it away.`, fx: [{ k: "mental", n: 3 }] },
        { id: "note_c", w: 1, text: `Scented paper, signed with a lipstick kiss: "To whoever is lucky enough to read this: I am lonely, and I live on a sunlit island with a very large bed and a very fine view, and I have been told I give excellent massages. Come ashore, and I promise you will not regret it. Bring a friend, if you like. Bring two." The postscript is a drawing of something that makes you blush right down to your [foot].`, fx: [{ k: "lust", n: 12 }] },
        { id: "note_d", w: 1, text: `A salt-stained scrap, in a hurried, scratching hand: "If you are reading this, I am past help, but the treasure is not. Count three lamps from the south mole, and look beneath the third." There is nothing more. It is probably nothing, but you feel luckier for having it.`, fx: [{ k: "stat", s: "luck", n: 3 }] }
      ] },
      { text: "Leave it to the tide" }
    ] });
