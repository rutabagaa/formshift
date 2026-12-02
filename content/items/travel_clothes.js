// The starting clothes (START_GEAR). Clothing is gear with equip.wear (the line the body description shows) and equip.slot:
// upper, lower, under, or acc (the first free of acc1..acc3). One item per slot; wearing another swaps it out. No card.
FS.item("travel_clothes", { name: "Traveller's Shirt and Coat", text: "A linen shirt and a long wool coat, both stiff with salt from the crossing.",
    equip: { slot: "upper", wear: "You are wearing a linen shirt and a long coat, still salt-stained from the crossing." } });
