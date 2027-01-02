// ---------------------------------------------------------------------------
// Feeding schedule (Aqara C1 through Zigbee2MQTT): meals read from a sensor, written back whole over MQTT
// ---------------------------------------------------------------------------

// The days a meal of the feeder can take, as Zigbee2MQTT names them: no other combination exists on the device.
// Weekdays as Date.getUTCDay() counts them (0: Sunday).
export const MEAL_DAYS = {
  everyday: [0, 1, 2, 3, 4, 5, 6],
  workdays: [1, 2, 3, 4, 5],
  weekend: [6, 0],
  mon: [1],
  tue: [2],
  wed: [3],
  thu: [4],
  fri: [5],
  sat: [6],
  sun: [0],
  "mon-wed-fri-sun": [1, 3, 5, 0],
  "tue-thu-sat": [2, 4, 6],
};
export const MEAL_MAX_PORTIONS = 10;
// Home Assistant refuses a state longer than this: a schedule whose text does not fit would read "unknown", and the
// card could no longer edit it without losing the meals it cannot see.
export const STATE_MAX = 255;

const inRange = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
const mealOf = (m) => {
  if (!m || typeof m !== "object") return null;
  const [hour, minute, size] = [m.hour, m.minute, m.size].map(Number);
  return Object.hasOwn(MEAL_DAYS, m.days) && inRange(hour, 0, 23) && inRange(minute, 0, 59) && inRange(size, 1, 255) ? { days: m.days, hour, minute, size } : null;
};
export const sortMeals = (meals) => [...meals].sort((a, b) => a.hour * 60 + a.minute - (b.hour * 60 + b.minute));

// The meals of the schedule sensor: its `schedule` attribute when it has one, else its state, which Home Assistant
// writes as Python does ("[{'days': 'everyday', 'hour': 9, …}]"). null when it cannot be read whole: never edited then.
export const mealsOf = (s) => {
  if (!s || s.state === "unavailable") return null;
  let list = s.attributes?.schedule;
  if (!Array.isArray(list)) {
    try {
      list = JSON.parse(String(s.state).replace(/'/g, '"'));
    } catch {
      return null;
    }
  }
  if (!Array.isArray(list)) return null;
  const meals = list.map(mealOf);
  return meals.includes(null) ? null : sortMeals(meals);
};

// The schedule fits in the sensor's state (one with a `schedule` attribute has no such limit).
export const mealsFit = (s, meals) =>
  Array.isArray(s?.attributes?.schedule) || `[${meals.map((m) => `{'days': '${m.days}', 'hour': ${m.hour}, 'minute': ${m.minute}, 'size': ${m.size}}`).join(", ")}]`.length <= STATE_MAX;

// The weekday and the minute of the day of an instant, in a time zone (Home Assistant's).
export const clockOf = (at, zone) => {
  const make = (timeZone) => new Intl.DateTimeFormat("en-US", { timeZone, hourCycle: "h23", weekday: "short", hour: "2-digit", minute: "2-digit" });
  let f;
  try {
    f = make(zone || undefined);
  } catch {
    f = make(undefined);
  }
  const p = Object.fromEntries(f.formatToParts(at).map((x) => [x.type, x.value]));
  return { day: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday), minute: (Number(p.hour) % 24) * 60 + Number(p.minute) };
};

// { today: meals of the day, planned: their portions, next: { meal, in: days from now (0: today) } or null,
// progress: how far (%) the time is from the meal before to the next one }.
export const mealPlan = (meals, now) => {
  const on = (d) => meals.filter((m) => MEAL_DAYS[m.days].includes((((now.day + d) % 7) + 7) % 7));
  const at = (m) => m.hour * 60 + m.minute;
  const today = on(0);
  let next = null;
  for (let d = 0; d <= 7 && !next; d++) {
    const meal = on(d).find((m) => d > 0 || at(m) > now.minute);
    if (meal) next = { meal, in: d };
  }
  let before = null;
  for (let d = 0; d >= -7 && before === null; d--) {
    const meal = on(d).filter((m) => d < 0 || at(m) <= now.minute).at(-1);
    if (meal) before = d * 1440 + at(meal);
  }
  const end = next && next.in * 1440 + at(next.meal);
  const progress = next && before !== null && end > before ? Math.round(((now.minute - before) / (end - before)) * 100) : null;
  return { today, planned: today.reduce((n, m) => n + m.size, 0), next, progress };
};
