# Building the house

## Space

Units are feet. `+z` is the front (street side), `+x` is to the right when you stand in the street facing the house, `+y` is up. Put the middle of the house near `0,0`. For metric plans, convert once at the top of the file.

Every shape takes `x` and `z` at its center and `y` at its **bottom**, except `ball`, whose `y` is its center.

## Sizes from photos

Start from one real measurement, then scale by things with known sizes:

| Thing | Usual size |
|---|---|
| Interior door | 2–2.7 ft wide, 6.7 ft tall |
| Counter | 3 ft high, 2.1 ft deep |
| Dining table / desk | 2.5 ft / 2.4 ft high |
| Seat | 1.5 ft high |
| Sofa | 6–7.5 ft long, 3 ft deep |
| Queen / king bed | 5 x 6.7 ft / 6.3 x 6.7 ft |
| Fridge | 2.5–3 ft wide, 5.7–6 ft tall |
| Stair step | about .65 ft up, .85 ft deep |

These vary by country and by the age of the house. Phone photos make rooms look bigger than they are, so trust the plan over the photo. Check that rooms along a wall, plus wall thickness, add up to the outside width.

## Walls

`wall(group, x0,z0, x1,z1, height, A, B, openings)`

- `A` is the surface on your right as you walk from start to end. For a wall running `+x`, `A` faces the front. If inside and outside look swapped, swap `A` and `B`.
- Openings are `[start, end, bottom, top, kind]` in feet **from the start of that wall**, in order. `'w'` window, `'d'` doorway with trim, `'o'` plain opening.
- Give exterior materials `outside(M(...))` so they don't get baseboards.
- Faces are .25 ft from the wall's line. Put furniture and pictures in front of that.
- A `'d'` opening is only a hole with trim. Fill the front door, and any door that shows, with `door(group, material, x, z, width, height, turn, swing)`; `x,z` is the hinge.
- Doors set back or flush matters to people. Check the photo for which wall a door really sits in.

One wall can have different colors in different rooms: build it as two walls end to end.

For an apartment, use a flat slab for the ceiling and lift it like a roof. Skip the yard if there isn't one.

## Furniture

`const g=piece('sofa', F1, x, y, z, turn)` makes a named group. Build it around `0,0,0`, facing `+z`, then turn it (`Math.PI/2` faces `+x`). The console warns when named pieces overlap each other or a wall. Pass `true` last for things meant to touch, such as rugs, built-ins and lamps. Boxes are used for the check, so a piece at an angle can give a false alarm.

Build from a few rounded boxes (`C`) and cylinders. Suggest details; don't sculpt them. Two or three right details (a scalloped mirror, a plaid pillow) do more than twenty generic ones.

Patterns are small canvas drawings made with `tex()`. On walls and floors one repeat is 1 ft; use `t.repeat.set(1/3,1/3)` for a 3 ft repeat. Draw anything crossing the edge on both sides so it tiles.

Keep the palette soft and matte. Use shared materials: fewer materials draw faster.

## Tour

One entry in `stops` per room. Stop 0 is the title screen.

- `cam` for a room: above it and toward the front, looking down about 45 degrees, far enough back to see all four corners. For a big room, start about 18 ft above the floor and 15 ft from the middle of the room. `look` is the middle of the room, about 3 ft up.
- Small rooms (under about 14 ft deep, front to back) need a steeper view, or the near wall hides them: start 22–25 ft above the floor and only 6–8 ft in front of the middle. Kitchens, bathrooms, bedrooms and most apartment rooms are like this.
- A caption covers the lower left on a computer and the bottom on a phone. Keep the subject clear of it.
- A near wall that blocks the view means the camera is too low or too far forward.
- `layers` lifts groups away. `{g:roof, away:[[.55,3.3]]}` means gone between stops .55 and 3.3. Lift each upper floor while the tour is below it.
- `via` adds camera points between stops if the path cuts through something.
- `night:1` on the last stop makes a dusk ending with the windows lit.

## Projects

Give each project two groups, `now` and `next`, inside the right floor's group. Put everything that differs in one or the other, and what stays the same in neither. Two projects can't share a group.

`paint` is the material the swatches recolor. Use a material only that project uses, or everything sharing it changes too. Swatches can hold a pattern: `{name, map: tex(...)}`. For anything more unusual, use `pick(swatch)`.

If the best view changes, give the stop a `planCam` and `planLook`.

## Moving parts

For a swinging door, make a group at the hinge, set `g.userData.layer=true` so it isn't merged into the rest, and set its rotation in `onDraw({u, plan, night})`, where `u` is the current stop number.
