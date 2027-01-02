# ha-pet-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-pet-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-pet-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-pet-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-pet-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-pet-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-pet-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-pet-card)](https://github.com/juju35/ha-pet-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-pet-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/images/icon.svg" alt="Pet Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-pet-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

<p align="center">
  <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/images/petkit.png" alt="PetKit" width="64">
  <img src="https://brands.home-assistant.io/litterrobot/icon.png" alt="Litter-Robot" width="64">
  <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/images/petlibro.png" alt="PETLIBRO" width="64">
</p>

Lovelace cards for Home Assistant to keep an eye on smart pet devices (PetKit, Litter-Robot, PETLIBRO, Aqara): food and water levels, filter and desiccant, the litter box's litter and waste bin, today's meals and visits, and a manual feed in two taps. Each device is drawn and animated by what it does. A small pet's cage (a hamster's, say), a cat or a dog can be added by hand, with no integration.

Supported integrations:

- [PetKit](https://github.com/RobertD502/home-assistant-petkit) (RobertD502) — PetKit feeders (Fresh Element Infinity, Solo, Gemini, Mini Pro), Eversweet water fountains and litter boxes (Pura X, Pura MAX).
- [Petkit](https://github.com/Jezza34000/homeassistant_petkit) (Jezza34000) — PetKit feeders, including the YumShare dual-hopper feeder with camera (D4SH), Eversweet water fountains, including the Eversweet Max Cordless (CTW3), and litter boxes (Pura X, Pura MAX, Pura MAX 2, Purobot).
- [Litter-Robot](https://www.home-assistant.io/integrations/litterrobot/) (Home Assistant core) — Whisker's Litter-Robot 3 Connect, 4 and 5 litter boxes.
- [PETLIBRO](https://github.com/jjjonesjr33/petlibro) (jjjonesjr33) — PETLIBRO feeders (Granary, Space, Air, One RFID, Granary Vision), Dockstream fountains and the Luma litter box, drawn as the PetKit ones.
- [MQTT](https://www.home-assistant.io/integrations/mqtt/) (Home Assistant core), through [Zigbee2MQTT](https://www.zigbee2mqtt.io/devices/ZNCWWSQ01LM.html) — the Aqara Smart Pet Feeder C1 (ZNCWWSQ01LM), with its feeding schedule.

Entities are **discovered automatically**, you don't have to pick them one by one, and it works whatever your Home Assistant language.

> [!IMPORTANT]
> **Not tested on real hardware yet.** The cards were built from the PetKit integrations' source code (their entities, translation keys and states) and checked against mock data only. If something shows wrong on your devices, please [open an issue](https://github.com/juju35/ha-pet-card/issues) with your device model and the entities the integration created.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-pet-card&category=plugin)

| Pet Card | Pet Mini Card |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card.png" alt="pet-card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/mini-card.png" alt="pet-mini-card" width="400"> |

## Features

- Two cards: a full **Pet Card** and a compact **Pet Mini Card**
- **Illustrated header** (both cards): the devices stand in a pet corner (window with a cat on its sill, pink bowl, parquet floor) with their own animations, day or night (night with a dark theme, day with a light theme; `illustration_theme` forces it); the round icon takes the status colour (accent, grey when idle or off, orange, red) and carries the PetKit badge
- Automatic discovery of the PetKit and PETLIBRO feeders, water fountains and litter boxes and of the Litter-Robots (all of them by default, or the ones you pick)
- **Animated illustration** of each device next to its levels: kibbles fall into the bowl while a feeder dispenses, the fountain's water flows while its pump runs, the litter box's drum turns while it cleans and a cat peeks out while one is inside; the hoppers, the tank and the litter show their level, a full waste bin or a low hopper blinks and the LED takes the status colour (one or two hoppers, a camera, from the model; a Litter-Robot gets its own drawing, LR4 / LR5 in black or white or LR3 Connect, with its waste drawer gauge and its night light)
- Feeders: food level (or each hopper of a dual-hopper feeder), status, errors, food dispensed today against the planned amount, meals today and the time of the last one, amount eaten and food left in the bowl when the feeder reports them, desiccant days left, battery level while on batteries
- Feeder camera (YumShare feeders): the latest picture, a click opens the live stream
- **Manual feed** in an in-card popup: the feeder's fixed amounts (Solo, Mini Pro, single-hopper feeders), a gram stepper (Infinity, Fresh Element) or one portion stepper per hopper (Gemini, YumShare dual-hopper)
- **Feeding schedule** (Aqara C1): the meals of the day on a timeline, the next one, and each meal added, changed or deleted from the card
- Water fountains: water level, filter left, mode (normal / smart), pump, water purified and energy used today, battery, power, light and do not disturb switches
- Litter boxes: litter level, waste bin, what the box does (cleaning, a cat inside, paused, maintenance), uses today and the last one, the last cat, litter weight, deodorizer days left; **Clean** and deodorize buttons. Litter-Robot: waste drawer and litter level (%), cat weight, cycles, a fault or a cat detected from its status code, **Clean** (a clean cycle)
- **Small pet's cage** (a hamster, a gerbil…, [declared by hand](#small-pets-cage), no integration): temperature and humidity against limits you can set, the days left until the next cleaning (from a date helper, a button or a sensor) with a **Cleaned** button, the sensor's battery and a camera; 19 animals are drawn in their own cage, a cat and a dog on a cushion (hamsters, gerbils, mice, a rat, a guinea pig, a degu, a chinchilla, a rabbit, a ferret, birds…), awake by day or at night as in real life
- Filter and desiccant reset buttons, with a confirmation, once you have replaced them
- Status chip per device and for the whole card: *Food low*, *Low water*, *Replace filter*, *Replace desiccant*, *Waste bin full*, *Waste bin almost full*, *Litter low*, *Replace deodorizer*, *Battery low*, *Offline*, the device's own error message
- Click any value to open its Home Assistant history (more-info dialog)
- Detail button at the top right of the mini card: it switches to the full card and back; a click anywhere outside the card brings the compact view back (the full card's options, `show_stats`, `show_controls`, `show_camera` and `show_illustration`, are set on the mini card too, in its visual editor as well)
- Visual editor in the dashboard UI for both cards (no YAML needed)
- Light and dark mode; English, French, German, Spanish, Serbian (Cyrillic and Latin), Italian, Dutch, European Portuguese, Polish, Romanian, Danish, Swedish, Bulgarian, Russian, Ukrainian, Hungarian, Slovak, Czech, Slovenian, Latvian and Greek
- Single file, no external dependency

## Supported integrations

| Integration | What the cards show |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/images/petkit.png" alt="" width="16"> [PetKit](https://github.com/RobertD502/home-assistant-petkit) by RobertD502 (Marketplace) | Feeders: food level or hoppers, status, error, dispensed / planned today, meals, eaten, food in bowl, desiccant with reset, battery, manual feed, call pet. Fountains: water level, filter with reset, mode, purified water, energy, power, light and do not disturb. Litter boxes (Pura X, Pura MAX): work state, litter level and weight, litter low, waste bin, uses today, last cat, deodorizer, clean and deodorize. Details in [PetKit](#petkit) |
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/images/petkit.png" alt="" width="16"> [Petkit](https://github.com/Jezza34000/homeassistant_petkit) by Jezza34000 (Marketplace) | Feeders: food level or each hopper (YumShare dual-hopper D4SH, Gemini D4S), camera picture, status, error, power type and battery, dispensed / planned today (per hopper on dual-hopper feeders), meals, eaten, bowl fill, desiccant with reset, manual feed (one text per hopper, or the feeder's amounts). Fountains (Eversweet Max Cordless CTW3…): water shortage, filter (% and days) with reset, pump, purified water, energy, battery, power, indicator light and do not disturb. Litter boxes (Pura X, Pura MAX 1 and 2, Purobot): work state, litter level and weight, sand lack, waste bin, a cat inside, uses today, last cat, deodorizer (N50 / N60), camera picture, clean and deodorize; the feeder's own dispensing sensor drives its animation. Details in [PetKit](#petkit) |

| <img src="https://brands.home-assistant.io/litterrobot/icon.png" alt="" width="16"> [Litter-Robot](https://www.home-assistant.io/integrations/litterrobot/) (Home Assistant core) | Litter-Robot 3 Connect, 4 and 5: status code (cycle, cat detected, paused, off, faults, drawer full), waste drawer (%), litter level (%, LR4 / LR5), cat weight, cycles, night light, clean cycle. Details in [Litter-Robot](#litter-robot) |
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/images/petlibro.png" alt="" width="16"> [PETLIBRO](https://github.com/jjjonesjr33/petlibro) by jjjonesjr33 (Marketplace) | Feeders (Granary, Space, Air, One RFID, Granary Vision): food low (or each hopper), dispensed and meals today, desiccant days with reset, battery, camera, **Feed** (the amount set on the feeder). Fountains (Dockstream, Dockstream 2): filter days, battery. Litter box (Luma): what it does, waste bin, error, **Clean**. Drawn with the PetKit pictures |
| [MQTT](https://www.home-assistant.io/integrations/mqtt/) (Home Assistant core), through [Zigbee2MQTT](https://www.zigbee2mqtt.io/devices/ZNCWWSQ01LM.html) | Aqara Smart Pet Feeder C1: portions and weight dispensed today, last meal and what started it, feeding schedule (shown and edited), schedule / manual mode, error, portion weight, LED off at night, child lock, manual feed. Details in [Aqara](#aqara) |

Any other feeder, fountain or litter box (Tuya, Xiaomi, ESPHome…) can be shown from its entities: see [Devices set by hand](#devices-set-by-hand).

Both PetKit integrations use the `petkit` domain: install one of them, not both. PetKit purifiers and pets are left out for now: they are not shown, and do not get in the way.

## Prerequisites

Home Assistant 2024.8 or later, and one of the PetKit integrations (both available in the Marketplace), [RobertD502's](https://github.com/RobertD502/home-assistant-petkit) or [Jezza34000's](https://github.com/Jezza34000/homeassistant_petkit), installed and configured with your PetKit account.

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-pet-card&category=plugin)

Then click **Install**, and reload your browser when the Marketplace asks you to. The resource is `/local/community/ha-pet-card/pet-card.js`.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-pet-card` — Type: **Dashboard**
3. Open **Pet Card** and click **Install**
4. Clear your browser cache and refresh

### Manual

1. Download `pet-card.js` and the `pet-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-pet-card/releases/latest)
2. Copy them all to `/config/www/` (without the translation files, the cards show in English)
3. Go to **Settings → Dashboards → ⋮ → Resources** → Add resource:
   - URL: `/local/pet-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

### Visual editor

Edit a dashboard, click **Add card** and search for **Pet Card** or **Pet Mini Card**. Every feeder and fountain is shown by default; tick the ones you want to keep only those, set an optional title, choose what to display and the language. The preview updates live, and options left at their default are kept out of the generated YAML.

### Minimal

```yaml
type: custom:pet-card
```

```yaml
type: custom:pet-mini-card
```

### Full options

```yaml
type: custom:pet-card
devices:
  - Kitchen feeder
  - Living room fountain
title: Pets
illustration: true
illustration_theme: auto
show_title: true
show_subtitle: true
show_stats: true
show_controls: true
show_camera: true
show_illustration: true
illustration_color: white
language: fr
```

```yaml
type: custom:pet-mini-card
devices:
  - Kitchen feeder
  - Living room fountain
title: Pets
illustration: true
illustration_theme: night
show_stats: true
show_controls: true
show_camera: true
show_illustration: true
zoom: true
language: fr
```

### Options reference

| Option | Card | Default | Description |
|---|---|---|---|
| `devices` | both | All | Devices to show, in this order: their name (as in Home Assistant) or their device id (set by the visual editor). Feeders first, then fountains, then litter boxes, when left out. An item can also be a device set by hand (YAML only, see [Devices set by hand](#devices-set-by-hand)) or a [small pet's cage](#small-pets-cage) (the visual editor edits the first one, in its own section) |
| `title` | both | `Pets` (translated) | Card title |
| `illustration` | both | `true` | Illustrated header: the devices (up to three) in a pet corner with their animations; `false` keeps the classic header |
| `animations` | both | `true` | The animations and the transitions: `false` stops everything that moves in this card, as the reduced motion setting of the system does for all of them |
| `illustration_theme` | both | `auto` | Header picture: `auto` (follows the Home Assistant theme: night with a dark theme, day with a light theme), `day` or `night` |
| `show_title` | both | `true` | Show the title in the header (e.g. `false` under a section heading of your own) |
| `show_subtitle` | both | `true` | Show the subtitle (the devices' names) under the title |
| `show_stats` | both | `true` | Today's figures: dispensed, meals, eaten, in the bowl, desiccant; purified water and energy for the fountains; uses, last cat, litter weight and deodorizer for the litter boxes |
| `show_schedule` | both | `true` | The feeding schedule of a feeder that has one (Aqara C1) |
| `show_pet` | both | `true` | The section (the row on the mini card) of the [pets set by hand](#small-pets-cage); `false` leaves them in the header's picture, where their alerts still show. A card of pets alone keeps them |
| `show_controls` | both | `true` | Buttons: feed, call pet, power, mode, light, do not disturb, filter and desiccant resets, clean and deodorize, and the cage's Cleaned |
| `show_camera` | both | `true` | The camera's latest picture (YumShare feeders and camera litter boxes, Jezza34000's integration); a click opens the live stream |
| `show_illustration` | both | `true` | The animated illustration of each device, next to its levels |
| `illustration_color` | both | `auto` | Colour of the Litter-Robot 4 / 5 drawing, which the integration does not report: `auto` (black), `black` or `white` |
| `zoom` | mini | `true` | Detail button at the top right: switches to the full card and back (`false` removes it). The full card shown follows `show_stats`, `show_controls`, `show_camera` and `show_illustration`, also set on the mini card |
| `language` | both | Auto | Force language: `en`, `fr`, `de`, `es`, `sr`, `sr-Latn`, `it`, `nl`, `pt`, `pl`, `ro`, `da`, `sv`, `bg`, `ru`, `uk`, `hu`, `sk`, `cs`, `sl`, `lv` or `el` (auto-detects from HA settings) |

## PetKit

The cards read the entities of the PetKit integrations, [RobertD502's](https://github.com/RobertD502/home-assistant-petkit) and [Jezza34000's](https://github.com/Jezza34000/homeassistant_petkit), through the Home Assistant registries (`platform: petkit`, the entity's `translation_key` and its device), whatever their entity ids or language. Both use the `petkit` domain; each role below lists RobertD502's key, then Jezza34000's. A device is a feeder when it has a food level, a feeder status, a desiccant sensor or a manual feed text, a fountain when it has a water level or shortage, a filter or a purified water sensor, and a litter box when it has a litter level, a work state, a waste bin or a sand lack sensor.

| Card | RobertD502 (`translation_key`) | Jezza34000 (`translation_key`) |
|---|---|---|
| Food level | `food_left` (%) when the feeder reports it, else `food_level` (binary, *on* = low); `food_level_hopper_one` / `_two` on a Gemini | `food_left` (%), else `food_level` (binary, *on* = empty); `food_level_1` / `_2` on dual-hopper feeders (D4S, D4SH), shown instead of `food_left` |
| Camera | — | `camera` (camera entity, YumShare D4H / D4SH), hidden while the `camera` switch is off |
| Status chip | `feeder_status` (*offline*, *on_batteries*), `error` (any message but *no_error*), `battery_status` (*low*) | `device_status` (*offline*, *online_battery*), `error_message` (any message but *No error*), `power_type` (*on_battery*, *on_battery_low*) |
| Dispensed today | `dispensed`, against `planned` | `total_dispensed`, against `total_planned`; per hopper `total_dispensed_hopper_1` / `_2` against `total_planned_hopper_1` / `_2` (portions) |
| Meals today | `times_dispensed`; *last meal* is when that count last changed | `times_dispensed`, same |
| Eaten today / In the bowl | `amount_eaten`, `food_in_bowl` (feeders that weigh the bowl) | `amount_eaten`, `food_in_bowl`, else `food_bowl_percentage` (%) |
| Desiccant | `desiccant_days_remaining` (orange from 5 days, red at 0), reset with `reset_desiccant` | `desiccant_left_days`, reset with `reset_desiccant` |
| Battery (feeder) | — | `battery_level` (%, only while on batteries) |
| Manual feed | `manual_feed`: a `select` of amounts (Solo, Mini Pro), a `number` in grams (Infinity, Fresh Element) or a `text` of portions per hopper `a,b` (Gemini) | `manual_feed_dual_h1` / `_h2`: a `text` per hopper, in portions (D4S, D4SH: one feed per hopper with portions); `manual_feed_single`: a `text` taking one of the amounts of its pattern (grams above 10, else portions) |
| Call pet | `call_pet` (Solo) | `call_pet` (D3) |
| Water | `water_level` (binary, *on* = low) | `lack_warning` (binary, *on* = low) |
| Filter | `filter` (%, orange from 20 %, red from 5 %), reset with `reset_filter` | `filter_percent` (%), `filter_left_days`, `replace_filter` (binary), reset with `reset_filter` |
| Mode | `mode` (*normal*, *smart*) | `working_mode` (W5 only; the CTW3 has none) |
| Pump | — | `pump_running` (binary) |
| Purified today / Energy today | `purified_water_today`, `energy_usage` | `purified_water`, `today_pump_run_time` (kWh) |
| Battery (fountain) | — | `battery` (%), `low_battery` (binary) |
| Power, Light, Do not disturb | `power`, `light`, `do_not_disturb` switches | `power`, `indicator_light`, `do_not_disturb` switches; `do_not_disturb_state` (binary) stops the flowing water of the illustration while the period runs |
| Dispensing (illustration) | — (shown for 15 s after a manual feed from the card, or when `times_dispensed` / `dispensed` rise) | `feeding` (binary), else as RobertD502's |
| Litter box state | `max_work_state` (Pura MAX): cleaning, dumping, levelling → *Cleaning*; a pet approaching, using or entering → *Cat inside*; paused, maintenance; a system error → *Error* | `litter_state`, same states |
| Litter | `litter_level` (%, orange from 20 %), `litter` (binary, *on* = low), `litter_weight` | `litter_level` (%), `sand_lack` (binary, *on* = low), `litter_weight` |
| Waste bin | `wastebin` (binary, *on* = full) | `waste_bin` (binary, *on* = full) |
| Cat inside | the work state | `toilet_occupied` (binary), and the work state |
| Uses today, Last cat | `times_used` (*last use* is when it last changed), `last_used_by` | `times_used`, `last_used_by` |
| Deodorizer | `n50_odor_eliminator` (days, Pura MAX), else `deodorizer_level` (%, Pura X) | `odor_eliminator_n50_left_days`, else `odor_eliminator_n60_left_days` (days) |
| Status chip (litter box) | `error` (any message but *no_error*) | `device_status` (*offline*), `error_message` (any message but *No error*) |
| Clean, Deodorize | `start_cleaning`, `odor_removal` buttons | `start_scoop`, `deodorize` buttons |

Turning a fountain off and resetting a filter or a desiccant ask for a confirmation first; turning it on, the mode, the light, do not disturb, clean and deodorize act at once (the litter box itself waits while a cat is inside).

**Last meal**: PetKit has no "last meal" sensor, so the card shows when the count of meals of the day last changed. After a Home Assistant restart, that time is the restart until the next meal.

## Litter-Robot

The cards read the entities of Home Assistant's [Litter-Robot integration](https://www.home-assistant.io/integrations/litterrobot/) (`platform: litterrobot`) the same way: a device is a Litter-Robot when it has the `litter_box` vacuum, a `waste_drawer` or a `status_code` sensor. Its Feeder-Robot and pets are left out.

| Card | `translation_key` |
|---|---|
| State | `status_code`: `ccp`, `ec` (and powering up) → *Cleaning*; `cd`, `cst`, `csi` → *Cat inside*; `p` → *Paused*; `off` → *Off*; `offline`; `br`, `csf`, `scf`, `dhf`, `dpf`, `hpf`, `otf`, `pd`, `spf` → *Error* with the fault as Home Assistant names it; else the `litter_box` vacuum's state |
| Waste bin | `waste_drawer` (%, orange from 80 %, red at 100 %); `df1` / `df2` → *Waste bin almost full*, `dfs` / `sdf` → *Waste bin full* |
| Litter | `litter_level` (%, LR4 / LR5, orange from 20 %) |
| Cat weight, Cycles | `pet_weight` (in its unit), `total_cycles` |
| Night light (illustration) | `night_light` light (LR5), `globe_light` select set to *on* (LR4), `night_light_mode` switch (LR3) |
| Clean | `vacuum.start` on the `litter_box` vacuum (a clean cycle) |

## Devices set by hand

A `devices` item can be an object (YAML only, [#29](https://github.com/juju35/ha-pet-card/issues/29)): a device made of any entities — a Tuya feeder, say — or entities added to (or replacing those of) a device the card found, with `device:` its name or id. Each key of `entities` is a role the card reads; the visual editor keeps these items as written.

```yaml
type: custom:pet-card
devices:
  - name: Kitchen feeder
    kind: feeder                 # feeder (default), fountain or litter
    capacity: 1500               # the tank's weight when full, for the food bar (optional)
    entities:
      camera: camera.feeder
      food_weight: input_number.feeder_food_left   # a sensor or an input_number, in g
      reset_food: button.feeder_reset_tank         # a button, an input_button or a script
      feed: number.feeder_portions                 # a number / input_number (amount picked in the popup), a select, or a button
    feed_buttons:                # buttons that dispense at once, labelled with their name
      - entity: button.feeder_feed_1
        name: "1"
      - entity: script.feeder_feed_2
        name: "2"
  - device: Hallway feeder       # a found device, with a camera of another integration
    entities:
      camera: camera.hallway
```

| Role | Kind | Entity |
|---|---|---|
| `camera` | feeder, litter | Camera: its latest picture, a click opens the stream (`camera_switch`: a switch that turns it off) |
| `food_weight` | feeder | Food left by its weight (a sensor or an `input_number`): a bar against `capacity` (orange at 10 %), the weight alone without it |
| `reset_food` | feeder | Reset of the tank once refilled, on the food row, asked first |
| `feed` | feeder | Manual feed: a `number` / `input_number` (an amount picked in the popup), a `select`, or a `button` / `input_button` / `script` (dispenses at once) |
| `food`, `food_left`, `desiccant`, `reset_desiccant`, `dispensed`, `planned`, `times`, `eaten`, `bowl`, `bowl_pct`, `battery_pct`, `call_pet` | feeder | As for the PetKit feeders: food low (binary sensor), food left (%), desiccant days and its reset button, today's figures, battery (%), call pet button |
| `water`, `filter`, `reset_filter`, `mode`, `power`, `pump`, `light`, `dnd`, `purified`, `energy`, `battery_pct` | fountain | As for the PetKit fountains |
| `state`, `litter`, `litter_low`, `bin_full`, `occupied`, `times_used`, `deodorizer`, `clean`, `deodorize` | litter | As for the PetKit litter boxes |

### Manual feed

The **Feed** button opens a popup at the top of the card with the amounts the feeder accepts, then **Feed** dispenses them:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-feed.png" alt="feed popup" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-feed-dark.png" alt="feed popup dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-feed-gemini.png" alt="feed popup, two hoppers" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-feed-gemini-dark.png" alt="feed popup, two hoppers dark" width="400"> |

## Aqara

The Aqara Smart Pet Feeder C1 (ZNCWWSQ01LM) is read through Zigbee2MQTT and the MQTT integration (`platform: mqtt`). Its entities have no translation key: the card finds the feeder from its manufacturer and model, and each role from the end of the entity id (`sensor.<device>_schedule`), so keep the ids Zigbee2MQTT gives, in English, or name the roles by hand (see [Devices set by hand](#devices-set-by-hand)).

| Card | Entity |
|---|---|
| Today | `sensor.*_portions_per_day`, against the portions planned today by the schedule |
| Dispensed today | `sensor.*_weight_per_day` |
| Last meal | `sensor.*_feeding_size` and `sensor.*_feeding_source` (schedule, button or remote); its time is when the portions of the day last changed |
| Schedule, Next meal | `sensor.*_schedule` |
| Schedule / Manual | `select.*_mode` |
| Portion weight | `number.*_portion_weight` |
| Feed | `number.*_serving_size` (only when the amount changes), then `select.*_feed` set to `START` |
| LED off at night, Child lock | `switch.*_led_indicator`, `switch.*_child_lock` (or a `lock`) |
| Status chip | `binary_sensor.*_error` |

**Changing the schedule** publishes the whole list to `zigbee2mqtt/<device name>/set` (`mqtt.publish`). The name is the device's one in the MQTT integration; with another base topic or name, set `topic` on the device (YAML only):

```yaml
type: custom:pet-card
devices:
  - device: Kibble feeder
    topic: zigbee2mqtt/kibble_feeder
```

Home Assistant keeps at most 255 characters of a sensor's state, about four meals: the card refuses a longer schedule, and never writes over one it cannot read. In manual mode, the meals of the schedule are not served.

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-aqara.png" alt="Aqara C1 feeder" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-aqara-dark.png" alt="Aqara C1 feeder dark" width="400"> |

## Small pet's cage

A cage for a small pet (a hamster, a gerbil…) has no integration: you declare it as an item of `devices` with `kind: habitat` (YAML; the visual editor has a section for the first one). `animal` picks [the pet that is drawn](#the-animals), in its own cage: a nocturnal one (a hamster) sleeps by day and is awake at night, the others the other way round. The night follows `sun.sun` when you have it (below the horizon), else the hour in Home Assistant's time zone (from 8 pm to 6 am).

```yaml
type: custom:pet-card
devices:
  - kind: habitat
    name: Hamster
    animal: hamster
    cage: terrarium
    entities:
      temperature: sensor.hamster_cage_temperature
      humidity: sensor.hamster_cage_humidity
      battery_pct: sensor.hamster_cage_battery
      cleaned: input_datetime.hamster_cage_cleaned   # or an input_button, or a date / timestamp sensor
      camera: camera.hamster_cage                    # shown only when set
    cleaning_days: 14
    temp_min: 18
    temp_max: 26
    humidity_min: 40
    humidity_max: 70
```

All of it but `kind` is optional; each row, tile and alert only exists for the entities you give. The options above are the defaults.

| Option | Default | Description |
|---|---|---|
| `name` | | Name of the cage (else the first entity's name, or the animal's) |
| `animal` | `hamster` | The pet drawn in the cage, see [The animals](#the-animals) |
| `cage` | `terrarium` | The hamster's cage: `terrarium` (glass) or `bars` (a barred cage on a tray); every other animal has its own |
| `entities.temperature` | | Temperature sensor (°C or °F) |
| `entities.humidity` | | Humidity sensor (%) |
| `entities.battery_pct` | | Battery level of the sensors (%) |
| `entities.cleaned` | | When the cage was last cleaned: an `input_datetime` (date), an `input_button` (its last press) or a read-only sensor holding a date or a timestamp |
| `entities.camera` | | Camera: its latest picture, a click opens the stream (`show_camera: false` hides it) |
| `cleaning_days` | `14` | Days between two cleanings (a number above 0) |
| `temp_min`, `temp_max` | [the animal's](#the-animals) (`18`, `26` for a hamster) | Comfortable temperatures, in the sensor's own unit. For a sensor in °F the defaults are converted (64.4 and 78.8 °F for a hamster), the ones you set are taken as they are |
| `humidity_min`, `humidity_max` | `40`, `70` | Comfortable humidity (%) |

An option that is not a number (or a `cleaning_days` that is not above 0) falls back to its default; `0` is a valid limit. So does an unknown `animal` or `cage`.

The default temperatures follow the [`animal`](#the-animals), the default humidity is the same for all: set the ones your pet needs.

What the status chip says, in this order (the first one is shown, the others are in its tooltip):

| Status | When |
|---|---|
| *Too hot* / *Too cold* (red) | More than 4 °C (7.2 °F) over `temp_max`, or more than 8 °C (14.4 °F) under `temp_min` |
| *Too hot* / *Too cold* (orange) | Over `temp_max` or under `temp_min` (exactly at a limit is fine) |
| *Offline* | The temperature sensor is missing, unavailable or unknown, or nothing but a helper (an `input_datetime` or an `input_button`, which are never unavailable) answers |
| *Too humid* / *Too dry* | Over `humidity_max` or under `humidity_min` |
| *Cleaning due* | `cleaning_days` days or more since the last cleaning (no alert while the date is unknown) |
| *Battery low* | The battery is at 10 % or less |
| *Asleep* / *Active* | Nothing to report: the pet sleeps, or is awake (at night for a nocturnal one, by day for the others) |

The days since the last cleaning are calendar days in Home Assistant's time zone, not 24 hour slices: cleaned yesterday evening, it is "yesterday" this morning. The card shows the days left until the next cleaning (a bar of the interval that is left), the battery, and when the cage was last cleaned.

### The animals

| `animal` | Awake | Temperatures | Cage |
|---|---|---|---|
| `cat`, `dog` | By day | 15–28 °C | None: a cushion on the floor |
| `hamster` | At night | 18–26 °C | Glass terrarium, or a barred cage (`cage: bars`), with a wheel |
| `russian_hamster`, `roborovski` | At night | 18–26 °C | Each its own, with a wheel |
| `duprasi` (fat-tailed gerbil), `mouse`, `spiny_mouse`, `rat` | At night | 18–26 °C | Each its own |
| `chinchilla` | At night | 10–21 °C | Its own |
| `gerbil`, `degu` | By day | 18–26 °C | Each its own |
| `guinea_pig` | By day | 18–24 °C | Its own |
| `rabbit` | By day | 16–22 °C | Its own |
| `ferret` | By day | 15–24 °C | Its own |
| `canary`, `budgie`, `zebra_finch`, `lovebird`, `cockatiel`, `grey_parrot` | By day | 18–27 °C | Bird cages |

The temperatures are the default `temp_min` and `temp_max`, taken from general veterinary references: your pet's age, health or breed may call for others, ask your veterinarian.

A cat or a dog needs no entity: it is then only drawn, and never *Offline*. With `show_pet: false`, it stays next to the feeder in the header:

```yaml
type: custom:pet-card
devices:
  - Kitchen feeder
  - kind: habitat
    animal: dog
show_pet: false
```

The visual editor lists them by name, and shows the choice of the cage for the hamster only.

### Recording a cleaning

The **Cleaned** button (with `show_controls`) asks first, then records the cleaning now: it sets an `input_datetime` to the current time (`input_datetime.set_datetime`) or presses an `input_button`. A read-only sensor, or an `input_datetime` that holds a time but no date, shows no button.

To create the helper: **Settings → Devices & services → Helpers → Create helper → Date and/or time**, name it (*Hamster cage cleaned*), tick **Date** only (leave **Time** off) and create it. Its entity is `input_datetime.hamster_cage_cleaned`: put it under `entities.cleaned`, and set it once to the day of the last cleaning from its more-info dialog. An `input_button` (**Create helper → Button**) works too: press it after each cleaning.

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-habitat.png" alt="small pet's cage" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-habitat-dark.png" alt="small pet's cage dark" width="400"> |

## Screenshots

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card.png" alt="card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-dark.png" alt="card dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/mini-card.png" alt="mini card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/mini-card-dark.png" alt="mini card dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/mini-card-zoom.png" alt="mini card zoomed in" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/mini-card-zoom-dark.png" alt="mini card zoomed in dark" width="400"> |

YumShare Dual-hopper with Camera (D4SH) and Eversweet Max Cordless (CTW3), with Jezza34000's integration: the camera picture, each hopper, the portions dispensed per hopper, the fountain's pump, filter days and battery:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-yumshare.png" alt="YumShare feeder and Eversweet Max fountain" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-yumshare-dark.png" alt="YumShare feeder and Eversweet Max fountain dark" width="400"> |

Fresh Element Gemini, two hoppers (the second one low), with the amount eaten and the food left in the bowl:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-gemini.png" alt="Gemini feeder" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-gemini-dark.png" alt="Gemini feeder dark" width="400"> |

Litter boxes: Pura MAX 2 with Jezza34000's integration (a cat inside) and Pura MAX with RobertD502's, litter level, waste bin, today's uses, the last cat, litter weight and deodorizer:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-litter.png" alt="litter boxes" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-litter-dark.png" alt="litter boxes dark" width="400"> |

Litter-Robot 4 and Litter-Robot 3 Connect: waste drawer gauge, litter level, cat weight and cycles:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-litter-robot.png" alt="Litter-Robots" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-litter-robot-dark.png" alt="Litter-Robots dark" width="400"> |

Things to do: food low, desiccant to replace, low water and filter to replace:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-alerts.png" alt="alerts" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-alerts-dark.png" alt="alerts dark" width="400"> |

### Animations

The illustrations follow what the devices do. A YumShare feeder dispensing: kibbles fall from both hoppers into the bowl, the LED blinks blue:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-dispense.gif" alt="feeder dispensing animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-dispense-dark.gif" alt="feeder dispensing animation dark" width="400"> |

A fountain: the water flows and ripples while the pump runs, stops with it, then starts again:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-fountain.gif" alt="fountain pump animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-fountain-dark.gif" alt="fountain pump animation dark" width="400"> |

A litter box: its drum turns while it cleans, then a cat comes in (the LED turns orange) and leaves:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-litter-clean.gif" alt="litter box cleaning animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-litter-clean-dark.gif" alt="litter box cleaning animation dark" width="400"> |

A Litter-Robot 4: its globe turns through a clean cycle, the drawer gauge rises, then a cat is detected under the night light:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-litter-robot-cycle.gif" alt="Litter-Robot cycle animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-litter-robot-cycle-dark.gif" alt="Litter-Robot cycle animation dark" width="400"> |

A cat in the litter box: it comes in (the LED turns orange), blinks and twitches an ear, then leaves:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-litter-cat.gif" alt="cat in the litter box animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-litter-cat-dark.gif" alt="cat in the litter box animation dark" width="400"> |

A Litter-Robot 3 Connect: its round globe turns through a clean cycle, the waste drawer fills up (the gauge turns red and the drawer blinks), then the night light comes on:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-litter-robot-lr3-cycle.gif" alt="Litter-Robot 3 Connect cycle animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-litter-robot-lr3-cycle-dark.gif" alt="Litter-Robot 3 Connect cycle animation dark" width="400"> |

A litter box needing care: the waste bin fills up and blinks, the litter runs low, then both are dealt with:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-litter-full.gif" alt="litter box full waste bin animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-litter-full-dark.gif" alt="litter box full waste bin animation dark" width="400"> |

A dual-hopper feeder running low: each hopper's window blinks in turn, then both are refilled:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-feeder-low.gif" alt="feeder low hopper animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-feeder-low-dark.gif" alt="feeder low hopper animation dark" width="400"> |

A small pet's cage by day: the hamster sleeps in its bedding, it breathes slowly and a "z" floats up:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-habitat-asleep.gif" alt="sleeping hamster animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-habitat-asleep-dark.gif" alt="sleeping hamster animation dark" width="400"> |

And at night, with the sun down: it runs in its wheel, the wheel turns and its legs move:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-habitat-active.gif" alt="running hamster animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-habitat-active-dark.gif" alt="running hamster animation dark" width="400"> |

The other hamsters at night (`animal: hamster` with `cage: bars`, `russian_hamster`, `roborovski`):

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-habitat-hamsters.gif" alt="hamsters animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-habitat-hamsters-dark.gif" alt="hamsters animation dark" width="400"> |

The other nocturnal animals (`duprasi`, `mouse`, `spiny_mouse`, `rat`, `chinchilla`):

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-habitat-night.gif" alt="nocturnal animals animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-habitat-night-dark.gif" alt="nocturnal animals animation dark" width="400"> |

The animals awake by day (`gerbil`, `guinea_pig`, `degu`, `rabbit`, `ferret`):

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-habitat-day.gif" alt="animals awake by day animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-habitat-day-dark.gif" alt="animals awake by day animation dark" width="400"> |

The birds (`canary`, `budgie`, `zebra_finch`, `lovebird`, `cockatiel`, `grey_parrot`), awake by day too:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-habitat-birds.gif" alt="birds animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-habitat-birds-dark.gif" alt="birds animation dark" width="400"> |

A cat and a dog, awake by day:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-habitat-house.gif" alt="cat and dog animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-habitat-house-dark.gif" alt="cat and dog animation dark" width="400"> |

The same ones asleep, the nocturnal ones by day and the others at night:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-habitat-asleep-night.gif" alt="nocturnal animals asleep animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-habitat-asleep-night-dark.gif" alt="nocturnal animals asleep animation dark" width="400"> |

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-habitat-asleep-day.gif" alt="diurnal animals asleep animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-habitat-asleep-day-dark.gif" alt="diurnal animals asleep animation dark" width="400"> |

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-habitat-asleep-house.gif" alt="cat and dog asleep animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-habitat-asleep-house-dark.gif" alt="cat and dog asleep animation dark" width="400"> |

The feed popup: an amount is picked, then the popup is cancelled.

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-feed.gif" alt="feed popup animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-feed-dark.gif" alt="feed popup animation dark" width="400"> |

Levels: the water runs low (the fountain's tank empties and its LED blinks red) and the filter runs out, the bars and colours follow, then both are back to normal.

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-levels.gif" alt="levels animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/card-levels-dark.gif" alt="levels animation dark" width="400"> |

The mini card's detail button: the full card, then back to the compact view.

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/mini-card-zoom.gif" alt="mini card zoom animation" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-pet-card/main/screenshots/mini-card-zoom-dark.gif" alt="mini card zoom animation dark" width="400"> |

## Status colours

| Item | Orange | Red |
|---|---|---|
| Food | low (or 10 % and less left) | — |
| Water | low | — |
| Filter | 20 % and less | 5 % and less |
| Desiccant | 5 days and less | 0 days |
| Feeder | on batteries, battery low | offline, error |
| Litter | 20 % and less, or low | — |
| Waste bin | almost full (Litter-Robot: 80 %) | full |
| Deodorizer | 5 days and less | 0 days |
| Litter box | — | offline, error |
| Battery | 25 % and less | 10 % and less |

## Development

```bash
npm install
npm run build        # bundles src/pet-card.js into dist/pet-card.js
npm run check        # builds and checks the card (run in CI)
npm test             # unit tests, on the mock PetKit registries
npm run screenshots  # renders the cards with mock data (scripts/mock-states.mjs) into screenshots/, PNG and animated GIF (needs ffmpeg)
```

The **Screenshots** workflow re-renders `screenshots/` on every pull request touching `src/`, `scripts/` or `package-lock.json` (a Playwright/Chromium bump changes the rendering) and commits the refreshed captures onto the pull request's branch, so the README always matches the code.

The source is split into ES modules under `src/` (entry `src/index.js`); `npm run build` assembles them (`scripts/bundle.mjs`) into the single file the Marketplace serves.

`dist/` is not committed: `npm run build` creates it locally, CI builds it on every push, and the release workflow attaches the built file to the release, which is where the Marketplace installs it from.

Another integration (another brand of feeders or fountains) is an adapter in `PLATFORMS` (`src/pet-card.js`): its device kinds and the entity of each role.

### Releasing

1. Bump `version` in `package.json`
2. Add a `## <version>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-pet-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it builds the card, creates the tag and the GitHub release with the changelog section as notes, and attaches `pet-card.js`

## Translations

The cards auto-detect the language from your Home Assistant settings. Currently supported:

| Language | Code |
|---|---|
| English | `en` |
| Français | `fr` |
| Deutsch | `de` |
| Español | `es` |
| Српски | `sr` |
| Srpski (latinica) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (European) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

## Credits

PetKit devices are made by [PetKit](https://www.petkit.com); their Home Assistant integrations are projects by [RobertD502](https://github.com/RobertD502/home-assistant-petkit) and [Jezza34000](https://github.com/Jezza34000/homeassistant_petkit). This card is not affiliated with PetKit.

## License

[MIT](https://github.com/juju35/ha-pet-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
