// An imposed fixation is not a kink the player picks: it is an orientation change that only fixes attention (orient: gay | straight is the orientation word it applies).
FS.kink("fixate_opposite", { name: "Fixation: Opposite Sex", card: "Fixate: Opposite Sex", orient: "straight", text: "You are only drawn to the opposite sex, and badly. Fixation cards appear as Lust climbs, against foes who fit.",
    lines: {
      m: `Your eyes keep dropping to the [race]'s [if cock][cockadj] cock[else]hips[/if].`,
      f: `Your eyes keep dropping to the [race]'s [if breasts][cup]-cup chest[else]hips[/if].`
    } });
