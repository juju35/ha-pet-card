// The cards' logic, run on the mock PetKit registries (scripts/mock-states.mjs) without a browser: discovery,
// device status, the actions and their service calls.
import assert from "node:assert/strict";
import { test } from "node:test";
import { devices, entities, FEEDER_OPTIONS, states } from "../scripts/mock-states.mjs";
import { load } from "./load.mjs";

const { resolve, findDevices, feedSpec, feedDefault, feedListSpec, feedDualSpec, PetCard, PetMiniCard, PetCardEditor, PetMiniCardEditor, STRINGS, deviceIds, withYamlDevices } = load("pet-card.js", [
  "resolve",
  "findDevices",
  "feedSpec",
  "feedDefault",
  "feedListSpec",
  "feedDualSpec",
  "PetCard",
  "PetMiniCard",
  "PetCardEditor",
  "PetMiniCardEditor",
  "deviceIds",
  "withYamlDevices",
  "STRINGS",
]);

const hassWith = (overrides = {}) => {
  const next = { ...states };
  for (const [id, o] of Object.entries(overrides)) next[id] = { ...next[id], ...o };
  const calls = [];
  return { states: next, entities, devices, language: "en", locale: { language: "en" }, calls, callService: (d, s, data) => calls.push([d, s, data]) };
};

// A card with a config and hass, rendering to a string (no DOM in the tests).
const card = (Cls, config = {}, overrides) => {
  const c = new Cls();
  c._update = () => {};
  c.setConfig(config);
  c.hass = hassWith(overrides);
  return c;
};

// A click on an element of the rendered card, found by its data attributes.
// The guard after a popup closes (a double click on OK) is for a user's clicks: the tests click on purpose.
const click = (c, dataset, attrs = {}) => {
  c._dialogClosedAt = 0;
  c._onClick({ composedPath: () => [{ dataset, getAttribute: (n) => attrs[n] ?? null }], stopPropagation() {} });
};
// Service calls are made on the next microtask.
const settle = () => new Promise((r) => setImmediate(r));
// Values built in the card's own context (other Array / Object prototypes), as plain data.
const plain = (v) => JSON.parse(JSON.stringify(v));

test("discovery: feeders first, then fountains, then litter boxes; unsupported PetKit devices left out", () => {
  const list = resolve(hassWith());
  assert.deepEqual(
    plain(list.map((d) => [d.id, d.kind])),
    [
      ["d4sh", "feeder"],
      ["solo", "feeder"],
      ["gemini", "feeder"],
      ["ctw3", "fountain"],
      ["fountain", "fountain"],
      ["t4", "litter"],
      ["lr3", "litter"],
      ["lr4", "litter"],
      ["litter", "litter"],
    ]
  );
  const solo = list[1];
  assert.equal(solo.name, "Kitchen feeder");
  assert.equal(solo.model, "Fresh Element Solo");
  assert.equal(solo.entities.feed, "select.distributeur_cuisine_repas_manuel");
  assert.equal(solo.entities.food, "binary_sensor.distributeur_cuisine_niveau");
  assert.equal(list[2].entities.feed, "text.distributeur_double_repas_manuel");
  assert.equal(list[4].entities.power, "switch.fontaine_salon_alimentation");
  assert.equal(list[4].entities.reset_filter, "button.fontaine_salon_reinit_filtre");
});

test("discovery follows the registries, not the entity ids", () => {
  const h = hassWith();
  const renamed = Object.fromEntries(Object.entries(h.entities).map(([id, e]) => [id, { ...e }]));
  renamed["sensor.fontaine_salon_filtre"] = { ...renamed["sensor.fontaine_salon_filtre"], translation_key: "something_else" };
  const list = resolve({ ...h, entities: renamed });
  assert.equal(list.find((d) => d.id === "fountain").entities.filter, undefined);
});

test("devices option: ids or names, unknown ones reported", () => {
  const h = hassWith();
  assert.equal(findDevices(h, {}).devices.length, 9);
  assert.deepEqual(
    plain(findDevices(h, { devices: ["fountain", "kitchen FEEDER"] }).devices.map((d) => d.id)),
    ["fountain", "solo"]
  );
  assert.equal(findDevices(h, { devices: ["nope"] }).error, "unknown_device");
  assert.equal(findDevices({ states: {} }, {}).error, "no_registry");
  assert.equal(findDevices({ states: {}, entities: {}, devices: {} }, {}).error, "no_devices");
});

test("status: normal, then alerts in order of importance", () => {
  const c = card(PetCard);
  const [, solo, gemini, , fountain] = resolve(c.hass);
  assert.equal(c._status(solo).key, "normal");
  assert.equal(c._status(gemini).key, "food_low");
  assert.equal(c._status(fountain).key, "running");
  const bad = card(PetCard, {}, {
    "sensor.distributeur_cuisine_erreur": { state: "Feeder jammed" },
    "sensor.distributeur_cuisine_deshydratant": { state: "0" },
    "binary_sensor.fontaine_salon_niveau_eau": { state: "on" },
    "switch.fontaine_salon_alimentation": { state: "off" },
  });
  const st = bad._status(solo);
  assert.equal(st.key, "error");
  assert.equal(st.title, "Feeder jammed");
  assert.deepEqual(plain(st.alerts.map((a) => a.key)), ["error", "replace_desiccant"]);
  const f = bad._status(fountain);
  assert.equal(f.key, "off");
  assert.deepEqual(plain(f.alerts.map((a) => a.key)), ["water_low"]);
  assert.equal(bad._overall([solo]).cls, "crit");
});

test("status: a device whose entities are all unavailable is unavailable", () => {
  const off = Object.fromEntries(Object.keys(states).filter((id) => id.includes("fontaine")).map((id) => [id, { state: "unavailable" }]));
  const c = card(PetCard, { devices: ["fountain"] }, off);
  const fountain = resolve(c.hass).find((d) => d.id === "fountain");
  assert.equal(c._status(fountain).key, "unavailable");
  assert.equal(c._overall([fountain]).key, "unavailable");
});

test("render: full card shows the devices, the mini card one row each and the alerts", () => {
  const full = card(PetCard)._render();
  for (const text of ["Kitchen feeder", "Twin feeder", "Living room fountain", "Hopper 2", "Dispensed today", "of 60 g planned", "72%"]) assert.ok(full.includes(text), text);
  assert.ok(full.includes("Litter box") && !full.includes("Purifier"));
  const mini = card(PetMiniCard)._render();
  assert.equal((mini.match(/class="row /g) || []).length, 9);
  assert.ok(mini.includes("Twin feeder: Food low"));
  assert.ok(mini.includes('class="zoom"'));
  assert.ok(!card(PetMiniCard, { zoom: false })._render().includes('class="zoom"'));
});

test("render: options hide the figures and the buttons", () => {
  const html = card(PetCard, { show_stats: false, show_controls: false })._render();
  assert.ok(!html.includes('class="tiles"'));
  assert.ok(!html.includes('data-action="feed"'));
  assert.ok(!html.includes('data-action="power"'));
});

test("editor: the mini card offers the full card's options its detail view uses, labelled in every language", () => {
  const mini = PetMiniCardEditor.toggles.map(([name]) => name);
  for (const [name, def] of PetCardEditor.toggles) {
    assert.ok(mini.includes(name), name);
    assert.equal(PetMiniCardEditor.toggles.find(([n]) => n === name)[1], def, name);
  }
  assert.ok(mini.includes("zoom"));
  for (const [code, strings] of Object.entries(STRINGS)) for (const name of mini) assert.ok(strings[name], `${code}: ${name}`);
  const zoomed = card(PetMiniCard, { show_stats: false, show_controls: false });
  zoomed._zoomed = true;
  const html = zoomed._render();
  assert.ok(!html.includes('class="tiles"'));
  assert.ok(!html.includes('data-action="feed"'));
});

test("feed: select options, picked then dispensed", async () => {
  const c = card(PetCard, { devices: ["solo"] });
  c._render();
  click(c, { action: "feed", device: "solo" });
  assert.deepEqual(plain(c._dialog.feed.spec.options), FEEDER_OPTIONS.slice(1));
  click(c, { action: "feed_pick", option: "1/2 Cup (50g)" });
  click(c, { action: "confirm_ok" });
  await settle();
  assert.deepEqual(plain(c.hass.calls), [["select", "select_option", { entity_id: "select.distributeur_cuisine_repas_manuel", option: "1/2 Cup (50g)" }]]);
  assert.ok(!c._dialog);
});

test("feed: two hoppers as portions, sent as text", async () => {
  const c = card(PetCard, { devices: ["gemini"] });
  c._render();
  click(c, { action: "feed", device: "gemini" });
  assert.deepEqual(plain(c._dialog.feed.values), [1, 0]);
  click(c, { action: "feed_step", index: "1", delta: "1" });
  click(c, { action: "feed_step", index: "1", delta: "1" });
  click(c, { action: "feed_step", index: "0", delta: "-1" });
  click(c, { action: "feed_step", index: "0", delta: "-1" });
  click(c, { action: "confirm_ok" });
  await settle();
  assert.deepEqual(plain(c.hass.calls), [["text", "set_value", { entity_id: "text.distributeur_double_repas_manuel", value: "0,2" }]]);
});

test("feed: a gram range, on the entity's steps", async () => {
  assert.equal(feedDefault(4, 200, 1), 10);
  assert.equal(feedDefault(0, 400, 20), 20);
  assert.equal(feedDefault(0, 5, 1), 5);
  const spec = feedSpec({ entity_id: "number.x_manual_feed", state: "0", attributes: { min: 4, max: 200, step: 1, unit_of_measurement: "g" } });
  assert.deepEqual(plain(spec), { domain: "number", min: 4, max: 200, step: 1, unit: "g" });
  const c = card(PetCard, { devices: ["solo"] }, {
    "select.distributeur_cuisine_repas_manuel": { entity_id: "number.distributeur_cuisine_repas_manuel", state: "0", attributes: { min: 4, max: 200, step: 1 } },
  });
  c._render();
  click(c, { action: "feed", device: "solo" });
  click(c, { action: "feed_step", index: "0", delta: "5" });
  click(c, { action: "confirm_ok" });
  await settle();
  assert.deepEqual(plain(c.hass.calls), [["number", "set_value", { entity_id: "number.distributeur_cuisine_repas_manuel", value: 15 }]]);
});

test("cancel and Escape close the popup without acting", async () => {
  const c = card(PetCard, { devices: ["solo"] });
  c._render();
  click(c, { action: "feed", device: "solo" });
  click(c, { action: "confirm_cancel" });
  assert.ok(!c._dialog);
  await settle();
  assert.deepEqual(plain(c.hass.calls), []);
});

test("fountain: power off asks first, power on and toggles do not; resets ask first", async () => {
  const c = card(PetCard, { devices: ["fountain"] });
  c._render();
  click(c, { action: "power", device: "fountain", entity: "switch.fontaine_salon_alimentation" });
  assert.ok(c._dialog);
  await settle();
  assert.deepEqual(plain(c.hass.calls), []);
  click(c, { action: "confirm_ok" });
  click(c, { action: "toggle", device: "fountain", entity: "switch.fontaine_salon_lumiere" });
  click(c, { action: "mode", device: "fountain", entity: "select.fontaine_salon_mode", option: "normal" });
  click(c, { action: "reset_filter", device: "fountain", entity: "button.fontaine_salon_reinit_filtre" });
  click(c, { action: "confirm_ok" });
  await settle();
  assert.deepEqual(plain(c.hass.calls), [
    ["switch", "turn_off", { entity_id: "switch.fontaine_salon_alimentation" }],
    ["switch", "toggle", { entity_id: "switch.fontaine_salon_lumiere" }],
    ["select", "select_option", { entity_id: "select.fontaine_salon_mode", option: "normal" }],
    ["button", "press", { entity_id: "button.fontaine_salon_reinit_filtre" }],
  ]);
  const off = card(PetCard, { devices: ["fountain"] }, { "switch.fontaine_salon_alimentation": { state: "off" } });
  off._render();
  click(off, { action: "power", device: "fountain", entity: "switch.fontaine_salon_alimentation" });
  assert.equal(off._dialog, undefined);
  await settle();
  assert.deepEqual(plain(off.hass.calls), [["switch", "turn_on", { entity_id: "switch.fontaine_salon_alimentation" }]]);
});

test("a value without an action opens more-info", () => {
  const c = card(PetCard);
  const events = [];
  c.dispatchEvent = (e) => events.push(e);
  click(c, { entity: "sensor.fontaine_salon_filtre" });
  assert.equal(events.length, 1);
});

test("folding: a tap elsewhere (pointer) closes the popup, not a press in the card released outside; leaving the page closes it too", () => {
  const c = card(PetCard, { devices: ["fountain"] });
  c._render();
  c.connectedCallback();
  const outside = { composedPath: () => [{ tagName: "DIV" }] };
  click(c, { action: "power", device: "fountain", entity: "switch.fontaine_salon_alimentation" });
  assert.ok(c._dialog);
  // Pressed in the card and released outside: the popup stays.
  c._onOutsideWatch.tap({ composedPath: () => [c] });
  assert.ok(c._dialog);
  // A tap on a spot that sends no click (iOS): the pointer alone closes it.
  c._onOutsideWatch.tap(outside);
  assert.ok(!c._dialog);
  // Left with the popup open and back on the page: closed.
  click(c, { action: "power", device: "fountain", entity: "switch.fontaine_salon_alimentation" });
  c.disconnectedCallback();
  c.connectedCallback();
  assert.ok(!c._dialog);
  c.disconnectedCallback();
  // The mini card comes back compact.
  const m = card(PetMiniCard);
  m.connectedCallback();
  m._setZoom(true);
  m._onUnzoomWatch.tap(outside);
  assert.equal(m._zoomed, false);
  m._setZoom(true);
  m.disconnectedCallback();
  m.connectedCallback();
  assert.equal(m._zoomed, false);
  m.disconnectedCallback();
});

// Jezza34000's integration (same `petkit` domain, its own translation keys): YumShare Dual-hopper with Camera (D4SH)
// and Eversweet Max Cordless (CTW3) in the mocks.
const byId = (h, id) => resolve(h).find((d) => d.id === id);

test("Jezza34000: discovery of the D4SH and the CTW3 by their own translation keys", () => {
  const h = hassWith();
  const d4sh = byId(h, "d4sh");
  assert.equal(d4sh.kind, "feeder");
  assert.equal(d4sh.model, "YumShare Dual-hopper with Camera");
  const e = d4sh.entities;
  assert.equal(e.food1, "binary_sensor.distributeur_couloir_niveau_1");
  assert.equal(e.food2, "binary_sensor.distributeur_couloir_niveau_2");
  assert.equal(e.status, "sensor.distributeur_couloir_statut");
  assert.equal(e.error, "sensor.distributeur_couloir_erreur");
  assert.equal(e.desiccant, "sensor.distributeur_couloir_deshydratant");
  assert.equal(e.feed, undefined);
  assert.equal(e.feed1, "text.distributeur_couloir_repas_manuel_1");
  assert.equal(e.feed2, "text.distributeur_couloir_repas_manuel_2");
  assert.equal(e.dispensed1, "sensor.distributeur_couloir_distribue_1");
  assert.equal(e.camera, "camera.distributeur_couloir");
  assert.equal(e.camera_switch, "switch.distributeur_couloir_camera");
  const ctw3 = byId(h, "ctw3");
  assert.equal(ctw3.kind, "fountain");
  assert.equal(ctw3.entities.water, "binary_sensor.fontaine_chambre_manque_eau");
  assert.equal(ctw3.entities.filter, "sensor.fontaine_chambre_filtre");
  assert.equal(ctw3.entities.light, "switch.fontaine_chambre_voyant");
  assert.equal(ctw3.entities.purified, "sensor.fontaine_chambre_eau_purifiee");
  assert.equal(ctw3.entities.energy, "sensor.fontaine_chambre_energie");
  assert.equal(ctw3.entities.mode, undefined);
  // The purifier shares device_status and error_message with the feeders: still left out.
  assert.equal(byId(h, "k2"), undefined);
});

test("Jezza34000: feeder status from device_status, error_message and power_type", () => {
  const c = card(PetCard);
  const d4sh = byId(c.hass, "d4sh");
  assert.equal(c._status(d4sh).key, "normal");
  const bad = card(PetCard, {}, {
    "sensor.distributeur_couloir_statut": { state: "offline" },
    "sensor.distributeur_couloir_erreur": { state: "Food jammed" },
    "binary_sensor.distributeur_couloir_niveau_2": { state: "on" },
  });
  assert.deepEqual(plain(bad._status(d4sh).alerts.map((a) => a.key)), ["offline", "error", "food_low"]);
  const battery = card(PetCard, {}, {
    "sensor.distributeur_couloir_statut": { state: "online_battery" },
    "sensor.distributeur_couloir_alimentation": { state: "on_battery_low" },
  });
  assert.deepEqual(plain(battery._status(d4sh).alerts.map((a) => a.key)), ["battery_low", "on_batteries"]);
  assert.equal(c._hasHoppers(d4sh), true);
});

test("Jezza34000: fountain alerts from replace_filter and low_battery", () => {
  const c = card(PetCard);
  const ctw3 = byId(c.hass, "ctw3");
  assert.equal(c._status(ctw3).key, "running");
  const bad = card(PetCard, {}, {
    "binary_sensor.fontaine_chambre_manque_eau": { state: "on" },
    "binary_sensor.fontaine_chambre_filtre_a_changer": { state: "on" },
    "binary_sensor.fontaine_chambre_piles_faibles": { state: "on" },
  });
  assert.deepEqual(plain(bad._status(ctw3).alerts.map((a) => a.key)), ["water_low", "replace_filter", "battery_low"]);
});

test("Jezza34000: the full card shows the hoppers, the camera, per-hopper amounts, battery and pump", () => {
  const html = card(PetCard, { devices: ["d4sh", "ctw3"] })._render();
  for (const text of [
    "Hallway feeder",
    "Hopper 1",
    "Hopper 2",
    'class="cam clickable"',
    "data:image/svg+xml;base64,",
    "3 portions",
    "of 4 portions planned",
    "35%",
    "17 days",
    "Bedroom fountain",
    "64%",
    "19 days",
    "Pump",
    "Running",
    "82%",
    "0.007 kWh",
    'data-entity="switch.fontaine_chambre_voyant"',
  ])
    assert.ok(html.includes(text), text);
  // No battery level while on mains (unknown): no battery tile on the feeder.
  assert.equal((html.match(/>Battery</g) || []).length, 1);
  assert.ok(!card(PetCard, { devices: ["d4sh"], show_camera: false })._render().includes('class="cam'));
  assert.ok(!card(PetCard, { devices: ["d4sh"] }, { "switch.distributeur_couloir_camera": { state: "off" } })._render().includes('class="cam'));
  assert.ok(!card(PetCard, { devices: ["d4sh"] }, { "camera.distributeur_couloir": { state: "unavailable" } })._render().includes('class="cam'));
  const mini = card(PetMiniCard, { devices: ["d4sh", "ctw3"] })._render();
  assert.ok(mini.includes("Enough"));
  assert.ok(mini.includes("Filter 64%"));
});

test("Jezza34000: dual-hopper feed, one text per hopper and only the hoppers with portions", async () => {
  const c = card(PetCard, { devices: ["d4sh"] });
  c._render();
  click(c, { action: "feed", device: "d4sh" });
  assert.equal(c._dialog.feed.spec.domain, "dual");
  assert.equal(c._dialog.feed.spec.max, 10);
  assert.deepEqual(plain(c._dialog.feed.values), [1, 0]);
  click(c, { action: "feed_step", index: "0", delta: "1" });
  click(c, { action: "confirm_ok" });
  await settle();
  assert.deepEqual(plain(c.hass.calls), [["text", "set_value", { entity_id: "text.distributeur_couloir_repas_manuel_1", value: "2" }]]);
  const both = card(PetCard, { devices: ["d4sh"] });
  both._render();
  click(both, { action: "feed", device: "d4sh" });
  click(both, { action: "feed_step", index: "1", delta: "1" });
  click(both, { action: "feed_step", index: "1", delta: "1" });
  click(both, { action: "confirm_ok" });
  await settle();
  assert.deepEqual(plain(both.hass.calls), [
    ["text", "set_value", { entity_id: "text.distributeur_couloir_repas_manuel_1", value: "1" }],
    ["text", "set_value", { entity_id: "text.distributeur_couloir_repas_manuel_2", value: "2" }],
  ]);
  // Unavailable (feeder offline): the Feed button is disabled.
  const off = card(PetCard, { devices: ["d4sh"] }, {
    "text.distributeur_couloir_repas_manuel_1": { state: "unavailable" },
    "text.distributeur_couloir_repas_manuel_2": { state: "unavailable" },
  })._render();
  assert.match(off, /data-action="feed"[^>]*aria-disabled="true"/);
});

test("Jezza34000: single-hopper feed through the amounts of its pattern (grams above 10, else portions)", async () => {
  const pattern = "^(10|20|30|40|50|0)$";
  const single = {
    "text.distributeur_couloir_repas_manuel_1": { state: "unavailable" },
    "text.distributeur_couloir_repas_manuel_2": { state: "unavailable" },
  };
  // A D4H-like feeder: the D4SH mock without its dual feed, with a manual_feed_single text.
  const h = hassWith(single);
  const ents = { ...h.entities };
  delete ents["text.distributeur_couloir_repas_manuel_1"];
  delete ents["text.distributeur_couloir_repas_manuel_2"];
  ents["text.distributeur_couloir_repas_manuel"] = { entity_id: "text.distributeur_couloir_repas_manuel", device_id: "d4sh", platform: "petkit", translation_key: "manual_feed_single" };
  h.entities = ents;
  h.states["text.distributeur_couloir_repas_manuel"] = { entity_id: "text.distributeur_couloir_repas_manuel", state: "0", attributes: { pattern } };
  const c = new PetCard();
  c._update = () => {};
  c.setConfig({ devices: ["d4sh"] });
  c.hass = h;
  c._render();
  click(c, { action: "feed", device: "d4sh" });
  const f = c._dialog.feed;
  assert.deepEqual(plain(f.spec.values), [10, 20, 30, 40, 50]);
  assert.equal(f.spec.unit, "gram");
  assert.ok(c._feedBody(f).includes("10 g"));
  click(c, { action: "feed_step", index: "0", delta: "1" });
  click(c, { action: "feed_step", index: "0", delta: "1" });
  click(c, { action: "confirm_ok" });
  await settle();
  assert.deepEqual(plain(h.calls), [["text", "set_value", { entity_id: "text.distributeur_couloir_repas_manuel", value: "30" }]]);
  // Without a pattern: the integration's default list, 1 to 10 portions, starting at one portion.
  const spec = feedListSpec({ entity_id: "text.x_manual_feed_single", state: "0", attributes: {} });
  assert.deepEqual(plain(spec.values), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.equal(spec.unit, "portion");
  assert.equal(feedDualSpec(undefined, undefined), null);
});

test("fountain mode labels: RobertD502's lower case and Jezza34000's capitalised options", () => {
  const c = card(PetCard);
  assert.equal(c._mode("smart"), "Smart");
  assert.equal(c._mode("Normal"), "Normal");
  assert.equal(c._mode("Pause"), "Pause");
  const fr = card(PetCard, { language: "fr" });
  assert.equal(fr._mode("Smart"), "Intelligent");
});

// Litter boxes: Pura MAX with RobertD502's integration ("litter") and Pura MAX 2 with Jezza34000's ("t4").
test("litter boxes: discovered by both integrations' keys", () => {
  const h = hassWith();
  const robert = byId(h, "litter").entities;
  assert.equal(robert.state, "sensor.litiere_etat");
  assert.equal(robert.litter, "sensor.litiere_niveau");
  assert.equal(robert.litter_low, "binary_sensor.litiere_manque");
  assert.equal(robert.bin_full, "binary_sensor.litiere_bac_plein");
  assert.equal(robert.deodorizer, "sensor.litiere_desodorisant");
  assert.equal(robert.clean, "button.litiere_nettoyer");
  assert.equal(robert.deodorize, "button.litiere_desodoriser");
  const jezza = byId(h, "t4").entities;
  assert.equal(jezza.state, "sensor.litiere_sdb_etat");
  assert.equal(jezza.status, "sensor.litiere_sdb_statut");
  assert.equal(jezza.litter_low, "binary_sensor.litiere_sdb_manque");
  assert.equal(jezza.bin_full, "binary_sensor.litiere_sdb_bac_plein");
  assert.equal(jezza.occupied, "binary_sensor.litiere_sdb_occupee");
  assert.equal(jezza.deodorizer, "sensor.litiere_sdb_desodorisant");
  assert.equal(jezza.clean, "button.litiere_sdb_nettoyer");
  assert.equal(jezza.deodorize, "button.litiere_sdb_desodoriser");
});

test("litter boxes: ready, then alerts first, then what the box does", () => {
  const st = (overrides, id = "litter") => {
    const c = card(PetCard, {}, overrides);
    return c._status(byId(c.hass, id));
  };
  assert.equal(st({}).key, "ready");
  assert.equal(st({}, "t4").key, "ready");
  assert.equal(st({ "sensor.litiere_etat": { state: "cleaning_litter_box" } }).key, "cleaning");
  assert.equal(st({ "sensor.litiere_sdb_etat": { state: "dumping" } }, "t4").key, "cleaning");
  assert.equal(st({ "binary_sensor.litiere_sdb_occupee": { state: "on" } }, "t4").key, "cat_inside");
  assert.equal(st({ "sensor.litiere_etat": { state: "cleaning_paused_pet_using" } }).key, "cat_inside");
  assert.equal(st({ "sensor.litiere_sdb_etat": { state: "paused" } }, "t4").cls, "idle");
  assert.equal(st({ "sensor.litiere_sdb_etat": { state: "maintenance" } }, "t4").key, "maintenance");
  const alerts = st({
    "binary_sensor.litiere_bac_plein": { state: "on" },
    "sensor.litiere_niveau": { state: "12" },
    "sensor.litiere_desodorisant": { state: "0" },
    "sensor.litiere_etat": { state: "cleaning_litter_box" },
  });
  assert.equal(alerts.key, "bin_full");
  assert.deepEqual(plain(alerts.alerts.map((a) => a.key)), ["bin_full", "litter_low", "replace_deodorizer"]);
  assert.equal(st({ "binary_sensor.litiere_sdb_manque": { state: "on" } }, "t4").key, "litter_low");
  assert.equal(st({ "sensor.litiere_sdb_etat": { state: "cleaning_paused_system_error" } }, "t4").cls, "crit");
  assert.equal(st({ "sensor.litiere_sdb_statut": { state: "offline" } }, "t4").key, "offline");
  const err = st({ "sensor.litiere_erreur": { state: "Motor stalled" } });
  assert.equal(err.key, "error");
  assert.equal(err.title, "Motor stalled");
});

test("litter boxes: levels, today's figures and the clean / deodorize buttons", async () => {
  const c = card(PetCard, { devices: ["litter"] });
  const html = c._render();
  for (const text of ["Litter box", "Ready", "Litter", "80%", "Waste bin", "Not full", "Uses today", "Last use", "Cat", "Deodorizer", "Clean"])
    assert.ok(html.includes(text), text);
  assert.ok(html.includes('data-entity="button.litiere_nettoyer"') && html.includes('data-entity="button.litiere_desodoriser"'));
  click(c, { action: "press", device: "litter", entity: "button.litiere_nettoyer" });
  await settle();
  assert.deepEqual(plain(c.hass.calls), [["button", "press", { entity_id: "button.litiere_nettoyer" }]]);
  const full = card(PetCard, { devices: ["t4"] }, { "binary_sensor.litiere_sdb_bac_plein": { state: "on" } })._render();
  assert.ok(full.includes("Full") && full.includes("Waste bin full"));
  const mini = card(PetMiniCard, { devices: ["litter", "t4"] }, { "binary_sensor.litiere_sdb_bac_plein": { state: "on" } })._render();
  assert.ok(mini.includes("Litter 80%"));
  assert.ok(mini.includes("Bathroom litter box: Waste bin full"));
});

// Illustrations: the art's classes drive its animations.
const artOf = (html, key) => {
  const at = html.indexOf(`data-key="${key}"`);
  const m = /<div class="art ([^"]*)"/.exec(html.slice(at));
  return m ? m[1].split(" ") : null;
};

test("illustrations: one per device with its own ids, none with show_illustration: false", () => {
  const html = card(PetCard)._render();
  assert.equal((html.match(/<div class="art /g) || []).length, 9);
  const clips = [...html.matchAll(/<clipPath id="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(clips).size, clips.length);
  assert.ok(!card(PetCard, { show_illustration: false })._render().includes('<div class="art '));
  // The mini card only draws them in its detail view.
  assert.ok(!card(PetMiniCard)._render().includes('<div class="art '));
  // Two hoppers on the Gemini and the YumShare, one on the Solo; a camera on the YumShare.
  const dual = (key) => (html.slice(html.indexOf(`data-key="${key}"`)).split('<div class="dev"')[0].match(/class="win/g) || []).length;
  assert.equal(dual("gemini"), 2);
  assert.equal(dual("solo"), 1);
  assert.equal(dual("d4sh"), 2);
});

test("illustrations: a feeder dispenses on Jezza34000's sensor, after a manual feed and when its meals rise", async () => {
  assert.ok(!artOf(card(PetCard)._render(), "d4sh").includes("feeding"));
  assert.ok(artOf(card(PetCard, {}, { "binary_sensor.distributeur_couloir_distribution": { state: "on" } })._render(), "d4sh").includes("feeding"));
  // A rise of the meals counted today (the first value read is only the reference).
  const c = card(PetCard, { devices: ["solo"] });
  assert.ok(!artOf(c._render(), "solo").includes("feeding"));
  c.hass = { ...c.hass, states: { ...c.hass.states, "sensor.distributeur_cuisine_distributions": { ...c.hass.states["sensor.distributeur_cuisine_distributions"], state: "3" } } };
  assert.ok(artOf(c._render(), "solo").includes("feeding"));
  clearTimeout(c._redrawTimer);
  // A manual feed sent from the card.
  const f = card(PetCard, { devices: ["solo"] });
  f._render();
  click(f, { action: "feed", device: "solo", entity: "select.distributeur_cuisine_repas_manuel" });
  f._dialogClick({ dataset: { action: "confirm_ok" } }, []);
  await settle();
  assert.ok(artOf(f._render(), "solo").includes("feeding"));
  clearTimeout(f._redrawTimer);
  // Low food: the hopper blinks.
  const low = card(PetCard, { devices: ["solo"] }, { "binary_sensor.distributeur_cuisine_niveau": { state: "on" } })._render();
  assert.ok(low.includes('class="win low"'));
});

test("illustrations: the fountain flows while its pump runs, not when off, dry or in do not disturb", () => {
  const cls = (overrides, key = "fountain") => artOf(card(PetCard, {}, overrides)._render(), key);
  assert.ok(cls({}).includes("on"));
  assert.ok(!cls({ "switch.fontaine_salon_alimentation": { state: "off" } }).includes("on"));
  const dry = cls({ "binary_sensor.fontaine_salon_niveau_eau": { state: "on" } });
  assert.ok(dry.includes("dry") && !dry.includes("on"));
  assert.ok(cls({}, "ctw3").includes("on"));
  assert.ok(!cls({ "binary_sensor.fontaine_chambre_pompe": { state: "off" } }, "ctw3").includes("on"));
  assert.ok(!cls({ "binary_sensor.fontaine_chambre_ne_pas_deranger_actif": { state: "on" }, "binary_sensor.fontaine_chambre_pompe": { state: "off" } }, "ctw3").includes("on"));
});

test("illustrations: the litter box turns while cleaning, shows a cat inside and a full waste bin", () => {
  const cls = (overrides, key = "t4") => artOf(card(PetCard, {}, overrides)._render(), key);
  assert.deepEqual(plain(cls({})), ["ok"]);
  assert.ok(cls({ "sensor.litiere_sdb_etat": { state: "cleaning" } }).includes("cleaning"));
  const cat = cls({ "binary_sensor.litiere_sdb_occupee": { state: "on" } });
  assert.ok(cat.includes("cat") && cat.includes("warn"));
  assert.ok(cls({ "sensor.litiere_etat": { state: "cleaning_paused_pet_approach" } }, "litter").includes("cat"));
  const full = cls({ "binary_sensor.litiere_sdb_bac_plein": { state: "on" } });
  assert.ok(full.includes("full") && full.includes("warn"));
});

// Litter-Robot (Home Assistant core integration): a Litter-Robot 4 ("lr4") and a 3 Connect ("lr3").
test("Litter-Robot: discovered by its own keys, the Feeder-Robot left out", () => {
  const h = hassWith();
  const lr4 = byId(h, "lr4");
  assert.equal(lr4.kind, "litter");
  assert.equal(lr4.platform, "litterrobot");
  const e = lr4.entities;
  assert.equal(e.vacuum, "vacuum.litter_robot_buanderie");
  assert.equal(e.status_code, "sensor.litter_robot_buanderie_statut");
  assert.equal(e.waste, "sensor.litter_robot_buanderie_tiroir");
  assert.equal(e.litter, "sensor.litter_robot_buanderie_litiere");
  assert.equal(e.pet_weight, "sensor.litter_robot_buanderie_poids");
  assert.equal(e.night, "select.litter_robot_buanderie_veilleuse");
  assert.equal(byId(h, "lr3").entities.night, "switch.litter_robot_garage_veilleuse");
  assert.equal(byId(h, "feeder_robot"), undefined);
});

test("Litter-Robot: status from its status code and waste drawer", () => {
  const st = (overrides, id = "lr4") => {
    const c = card(PetCard, {}, overrides);
    return c._status(byId(c.hass, id));
  };
  const code = (v) => ({ "sensor.litter_robot_buanderie_statut": { state: v } });
  assert.equal(st({}).key, "ready");
  assert.equal(st(code("ccp")).key, "cleaning");
  assert.equal(st(code("ec")).key, "cleaning");
  assert.equal(st(code("cd")).key, "cat_inside");
  assert.equal(st(code("cst")).key, "cat_inside");
  assert.equal(st(code("p")).key, "paused");
  assert.equal(st(code("off")).key, "off");
  assert.equal(st(code("offline")).key, "offline");
  const fault = st(code("pd"));
  assert.equal(fault.cls, "crit");
  assert.equal(fault.key, "error");
  assert.equal(fault.title, "pd");
  assert.equal(st(code("dfs")).key, "bin_full");
  assert.equal(st(code("df1")).key, "bin_almost_full");
  assert.equal(st({ "sensor.litter_robot_garage_tiroir": { state: "85" } }, "lr3").key, "bin_almost_full");
  assert.equal(st({ "sensor.litter_robot_buanderie_litiere": { state: "15" } }).key, "litter_low");
  // Without its status code: the vacuum's state.
  assert.equal(st({ "sensor.litter_robot_buanderie_statut": { state: "unavailable" }, "vacuum.litter_robot_buanderie": { state: "cleaning" } }).key, "cleaning");
});

test("Litter-Robot: drawer and litter levels, cat weight, cycles, clean through vacuum.start", async () => {
  const c = card(PetCard, { devices: ["lr4"] });
  const html = c._render();
  for (const text of ["Laundry Litter-Robot", "Ready", "Waste bin", "45%", "Litter", "78%", "Cat weight", "4.6 kg", "Cycles", "14", "Clean"]) assert.ok(html.includes(text), text);
  click(c, { action: "start", device: "lr4", entity: "vacuum.litter_robot_buanderie" });
  await settle();
  assert.deepEqual(plain(c.hass.calls), [["vacuum", "start", { entity_id: "vacuum.litter_robot_buanderie" }]]);
  const mini = card(PetMiniCard, { devices: ["lr3", "lr4"] }, { "sensor.litter_robot_garage_tiroir": { state: "100" } })._render();
  assert.ok(mini.includes("Garage Litter-Robot: Waste bin full"));
  assert.ok(mini.includes("Litter 78%"));
});

test("Litter-Robot: its own drawing (LR4 black or white, LR3), cycling, cat, full drawer and night light", () => {
  const html = (config, overrides) => card(PetCard, config, overrides)._render();
  const lr4 = html({ devices: ["lr4"] });
  assert.ok(lr4.includes('class="drum lr4"') && lr4.includes("#4c5560") && !lr4.includes("Pura"));
  assert.ok(html({ devices: ["lr4"], illustration_color: "white" }).includes('stop-color="#ffffff"'));
  assert.ok(html({ devices: ["lr3"] }).includes('class="drum lr3"'));
  const cls = (overrides, key = "lr4") => artOf(html({}, overrides), key);
  assert.deepEqual(plain(cls({})), ["ok"]);
  assert.ok(cls({ "sensor.litter_robot_buanderie_statut": { state: "ccp" } }).includes("cleaning"));
  assert.ok(cls({ "sensor.litter_robot_buanderie_statut": { state: "cd" } }).includes("cat"));
  assert.ok(cls({ "sensor.litter_robot_buanderie_statut": { state: "dfs" } }).includes("full"));
  assert.ok(cls({ "select.litter_robot_buanderie_veilleuse": { state: "on" } }).includes("night"));
  assert.ok(!cls({}).includes("night"));
  assert.ok(cls({ "switch.litter_robot_garage_veilleuse": { state: "on" } }, "lr3").includes("night"));
});

test("editor: the Litter-Robot colour picker", () => {
  const ed = new PetCardEditor();
  ed.hass = hassWith();
  const schema = ed._schema([]);
  const color = schema.find((f) => f.name === "illustration_color");
  assert.deepEqual(plain(color.selector.select.options.map((o) => o.value)), ["auto", "black", "white"]);
  assert.equal(color.selector.select.options[1].label, "Black");
});

test("illustrated header: banner with the devices, night mode, classic header and unique ids", () => {
  const html = card(PetCard, { devices: ["solo", "fountain"] })._render();
  assert.ok(html.includes('class="banner'));
  assert.equal((html.match(/<g class="art /g) || []).length, 2);
  assert.ok(html.includes('class="ground"'));
  // Day unless forced to night (no dark mode in the mock).
  assert.ok(!/class="banner night/.test(html));
  assert.ok(/class="banner night/.test(card(PetCard, { illustration_theme: "night" })._render()));
  const dark = card(PetCard);
  dark.hass = { ...dark.hass, themes: { darkMode: true } };
  assert.ok(/class="banner night/.test(dark._render()));
  const sun = card(PetCard, {}, { "sun.sun": { state: "above_horizon" } });
  sun.hass = { ...sun.hass, themes: { darkMode: true } };
  // The theme alone decides: the dark theme gives the night picture even while the sun is up; a light theme keeps the
  // day, even after sunset.
  assert.ok(/class="banner night/.test(sun._render()));
  const lightNight = card(PetCard, {}, { "sun.sun": { state: "below_horizon" } });
  lightNight.hass = { ...lightNight.hass, themes: { darkMode: false } };
  assert.ok(!/class="banner night/.test(lightNight._render()));
  const light = card(PetCard, {}, { "sun.sun": { state: "above_horizon" } });
  light.hass = { ...light.hass, themes: { darkMode: false } };
  assert.ok(!/class="banner night/.test(light._render()));
  const forcedDay = card(PetCard, { illustration_theme: "day" }, { "sun.sun": { state: "above_horizon" } });
  forcedDay.hass = { ...forcedDay.hass, themes: { darkMode: true } };
  assert.ok(!/class="banner night/.test(forcedDay._render()));
  assert.ok(!/class="banner night/.test(card(PetCard, { illustration_theme: "day" }, { "sun.sun": { state: "below_horizon" } })._render()));
  // illustration: false keeps the classic header.
  const classic = card(PetCard, { illustration: false })._render();
  assert.ok(!classic.includes('class="banner') && classic.includes('class="header"'));
  // The mini card has the banner too, at most three devices in it.
  const mini = card(PetMiniCard)._render();
  assert.ok(mini.includes('class="banner'));
  assert.ok((mini.match(/<g class="art /g) || []).length <= 3);
  // Ids stay unique in the card and across two cards.
  const two = card(PetCard)._render() + card(PetCard)._render();
  const ids = [...two.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length);
});

test("illustrated header: the icon colour follows the status", () => {
  const icon = (c) => c._render().match(/<div class="logo([^"]*)"/)[1].trim();
  assert.equal(icon(card(PetCard, { devices: ["fountain"] })), "");
  assert.equal(icon(card(PetCard, { devices: ["fountain"] }, { "binary_sensor.fontaine_salon_niveau_eau": { state: "on" } })), "warn");
  const off = Object.fromEntries(Object.keys(card(PetCard).hass.states).map((id) => [id, { state: "unavailable" }]));
  assert.equal(icon(card(PetCard, {}, off)), "idle");
});

test("a new hass is drawn only when a state the card shows changed", () => {
  const c = new PetCard();
  let renders = 0;
  c._update = () => renders++;
  c.setConfig({});
  const h = hassWith();
  c.hass = h;
  assert.equal(renders, 2);
  // Another entity of the instance changed: nothing to draw.
  c.hass = { ...h, states: { ...h.states, "light.kitchen": { entity_id: "light.kitchen", state: "on" } } };
  assert.equal(renders, 2);
  // A device's state changed: drawn again.
  const id = Object.values(resolve(h)[0].entities)[0];
  c.hass = { ...h, states: { ...h.states, [id]: { ...h.states[id], state: "changed" } } };
  assert.equal(renders, 3);
  // A new configuration is drawn whatever the states.
  c.setConfig({ title: "x" });
  c.hass = { ...h, states: { ...h.states, [id]: { ...h.states[id], state: "changed" } } };
  assert.equal(renders, 5);
});

test("editor: devices written by name in YAML show up ticked (as their ids)", () => {
  const all = resolve(hassWith());
  assert.deepEqual(plain(deviceIds(all, ["kitchen FEEDER", "fountain", "Nope"])), ["solo", "fountain", "Nope"]);
  assert.deepEqual(plain(deviceIds(all, "Kitchen feeder")), ["solo"]);
  const ed = new PetCardEditor();
  ed._form = { addEventListener() {} };
  ed._config = { devices: ["Kitchen feeder"] };
  ed.hass = hassWith();
  assert.deepEqual(plain(ed._form.data.devices), ["solo"]);
  // The card's own config is left as written until the user changes something.
  assert.deepEqual(plain(ed._config.devices), ["Kitchen feeder"]);
});

// #29: a feeder made of any entities (Tuya…), set by hand.
const TUYA = {
  "camera.tuya_feeder": { entity_id: "camera.tuya_feeder", state: "idle", attributes: { friendly_name: "Tuya feeder camera", entity_picture: "/api/camera_proxy/camera.tuya_feeder" } },
  "input_number.tuya_food": { entity_id: "input_number.tuya_food", state: "150", attributes: { friendly_name: "Food left", unit_of_measurement: "g", min: 0, max: 2000 } },
  "button.tuya_reset": { entity_id: "button.tuya_reset", state: "unknown", attributes: { friendly_name: "Reset tank" } },
  "number.tuya_portions": { entity_id: "number.tuya_portions", state: "0", attributes: { min: 1, max: 3, step: 1, unit_of_measurement: "portions" } },
  "button.tuya_one": { entity_id: "button.tuya_one", state: "unknown", attributes: { friendly_name: "Feed 1" } },
  "script.tuya_two": { entity_id: "script.tuya_two", state: "off", attributes: { friendly_name: "Feed 2" } },
};
const TUYA_DEV = {
  name: "Tuya feeder",
  capacity: 1500,
  entities: { camera: "camera.tuya_feeder", food_weight: "input_number.tuya_food", reset_food: "button.tuya_reset", feed: "number.tuya_portions", junk: "not an entity" },
  feed_buttons: [{ entity: "button.tuya_one", name: "1" }, "script.tuya_two", 3],
};

test("devices set by hand: a feeder made of any entities, with its camera, weight, tank reset and feed buttons (#29)", async () => {
  const c = card(PetCard, { devices: [TUYA_DEV] }, TUYA);
  const { devices: list } = findDevices(c.hass, c._config);
  assert.equal(list.length, 1);
  assert.equal(list[0].kind, "feeder");
  assert.equal(list[0].entities.junk, undefined);
  const html = c._render();
  for (const text of ["Tuya feeder", 'class="cam clickable"', "150 g", 'data-action="reset_food"', 'data-entity="button.tuya_one"', '<span class="lbl">1</span>', '<span class="lbl">Feed 2</span>'])
    assert.ok(html.includes(text), text);
  // 150 g of 1500 g: 10 %, low.
  assert.match(html, /class="level clickable warn has-act"[^>]*data-entity="input_number.tuya_food"/);
  assert.ok(c._status(list[0]).alerts.some((a) => a.key === "food_low"));
  // The tank's reset asks first; the feed buttons press at once (a script is turned on).
  click(c, { action: "reset_food", entity: "button.tuya_reset", device: list[0].id });
  assert.ok(c._dialog.text.includes("Tuya feeder"));
  click(c, { action: "confirm_ok" });
  click(c, { action: "press", entity: "button.tuya_one", device: list[0].id });
  click(c, { action: "press", entity: "script.tuya_two", device: list[0].id });
  // A portion number: picked in the popup.
  click(c, { action: "feed", device: list[0].id, entity: "number.tuya_portions" });
  click(c, { action: "feed_step", index: "0", delta: "1" });
  click(c, { action: "confirm_ok" });
  await settle();
  assert.deepEqual(plain(c.hass.calls), [
    ["button", "press", { entity_id: "button.tuya_reset" }],
    ["button", "press", { entity_id: "button.tuya_one" }],
    ["script", "turn_on", { entity_id: "script.tuya_two" }],
    ["number", "set_value", { entity_id: "number.tuya_portions", value: 3 }],
  ]);
  // Its entities are followed.
  assert.ok(c._deps().includes(c.hass.states["input_number.tuya_food"]));
});

test("devices set by hand: a feed button or input_number as `feed`, entities added to a found device, no capacity: no bar", async () => {
  assert.deepEqual(plain(feedSpec({ entity_id: "button.x", state: "unknown", attributes: {} })), { domain: "press" });
  assert.equal(feedSpec({ entity_id: "input_number.x", state: "0", attributes: { min: 0, max: 50, step: 5 } }).service, "input_number");
  const c = card(PetCard, { devices: [{ name: "Tuya", entities: { feed: "button.tuya_one", food_weight: "input_number.tuya_food" } }] }, TUYA);
  const html = c._render();
  assert.match(html, /class="level clickable ok nobar"/);
  click(c, { action: "feed", device: "yaml:0", entity: "button.tuya_one" });
  assert.ok(!c._dialog);
  await settle();
  assert.deepEqual(plain(c.hass.calls), [["button", "press", { entity_id: "button.tuya_one" }]]);
  // `device` + `entities`: the found feeder with a camera of another integration.
  const merged = findDevices(hassWith(TUYA), { devices: [{ device: "Kitchen feeder", entities: { camera: "camera.tuya_feeder" } }] }).devices[0];
  assert.equal(merged.id, "solo");
  assert.equal(merged.entities.camera, "camera.tuya_feeder");
  assert.ok(merged.entities.feed);
  assert.equal(findDevices(hassWith(), { devices: [{ device: "Nope" }] }).error, "unknown_device");
  // The mini card reads the weight too.
  const mini = card(PetMiniCard, { devices: [TUYA_DEV] }, TUYA)._render();
  assert.ok(mini.includes("150 g"));
});

test("editor: devices written as objects stay in the YAML, out of the select", () => {
  const ed = new PetCardEditor();
  ed._form = { addEventListener() {} };
  ed._config = { devices: ["solo", TUYA_DEV] };
  ed.hass = hassWith();
  assert.deepEqual(plain(ed._form.data.devices), ["solo"]);
  assert.deepEqual(plain(withYamlDevices({ devices: ["solo", "fountain"] }, ed._config).devices), ["solo", "fountain", plain(TUYA_DEV)]);
  assert.deepEqual(plain(withYamlDevices({}, { devices: ["solo"] })), {});
});

test("editor: schema and labels set again once the language's translations are in", () => {
  // Until its file has loaded, a language reads the English texts (scripts/i18n-split.mjs).
  const fr = { ...STRINGS.fr };
  for (const k of Object.keys(fr)) STRINGS.fr[k] = STRINGS.en[k];
  try {
    const ed = new PetCardEditor();
    ed._form = { addEventListener() {} };
    const config = { language: "fr" };
    ed.hass = hassWith();
    ed.setConfig(config);
    const [schema, label] = [ed._form.schema, ed._form.computeLabel];
    assert.equal(label({ name: "language" }), STRINGS.en.language);
    Object.assign(STRINGS.fr, fr);
    // The redraw the translations loader asks for once the file is in.
    ed.setConfig(config);
    assert.notEqual(ed._form.schema, schema);
    assert.notEqual(ed._form.computeLabel, label);
    assert.ok(JSON.stringify(ed._form.schema).includes(JSON.stringify(fr.lang_auto)));
    assert.equal(ed._form.computeLabel({ name: "language" }), fr.language);
  } finally {
    Object.assign(STRINGS.fr, fr);
  }
});

test("charter: no filled button — an outline on a see-through face, at rest and active, on both cards and in the popup", () => {
  const popup = card(PetCard, { devices: ["solo"] });
  popup._render();
  click(popup, { action: "feed", device: "solo" });
  const pages = [card(PetCard)._render(), card(PetMiniCard)._render(), popup._render() + popup._dialogHtml()];
  assert.match(pages[2], /data-action="confirm_cancel"/);
  // The main action of a block is the accent one, the others neutral.
  assert.match(pages[0], /class="act primary" data-action="feed"/);
  for (const html of pages) {
    const css = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join("\n");
    // Every rule that styles a button (outside of hover) leaves its face see-through.
    for (const [, sel, body] of css.matchAll(/([^{}]*\.(?:act|btn)\b[^{}]*)\{([^}]*)\}/g)) {
      if (/:hover/.test(sel)) continue;
      const bg = body.match(/background(?:-color)?:\s*([^;]+)/);
      if (bg) assert.equal(bg[1].trim(), "transparent", `${sel.trim()} is filled: ${bg[1]}`);
    }
    for (const sel of ["\\.act", "\\.modal-actions \\.btn"]) {
      const rule = css.match(new RegExp(`(?:^|\\s)${sel} \\{([^}]*)\\}`))?.[1];
      if (!rule) continue;
      assert.match(rule, /border: 1px solid color-mix\(in srgb, var\(--primary-text-color, #212121\) 18%, transparent\)/, sel);
      assert.match(rule, /border-radius: 18px/, sel);
    }
    assert.match(css, /\.act\.primary, \.act\[aria-pressed="true"\] \{ border-color: color-mix\(in srgb, var\(--c, var\(--pc-accent\)\) 60%, transparent\)/);
  }
});

// PETLIBRO (jjjonesjr33/petlibro): a Granary feeder, a Dockstream 2 fountain and a Luma litter box (#37).
test("PETLIBRO: feeders, fountains and the Luma litter box discovered by their keys, drawn as the PetKit ones", () => {
  const ents = {};
  const sts = {};
  const add = (dev, domain, key, state, attributes = {}) => {
    const id = `${domain}.${dev}_${key}`;
    ents[id] = { entity_id: id, platform: "petlibro", device_id: dev, translation_key: key };
    sts[id] = { entity_id: id, state, attributes };
  };
  add("granary", "button", "manual_feed", "unknown");
  add("granary", "binary_sensor", "food_low", "on");
  add("granary", "sensor", "remaining_desiccant", "12");
  add("granary", "sensor", "today_feeding_times", "3");
  add("granary", "sensor", "electric_quantity", "80");
  add("granary", "button", "desiccant_reset", "unknown");
  add("dockstream", "sensor", "remaining_filter_days", "9");
  add("dockstream", "sensor", "remaining_water", "820");
  add("dockstream", "button", "filter_reset", "unknown");
  add("luma", "button", "trigger_clean", "unknown");
  add("luma", "sensor", "running_state", "CLEANING");
  add("luma", "binary_sensor", "rubbish_full_state", "off");
  const devs = { granary: { name: "Granary" }, dockstream: { name: "Dockstream 2" }, luma: { name: "Luma" } };
  const h = { states: sts, entities: ents, devices: devs, language: "en", locale: { language: "en" } };
  const found = Object.fromEntries([...resolve(h)].map((d) => [d.id, d]));
  assert.equal(found.granary.kind, "feeder");
  assert.equal(found.granary.platform, "petlibro");
  assert.equal(found.granary.entities.feed, "button.granary_manual_feed");
  assert.equal(found.granary.entities.food, "binary_sensor.granary_food_low");
  assert.equal(found.granary.entities.desiccant, "sensor.granary_remaining_desiccant");
  assert.equal(found.granary.entities.reset_desiccant, "button.granary_desiccant_reset");
  // The Feed button dispenses at once (the amount set on the feeder)
  assert.equal(feedSpec(sts["button.granary_manual_feed"]).domain, "press");
  assert.equal(found.dockstream.kind, "fountain");
  assert.equal(found.dockstream.entities.filter_days, "sensor.dockstream_remaining_filter_days");
  assert.equal(found.dockstream.entities.reset_filter, "button.dockstream_filter_reset");
  assert.equal(found.luma.kind, "litter");
  assert.equal(found.luma.entities.state, "sensor.luma_running_state");
  assert.equal(found.luma.entities.clean, "button.luma_trigger_clean");
  assert.equal(found.luma.entities.bin_full, "binary_sensor.luma_rubbish_full_state");
});
