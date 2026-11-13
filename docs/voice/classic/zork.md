# Zork I: room and parser texture

Short excerpts from the published Infocom source at [historicalsource/zork1](https://github.com/historicalsource/zork1) (`1actions.zil`, `1dungeon.zil`). That repository is under the MIT License (copyright notice in the repo `LICENSE`). Original game: Zork I, Infocom, 1980, by Marc Blank, Dave Lebling, Bruce Daniels, and Tim Anderson.

## Room title plus a present-tense paragraph

From `WEST-HOUSE` in `1actions.zil`, the look text for West of House:

> You are standing in an open field west of a white house, with a boarded front door.

The room record itself (`1dungeon.zil`) is only the short title `"West of House"`, plus exits. A failure exit is already a full sentence:

> The door is boarded and you can't remove the boards.

North of House (`1dungeon.zil` LDESC):

> You are facing the north side of a white house. There is no door here, and all the windows are boarded up. To the north a narrow path winds through the trees.

The Troll Room:

> This is a small room with passages to the east and south and a forbidding hole leading west. Bloodstains and deep scratches (perhaps made by an axe) mar the walls.

Cellar look text (`CELLAR-FCN` in `1actions.zil`):

> You are in a dark and damp cellar with a narrow passageway leading north, and a crawlway to the south. On the west is the bottom of a steep metal ramp which is unclimbable.

Behind the house (`EAST-HOUSE`):

> You are behind the white house. A path leads into the forest to the east. In one corner of the house there is a small window which is slightly ajar.

## Objects and refusals, one line

Mailbox object: short desc `"small mailbox"`. Trying to take it (`MAILBOX-F`):

> It is securely anchored.

The boards (`BOARD-F`):

> The boards are securely fastened.

Troll, when present (LDESC attached in `1actions.zil`):

> A nasty-looking troll, brandishing a bloody axe, blocks all passages out of the room.

The useful habit: name the place in a few words, describe what is in front of you, mention the exits, and let failed actions answer with one dry, specific sentence. No atmosphere adjectives that are not attached to a thing you can see.
