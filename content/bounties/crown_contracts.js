// Three PLACEHOLDER bounties on existing foes and NPCs (docs/WORLD.md "Bounties"). Write the poster, accept, lead hints / found lines and the outcome texts; the numbers are placeholders.
// leads: where the trail goes; the LAST lead is where the target is. "island" or "island:zone"; a lead may carry { hint (the pointer to it), found (when you reach it), cond }.
FS.bounty("bounty_rat_mugger", { target: "rat_mugger", reward: 40, issuer: "crown", title: "The Dock Rat",
    poster: `[placeholder poster: WANTED by the Crown Maritime Company: a rat footpad who robs travellers on the Perryn docks. Reward 40 coin.]`,
    accept: `[placeholder: you take the notice down and fold it into your pocket.]`,
    leads: [ { at: "perryn", hint: `[placeholder: he works the Perryn docks.]`, found: `[placeholder: dockhands here know the rat by sight.]` },
             { at: "perryn:underdock", hint: `[placeholder: somebody saw him go under the docks.]`, found: `[placeholder: there he is, in the dark between the pilings.]` } ] });
FS.bounty("bounty_pig_pirate", { target: "pig_pirate", reward: 150, issuer: "crown", title: "The Pig Captain",
    poster: `[placeholder poster: WANTED by the Crown Maritime Company: the pig pirate captain who preys on the inner waters. Reward 150 coin.]`,
    leads: [ { at: "tsuzumi", hint: `[placeholder: a trader on Tsuzumi saw her sail out.]`, found: `[placeholder: a harbour clerk points you out to sea.]` },
             { at: "sea:inner_waters", hint: `[placeholder: she hunts the inner waters.]`, found: `[placeholder: a sail on the horizon, and it is hers.]` } ] });
FS.bounty("bounty_convict_gnoll", { target: "convict_gnoll", reward: 60, issuer: "crown", side: "freeholders", title: "The Runaway Convict", confront: "talk",
    poster: `[placeholder poster: ESCAPED from the Crown stocks: Mudge, a gnoll convict. Reward 60 coin.]`,
    outcomes: { bribe: { coin: 30 }, release: { sideRep: 3 } },
    leads: [ { at: "perryn", hint: `[placeholder: he was last seen on Perryn.]` }, { at: "perryn:beach", hint: `[placeholder: someone is hiding a gnoll on the beach.]` } ] });
