The goal of this series to is create a Simulation RPG game template that follows this model

# Content Plan

## Foundation

1. Project setup

   [Project Setup Notes and player movement](https://www.notion.so/Project-Setup-Notes-and-player-movement-2e6b722c873e8006b9f0e6b0ba03a290?pvs=21)

2. Top-Down Player Controller

   [Player Controller](https://www.notion.so/Player-Controller-2e5b722c873e8011a560c6d25e00165d?pvs=21)

3. Interaction System
- Goal: Ray cast logic to detect objects in front of the player (chest, NPCs, signs), and a generic interact interface

[Interaction System](https://www.notion.so/Interaction-System-2e8b722c873e8069973ad65b295389df?pvs=21)

[Making Interactable Objects](https://www.notion.so/Making-Interactable-Objects-2e8b722c873e804cb505cd34646102c0?pvs=21)

[Grid Based Interaction System](https://www.notion.so/Grid-Based-Interaction-System-2e8b722c873e806284e6e4686b5290f6?pvs=21)

1. Grid Placement System
    - Goal: Customizing the world; A placement mode that snaps objects to a grid, checks for collision, and places furniture / machines
2. Global Time System
    - Goal: Central Clock, tracks tick, minutes, hours, and days

## World / Economy

1. Item Database & Inventory Backend
    - Goal: Define what an Item is. SO / Data Classes for itesms (ID, Name, Icon, etc) and logic for adding and removing items from a list
2. UI: Inventory & Tooltips
    - Goal: Grid-based inventory UI, drag and drop functionallity, hover for details
3. Harvest-able Nodes (Mining / Chopping)
    - Goal: Gathering resources; Creating objects (rocks / trees) that have health. play a “shake” animation when hit or drop item pickups
4. Crafting System
    - Goal: Converting items; a recipe database and UI that checks players inventory for ingredients and outputs a new item

## AI and Life (The World)

1. NPC data & State Machine
    - Goal: Generic NPC foundation; NPC stats, portraits, and basic state machines (idle, walk, talk)
2. Dialogue System
    - Goal: talking to characters; branching dialogue UI that parses text files and handles choices
3. Relationship / Morale System
    - Goal: Tracking friendship; hidden integer stat per NPC that increase or decrease with gifts / talking

## RPG Systems

1. Stats & Attributes
    1. Goal: The math behind the character; Health, mana, stamina, and porficiency variables
2. Skill trees UI & logic
    1. Goal: Progression: a node based UI where players spend points to unlock passive buffs (bool flags) or stat upgrades
3. Live Combat manager
    1. Goal: a battle loop; along with combat
4. Companion  / Pet system
    1. this one is speculative if it is needed in the generic template, this seems more of my thing
    2. Goal: Party management; Logic to have an AI unit follow the player and participate in the Combat Manager loop

## Polish and Meta

1. Calendar UI
    1. Goal: Display information; A UI grid that reads the "Events List" from the Time Manager and displays icons (birthdays, festivals).
2. Save & Load System
    1. Persistence: JSON serialization of Player Position, Inventory, World Grid, and Time.
3. Scene Management & Transitions
    1. Goal: Moving between areas; Loading from "Dungeon" to "Town" while preserving player data and fading the screen.

# Video

Copy paste code

Every thing in this will follow this pattern

Introduction →

Up sell →

Show how to copy paste and immediately use this feature →

Tutorial on how to make it yourself

# Patreon

Where the free code lives, but also have supporter tier, 5-10$/month

after the series is over and I made a the paid version have a few bonuses, like more features, or more UI so that the code is more convenient and coherent and the user has to stitch none of it together. I will sell the complete package for 5 * the number of hours the tutorials length is. so if the video is 12 hours, its 60$, plus it will have the tutorials on how to make the other individual features

# Mega tutorial

The course content for this is 100% free, excluding the bonuses that you get from the paid version. all on youtube

## Notes

# Post Series Steps

Bundle all the projects modules together

Make a setup wizard and also

Maybe consider adding multiplayer to the finished game if i either want to boost the value or want to just add it

# Recording plan

## Capture

Only record when you know what needs to be recorded. AKA rehearsed Live coding

## Footage flow

i just need to screen cap with obs store it on my drives move it to the sdd and backup the raw footage to my 7.3 tb hdd edit the video on my mac, upload it to youtube delete all raw footage on both ssd's

# Video structure

### The "Sandwich" Structure

To make this work "tastefully," structure each video like this:

**A. The Hook (0:00 - 1:00)**

> "Welcome to Part 6. Today we are building a Grid-Based Inventory. If you are following the series, this connects to our Item DB. If you are new here, don't worry—this system is fully modular. I'll show you how to set it up in a blank project first, then we'll plug it into the RPG at the end."
>

**B. The "Black Box" Lesson (The Meat)** Teach the system as if it exists in a void.

- *Bad Way:* "Open the Player script we made in Part 2 and add this variable."
- *Good Way (Modular):* "Create a new script called `InventoryManager`. It doesn't need a player yet. It just holds data."

**C. The Integration (The Glue)** This is where you reward the long-term viewers.

> "Okay, the Inventory system works! Now, let's connect it to our Player. If you're just here for the inventory, you're done! If you're building the RPG, open your player.gd..."
>

also, during the video explain programming principles that you learned n school and through practice in a visual brackeys style manner, dont over do it, but still have visuals and video animations to keep it engaging, they learn why through quick explanations, they learn how through showing

# Pricing

$59.99