---
name: model-my-house
description: Builds a scroll-through 3D dollhouse of someone's real home from photos and a floor plan, with a Now / Planned switch for renovation ideas. Use when a person wants to model their house, apartment or rooms in 3D, or see home projects in place.
---

# Model my house

Make a miniature 3D version of a person's real home as a web page. Scrolling lifts off the roof and flies through each room. A switch flips between the house now and the projects they're considering.

The starter kit does the hard parts. You supply the house.

- `assets/starter/index.html`: page shell and controls. Usually untouched, apart from the `<title>`.
- `assets/starter/engine.js`: shapes, walls, windows, lighting, tour, switch, swatches, touch controls, overlap warnings. Usually untouched.
- `assets/starter/house.js`: an invented sample house. Replace all of it.
- `scripts/render.mjs`: takes pictures of the page so you can check your work.
- `scripts/onefile.mjs`: packs the page into one HTML file the person can open.
- `references/building.md`: how to measure from photos, place walls and furniture, and aim cameras. Read it before step 3.

## 1. Interview

Ask in small rounds, with tappable choices where the app has them. Don't send one long form. Skip anything they've already told you or attached. Let them say "not sure" to anything; you'll estimate it and say so.

**Round 1: scope**
1. What do you want to model? (whole house, one floor, a few rooms, an apartment)
2. What is it for? (planning projects, showing people, just for fun)
3. Which projects are you thinking about, if any?

**Round 2: photos and measurements.** Ask for these together, and say that rough is fine:
- A floor plan, listing plan, survey, or a hand sketch with room names
- One or two real measurements, such as the outside width of the house or the length of one wall
- 2–4 photos of each room, from opposite corners, including the plain walls, behind doors, and by the stairs
- Outside: the front, and any side they want shown

If they have no plan, ask them to describe it as a walk: "You come in the front door. What's on your left?"

**Round 3: only what the photos leave open.** Usually: which way doors swing, how many windows are on each wall, ceiling height, what is behind a closed door, which furniture to leave out, and whether a room should have a private name.

If someone would rather skip the questions, start with what you have and list your guesses.

## 2. Agree on the plan first

Study every photo. Then show a simple top-down drawing of each floor, with room names, sizes, doors, windows, and stairs. Mark guesses. Ask what's wrong with it, and wait.

This step saves the most time. Wrong window counts, swapped rooms and doors in the wrong place are the most common mistakes, and they're slow to fix later.

## 3. Build

Copy `assets/starter/` to a working folder and replace the contents of `house.js` with their house, in this order. Render after each stage.

1. Shell: floors, walls, openings, roof, yard.
2. Tour: one stop per room, in the order you'd walk it.
3. Big furniture, at true size, each made with `piece()`.
4. What makes it theirs: wall colors, floors, rugs, curtains, art, instruments, pets.
5. Projects, each with its own Now and Next groups.

Show them the first version once the shell, tour and big furniture are in. Don't wait for every detail.

## 4. Check before showing

Set up the render script once (instructions are at the top of the file), then:

- Render every stop at 1000x640 and 390x780, in Now, and the project rooms in Planned.
- Render straight down for each floor and compare it with the agreed plan.
- Look at the pictures. Fix anything floating, buried in a wall, blocking a door, or hidden behind a caption or a near wall. You should see the floor and the main furniture in every room.
- Fix or explain every overlap warning.

If you can't run the script, say that you haven't been able to see the page and ask for screenshots.

## 5. Deliver

Publish the page if you have a tool for it, and keep it private. If the tool takes a single file, or you're sending the page as a file, pack it first: `node scripts/onefile.mjs <page folder> house.html`. That one file opens with a double-click and needs the internet. Never send the three separate files to open at home: browsers block them and the page won't load. If you can't run the script, put the contents of `engine.js` and `house.js` into the page by hand.

Tell them what you guessed, then ask for corrections in plain words: "the basement door is set back a foot" is perfect.

## 6. Keep going

Expect many small rounds.

- Change only what was asked. Don't restyle other things along the way.
- If they call something by name and you can't find it in the photos, say so and put in a plain stand-in.
- Some furniture has a history. Don't recolor or replace a piece they own unless they ask.
- Undecided on a color or pattern? Offer 3–5 swatches.
- Say so when you think an idea won't work, and why. Mention clearances, heat, damp and moving walls. Drawings here aren't fit for construction; structural, gas and electrical work needs a professional.

## Privacy

A model like this shows where doors, windows, bedrooms and valuables are.

- Leave names, addresses, streets and towns out of the page, the code and its comments.
- Keep it private unless they choose otherwise.
- Before it goes public, tell them briefly what it reveals. Offer small edits: a generic exterior, neutral room names, no safes, hidden doors or alarm panels. It's their decision.
- Only model a home the person lives in, owns, or has permission to model.

## Credit

Made by Claude with Leanne Luce for Club Luce (clubluce.com). MIT license.
