// Aqara's C1 feeder through Zigbee2MQTT: discovery without translation keys, schedule, manual feed and settings.
import assert from "node:assert/strict";
import { test } from "node:test";
import { load } from "./load.mjs";

const { PetCard, PetMiniCard, resolve, mealsOf, mealPlan, mealsFit, clockOf } = load("pet-card.js", ["PetCard", "PetMiniCard", "resolve", "mealsOf", "mealPlan", "mealsFit", "clockOf"]);
const plain = (v) => JSON.parse(JSON.stringify(v));
const SCHEDULE = "[{'days': 'everyday', 'hour': 19, 'minute': 0, 'size': 1}, {'days': 'everyday', 'hour': 9, 'minute': 0, 'size': 2}]";

const setup = (over = {}, Card = PetCard, device = {}) => {
  const values = {
    "binary_sensor.cat_error": "off",
    "number.cat_portion_weight": "8",
    "number.cat_serving_size": "1",
    "select.cat_feed": "unknown",
    "select.cat_mode": "schedule",
    "sensor.cat_feeding_size": "1",
    "sensor.cat_feeding_source": "schedule",
    "sensor.cat_portions_per_day": "1",
    "sensor.cat_schedule": SCHEDULE,
    "sensor.cat_weight_per_day": "8",
    "switch.cat_child_lock": "off",
    "switch.cat_led_indicator": "off",
    "update.cat": "off",
    ...over,
  };
  const attrs = { "select.cat_mode": { options: ["schedule", "manual"] }, "select.cat_feed": { options: ["", "START"] }, "number.cat_portion_weight": { min: 1, max: 20, step: 1, unit_of_measurement: "g" }, "sensor.cat_weight_per_day": { unit_of_measurement: "g" } };
  const at = new Date().toISOString();
  const calls = [];
  const hass = {
    entities: Object.fromEntries(Object.keys(values).map((id) => [id, { entity_id: id, device_id: "c1", platform: "mqtt" }])),
    devices: { c1: { id: "c1", name: "cat", manufacturer: "Aqara", model: "Smart pet feeder C1", ...device } },
    states: Object.fromEntries(Object.entries(values).map(([id, state]) => [id, { entity_id: id, state, attributes: attrs[id] ?? {}, last_changed: at }])),
    language: "en",
    config: { time_zone: "Europe/Paris" },
    callService: async (...a) => void calls.push(a),
  };
  const card = new Card();
  card._update = () => {};
  card.setConfig({});
  card.hass = hass;
  const html = card._render();
  return { card, hass, calls, html };
};

test("found by its maker and model, its entities by the end of their ids", () => {
  const [dev] = resolve(setup().hass);
  assert.equal(dev.kind, "feeder");
  assert.equal(dev.topic, "zigbee2mqtt/cat");
  assert.equal(dev.entities.schedule, "sensor.cat_schedule");
  assert.equal(dev.entities.led_night, "switch.cat_led_indicator");
  assert.equal(resolve(setup({}, PetCard, { manufacturer: "IKEA", model: "Lamp" }).hass).length, 0);
  assert.equal(resolve(setup({}, PetCard, { name_by_user: "Croquettes" }).hass)[0].topic, "zigbee2mqtt/cat");
});

test("the schedule is read from Python or JSON text, sorted; one that cannot be read whole is null", () => {
  assert.deepEqual(plain(mealsOf({ state: SCHEDULE }).map((m) => m.hour)), [9, 19]);
  assert.equal(mealsOf({ state: '[{"days":"mon","hour":7,"minute":5,"size":1}]' })[0].minute, 5);
  assert.deepEqual(plain(mealsOf({ state: "[]" })), []);
  for (const state of ["unknown", "unavailable", "[{'days': 'never', 'hour': 9, 'minute': 0, 'size': 1}]", "{}"]) assert.equal(mealsOf({ state }), null);
});

test("the next meal: later today, tomorrow, or on its weekday", () => {
  const meals = mealsOf({ state: SCHEDULE });
  const noon = mealPlan(meals, { day: 6, minute: 720 });
  assert.equal(noon.next.meal.hour, 19);
  assert.equal(noon.planned, 3);
  assert.equal(noon.progress, 30);
  assert.equal(mealPlan(meals, { day: 6, minute: 1200 }).next.in, 1);
  const weekly = mealPlan([{ days: "mon", hour: 8, minute: 0, size: 1 }], { day: 1, minute: 500 });
  assert.equal(weekly.next.in, 7);
  assert.equal(mealPlan([], { day: 1, minute: 0 }).next, null);
  assert.deepEqual(plain(clockOf(Date.UTC(2027, 0, 2, 23, 30), "Europe/Paris")), { day: 0, minute: 30 });
});

test("a schedule too long for a Home Assistant state is refused", () => {
  const meal = { days: "everyday", hour: 10, minute: 30, size: 1 };
  assert.ok(mealsFit({}, Array(4).fill(meal)));
  assert.ok(!mealsFit({}, Array(5).fill(meal)));
  assert.ok(mealsFit({ attributes: { schedule: [] } }, Array(9).fill(meal)));
});

test("a meal changed, added or deleted publishes the whole schedule", async () => {
  const { card, calls } = setup();
  const dev = card._devices[0];
  card._openMeal(dev, 1, {});
  card._dialog.meal.hour = 20;
  card._dialog.run();
  await new Promise((r) => setTimeout(r));
  assert.equal(calls[0][0], "mqtt");
  assert.equal(calls[0][2].topic, "zigbee2mqtt/cat/set");
  assert.deepEqual(JSON.parse(calls[0][2].payload).schedule.map((m) => m.hour), [9, 20]);
  card._openMeal(dev, null, {});
  card._dialog.run();
  card._openMeal(dev, 0, {});
  card._dialog.remove();
  card._dialog.run();
  await new Promise((r) => setTimeout(r));
  assert.deepEqual(JSON.parse(calls[1][2].payload).schedule.map((m) => m.hour), [9, 12, 19]);
  assert.deepEqual(JSON.parse(calls[2][2].payload).schedule.map((m) => m.hour), [19]);
});

test("an unreadable schedule is never written over", () => {
  const { card, html } = setup({ "sensor.cat_schedule": "unknown" });
  card._openMeal(card._devices[0], null, {});
  assert.equal(card._dialog, undefined);
  assert.ok(!html.includes('data-action="meal"'));
});

test("a manual feed sets its portions first, only when they change, and stops when that fails", async () => {
  const { card, hass, calls } = setup();
  const dev = card._devices[0];
  await card._startFeed(dev, 1);
  await card._startFeed(dev, 3);
  assert.deepEqual(plain(calls.map((c) => c[1])), ["select_option", "set_value", "select_option"]);
  assert.equal(calls[1][2].value, 3);
  calls.length = 0;
  hass.callService = async (...a) => {
    calls.push(a);
    throw new Error("no");
  };
  await card._startFeed(dev, 5);
  assert.equal(calls.length, 1);
});

test("status, settings and both cards", () => {
  const ok = setup();
  assert.equal(ok.card._status(ok.card._devices[0]).key, "normal");
  for (const s of ["LED off at night", "Child lock", "Portion weight", "1 / 3"]) assert.ok(ok.html.includes(s), s);
  const bad = setup({ "binary_sensor.cat_error": "on" });
  assert.equal(bad.card._status(bad.card._devices[0]).cls, "crit");
  assert.ok(setup({ "select.cat_mode": "manual" }).html.includes("no automatic meal"));
  assert.ok(setup({}, PetMiniCard).html.includes("class=\"row"));
});

test("a cat or a dog without any entity: drawn and named, never unavailable, and its section can be hidden", () => {
  for (const [animal, name] of [["cat", "Cat"], ["dog", "Dog"]]) {
    for (const Card of [PetCard, PetMiniCard]) {
      const { card, hass, html } = setup({}, Card);
      const feeder = card._devices[0].id;
      const render = (c) => {
        card._config = { ...card._config, devices: [feeder, { kind: "habitat", animal }], ...c };
        return card._render();
      };
      const shown = render({});
      const pet = card._devices[1];
      assert.equal(pet.name, name);
      assert.notEqual(card._status(pet).key, "unavailable");
      assert.deepEqual(plain(card._status(pet).alerts), []);
      assert.ok(shown.includes(`data-key="${pet.id}"`) && shown.includes(`· ${name}`));
      const hidden = render({ show_pet: false });
      assert.ok(!hidden.includes(`data-key="${pet.id}"`) && !hidden.includes(`· ${name}`));
      // Still in the header's picture.
      assert.ok(hidden.includes("pa-hmfur") && !html.includes("pa-hmfur"));
      // The pet does not hide that the feeder is gone.
      for (const id of Object.values(card._devices[0].entities)) hass.states[id] = { ...hass.states[id], state: "unavailable" };
      assert.equal(card._overall(card._devices).key, "unavailable");
    }
  }
});
