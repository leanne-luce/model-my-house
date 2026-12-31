# Model my house

A skill for Claude that turns photos and a floor plan into a scroll-through 3D dollhouse of your real home, with a **Now / Planned** switch for trying out projects before you build them.

![A sample house, seen from outside](docs/outside.jpg)
![The sample kitchen with a planned island and color swatches](docs/kitchen-planned.jpg)

The pictures show the invented sample house that comes with the skill.

## What you get

- A web page where scrolling lifts off the roof and flies through each room
- A switch between your house today and the projects you're considering
- Color and pattern swatches for things you haven't decided
- A "Look around" mode to turn, move and zoom, on a phone or a computer

It's real 3D made with [three.js](https://threejs.org), so one thing can change without redoing the rest. No image or video generation service is needed.

## Install

**Claude app:** download [`model-my-house.zip`](https://github.com/leanne-luce/model-my-house/raw/main/model-my-house.zip) and add it as a skill, if your account allows custom skills. Don't unzip it. ([`model-my-house.skill`](model-my-house.skill) is the same file under another name.)

**Claude Code:** copy the folder into your skills folder.

```
git clone https://github.com/leanne-luce/model-my-house
mkdir -p ~/.claude/skills
cp -r model-my-house/skills/model-my-house ~/.claude/skills/
```

Then say **"model my house."** Claude asks what you need, draws a floor plan for you to correct, and builds from there.

## What to have ready

- A floor plan, or a hand sketch with room names
- One or two real measurements
- 2–4 photos of each room, from opposite corners
- A photo of the front

## Good to know

- Sizes taken from photos are estimates. Don't build from them without measuring.
- A model of your home shows where the doors, windows and bedrooms are. Think about that before making yours public.
- This is new. The sample house is tested, but expect a few rounds of corrections on a real one.

## What's inside

| File | What it does |
|---|---|
| `SKILL.md` | The interview and the steps Claude follows |
| `references/building.md` | Measuring from photos, walls, furniture, cameras |
| `assets/starter/` | The working sample house and the engine behind it |
| `scripts/render.mjs` | Takes pictures of the page so Claude can check its work |
| `scripts/onefile.mjs` | Packs the page into one file you can open |

## Credit

Made by Claude with Leanne Luce for [Club Luce](https://clubluce.com).

## License

[MIT](LICENSE)
