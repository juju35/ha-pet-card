# Changelog

## 1.9.0 - 2027-01-02

### Features
- **Aqara Smart Pet Feeder C1** (ZNCWWSQ01LM), through Zigbee2MQTT and the MQTT integration: discovered and drawn as itself, with the portions and the weight dispensed today, the last meal and what started it, errors, the portion weight, the schedule / manual mode, the LED off at night, the child lock and **Feed** (a number of portions).
- **Feeding schedule** (Aqara C1): the meals of the day on a timeline and the next one, on the mini card too; a meal is added, changed or deleted from the card. New `show_schedule` option, also in the visual editor.
- **A cat and a dog** among the animals set by hand (`animal: cat`, `animal: dog`), on a cushion, awake by day and asleep at night. They need no sensor.
- New `show_pet` option (both cards, also in the visual editor): `false` hides the section of the pets set by hand and leaves them in the header's picture.
- A pet set by hand with neither a name nor an entity name takes its animal's, in the card's language, instead of `habitat`.

### Fixes
- A little more room between the illustrated header and the first device.

## 1.8.0 - 2027-01-01

### Features
- **`animations: false`**: stops everything that moves in one card, its animations and its transitions, and keeps its states and its buttons. In YAML and in the visual editor, for the full card and the mini card. Nothing changes without it, and the reduced motion setting of the system still stops them everywhere.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 1.7.1 - 2026-12-27

### Fixes
- With the classic header (`illustration: false`), a page scrolled to its end no longer moves up when the card is drawn again.

## 1.7.0 - 2026-12-24

### Features
- **Small pet's cage**: the default temperatures follow the `animal` — 10–21 °C for a chinchilla, 16–22 °C for a rabbit, 15–24 °C for a ferret, 18–24 °C for a guinea pig, 18–27 °C for a bird; the hamsters, gerbils, mice, rat and degu keep 18–26 °C. A `temp_min` or `temp_max` you set still wins.

## 1.6.0 - 2026-12-24

### Features
- **Small pet's cage** (`kind: habitat`): a new kind of device for a hamster's, a gerbil's… cage, declared by hand in `devices` (no integration needed). Its temperature and humidity are checked against limits you set (`temp_min`, `temp_max`, `humidity_min`, `humidity_max`; the defaults are converted for a sensor in °F), its cleaning against `cleaning_days` (counted in calendar days of Home Assistant's time zone, from an `input_datetime`, an `input_button` or a date sensor) and its sensor's battery; the status chip tells *Too hot*, *Too cold*, *Too humid*, *Too dry*, *Cleaning due*, *Battery low* or *Offline*, else *Asleep* or *Active*. The full card shows the levels, the battery, the last cleaning, the camera when there is one and a **Cleaned** button (asks first, then sets the `input_datetime` to now or presses the `input_button`); the mini card shows a row; both visual editors have a section for the first cage. `animal` picks the pet that is drawn, each in its own cage: a hamster (`cage`: a terrarium or a barred cage), Russian and Roborovski hamsters, a gerbil, a fat-tailed gerbil, a mouse, a spiny mouse, a rat, a guinea pig, a degu, a chinchilla, a dwarf rabbit, a ferret, a canary, budgies, zebra finches, lovebirds, a cockatiel or a grey parrot. The nocturnal ones sleep by day and are awake at night, the others the other way round (from `sun.sun`, else from the hour), and the header has neither the cat nor the pink bowl when it only shows cages. In all 22 languages.

## 1.5.0 - 2026-12-12

### Features
- **PETLIBRO** ([jjjonesjr33/petlibro](https://github.com/jjjonesjr33/petlibro)): its feeders (Granary, Space, Air, One RFID, Granary Vision), Dockstream fountains and Luma litter box are discovered and drawn with the PetKit pictures — food low (or each hopper), dispensed and meals today, desiccant days and its reset, battery, camera and **Feed** (the amount set on the feeder) for a feeder; filter days and battery for a fountain; what it does, the waste bin, an error and **Clean** for the litter box (#37).

## 1.4.2 - 2026-12-10

### Fixes
- **The cards no longer stay in English on the first opening of the app**: only English ships in the bundle, every other language is fetched when a card first needs it, and the cards are redrawn once it is in. That redraw only reached the cards attached to the page, while Home Assistant builds a view's cards and gives them their state before attaching them (one by one in the masonry view, and a cached view keeps them detached): a card drawn in English meanwhile kept English until the page was reloaded. Every card and visual editor configured so far is now redrawn, attached or not; the visual editor sets its labels and lists again once the translations are in; the language picked in Home Assistant's profile is fetched at start-up even when the page does not show it yet; and a language file that fails to load (a cold start, a network hiccup) is fetched again a few times, with a growing delay.
- **Buttons follow the ha-* charter**: no filled face any more and neutral at rest — an outline on a see-through face; the main action of a device (Feed, Clean) and a switch that is on are outlined in the accent, their icon in the accent; the popup buttons (Cancel, the action) take the same outlines. The buttons keep their size.

## 1.4.1 - 2026-12-10

### Fixes
- Status pill: placed again whenever the card's width changes, even by a fraction of a pixel. The width was rounded, so a card crossing a CSS breakpoint by a quarter of a pixel kept the old placement, the title cut beside the label.
- Status pill: a title or a label cut by less than a pixel is now seen — their whole widths are measured from their text (fractional), not from the whole-pixel scroll and client widths.

## 1.4.0 - 2026-11-28

### Features
- Devices set by hand (#29): a `devices` item can be an object — a feeder, fountain or litter box made of any entities (a Tuya feeder, say), or entities added to a found device (`device:` + `entities`); the visual editor keeps these items as written.
- Feeders: `food_weight` (a sensor or an `input_number`) shows the food left by its weight, as a bar against the tank's `capacity`; `reset_food` resets the tank once refilled (asked first); `feed_buttons` dispense at once (1, 2, 3 portions…).
- Manual feed: the `feed` entity can also be an `input_number`, or a button, an `input_button` or a script (dispenses at once); buttons and resets press scripts and input buttons too.

## 1.3.6 - 2026-11-27

### Fixes
- Idle states use the theme's secondary text colour (`--secondary-text-color`), like every ha-* card.

## 1.3.5 - 2026-11-24

### Maintenance
- The card source is split into ES modules: `src/` (entry `src/index.js`), cut at its sections, with the translations in one file per language (`i18n/<lang>.js`). `scripts/bundle.mjs` concatenates them back, in their original order, into the same single file and per-language files as before; the tests evaluate that bundle.

## 1.3.4 - 2026-11-22

### Performance
- Card picker: the previews are back (`preview: true`), and light. Each card's preview is drawn only once it scrolls into view of Home Assistant's card picker, which otherwise builds the preview of every card at once: until then it holds Home Assistant's state (no render, no history request, no animation). On a dashboard or in the card editor the card is drawn as before.

## 1.3.3 - 2026-11-22

### Performance
- Card picker: the cards no longer ask Home Assistant for a live preview (`preview: false` in `window.customCards`). The picker drew every card at once (history requests, animations), which made the list slow to open; it now shows each card's description instead.

## 1.3.2 - 2026-11-20

### Fixes
- Visual editor: devices written by name in YAML now show up ticked in the device list (the editor reads them as their device ids), instead of looking unpicked and being replaced at the first change.

### Performance
- The cards are drawn again only when something they show changed (the registries, the language, the theme, the states of the pet devices), instead of on every state change of Home Assistant.

### Maintenance
- The commit-msg hook works again (the commitlint config is an ES module, as `package.json` declares).
- The pending status pill frame is cancelled when the card leaves the page.

## 1.3.1 - 2026-11-18

### Fixes
- Illustrated header: `auto` now follows the Home Assistant theme alone — a light theme keeps the day picture after sunset, a dark theme still shows the night one.

## 1.3.0 - 2026-11-17

### Features
- **Illustrated header** on both cards (90 px): the devices (up to three, with their own drawings and animations) stand in a pet corner (window with a cat on its sill, paw prints, a pink bowl left of them) over an edge-to-edge parquet strip, the title on the left. Night picture with `sun.sun` below the horizon or in dark mode, forced with the new `illustration_theme` option (`auto`, `day`, `night`); `illustration: false` keeps the classic header. Both options are in the visual editors.
- The header's round icon always takes the status colour: the accent while the devices work, grey when they are all idle, off or unavailable, orange with a warning, red with an error; PetKit devices get the PetKit badge on it.
- **Status pill back on the illustrated header**, always shown (all good included): in the header icon's colour, right after the title only when the whole title and its whole label fit there (the title is never cut for it), else on a line of its own under the subtitle (kept to one line); when even that does not fit in the header, and on cards 200 px wide or less, only its dot stays (the status in its tooltip). Measured on the rendered header, so it holds in every language, in both headers. The mini card's detail button is a small frosted round button in the banner's top right corner (in the card's corner with the classic header).

### Fixes
- `show_title: false` hides the title again in the illustrated header, where it sits in the title row with the status pill.
- With `illustration: false`, the PetKit logo badge on the header icon was drawn at full size over the card: it keeps its small tile in both headers.
- Night picture with the dark theme even while the sun is up (`illustration_theme: auto`): the header is night when `sun.sun` is below the horizon or Home Assistant's theme is dark; `day` / `night` still force it.

## 1.2.0 - 2026-11-14

### Features
- **Animated illustrations** of the devices, next to their levels (new `show_illustration` option, on by default, also in both visual editors): kibbles fall into the bowl while a feeder dispenses, the fountain's water flows and ripples while its pump runs, the litter box's drum turns while it cleans and a cat peeks out while one is inside. The hoppers, the fountain's tank and the litter show their level, a low hopper or a full waste bin blinks and the status LED takes the device's status colour. The drawing follows the model: one or two hoppers, a camera (YumShare feeders, camera litter boxes).
- **Litter boxes**, with both PetKit integrations (Pura X and Pura MAX with RobertD502's; Pura X, Pura MAX 1 and 2 and Purobot with Jezza34000's): litter level, waste bin, what the box does (cleaning, a cat inside, paused, maintenance), uses today and the last one, the last cat, litter weight, deodorizer days left, the camera picture, and **Clean** and deodorize buttons. Status chip: *Waste bin full*, *Litter low*, *Replace deodorizer*, offline and errors. In the mini card, one row per litter box.
- **Litter-Robot** (Home Assistant's core integration): Litter-Robot 3 Connect, 4 and 5, with their own drawing (LR4 / LR5 in black or white with the new `illustration_color` option, also in the visual editors; LR3 Connect), the waste drawer gauge and the night light. State from the status code (clean cycle, cat detected, paused, off, faults, drawer almost full / full), waste drawer and litter level in %, cat weight, cycles, and **Clean** starting a clean cycle.
- Jezza34000's integration: the feeder's `feeding` sensor shows its dispensing, and the fountain's `do_not_disturb_state` stops the illustration's flowing water while the period runs. With RobertD502's, a dispensing is shown for 15 s after a manual feed from the card or when the meals or the amount dispensed today rise.

## 1.1.1 - 2026-11-14

### Fixes
- The mini card's visual editor now offers `show_stats`, `show_controls` and `show_camera`: the full card its detail button switches to reads them, and they could only be set in YAML.

## 1.1.0 - 2026-11-13

### Features
- Support for [Jezza34000's PetKit integration](https://github.com/Jezza34000/homeassistant_petkit), next to RobertD502's: both use the `petkit` domain, and the cards read each one's own translation keys. Built from the integration's source, not tested on real devices yet ([#4](https://github.com/juju35/ha-pet-card/issues/4), suggested by @mielikki33).
- Dual-hopper feeders (YumShare Dual-hopper with Camera D4SH, Fresh Element Gemini D4S): each hopper's food level, food dispensed today against the plan per hopper (in portions), and a manual feed with one portion stepper per hopper, sent to each hopper's own entity.
- Single-hopper feeders of that integration: manual feed through the amounts the feeder accepts (grams, or portions up to 10).
- Feeder camera (YumShare feeders): its latest picture at the top of the feeder, a click opens the live stream; hidden while the camera is switched off, or with the new `show_camera: false` option (also in the visual editor).
- Feeder status from that integration's device status, error message and power type (offline, on batteries, battery low), the bowl fill and the battery level while on batteries.
- Fountains of that integration (Eversweet Max Cordless CTW3 and its other Eversweet fountains): water shortage, filter left (% and days) with its own *replace filter* warning, pump running, purified water and energy today, battery level and low battery, power, indicator light and do not disturb; the working mode of the W5 when it has one.

## 1.0.1 - 2026-11-13

### Fixes
- Folding back on a tap elsewhere now works on iOS (Safari and the companion app): a tap on something that is not clickable sent no click to the page, so the popups (manual meal, confirmations) and the detail view of the mini card stayed open. The press and the release are caught instead; a slider dragged out of the card and a scroll do not fold anything, and keyboard clicks still work.
- Leaving the card (another dashboard view, a conditional card hidden) brings it back in its default state, instead of coming back unfolded or with its popup open.

## 1.0.0 - 2026-11-13

First release: **Pet Card** and **Pet Mini Card**, for the feeders and water fountains of the [PetKit integration](https://github.com/RobertD502/home-assistant-petkit). Built from the integration's source and checked on mock data only: not tested on real devices yet.

### Features
- Automatic discovery of the PetKit feeders and fountains through the Home Assistant registries (platform, translation key, device), whatever the entity ids or the language; `devices` picks some of them, by name or device id.
- Feeders: food level (each hopper on a Gemini), status and errors, dispensed today against the planned amount, meals today and the last one, eaten and in the bowl when reported, desiccant days with a reset button.
- Manual feed in an in-card popup at the top of the card: the feeder's fixed amounts, a gram stepper or a portion stepper per hopper, depending on the model.
- Fountains: water level, filter with a reset button, mode, purified water and energy today, power, light and do not disturb.
- Status chip per device and for the whole card; the mini card lists one row per device and what needs doing.
- Mini card detail button switching to the full card and back.
- Visual editors for both cards; 22 languages, English in the bundle and the others loaded on demand.
