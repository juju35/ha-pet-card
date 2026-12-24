// The small pet's cage (kind `habitat`): declared by hand in `devices`, no integration. Its status, its days since the
// last cleaning, the buttons, the night activity, the mini row, the illustration, the visual editor and the banner.
import assert from "node:assert/strict";
import { test } from "node:test";
import { HABITAT, devices, entities, states } from "../scripts/mock-states.mjs";
import { load } from "./load.mjs";

const L = load("pet-card.js", [
  "PetCard",
  "PetMiniCard",
  "PetCardEditor",
  "PetMiniCardEditor",
  "STRINGS",
  "ICONS",
  "KIND_ICONS",
  "ART_STYLE",
  "MOTION_STYLE",
  "findDevices",
  "resolve",
  "zoneParts",
  "cleanedDay",
  "daysSince",
  "habitatOptions",
  "habitatLimits",
  "fmtTemp",
  "fmtDaysAgo",
  "habitatForm",
  "withHabitat",
  "withYamlDevices",
  "HABITAT_NUMBERS",
  "HABITAT_ROLES",
  "SMALL_PETS",
  "HAMSTER_CAGES",
  "deviceIcon",
  "habitatClean",
  "bannerSvg",
  "art",
]);
const { PetCard, PetMiniCard, PetCardEditor, PetMiniCardEditor, STRINGS, ICONS, KIND_ICONS, ART_STYLE, MOTION_STYLE, findDevices, resolve } = L;

const plain = (v) => JSON.parse(JSON.stringify(v));
const settle = () => new Promise((r) => setImmediate(r));
const NOW = "2026-12-22T12:00:00Z";
const R = HABITAT.entities;

// Runs `fn` with Date.now at a fixed instant.
const at = async (iso, fn) => {
  const real = Date.now;
  Date.now = () => Date.parse(iso);
  try {
    return await fn();
  } finally {
    Date.now = real;
  }
};

const st = (id, state, attributes = {}) => ({ entity_id: id, state: String(state), attributes, last_changed: NOW, last_updated: NOW });
// The mock cage's states with `over` (state strings, or whole state objects) on top, in Home Assistant's UTC zone.
const hassOf = (over = {}, extra = {}) => {
  const next = { ...states, "input_datetime.cage_cleaned": st("input_datetime.cage_cleaned", "2026-12-17", { has_date: true, has_time: false }) };
  for (const [id, o] of Object.entries(over)) next[id] = o === null ? undefined : typeof o === "string" ? { ...next[id], state: o } : { ...next[id], ...o };
  const calls = [];
  return { states: next, entities, devices, language: "en", locale: { language: "en" }, config: { time_zone: "UTC" }, calls, callService: (d, s, data) => calls.push([d, s, data]), ...extra };
};
const cage = (over = {}, config = {}, Cls = PetCard, extra = {}) => {
  const c = new Cls();
  c._update = () => {};
  c._uid = "t";
  c.setConfig({ devices: [HABITAT], show_camera: false, ...config });
  c.hass = hassOf(over, extra);
  // The markup without the styles, so that a failing match prints something readable; `_raw` keeps them.
  c._raw = c._render.bind(c);
  c._render = () => c._raw().replace(/<style>[\s\S]*?<\/style>/g, "");
  return c;
};
const devOf = (c) => findDevices(c.hass, c._config).devices[0];
const statusOf = (c) => c._status(devOf(c));
const keys = (c) => plain(statusOf(c).alerts.map((a) => a.key));
const click = (c, dataset, attrs = {}) => {
  c._dialogClosedAt = 0;
  c._onClick({ composedPath: () => [{ dataset, getAttribute: (n) => attrs[n] ?? null }], stopPropagation() {} });
};
// A cage object with other options.
const withCage = (extra) => ({ ...HABITAT, ...extra });

test("status: temperature thresholds in °C, exactly at a limit is fine", async () => {
  await at(NOW, () => {
    const t = (v, config) => {
      const c = cage({ "sensor.cage_temperature": String(v) }, config);
      const s = statusOf(c);
      return [s.key, s.cls];
    };
    assert.deepEqual(t(22), ["asleep", "ok"]);
    assert.deepEqual(t(18), ["asleep", "ok"]);
    assert.deepEqual(t(26), ["asleep", "ok"]);
    assert.deepEqual(t(26.1), ["too_hot", "warn"]);
    assert.deepEqual(t(30), ["too_hot", "warn"]);
    assert.deepEqual(t(30.1), ["too_hot", "crit"]);
    assert.deepEqual(t(17.9), ["too_cold", "warn"]);
    assert.deepEqual(t(10), ["too_cold", "warn"]);
    assert.deepEqual(t(9.9), ["too_cold", "crit"]);
    // The overall status follows the worst alert.
    const c = cage({ "sensor.cage_temperature": "31" });
    assert.equal(c._overall([devOf(c)]).cls, "crit");
    assert.equal(cage({ "sensor.cage_temperature": "27" })._overall([devOf(cage())]).cls, "warn");
  });
});

test("status: the limits and the margins follow the options (0 is a legal minimum)", async () => {
  await at(NOW, () => {
    const key = (v, extra) => statusOf(cage({ "sensor.cage_temperature": String(v) }, { devices: [withCage(extra)] })).key;
    assert.equal(key(1, { temp_min: 0 }), "asleep");
    assert.equal(key(0, { temp_min: 0 }), "asleep");
    assert.equal(key(-0.1, { temp_min: 0 }), "too_cold");
    assert.equal(key(-8, { temp_min: 0 }), "too_cold");
    assert.equal(statusOf(cage({ "sensor.cage_temperature": "-8.1" }, { devices: [withCage({ temp_min: 0 })] })).cls, "crit");
    // Numeric strings are numbers too.
    assert.equal(key(29, { temp_max: "28" }), "too_hot");
    assert.equal(key(28, { temp_max: "28" }), "asleep");
    const hum = (v, extra) => statusOf(cage({ "sensor.cage_humidity": String(v) }, { devices: [withCage(extra)] })).key;
    assert.equal(hum(70), "asleep");
    assert.equal(hum(70.1), "too_humid");
    assert.equal(hum(40), "asleep");
    assert.equal(hum(39.9), "too_dry");
    assert.equal(hum(60, { humidity_max: 55 }), "too_humid");
    assert.equal(hum(30, { humidity_min: 25 }), "asleep");
    assert.equal(hum(0, { humidity_min: 0 }), "asleep");
  });
});

test("status: invalid options fall back to the defaults", async () => {
  // Limits may be 0 or negative; the interval may not.
  for (const v of ["x", "", "  ", null, [], true, {}, Infinity, "Infinity", NaN, undefined]) {
    const o = L.habitatOptions({ cleaning_days: v, temp_min: v, temp_max: v, humidity_min: v, humidity_max: v });
    assert.equal(o.cleaningDays, 14, String(v));
    assert.deepEqual(plain([o.tempMin, o.tempMax, o.humidityMin, o.humidityMax]), [null, null, null, null], String(v));
  }
  for (const v of [0, -3, "0", "-1", -Infinity]) assert.equal(L.habitatOptions({ cleaning_days: v }).cleaningDays, 14, String(v));
  assert.deepEqual(plain([L.habitatOptions({ temp_min: -5 }).tempMin, L.habitatOptions({ temp_min: "0" }).tempMin]), [-5, 0]);
  assert.deepEqual(plain(L.habitatOptions({ cleaning_days: "7", temp_min: "0", temp_max: 30.5, humidity_min: 0, humidity_max: "65" })), { animal: "hamster", cage: "terrarium", cleaningDays: 7, tempMin: 0, tempMax: 30.5, humidityMin: 0, humidityMax: 65 });
  // A cage with bad options behaves as one with none.
  await at(NOW, () => {
    const c = cage({}, { devices: [withCage({ cleaning_days: -2, temp_max: "hot", humidity_min: [] })] });
    assert.equal(devOf(c).habitat.cleaningDays, 14);
    assert.deepEqual(keys(c), []);
  });
});

test("status: °F sensors convert the default limits and the margins, not the user's own", async () => {
  await at(NOW, () => {
    const f = (v, config) => {
      const c = cage({ "sensor.cage_temperature": { state: String(v), attributes: { unit_of_measurement: "°F", device_class: "temperature" } } }, config);
      const s = statusOf(c);
      return [s.key, s.cls];
    };
    assert.deepEqual(f(64.4), ["asleep", "ok"]);
    assert.deepEqual(f(78.8), ["asleep", "ok"]);
    assert.deepEqual(f(78.9), ["too_hot", "warn"]);
    assert.deepEqual(f(86), ["too_hot", "warn"]);
    assert.deepEqual(f(86.1), ["too_hot", "crit"]);
    assert.deepEqual(f(64.3), ["too_cold", "warn"]);
    assert.deepEqual(f(50), ["too_cold", "warn"]);
    assert.deepEqual(f(49.9), ["too_cold", "crit"]);
    // Limits the user gives are in the sensor's unit; the margins are still 7.2 and 14.4 °F.
    const own = { devices: [withCage({ temp_min: 60, temp_max: 80 })] };
    assert.deepEqual(f(80, own), ["asleep", "ok"]);
    assert.deepEqual(f(87.2, own), ["too_hot", "warn"]);
    assert.deepEqual(f(87.3, own), ["too_hot", "crit"]);
    assert.deepEqual(f(45.6, own), ["too_cold", "warn"]);
    assert.deepEqual(f(45.5, own), ["too_cold", "crit"]);
    // Only the default one converts: a user's maximum next to a default minimum.
    assert.deepEqual(f(64.4, { devices: [withCage({ temp_max: 80 })] }), ["asleep", "ok"]);
    assert.deepEqual(f(64.3, { devices: [withCage({ temp_max: 80 })] }), ["too_cold", "warn"]);
    // A shown value keeps the sensor's unit.
    assert.ok(cage({ "sensor.cage_temperature": { state: "72.5", attributes: { unit_of_measurement: "°F" } } })._render().includes("72.5°F"));
    const lim = L.habitatLimits({}, "°F");
    assert.deepEqual(plain([lim.tMin, lim.tMax, lim.cold, lim.hot]), [64.4, 78.8, 50, 86]);
    // Each animal has its own, a rodent's when it has none; what is set wins, one limit at a time.
    const of = (o, unit = "°C") => {
      const l = L.habitatLimits(L.habitatOptions(o), unit);
      return plain([l.tMin, l.tMax]);
    };
    const limits = { chinchilla: [10, 21], rabbit: [16, 22], ferret: [15, 24], guinea_pig: [18, 24] };
    const birds = ["canary", "budgie", "zebra_finch", "lovebird", "cockatiel", "grey_parrot"];
    for (const animal of Object.keys(L.SMALL_PETS)) assert.deepEqual(of({ animal }), limits[animal] ?? (birds.includes(animal) ? [18, 27] : [18, 26]), animal);
    assert.deepEqual(of({ animal: "chinchilla" }, "°F"), [50, 69.8]);
    assert.deepEqual(of({ animal: "chinchilla", temp_max: 23 }), [10, 23]);
    assert.deepEqual(of({ animal: "dragon" }), [18, 26]);
    // At 25 °C a chinchilla is too hot, a hamster is fine
    const at25 = (animal) => keys(cage({ "sensor.cage_temperature": "25" }, { devices: [{ ...HABITAT, animal, temp_min: undefined, temp_max: undefined }] }));
    assert.deepEqual([at25("chinchilla"), at25("hamster")], [["too_hot"], []]);
    assert.deepEqual(plain(L.habitatLimits({}, "°C")), { tMin: 18, tMax: 26, cold: 10, hot: 30, hMin: 40, hMax: 70 });
  });
});

test("status: alerts in order, a lost sensor, and only helpers alive", async () => {
  await at(NOW, () => {
    const all = cage({ "sensor.cage_temperature": "31", "sensor.cage_humidity": "90", "input_datetime.cage_cleaned": "2026-12-01", "sensor.cage_battery": "10" });
    assert.deepEqual(keys(all), ["too_hot", "too_humid", "cleaning_due", "battery_low"]);
    assert.equal(statusOf(all).key, "too_hot");
    assert.equal(statusOf(all).cls, "crit");
    const cold = cage({ "sensor.cage_temperature": "5", "sensor.cage_humidity": "20", "sensor.cage_battery": "11" });
    assert.deepEqual(keys(cold), ["too_cold", "too_dry"]);
    // The temperature entity configured but lost: offline (missing, unavailable, unknown, not a number).
    for (const lost of ["unavailable", "unknown", "abc", null]) {
      const c = cage({ "sensor.cage_temperature": lost });
      assert.deepEqual(keys(c), ["offline"], String(lost));
      assert.equal(statusOf(c).cls, "warn");
    }
    // No temperature configured: nothing to be offline about while another sensor answers.
    const noTemp = { devices: [{ kind: "habitat", name: "Hamster", entities: { humidity: R.humidity, cleaned: R.cleaned } }] };
    assert.equal(statusOf(cage({}, noTemp)).key, "asleep");
    // ... but humidity lost and only the input_datetime alive: offline, not all good.
    assert.deepEqual(keys(cage({ "sensor.cage_humidity": "unavailable" }, noTemp)), ["offline"]);
    assert.deepEqual(keys(cage({ "sensor.cage_humidity": "unavailable", "input_datetime.cage_cleaned": "2026-12-01" }, noTemp)), ["offline", "cleaning_due"]);
    // An input_button never goes unavailable either (it sits at unknown).
    const button = { devices: [{ kind: "habitat", name: "Hamster", entities: { humidity: R.humidity, cleaned: "input_button.cage_clean" } }] };
    const btn = { "input_button.cage_clean": st("input_button.cage_clean", "unknown"), "sensor.cage_humidity": "unavailable" };
    assert.deepEqual(keys(cage(btn, button)), ["offline"]);
    // Every entity unavailable: the existing rule, unavailable.
    const dead = Object.fromEntries(Object.values(R).map((id) => [id, "unavailable"]));
    assert.equal(statusOf(cage(dead)).key, "unavailable");
    assert.equal(statusOf(cage(dead)).cls, "idle");
    // Only a helper to answer (the date, or a button): offline, not all good.
    assert.deepEqual(keys(cage({}, { devices: [{ kind: "habitat", name: "Hamster", entities: { cleaned: R.cleaned } }] })), ["offline"]);
    assert.deepEqual(keys(cage(btn, { devices: [{ kind: "habitat", name: "Hamster", entities: { cleaned: "input_button.cage_clean" } }] })), ["offline"]);
    // A camera or a read-only date sensor that answers is something else than a helper.
    assert.deepEqual(keys(cage({ "sensor.cage_humidity": "unavailable" }, { devices: [{ kind: "habitat", name: "Hamster", entities: { humidity: R.humidity, camera: R.camera } }] })), []);
    assert.deepEqual(keys(cage({ "sensor.cage_last": st("sensor.cage_last", "2026-12-20") }, { devices: [{ kind: "habitat", name: "Hamster", entities: { cleaned: "sensor.cage_last" } }] })), []);
    // No entity at all: unavailable.
    assert.equal(statusOf(cage({}, { devices: [{ kind: "habitat", name: "Hamster" }] })).key, "unavailable");
  });
});

test("battery: low from 10 %", async () => {
  await at(NOW, () => {
    assert.deepEqual(keys(cage({ "sensor.cage_battery": "11" })), []);
    assert.deepEqual(keys(cage({ "sensor.cage_battery": "10" })), ["battery_low"]);
    assert.deepEqual(keys(cage({ "sensor.cage_battery": "unknown" })), []);
  });
});

test("days: calendar days in Home Assistant's time zone, not 24 h slices", () => {
  const day = (id, state, zone, now = "2026-12-22T11:30:00Z", attrs) => L.daysSince(id, { state, attributes: attrs ?? {} }, zone, Date.parse(now));
  // An input_button pressed at 10:30 UTC: 23:30 on the 22nd in Auckland (UTC+13), where it is 00:30 on the 23rd now.
  assert.equal(day("input_button.x", "2026-12-22T10:30:00+00:00", "Pacific/Auckland"), 1);
  assert.equal(day("input_button.x", "2026-12-22T10:30:00+00:00", "UTC"), 0);
  assert.equal(day("input_button.x", "2026-12-22T10:30:00.123456+00:00", "Pacific/Auckland"), 1);
  // A sensor with a timestamp: the same.
  assert.equal(day("sensor.x", "2026-12-22T10:30:00+00:00", "Pacific/Auckland"), 1);
  assert.equal(day("sensor.x", "2026-12-22T23:30:00-05:00", "UTC"), 0);
  assert.equal(day("sensor.x", "2026-12-21T23:30:00-05:00", "UTC", "2026-12-22T11:30:00Z"), 0);
  assert.equal(day("sensor.x", "2026-12-20T23:30:00-05:00", "UTC", "2026-12-22T11:30:00Z"), 1);
  // An input_datetime: the date of its state, already in Home Assistant's zone (the time does not matter).
  assert.equal(day("input_datetime.x", "2026-12-20", "Pacific/Auckland"), 3);
  assert.equal(day("input_datetime.x", "2026-12-20 23:59:00", "UTC"), 2);
  assert.equal(day("input_datetime.x", "2026-12-22", "UTC", "2026-12-22T00:00:01Z"), 0);
  assert.equal(day("input_datetime.x", "2026-12-21", "UTC", "2026-12-22T00:00:01Z"), 1);
  assert.equal(day("input_datetime.x", "2026-12-21", "UTC", "2026-12-21T23:59:59Z"), 0);
  // A plain date sensor: as is.
  assert.equal(day("sensor.x", "2026-12-12", "Pacific/Auckland"), 11);
  // A date in the future: none elapsed.
  assert.equal(day("input_datetime.x", "2027-01-05", "UTC"), 0);
  assert.equal(day("sensor.x", "2026-12-30T10:00:00+00:00", "UTC"), 0);
  // Across a change of hour (Europe/Paris, 29 March 2026): two days, not 1.96 or 2.04.
  assert.equal(day("input_datetime.x", "2026-03-28", "Europe/Paris", "2026-03-30T00:30:00Z"), 2);
  assert.equal(day("input_button.x", "2026-03-28T23:30:00+00:00", "Europe/Paris", "2026-03-30T21:30:00+00:00"), 1);
  // No date known: unknown, unavailable, a time alone, text, a bare number, nothing.
  for (const v of ["unknown", "unavailable", "08:30:00", "yesterday", "5", "", undefined, null]) assert.equal(day("input_datetime.x", v, "UTC"), null, String(v));
  assert.equal(day("sensor.x", "2026", "UTC"), null);
  assert.equal(L.daysSince("input_datetime.x", undefined, "UTC"), null);
  // A time zone Intl does not know: the browser's, without throwing.
  assert.equal(day("input_datetime.x", "2026-12-20", "Mars/Phobos"), 2);
  assert.equal(day("input_datetime.x", "2026-12-20", undefined), 2);
  assert.equal(L.cleanedDay("input_datetime.x", { state: "2026-12-20 08:30:00" }, "UTC"), "2026-12-20");
  // The hour, in that zone (h23: midnight is 00, not 24).
  assert.equal(L.zoneParts(Date.parse("2026-12-22T00:00:00Z"), "UTC").hour, 0);
  assert.equal(L.zoneParts(Date.parse("2026-12-22T11:30:00Z"), "Pacific/Auckland").hour, 0);
  assert.equal(L.zoneParts(Date.parse("2026-12-22T11:30:00Z"), "Pacific/Auckland").day, "2026-12-23");
});

test("cleaning: the days left, the bar, due, unknown, and the last cleaning tile", async () => {
  await at(NOW, () => {
    const html = (over, config) => cage(over, config)._render();
    const row = (h) => h.match(/<div class="level clickable ([^"]*)"[^>]*data-entity="input_datetime.cage_cleaned"[\s\S]*?<\/div>\s*<span class="v [^"]*">([^<]*)<\/span>/);
    // Five days ago of 14: nine days left, 9/14 of the bar.
    let h = html();
    assert.deepEqual(row(h).slice(1), ["ok", "9 days"]);
    assert.match(h, /<div class="bar"><div style="width:64\.3%"><\/div><\/div>\s*<span class="v ok">9 days/);
    assert.match(h, /Last cleaning<\/span><span class="tv">5 days ago/);
    // Today: all of it left, "today".
    h = html({ "input_datetime.cage_cleaned": "2026-12-22" });
    assert.deepEqual(row(h).slice(1), ["ok", "14 days"]);
    assert.match(h, /<span class="tv">today</);
    assert.match(html({ "input_datetime.cage_cleaned": "2026-12-21" }), /<span class="tv">yesterday</);
    // Due on the day it comes: 14 days elapsed.
    h = html({ "input_datetime.cage_cleaned": "2026-12-09" });
    assert.deepEqual(row(h).slice(1), ["ok", "1 day"]);
    h = html({ "input_datetime.cage_cleaned": "2026-12-08" });
    assert.deepEqual(row(h).slice(1), ["warn", "Cleaning due"]);
    assert.match(h, /<div class="bar"><div style="width:0%"><\/div><\/div>\s*<span class="v warn">Cleaning due/);
    assert.deepEqual(keys(cage({ "input_datetime.cage_cleaned": "2026-12-08" })), ["cleaning_due"]);
    assert.deepEqual(keys(cage({ "input_datetime.cage_cleaned": "2026-12-09" })), []);
    // Another interval.
    h = html({}, { devices: [withCage({ cleaning_days: 5 })] });
    assert.deepEqual(row(h).slice(1), ["warn", "Cleaning due"]);
    // Nothing known yet: no alert, "—", an empty bar.
    for (const v of ["unknown", "unavailable", "08:30:00"]) {
      h = html({ "input_datetime.cage_cleaned": v });
      assert.deepEqual(row(h).slice(1), ["idle", "—"], v);
      assert.ok(!keys(cage({ "input_datetime.cage_cleaned": v })).includes("cleaning_due"), v);
    }
    // A date in the future: nothing elapsed.
    assert.deepEqual(row(html({ "input_datetime.cage_cleaned": "2027-01-01" })).slice(1), ["ok", "14 days"]);
    // Rows only for configured entities.
    const only = cage({}, { devices: [{ kind: "habitat", name: "Hamster", entities: { humidity: R.humidity } }] })._render();
    assert.ok(only.includes("Humidity") && !only.includes("Temperature") && !only.includes(">Cleaning<"));
    assert.ok(!only.includes("Last cleaning") && !only.includes("Battery"));
    // A click on a row opens more-info.
    const c = cage();
    const events = [];
    c.dispatchEvent = (e) => events.push(e);
    c._render();
    click(c, { entity: R.temperature });
    assert.equal(events.length, 1);
  });
});

test("temperature and humidity rows: formatted in the card's language, bar over the span of the limits", async () => {
  await at(NOW, () => {
    const h = cage({ "sensor.cage_temperature": "22.4" })._render();
    assert.match(h, /<span class="v ok">22\.4°C<\/span>/);
    // [10, 30] °C: 22.4 is at 62 % of it.
    assert.match(h, /style="width:62%"><\/div><\/div>\s*<span class="v ok">22\.4°C/);
    assert.match(cage({ "sensor.cage_temperature": "21" })._render(), /<span class="v ok">21\.0°C<\/span>/);
    const fr = cage({ "sensor.cage_temperature": "22.4" }, { language: "fr" })._render();
    assert.match(fr, /22,4.{1,2}°C/);
    assert.ok(fr.includes("Température") && fr.includes("Humidité"));
    assert.match(h, /style="width:55%"><\/div><\/div>\s*<span class="v ok">55%/);
    // A reading out of its span: the bar is clamped.
    assert.match(cage({ "sensor.cage_temperature": "40" })._render(), /style="width:100%"/);
    assert.match(cage({ "sensor.cage_temperature": "0" })._render(), /style="width:0%"/);
    // A temperature that is lost: "—", greyed.
    assert.match(cage({ "sensor.cage_temperature": "unavailable" })._render(), /<span class="v idle">—<\/span>/);
    // Colours follow the alerts.
    assert.match(cage({ "sensor.cage_temperature": "27" })._render(), /<span class="v warn">27\.0°C/);
    assert.match(cage({ "sensor.cage_temperature": "31" })._render(), /<span class="v crit">31\.0°C/);
    assert.match(cage({ "sensor.cage_humidity": "80" })._render(), /<span class="v warn">80%/);
    // A unit that is neither is written as it is; the helpers.
    assert.equal(L.fmtTemp(3.14, "K", "en"), "3.1 K");
    assert.equal(L.fmtTemp(21, "°C", "en"), "21.0°C");
    assert.equal(L.fmtTemp(70, "°F", "en"), "70.0°F");
    assert.equal(L.fmtDaysAgo(0, "en"), "today");
    assert.equal(L.fmtDaysAgo(1, "en"), "yesterday");
    assert.equal(L.fmtDaysAgo(3, "en"), "3 days ago");
  });
});

test("done button: input_datetime is set to now (a timestamp), after a confirmation", async () => {
  await at(NOW, async () => {
    const c = cage();
    const html = c._render();
    assert.match(html, /<button type="button" class="act primary" data-action="cleaned" data-entity="input_datetime.cage_cleaned" data-device="yaml:0"[^>]*>[\s\S]*?<span class="lbl">Cleaned<\/span>/);
    assert.ok(html.includes(`d="${ICONS.broom}"`));
    // It sits in the head, with the actions.
    assert.match(html, /<div class="acts"><button[^>]*data-action="cleaned"/);
    click(c, { action: "cleaned", entity: R.cleaned, device: "yaml:0" });
    assert.equal(c._dialog.text, "Record a cleaning of Hamster now?");
    await settle();
    assert.deepEqual(plain(c.hass.calls), []);
    // The instant is taken when confirmed.
    Date.now = () => Date.parse("2026-12-22T12:00:07.900Z");
    click(c, { action: "confirm_ok" });
    await settle();
    assert.deepEqual(plain(c.hass.calls), [["input_datetime", "set_datetime", { entity_id: R.cleaned, timestamp: Math.floor(Date.parse("2026-12-22T12:00:07.900Z") / 1000) }]]);
    assert.ok(!c._dialog);
    // Cancel acts on nothing.
    const d = cage();
    d._render();
    click(d, { action: "cleaned", entity: R.cleaned, device: "yaml:0" });
    click(d, { action: "confirm_cancel" });
    await settle();
    assert.deepEqual(plain(d.hass.calls), []);
  });
});

test("done button: input_button is pressed; a read-only sensor, a time alone and show_controls: false give none", async () => {
  await at(NOW, async () => {
    const button = { devices: [{ kind: "habitat", name: "Hamster", entities: { temperature: R.temperature, cleaned: "input_button.cage_clean" } }] };
    const over = { "input_button.cage_clean": st("input_button.cage_clean", "2026-12-20T09:00:00+00:00") };
    const c = cage(over, button);
    assert.ok(c._render().includes('data-action="cleaned"'));
    assert.match(c._render(), /Last cleaning<\/span><span class="tv">2 days ago/);
    click(c, { action: "cleaned", entity: "input_button.cage_clean", device: "yaml:0" });
    click(c, { action: "confirm_ok" });
    await settle();
    assert.deepEqual(plain(c.hass.calls), [["input_button", "press", { entity_id: "input_button.cage_clean" }]]);
    // An input_button that was never pressed (unknown) can be.
    const fresh = cage({ "input_button.cage_clean": st("input_button.cage_clean", "unknown") }, button);
    assert.doesNotMatch(fresh._render(), /data-action="cleaned"[^>]*aria-disabled/);
    assert.match(fresh._render(), /Last cleaning<\/span><span class="tv">—/);
    // A date sensor or a timestamp sensor is read-only: shown, no button.
    for (const state of ["2026-12-20", "2026-12-20T09:00:00+00:00"]) {
      const h = cage({ "sensor.cage_last": st("sensor.cage_last", state, { device_class: "timestamp" }) }, { devices: [withCage({ entities: { ...R, cleaned: "sensor.cage_last" } })] })._render();
      assert.ok(!h.includes('data-action="cleaned"'), state);
      assert.match(h, /Last cleaning<\/span><span class="tv">2 days ago/);
      assert.ok(h.includes('data-entity="sensor.cage_last"'));
    }
    // An input_datetime with no date: nothing known, no button.
    const timeOnly = { "input_datetime.cage_cleaned": st("input_datetime.cage_cleaned", "08:30:00", { has_date: false, has_time: true }) };
    assert.ok(!cage(timeOnly)._render().includes('data-action="cleaned"'));
    assert.ok(!cage({ "input_datetime.cage_cleaned": st("input_datetime.cage_cleaned", "unknown", { has_date: false, has_time: true }) })._render().includes('data-action="cleaned"'));
    assert.match(cage(timeOnly)._render(), /<span class="v idle">—<\/span>/);
    // show_controls: false hides it.
    assert.ok(!cage({}, { show_controls: false })._render().includes('data-action="cleaned"'));
    // Disabled while the entity is unavailable or missing: a click does nothing.
    for (const over of [{ "input_datetime.cage_cleaned": "unavailable" }, { "input_datetime.cage_cleaned": null }]) {
      const d = cage(over);
      assert.match(d._render(), /data-action="cleaned"[^>]*aria-disabled="true"/);
      click(d, { action: "cleaned", entity: R.cleaned, device: "yaml:0" }, { "aria-disabled": "true" });
      assert.ok(!d._dialog);
    }
  });
});

test("camera: shown only when configured, and with show_camera", async () => {
  await at(NOW, () => {
    assert.ok(cage({}, { show_camera: true })._render().includes('class="cam clickable"'));
    assert.ok(cage({}, { show_camera: true })._render().includes(`data-entity="${R.camera}"`));
    assert.ok(!cage({}, { show_camera: false })._render().includes('class="cam'));
    const none = { devices: [{ kind: "habitat", name: "Hamster", entities: { temperature: R.temperature } }], show_camera: true };
    assert.ok(!cage({}, none)._render().includes('class="cam'));
  });
});

test("night activity: the sun when there is one, else the hour in Home Assistant's zone; not the banner's theme", async () => {
  const key = (iso, over = {}, extra = {}) => at(iso, () => statusOf(cage(over, {}, PetCard, extra)).key);
  const sun = (state) => ({ "sun.sun": state });
  // sun.sun wins, whatever the hour.
  assert.equal(await key("2026-12-22T03:00:00Z", sun("above_horizon")), "asleep");
  assert.equal(await key("2026-12-22T12:00:00Z", sun("below_horizon")), "active");
  // Without it (missing, unavailable): HA-local hour >= 20 or < 6.
  for (const over of [{ "sun.sun": null }, sun("unavailable"), sun("unknown")]) {
    assert.equal(await key("2026-12-22T12:00:00Z", over), "asleep");
    assert.equal(await key("2026-12-22T19:59:00Z", over), "asleep");
    assert.equal(await key("2026-12-22T20:00:00Z", over), "active");
    assert.equal(await key("2026-12-22T23:59:00Z", over), "active");
    assert.equal(await key("2026-12-22T00:00:00Z", over), "active");
    assert.equal(await key("2026-12-22T05:59:00Z", over), "active");
    assert.equal(await key("2026-12-22T06:00:00Z", over), "asleep");
  }
  // The hour is Home Assistant's: 12:00 UTC is 21:00 in Tokyo, 04:00 in Chicago.
  const zone = (time_zone) => ({ config: { time_zone } });
  assert.equal(await key("2026-12-22T12:00:00Z", { "sun.sun": null }, zone("Asia/Tokyo")), "active");
  assert.equal(await key("2026-12-22T12:00:00Z", { "sun.sun": null }, zone("America/Chicago")), "asleep");
  assert.equal(await key("2026-12-22T10:00:00Z", { "sun.sun": null }, zone("America/Chicago")), "active");
  // A zone that does not exist, or none: the browser's, with no error.
  assert.ok(["asleep", "active"].includes(await key("2026-12-22T12:00:00Z", { "sun.sun": null }, zone("Nope/Nowhere"))));
  assert.ok(["asleep", "active"].includes(await key("2026-12-22T12:00:00Z", { "sun.sun": null }, { config: undefined })));
  // The banner's theme does not decide it.
  await at(NOW, () => {
    const dark = cage(sun("above_horizon"), {}, PetCard, { themes: { darkMode: true } });
    assert.equal(statusOf(dark).key, "asleep");
    assert.match(dark._render(), /class="banner night/);
    const light = cage(sun("below_horizon"), {}, PetCard, { themes: { darkMode: false } });
    assert.equal(statusOf(light).key, "active");
    assert.ok(!/class="banner night/.test(light._render()));
  });
});

test("_deps: the sun and the time zone are followed only when a cage is configured", async () => {
  await at(NOW, () => {
    const withCageCard = cage();
    const sun = withCageCard.hass.states["sun.sun"];
    assert.ok(withCageCard._deps().includes(sun));
    assert.ok(withCageCard._deps().includes("UTC"));
    // Another kind of card does not follow it, though the state exists.
    const plainCard = new PetCard();
    plainCard._update = () => {};
    plainCard.setConfig({ devices: ["solo"] });
    plainCard.hass = hassOf();
    assert.ok(!plainCard._deps().includes(plainCard.hass.states["sun.sun"]));
    const all = new PetCard();
    all._update = () => {};
    all.setConfig({});
    all.hass = hassOf();
    assert.ok(!all._deps().includes(all.hass.states["sun.sun"]));
    // The cage's entities are followed.
    for (const id of Object.values(R)) assert.ok(withCageCard._deps().includes(withCageCard.hass.states[id]), id);
    // A new sun state draws the card again.
    const c = new PetCard();
    let renders = 0;
    c._update = () => renders++;
    c.setConfig({ devices: [HABITAT] });
    const h = hassOf();
    c.hass = h;
    const before = renders;
    c.hass = { ...h, states: { ...h.states, "sun.sun": st("sun.sun", "below_horizon") } };
    assert.equal(renders, before + 1);
    // The same states: nothing to draw.
    c.hass = { ...c.hass };
    assert.equal(renders, before + 1);
  });
});

test("mini card: one row with the temperature, then what the alert is about", async () => {
  await at(NOW, () => {
    const mini = (over, config) => cage(over, config, PetMiniCard)._render();
    const row = (h) => h.match(/<div class="row clickable ([^"]*)"[^>]*data-entity="([^"]*)"[^>]*>[\s\S]*?<span class="lbl">([^<]*)<\/span>[\s\S]*?<div class="bar"><div style="width:([^"]*)"><\/div><\/div>\s*<span class="v [^"]*">([^<]*)<\/span>/).slice(1);
    assert.deepEqual([row(mini())[0], row(mini())[1], row(mini())[2], row(mini())[4]], ["ok", R.temperature, "Hamster", "22.4°C"]);
    assert.match(row(mini())[3], /^62%$/);
    assert.ok(mini().includes(`d="${ICONS.rodent}"`));
    assert.ok(!mini().includes('class="foot"'));
    // Too hot: the reading and the alert under the row.
    let h = mini({ "sensor.cage_temperature": "31" });
    assert.deepEqual([row(h)[0], row(h)[2], row(h)[4]], ["crit", "Hamster", "31.0°C"]);
    assert.ok(h.includes("Hamster: Too hot"));
    // Too humid: the humidity; cleaning due: its label; offline; battery.
    h = mini({ "sensor.cage_humidity": "82" });
    assert.deepEqual([row(h)[1], row(h)[4]], [R.humidity, "82%"]);
    assert.ok(h.includes("Hamster: Too humid"));
    h = mini({ "input_datetime.cage_cleaned": "2026-12-01" });
    assert.deepEqual([row(h)[1], row(h)[4]], [R.cleaned, "Cleaning due"]);
    assert.ok(h.includes("Hamster: Cleaning due"));
    h = mini({ "sensor.cage_temperature": "unavailable" });
    assert.deepEqual([row(h)[0], row(h)[4]], ["warn", "Offline"]);
    h = mini({ "sensor.cage_battery": "5" });
    assert.deepEqual([row(h)[1], row(h)[4]], [R.battery_pct, "5%"]);
    // The first alert decides: a hot cage that is also humid.
    h = mini({ "sensor.cage_temperature": "27", "sensor.cage_humidity": "82" });
    assert.equal(row(h)[4], "27.0°C");
    // No temperature: the humidity, then the cleaning; the whole cage unavailable says so.
    const noTemp = { devices: [{ kind: "habitat", name: "Hamster", entities: { humidity: R.humidity, cleaned: R.cleaned } }] };
    assert.deepEqual([row(mini({}, noTemp))[1], row(mini({}, noTemp))[4]], [R.humidity, "55%"]);
    const onlyDate = { devices: [{ kind: "habitat", name: "Hamster", entities: { cleaned: R.cleaned } }] };
    assert.deepEqual([row(mini({}, onlyDate))[1], row(mini({}, onlyDate))[4]], [R.cleaned, "Offline"]);
    const dateSensor = { devices: [{ kind: "habitat", name: "Hamster", entities: { cleaned: "sensor.cage_last" } }] };
    assert.deepEqual([row(mini({ "sensor.cage_last": st("sensor.cage_last", "2026-12-17") }, dateSensor))[1], row(mini({ "sensor.cage_last": st("sensor.cage_last", "2026-12-17") }, dateSensor))[4]], ["sensor.cage_last", "9 days"]);
    const dead = Object.fromEntries(Object.values(R).map((id) => [id, "unavailable"]));
    assert.equal(row(mini(dead))[4], "Unavailable");
    // Zoomed in, it is the full card.
    const z = cage({}, {}, PetMiniCard);
    z._zoomed = true;
    assert.ok(z._render().includes('class="level clickable'));
  });
});

test("the name is HTML-escaped everywhere it is shown", async () => {
  await at(NOW, async () => {
    const name = `<img src=x onerror="boom()"> & 'q'`;
    const dev = withCage({ name });
    for (const Cls of [PetCard, PetMiniCard]) {
      const c = cage({}, { devices: [dev] }, Cls);
      const html = c._render();
      assert.ok(!html.includes("<img src=x"), Cls.name);
      assert.ok(html.includes("&lt;img src=x onerror=&quot;boom()&quot;&gt; &amp; &#39;q&#39;"), Cls.name);
    }
    const c = cage({}, { devices: [dev] });
    c._render();
    click(c, { action: "cleaned", entity: R.cleaned, device: "yaml:0" });
    assert.ok(!c._dialogHtml().includes("<img src=x"));
    assert.ok(c._dialogHtml().includes("&lt;img"));
  });
});

test("findDevices: a cage is a device of its own, even with no entity; the kind needs no integration", () => {
  const h = hassOf();
  const one = findDevices(h, { devices: [{ kind: "habitat", name: "Hamster" }] }).devices;
  assert.equal(one.length, 1);
  assert.deepEqual(plain([one[0].kind, one[0].platform, one[0].name]), ["habitat", "yaml", "Hamster"]);
  assert.deepEqual(plain(one[0].habitat), { animal: "hamster", cage: "terrarium", cleaningDays: 14, tempMin: null, tempMax: null, humidityMin: null, humidityMax: null });
  // Beside found devices, in the order written; a feeder keeps its own defaults.
  const mixed = findDevices(h, { devices: ["solo", HABITAT, { name: "Tuya", entities: { feed: "button.x" } }] }).devices;
  assert.deepEqual(plain(mixed.map((d) => d.kind)), ["feeder", "habitat", "feeder"]);
  assert.equal(mixed[0].habitat, undefined);
  assert.equal(mixed[2].habitat, undefined);
  assert.equal(mixed[1].entities.junk, undefined);
  // Discovery is untouched: no cage in the registries.
  assert.equal(resolve(h).length, 9);
  assert.ok(resolve(h).every((d) => d.kind !== "habitat"));
  assert.equal(L.KIND_ICONS.habitat, ICONS.rodent);
});

test("icons: the Material Design Icons paths of the cage", () => {
  assert.ok(ICONS.rodent.startsWith("M21.33 17.39C22.73 18.66"));
  assert.ok(ICONS.thermometer.startsWith("M15 13V5A3 3 0 0 0 9 5V13A5 5 0 1 0 15 13"));
  assert.ok(ICONS.waterPercent.startsWith("M12,3.25C12,3.25 6,10 6,14C6,17.32"));
  assert.equal(KIND_ICONS.habitat, ICONS.rodent);
});

// The illustration.
const idsOf = (html) => [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);

test("illustration: asleep curled with a z, running in the wheel at night, the LED has the status colour", async () => {
  await at(NOW, () => {
    const day = cage()._render();
    const night = cage({ "sun.sun": "below_horizon" })._render();
    const art = (html) => html.match(/<div class="art ([^"]*)"[\s\S]*?<\/svg><\/div>/);
    assert.deepEqual(art(day)[1].split(" "), ["ok"]);
    assert.ok(day.includes("hm-breath") && day.includes('class="hm-z"') && !day.includes("hm-leg"));
    assert.ok(!art(day)[0].includes("hm-wheel run"));
    assert.ok(night.includes("hm-leg") && night.includes("hm-wheel run") && night.includes("hm-eye") && !night.includes("hm-breath") && !night.includes("hm-z"));
    const warn = cage({ "sensor.cage_temperature": "27" })._render();
    assert.deepEqual(art(warn)[1].split(" "), ["warn"]);
    assert.deepEqual(art(cage({ "sensor.cage_temperature": "31" })._render())[1].split(" "), ["crit"]);
    // show_illustration: false leaves it out.
    assert.ok(!cage({}, { show_illustration: false })._render().includes('<div class="art '));
    // The golden hamster: orange back, cream belly and cheeks, round ears, black eyes, a pink nose, no tail.
    for (const html of [day, night]) for (const colour of ["#fdf3e1", "#b9764a", "#f2a5a0", "#24140c"]) assert.ok(html.includes(colour), colour);
  });
});

test("animals: each has its own drawing, awake and asleep, with unique ids and only animated classes", () => {
  const animals = Object.keys(L.SMALL_PETS);
  assert.equal(animals.length, 19);
  const drawn = new Set();
  for (const o of [...animals.map((animal) => ({ animal })), { animal: "hamster", cage: "bars" }]) {
    for (const active of [true, false]) {
      const html = L.art("habitat", { ...o, active }, "ok", "u");
      const tag = `${o.animal} ${o.cage ?? ""} ${active}`;
      drawn.add(html);
      assert.ok(!/undefined|NaN|null|<animate|<set |<use/.test(html), tag);
      const ids = idsOf(html);
      assert.equal(new Set(ids).size, ids.length, tag);
      for (const id of ids) assert.match(id, /^pa-[a-z0-9]+-u$/, tag);
      for (const [, id] of html.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.includes(id), `${tag}: ${id}`);
      // Asleep: it breathes, and nothing else than the "z" moves.
      assert.equal(html.includes("hm-breath"), !active, tag);
      if (!active) assert.ok(!/hm-(wheel run|bob|leg|look|chew|hop|swing|note)/.test(html), tag);
      for (const [, cls] of html.matchAll(/class="(hm-[\w -]+)"/g)) assert.ok(ART_STYLE.includes(`.art .${cls.split(" ")[0]}`) || cls === "hm-wheel", `${tag}: ${cls}`);
    }
  }
  assert.equal(drawn.size, 40);
});
test("animals: a nocturnal one is awake at night, the others by day; an unknown one is a hamster", async () => {
  await at(NOW, () => {
    const says = (animal, sun) => {
      const c = cage({ "sun.sun": sun, "sensor.cage_temperature": "20" }, { devices: [withCage({ animal })] });
      return [c._status(devOf(c)).key, c._render().includes("hm-breath")];
    };
    for (const [animal, { night }] of Object.entries(L.SMALL_PETS)) {
      assert.deepEqual(says(animal, "below_horizon"), night ? ["active", false] : ["asleep", true], animal);
      assert.deepEqual(says(animal, "above_horizon"), night ? ["asleep", true] : ["active", false], animal);
    }
    for (const v of ["dragon", "constructor", "__proto__", 3, null, ["rat"], '"><img src=x onerror=alert(1)>']) {
      assert.deepEqual(plain([L.habitatOptions({ animal: v, cage: v }).animal, L.habitatOptions({ animal: v, cage: v }).cage]), ["hamster", "terrarium"], String(v));
      assert.deepEqual(says(v, "above_horizon"), ["asleep", true], String(v));
    }
    // The icon follows the animal.
    const icon = (animal) => L.deviceIcon({ kind: "habitat", habitat: L.habitatOptions({ animal }) });
    assert.deepEqual(plain([icon("hamster"), icon("budgie"), icon("rabbit"), L.deviceIcon({ kind: "feeder" })]), [ICONS.rodent, ICONS.bird, ICONS.rabbit, ICONS.bowl]);
  });
});
test("editor: the animal and the hamster's cage; the defaults are not written", () => {
  assert.deepEqual(plain(L.habitatClean({ animal: "hamster", cage: "terrarium" })), {});
  assert.deepEqual(plain(L.habitatClean({ animal: "hamster", cage: "bars" })), { cage: "bars" });
  // The cage is the hamster's only.
  assert.deepEqual(plain(L.habitatClean({ animal: "budgie", cage: "bars" })), { animal: "budgie" });
  assert.deepEqual(plain(L.habitatClean({ animal: "dragon", cage: "castle" })), {});
  const names = (animal) => {
    const ed = editor(PetCardEditor, { language: "fr", devices: [withCage({ animal })] });
    const { schema } = ed._form.schema.find((s) => s.name === "habitat");
    return [schema.map((f) => f.name), schema.find((f) => f.name === "animal").selector.select.options];
  };
  assert.ok(names("hamster")[0].includes("cage"));
  assert.ok(!names("rat")[0].includes("cage"));
  assert.deepEqual(plain(names("rat")[1].map((o) => o.value)), Object.keys(L.SMALL_PETS));
  assert.equal(names("rat")[1].find((o) => o.value === "ferret").label, "Furet");
  for (const [code, strings] of Object.entries(STRINGS)) for (const k of [...Object.keys(L.SMALL_PETS).map((a) => `animal_${a}`), ...L.HAMSTER_CAGES.map((c) => `cage_${c}`), "animal", "cage"]) assert.ok(strings[k]?.trim(), `${code}: ${k}`);
});
test("illustration: its ids are unique and lowercase alphanumeric, no SMIL, no <use>, every animation is CSS", async () => {
  await at(NOW, () => {
    const uid = (c, id) => {
      c._uid = id;
      return c;
    };
    const two = uid(cage(), "a")._render() + uid(cage({ "sun.sun": "below_horizon" }), "b")._render() + uid(cage({}, {}, PetMiniCard), "c")._render();
    const ids = idsOf(two);
    assert.equal(new Set(ids).size, ids.length);
    const raw = L.art("habitat", { active: true }, "ok", "u") + L.art("habitat", { active: false }, "ok", "u");
    for (const id of idsOf(raw)) assert.match(id, /^pa-[a-z0-9]+-u$/);
    for (const url of raw.matchAll(/url\(#([^)]+)\)/g)) assert.ok(idsOf(raw).includes(url[1]), url[1]);
    assert.ok(!/<animate|<set |<use|<animateTransform/.test(raw));
    // Every keyframe the cage's classes use is in the styles the reduced-motion rule covers.
    for (const name of ["pc-spin", "pc-bob", "pc-step", "pc-breathe", "pc-zzz", "pc-look", "pc-chew", "pc-twitch", "pc-hop", "pc-swing"]) assert.ok(ART_STYLE.includes(`@keyframes ${name}`), name);
    for (const cls of ["hm-wheel.run", "hm-bob", "hm-leg", "hm-eye", "hm-breath", "hm-z", "hm-look", "hm-chew", "hm-ear", "hm-hop", "hm-swing", "hm-note"]) assert.ok(ART_STYLE.includes(`.art .${cls}`), cls);
    assert.match(MOTION_STYLE, /prefers-reduced-motion: reduce[\s\S]*animation: none !important/);
    assert.match(cage()._raw(), /<style>[\s\S]*hm-breath[\s\S]*prefers-reduced-motion: reduce[\s\S]*<\/style>/);
    // Rotations use the shape's own box (WebKit-safe), not a pixel origin.
    assert.match(ART_STYLE, /\.hm-wheel\.run \{ transform-box: fill-box; transform-origin: center;/);
    assert.match(ART_STYLE, /\.hm-breath \{ transform-box: fill-box; transform-origin: 50% 100%;/);
  });
});

test("banner: no cat and no pink bowl when every shown device is a cage; the other banners keep both", async () => {
  await at(NOW, () => {
    const banner = (config, over) => cage(over, config)._header(findDevices(cage().hass, { devices: config.devices }).devices);
    const cageOnly = banner({ devices: [HABITAT] });
    assert.ok(cageOnly.includes('class="scene"') && cageOnly.includes('class="art ok"'));
    assert.ok(!cageOnly.includes("pb-tail") && !cageOnly.includes("#d4537e") && !cageOnly.includes("#f4c0d1"));
    // The window, the paw prints and the floor are still there.
    assert.ok(cageOnly.includes('fill="#bfe0f7"') && cageOnly.includes('class="ground"'));
    const nightOnly = cage({}, { devices: [HABITAT], illustration_theme: "night" })._render();
    assert.ok(!nightOnly.includes("pb-tail") && !nightOnly.includes("#4a3a50"));
    // Two cages: still none.
    assert.ok(!banner({ devices: [HABITAT, withCage({ name: "Gerbil" })] }).includes("pb-tail"));
    // A cage with another device, and the other cards: the cat and the bowl.
    const mixed = banner({ devices: [HABITAT, "solo"] });
    assert.ok(mixed.includes("pb-tail"));
    assert.ok(banner({ devices: ["solo", "fountain"] }).includes("pb-tail"));
    assert.ok(banner({ devices: ["solo"] }).includes("#d4537e"));
    assert.ok(cage({}, { devices: ["solo"] })._render().includes("#d4537e"));
    // The scene function with its default arguments draws what it always did.
    const corner = L.bannerSvg([{ kind: "feeder", o: { levels: [0.5], lows: [false], bowl: true }, cls: "ok" }], false, "t", 192);
    assert.ok(corner.includes("pb-tail") && corner.includes("#d4537e"));
    assert.ok(!L.bannerSvg([{ kind: "habitat", o: { active: false }, cls: "ok" }], false, "t", 192).includes("pb-tail"));
    // Seen from the mini card, too, and from the classic header (no banner at all).
    assert.ok(!cage({}, { devices: [HABITAT] }, PetMiniCard)._render().includes("pb-tail"));
    assert.ok(!cage({}, { illustration: false })._render().includes('class="banner'));
  });
});

test("every new text exists in every language", () => {
  const needed = ["habitat", "name", "temperature", "humidity", "battery_pct", "cleaned", "cleaning_row", "cleaning_days", "temp_min", "temp_max", "humidity_min", "humidity_max", "too_hot", "too_cold", "too_humid", "too_dry", "cleaning_due", "asleep", "active", "cleaned_done", "confirm_cleaned"];
  assert.equal(Object.keys(STRINGS).length, 22);
  for (const [code, strings] of Object.entries(STRINGS)) {
    for (const k of needed) assert.ok(typeof strings[k] === "string" && strings[k].trim(), `${code}: ${k}`);
    assert.ok(strings.confirm_cleaned.includes("{name}"), code);
    assert.ok(/[«»"\\]/.test(strings.name) === false, code);
  }
  // Serbian is Cyrillic, Serbian (Latin) is Latin.
  assert.match(STRINGS.sr.habitat, /^[\p{Script=Cyrillic} ]+$/u);
  assert.match(STRINGS["sr-Latn"].habitat, /^[\p{Script=Latin} ]+$/u);
  assert.equal(STRINGS.fr.too_hot, "Trop chaud");
});

// The visual editor.
const editor = (Cls, config, over) => {
  const ed = new Cls();
  ed._form = { addEventListener() {} };
  ed._config = config;
  ed.hass = hassOf(over);
  return ed;
};
const ALL_IDS = resolve(hassOf()).map((d) => d.id);
const CAGE_OBJ = { kind: "habitat", name: "Hamster", entities: { temperature: "sensor.a", camera: "camera.c" }, cleaning_days: 10 };
const FEEDER_OBJ = { name: "Tuya", capacity: 1500, entities: { food_weight: "input_number.tuya_food" } };

test("editor: a section for the cage with its fields, translated, in both editors", () => {
  for (const Cls of [PetCardEditor, PetMiniCardEditor]) {
    const ed = editor(Cls, {});
    const section = ed._form.schema.find((s) => s.name === "habitat");
    assert.equal(section.type, "expandable");
    assert.equal(section.title, "Small pet's cage");
    assert.equal(ed._form.computeLabel(section), "Small pet's cage");
    const flat = section.schema.flatMap((f) => f.schema ?? [f]);
    assert.deepEqual(plain(flat.map((f) => f.name)), ["name", "animal", "cage", "temperature", "humidity", "battery_pct", "cleaned", "camera", "cleaning_days", "temp_min", "temp_max", "humidity_min", "humidity_max"]);
    const by = (n) => flat.find((f) => f.name === n).selector;
    assert.deepEqual(plain(by("name")), { text: {} });
    assert.deepEqual(plain(by("temperature")), { entity: { domain: "sensor", device_class: "temperature" } });
    assert.deepEqual(plain(by("humidity")), { entity: { domain: "sensor", device_class: "humidity" } });
    assert.deepEqual(plain(by("battery_pct")), { entity: { domain: "sensor", device_class: "battery" } });
    assert.deepEqual(plain(by("cleaned")), { entity: { domain: ["input_datetime", "input_button"] } });
    assert.deepEqual(plain(by("camera")), { entity: { domain: "camera" } });
    for (const n of ["cleaning_days", "temp_min", "temp_max", "humidity_min", "humidity_max"]) assert.equal(by(n).number.mode, "box", n);
    for (const f of flat) assert.notEqual(ed._form.computeLabel(f), f.name === "name" ? "" : f.name, f.name);
  }
  // Labelled in every language.
  const fr = editor(PetCardEditor, { language: "fr" });
  assert.equal(fr._form.computeLabel({ name: "habitat" }), "Cage du petit animal");
  assert.equal(fr._form.schema.find((s) => s.name === "habitat").title, "Cage du petit animal");
});

test("editor: the form shows the first cage's name, entities and numbers", () => {
  const ed = editor(PetCardEditor, { devices: ["solo", FEEDER_OBJ, CAGE_OBJ, withCage({ name: "Second" })] });
  assert.deepEqual(plain(ed._form.data.habitat), { animal: "hamster", cage: "terrarium", name: "Hamster", temperature: "sensor.a", camera: "camera.c", cleaning_days: 10 });
  assert.deepEqual(plain(ed._form.data.devices), ["solo"]);
  assert.deepEqual(plain(editor(PetCardEditor, {})._form.data.habitat), { animal: "hamster", cage: "terrarium" });
  assert.deepEqual(plain(L.habitatForm({ devices: [{ kind: "habitat", name: "  ", entities: { temperature: "", humidity: 4 }, cleaning_days: "x", temp_max: "30" }] })), { temp_max: 30 });
  // A cage with a `device` is not one: it is a found device with entities.
  assert.deepEqual(plain(L.habitatForm({ devices: [{ kind: "habitat", device: "Kitchen feeder", name: "x" }] })), {});
});

test("editor: an untouched section adds nothing", () => {
  const ed = editor(PetCardEditor, {});
  assert.deepEqual(plain(ed._valueChanged({ habitat: {}, title: "Pets" })), { title: "Pets" });
  assert.deepEqual(plain(ed._valueChanged({ habitat: {} })), {});
  assert.deepEqual(plain(ed._valueChanged({ habitat: { name: "", temperature: "", cleaning_days: undefined, temp_min: null } })), {});
  assert.deepEqual(plain(ed._valueChanged({})), {});
  // With a cage already there: the form's own values come back, nothing changes.
  const prev = { devices: [CAGE_OBJ], title: "Pets" };
  const e2 = editor(PetCardEditor, prev);
  assert.deepEqual(plain(e2._valueChanged({ devices: [], title: "Pets", habitat: { ...e2._form.data.habitat } })), plain(prev));
  // Another field edited: the cage is left alone, whatever else it holds.
  const odd = { kind: "habitat", name: "Hamster", model: "x", cleaning_days: "14", temp_min: 18, entities: { temperature: "sensor.a", camera_switch: "switch.s" } };
  const e3 = editor(PetCardEditor, { devices: [odd] });
  const out = e3._valueChanged({ devices: [], title: "Mine", habitat: { ...e3._form.data.habitat } });
  assert.deepEqual(plain(out), { title: "Mine", devices: [plain(odd)] });
});

test("editor: adding the first cage while no device is picked lists the devices found first", () => {
  const ed = editor(PetCardEditor, {});
  const out = ed._valueChanged({ habitat: { name: "Hamster", temperature: "sensor.cage_temperature", humidity: "sensor.cage_humidity" } });
  assert.deepEqual(plain(out), { devices: [...ALL_IDS, { kind: "habitat", name: "Hamster", entities: { temperature: "sensor.cage_temperature", humidity: "sensor.cage_humidity" } }] });
  assert.ok(!("habitat" in out));
  // Some devices picked: they stay as they are, the cage comes after them.
  const picked = editor(PetCardEditor, { devices: ["solo"] });
  assert.deepEqual(plain(picked._valueChanged({ devices: ["solo"], habitat: { name: "Hamster" } })), { devices: ["solo", { kind: "habitat", name: "Hamster" }] });
  // Only other object devices: the found devices are already hidden, nothing to add.
  const objs = editor(PetCardEditor, { devices: [FEEDER_OBJ] });
  assert.deepEqual(plain(objs._valueChanged({ devices: [], habitat: { name: "Hamster" } })), { devices: [plain(FEEDER_OBJ), { kind: "habitat", name: "Hamster" }] });
  // No device found at all: just the cage.
  const none = editor(PetCardEditor, {});
  none._hass = { ...none._hass, entities: {}, devices: {} };
  assert.deepEqual(plain(none._valueChanged({ habitat: { name: "Hamster" } })), { devices: [{ kind: "habitat", name: "Hamster" }] });
  // The mini card, too.
  const mini = editor(PetMiniCardEditor, {});
  assert.equal(mini._valueChanged({ habitat: { name: "Hamster" } }).devices.length, ALL_IDS.length + 1);
});

test("editor: changes go to the first cage only; its other keys and entities, the other devices and their order stay", () => {
  const second = { kind: "habitat", name: "Second", entities: { temperature: "sensor.z" } };
  const prev = { devices: ["solo", FEEDER_OBJ, { ...CAGE_OBJ, model: "x", note: { a: 1 }, entities: { ...CAGE_OBJ.entities, camera_switch: "switch.s" } }, second], title: "Pets" };
  const frozen = JSON.parse(JSON.stringify(prev));
  const deepFreeze = (o) => {
    for (const v of Object.values(o)) if (v && typeof v === "object") deepFreeze(v);
    return Object.freeze(o);
  };
  deepFreeze(prev);
  const ed = editor(PetCardEditor, prev);
  const out = ed._valueChanged({
    devices: ["solo"],
    title: "Pets",
    habitat: { name: "Rodent", temperature: "sensor.b", humidity: "sensor.h", camera: "camera.c", cleaning_days: 21, temp_max: 28.5 },
  });
  assert.deepEqual(plain(out), {
    devices: [
      "solo",
      plain(FEEDER_OBJ),
      { kind: "habitat", name: "Rodent", entities: { temperature: "sensor.b", camera: "camera.c", camera_switch: "switch.s", humidity: "sensor.h" }, cleaning_days: 21, model: "x", note: { a: 1 }, temp_max: 28.5 },
      plain(second),
    ],
    title: "Pets",
  });
  assert.deepEqual(plain(prev), frozen);
  // The cage's own key order is kept: `kind, name, entities, cleaning_days` stay where they were.
  assert.deepEqual(Object.keys(out.devices[2]).slice(0, 4), ["kind", "name", "entities", "cleaning_days"]);
  assert.deepEqual(plain(ed._config), plain(out));
  // And the form is given the new values.
  ed._render();
  assert.deepEqual(plain(ed._form.data.habitat), { animal: "hamster", cage: "terrarium", name: "Rodent", temperature: "sensor.b", humidity: "sensor.h", camera: "camera.c", cleaning_days: 21, temp_max: 28.5 });
});

test("editor: defaults and empty values are not written", () => {
  const prev = { devices: [{ kind: "habitat", name: "Hamster", entities: { temperature: "sensor.a", humidity: "sensor.h" }, cleaning_days: 10, temp_min: 15, temp_max: 30, humidity_min: 30, humidity_max: 80 }] };
  const ed = editor(PetCardEditor, prev);
  const out = ed._valueChanged({
    habitat: { name: "Hamster", temperature: "sensor.a", humidity: "", cleaning_days: 14, temp_min: 18, temp_max: undefined, humidity_min: null, humidity_max: 70 },
  });
  assert.deepEqual(plain(out), { devices: [{ kind: "habitat", name: "Hamster", entities: { temperature: "sensor.a" } }] });
  // A value the user did not touch is kept as it is written, even when it is a default.
  const explicit = editor(PetCardEditor, { devices: [{ kind: "habitat", name: "Hamster", temp_max: 26, entities: { temperature: "sensor.a" } }] });
  assert.deepEqual(plain(explicit._valueChanged({ habitat: { name: "Hamster", temperature: "sensor.a", temp_max: 26, humidity: "sensor.h" } })).devices[0], { kind: "habitat", name: "Hamster", temp_max: 26, entities: { temperature: "sensor.a", humidity: "sensor.h" } });
  // A new cage written with defaults only keeps no default.
  const fresh = editor(PetCardEditor, { devices: ["solo"] });
  assert.deepEqual(plain(fresh._valueChanged({ devices: ["solo"], habitat: { name: "Hamster", cleaning_days: 14, temp_min: 18, temp_max: 26, humidity_min: 40, humidity_max: 70 } })).devices[1], { kind: "habitat", name: "Hamster" });
  // 0 is a value, not an empty one.
  assert.deepEqual(plain(fresh._valueChanged({ devices: ["solo"], habitat: { name: "Hamster", temp_min: 0, humidity_min: 0 } })).devices[1], { kind: "habitat", name: "Hamster", temp_min: 0, humidity_min: 0 });
  assert.deepEqual(plain(L.HABITAT_NUMBERS), { cleaning_days: 14, temp_min: 18, temp_max: 26, humidity_min: 40, humidity_max: 70 });
});

test("editor: clearing every field removes the cage; its other keys keep it", () => {
  const prev = { devices: ["solo", CAGE_OBJ, FEEDER_OBJ] };
  const ed = editor(PetCardEditor, prev);
  const out = ed._valueChanged({ devices: ["solo"], habitat: { name: "", temperature: "", camera: undefined, cleaning_days: undefined } });
  assert.deepEqual(plain(out), { devices: ["solo", plain(FEEDER_OBJ)] });
  // The only device: the list goes, back to every device found.
  const only = editor(PetCardEditor, { devices: [CAGE_OBJ], title: "Pets" });
  assert.deepEqual(plain(only._valueChanged({ devices: [], title: "Pets", habitat: {} })), { title: "Pets" });
  // An object with keys the form does not know is not a cleared cage.
  const odd = editor(PetCardEditor, { devices: [{ kind: "habitat", name: "Hamster", model: "x" }] });
  assert.deepEqual(plain(odd._valueChanged({ habitat: {} })), { devices: [{ kind: "habitat", model: "x" }] });
  // `habitat` is never written at the top level, whatever comes back.
  for (const habitat of [{}, { name: "x" }, undefined, null]) assert.ok(!("habitat" in editor(PetCardEditor, {})._valueChanged({ habitat })));
});

test("editor: the object devices of the previous config come back once, and the cage edit applies to them", () => {
  const prev = { devices: ["solo", CAGE_OBJ] };
  const value = { devices: ["solo", "fountain"], habitat: { name: "Hamster", temperature: "sensor.a", camera: "camera.c", cleaning_days: 10, humidity: "sensor.h" } };
  const out = editor(PetCardEditor, prev)._valueChanged(value);
  assert.deepEqual(plain(out.devices), ["solo", "fountain", { ...plain(CAGE_OBJ), entities: { temperature: "sensor.a", camera: "camera.c", humidity: "sensor.h" } }]);
  assert.equal(out.devices.filter((d) => typeof d === "object").length, 1);
  // withYamlDevices alone keeps its own behaviour.
  assert.deepEqual(plain(L.withYamlDevices({ devices: ["a"] }, prev).devices), ["a", plain(CAGE_OBJ)]);
  // Toggles at their default are still dropped, as before.
  const out2 = editor(PetCardEditor, {})._valueChanged({ habitat: {}, show_title: true, illustration_theme: "auto", title: "" });
  assert.deepEqual(plain(out2), {});
});
