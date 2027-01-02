// ---------------------------------------------------------------------------
// Visual editors (ha-form)
// ---------------------------------------------------------------------------
import { LANG_NAMES } from "./core.js";
import { HABITAT_DEFAULTS, finiteOf, lang, resolve, t } from "./helpers.js";
import { HAMSTER_CAGES, SMALL_PETS, cageOf, petOf } from "./small-pets.js";
import { STRINGS } from "./i18n/strings.js";

// The `devices` option as device ids: names (any case) are mapped to their device, unknown entries kept as given.
export const deviceIds = (all, wanted) => {
  const low = (v) => String(v ?? "").toLowerCase();
  return [].concat(wanted ?? []).filter((w) => w && typeof w !== "object").map((w) => (all.find((d) => d.id === w) || all.find((d) => low(d.name) === low(w)))?.id ?? w);
};

// Editor fields whose label is another key than their name.
// The `devices` written as objects in YAML (entities of a device set by hand, #29): not in the select, kept as they are.
export const yamlDevices = (config) => [].concat(config?.devices ?? []).filter((w) => w && typeof w === "object");

// The edited config gets the previous one's object devices back, after the devices picked in the select.
export const withYamlDevices = (config, prev) => {
  const kept = yamlDevices(prev);
  if (kept.length) config.devices = [...[].concat(config.devices ?? []), ...kept];
  return config;
};

// A small pet's cage (a `kind: habitat` object of `devices`) is edited in its own section: the form holds the first
// one's name, pet, entities and numbers, and what the user changes is written back to that object only.
export const HABITAT_ROLES = ["temperature", "humidity", "battery_pct", "cleaned", "camera"];
export const HABITAT_NUMBERS = { cleaning_days: HABITAT_DEFAULTS.cleaningDays, temp_min: HABITAT_DEFAULTS.tempMin, temp_max: HABITAT_DEFAULTS.tempMax, humidity_min: HABITAT_DEFAULTS.humidityMin, humidity_max: HABITAT_DEFAULTS.humidityMax };
export const isHabitatDevice = (w) => !!w && typeof w === "object" && w.kind === "habitat" && w.device === undefined;

// The section's values as the form holds them: set values only (a blank name or entity, a non-number is unset).
export const habitatClean = ({ name, animal, cage, entities, ...numbers }) => {
  const form = {};
  if (typeof name === "string" && name.trim()) form.name = name;
  // The hamster and its first cage are the defaults; only the hamster has a choice of cages.
  if (petOf(animal) !== "hamster") form.animal = animal;
  else if (cageOf(cage) !== HAMSTER_CAGES[0]) form.cage = cage;
  for (const r of HABITAT_ROLES) if (typeof entities?.[r] === "string" && entities[r]) form[r] = entities[r];
  for (const k of Object.keys(HABITAT_NUMBERS)) if (finiteOf(numbers[k]) !== null) form[k] = finiteOf(numbers[k]);
  return form;
};

// The section's values for a config: those of its first habitat object.
export const habitatForm = (config) => {
  const w = [].concat(config?.devices ?? []).find(isHabitatDevice);
  return w ? habitatClean(w) : {};
};

// The config with the section's values written to its first habitat object (`prev` is the config before the edit,
// `discovered` the devices found): only what the user changed is touched, so the object's other keys, its other
// entities and the order of `devices` stay as written; a default or an empty value is not written; the object goes
// when nothing is left of it. A first cage added while no device was picked (all are shown) first lists the devices
// found, so that they do not disappear.
export const withHabitat = (config, form, prev, discovered = []) => {
  if (!form || typeof form !== "object") return config;
  const was = habitatForm(prev);
  const now = habitatClean({ name: form.name, entities: form, ...form });
  const devices = [].concat(config.devices ?? []);
  const at = devices.findIndex(isHabitatDevice);
  const changed = ["name", "animal", "cage", ...HABITAT_ROLES, ...Object.keys(HABITAT_NUMBERS)].filter((k) => was[k] !== now[k]);
  if (!changed.length) return config;
  const next = { ...(at >= 0 ? devices[at] : { kind: "habitat" }) };
  const entities = { ...(next.entities && typeof next.entities === "object" ? next.entities : {}) };
  for (const k of changed) {
    if (["name", "animal", "cage"].includes(k)) {
      if (now[k]) next[k] = now[k];
      else delete next[k];
    } else if (HABITAT_ROLES.includes(k)) {
      if (now[k]) entities[k] = now[k];
      else delete entities[k];
    }
  }
  if (Object.keys(entities).length) next.entities = entities;
  else delete next.entities;
  for (const k of changed) {
    if (!(k in HABITAT_NUMBERS)) continue;
    if (now[k] === undefined || now[k] === HABITAT_NUMBERS[k]) delete next[k];
    else next[k] = now[k];
  }
  const out = [...devices];
  if (at >= 0) {
    // Nothing but its kind left: the cage is gone.
    if (Object.keys(next).every((k) => k === "kind")) out.splice(at, 1);
    else out[at] = next;
  } else {
    if (!out.length) out.push(...discovered.map((d) => d.id));
    out.push(next);
  }
  const result = { ...config, devices: out };
  if (!out.length) delete result.devices;
  return result;
};

export const LABEL_KEYS = { title: "title_label" };

export class PetEditorBase extends HTMLElement {
  // [name, default]
  static get toggles() {
    return [];
  }

  setConfig(config) {
    this._config = { ...config };
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  _schema(devices) {
    const tr = (k) => t(this._hass, this._config, k);
    const pick = (prefix, values) => ({ select: { mode: "dropdown", options: values.map((value) => ({ value, label: tr(`${prefix}_${value}`) })) } });
    return [
      {
        name: "devices",
        selector: { select: { multiple: true, mode: "list", options: devices.map((d) => ({ value: d.id, label: d.model ? `${d.name} (${d.model})` : d.name })) } },
      },
      {
        name: "habitat",
        type: "expandable",
        title: tr("habitat"),
        schema: [
          { name: "name", selector: { text: {} } },
          { name: "animal", selector: pick("animal", Object.keys(SMALL_PETS)) },
          ...(petOf(habitatForm(this._config).animal) === "hamster" ? [{ name: "cage", selector: pick("cage", HAMSTER_CAGES) }] : []),
          { name: "temperature", selector: { entity: { domain: "sensor", device_class: "temperature" } } },
          { name: "humidity", selector: { entity: { domain: "sensor", device_class: "humidity" } } },
          { name: "battery_pct", selector: { entity: { domain: "sensor", device_class: "battery" } } },
          { name: "cleaned", selector: { entity: { domain: ["input_datetime", "input_button"] } } },
          { name: "camera", selector: { entity: { domain: "camera" } } },
          {
            type: "grid",
            name: "",
            schema: [
              { name: "cleaning_days", selector: { number: { mode: "box", min: 1, step: 1 } } },
              { name: "temp_min", selector: { number: { mode: "box", step: "any" } } },
              { name: "temp_max", selector: { number: { mode: "box", step: "any" } } },
              { name: "humidity_min", selector: { number: { mode: "box", min: 0, max: 100, step: "any" } } },
              { name: "humidity_max", selector: { number: { mode: "box", min: 0, max: 100, step: "any" } } },
            ],
          },
        ],
      },
      { name: "title", selector: { text: {} } },
      { type: "grid", name: "", schema: this.constructor.toggles.map(([name]) => ({ name, selector: { boolean: {} } })) },
      {
        name: "illustration_theme",
        selector: { select: { mode: "dropdown", options: ["auto", "day", "night"].map((value) => ({ value, label: tr(`theme_${value}`) })) } },
      },
      {
        name: "illustration_color",
        selector: { select: { mode: "dropdown", options: ["auto", "black", "white"].map((value) => ({ value, label: tr(`color_${value}`) })) } },
      },
      {
        name: "language",
        selector: { select: { mode: "dropdown", options: [{ value: "", label: tr("lang_auto") }, ...LANG_NAMES.map(([value, label]) => ({ value, label }))] } },
      },
    ];
  }

  // The form's new value as the card's config: the cage's section goes to its object of `devices` (never to the top
  // level), the object devices of the previous config are kept, empty values and defaults are left out.
  _valueChanged(value) {
    const { habitat, ...rest } = value;
    let config = { ...rest };
    withYamlDevices(config, this._config);
    config = withHabitat(config, habitat, this._config, resolve(this._hass) || []);
    const defaults = Object.fromEntries(this.constructor.toggles);
    for (const [k, v] of Object.entries(config)) {
      // Keep the YAML minimal: drop empty values and toggles left at their default.
      if (v === "" || v === undefined || v === null || (Array.isArray(v) && !v.length) || (k in defaults && v === defaults[k]) || (k === "illustration_color" && v === "auto") || (k === "illustration_theme" && v === "auto"))
        delete config[k];
    }
    this._config = config;
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
    return config;
  }

  _render() {
    if (!this._hass || !this._config) return;
    const devices = resolve(this._hass) || [];
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.addEventListener("value-changed", (ev) => {
        ev.stopPropagation();
        this._valueChanged(ev.detail.value);
      });
      this.appendChild(this._form);
    }
    // The default pet and cage are shown as chosen (habitatClean leaves them out of the YAML).
    const data = { ...this._config, habitat: { animal: petOf(), cage: HAMSTER_CAGES[0], ...habitatForm(this._config) } };
    // `devices` may be written by name in YAML: show them as the ids the select lists, so they appear ticked.
    if (data.devices !== undefined) data.devices = deviceIds(devices, data.devices);
    for (const [name, def] of this.constructor.toggles) if (data[name] === undefined) data[name] = def;
    data.illustration_color ??= "auto";
    data.illustration_theme ??= "auto";
    this._form.hass = this._hass;
    // hass is pushed on every state change while the editor is open: reassign only what changed.
    const dataKey = JSON.stringify(data);
    if (dataKey !== this._dataKey) {
      this._dataKey = dataKey;
      this._form.data = data;
    }
    // The schema carries translated option labels: it is set again when they change too, e.g. once the language's
    // translations have loaded after a first render in English, with new label functions so that the field names
    // are translated again as well.
    const schema = this._schema(devices);
    const schemaKey = JSON.stringify([lang(this._hass, this._config), schema]);
    if (schemaKey !== this._schemaKey) {
      this._schemaKey = schemaKey;
      this._form.computeLabel = (s) => t(this._hass, this._config, LABEL_KEYS[s.name] || s.name);
      this._form.computeHelper = (s) => STRINGS[lang(this._hass, this._config)][`${s.name}_helper`] ?? STRINGS.en[`${s.name}_helper`];
      this._form.schema = schema;
    }
  }
}

export class PetCardEditor extends PetEditorBase {
  static get toggles() {
    return [
      ["illustration", true],
      ["animations", true],
      ["show_title", true],
      ["show_subtitle", true],
      ["show_stats", true],
      ["show_schedule", true],
      ["show_pet", true],
      ["show_controls", true],
      ["show_camera", true],
      ["show_illustration", true],
    ];
  }
}

export class PetMiniCardEditor extends PetEditorBase {
  // The full card's options (used by the full card the detail button switches to), then the detail button.
  static get toggles() {
    return [...PetCardEditor.toggles, ["zoom", true]];
  }
}
