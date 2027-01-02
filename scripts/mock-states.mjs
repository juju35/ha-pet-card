// Mock Home Assistant registries and states shaped like the PetKit integrations (RobertD502's
// https://github.com/RobertD502/home-assistant-petkit, then Jezza34000's), used to render the screenshots and in the tests.
// Entity ids are in French on purpose: the cards never rely on them, only on platform + translation_key.
// Neutral device names only (no pet or person names in the published screenshots).
export const mockRegistry = (platform) => {
  const r = { states: {}, entities: {}, devices: {} };
  r.device = (id, name, model) => (r.devices[id] = { id, name, model, name_by_user: null, manufacturer: "PetKit" });
  r.entity = (entity_id, device_id, translation_key, state, attributes = {}, ago = 0) => {
    r.entities[entity_id] = { entity_id, device_id, platform, translation_key };
    const at = new Date(Date.now() - ago * 1000).toISOString();
    r.states[entity_id] = { entity_id, state: String(state), attributes, last_changed: at, last_updated: at };
  };
  return r;
};

const { states, entities, devices, device, entity } = mockRegistry("petkit");
export { devices, entities, states };

export const FEEDER_OPTIONS = ["", "1/10th Cup (10g)", "1/5th Cup (20g)", "3/10th Cup (30g)", "2/5th Cup (40g)", "1/2 Cup (50g)"];

// Fresh Element Solo: one hopper, manual feed through a select of fixed amounts, call button.
device("solo", "Kitchen feeder", "Fresh Element Solo");
entity("binary_sensor.distributeur_cuisine_niveau", "solo", "food_level", "off", { device_class: "problem" });
entity("sensor.distributeur_cuisine_statut", "solo", "feeder_status", "normal");
entity("sensor.distributeur_cuisine_erreur", "solo", "error", "no_error");
entity("sensor.distributeur_cuisine_deshydratant", "solo", "desiccant_days_remaining", "23", { unit_of_measurement: "d" });
entity("sensor.distributeur_cuisine_piles", "solo", "battery_status", "normal");
entity("sensor.distributeur_cuisine_distribue", "solo", "dispensed", "40", { unit_of_measurement: "g" });
entity("sensor.distributeur_cuisine_prevu", "solo", "planned", "60", { unit_of_measurement: "g" });
entity("sensor.distributeur_cuisine_distributions", "solo", "times_dispensed", "2", {}, 2 * 3600 + 600);
entity("select.distributeur_cuisine_repas_manuel", "solo", "manual_feed", "", { options: FEEDER_OPTIONS });
entity("button.distributeur_cuisine_reinit_deshydratant", "solo", "reset_desiccant", "unknown");
entity("button.distributeur_cuisine_appel", "solo", "call_pet", "unknown");

// Fresh Element Gemini: two hoppers, manual feed as "portions1,portions2" text, eaten amounts.
device("gemini", "Twin feeder", "Fresh Element Gemini");
entity("binary_sensor.distributeur_double_reservoir_1", "gemini", "food_level_hopper_one", "off", { device_class: "problem" });
entity("binary_sensor.distributeur_double_reservoir_2", "gemini", "food_level_hopper_two", "on", { device_class: "problem" });
entity("sensor.distributeur_double_statut", "gemini", "feeder_status", "normal");
entity("sensor.distributeur_double_erreur", "gemini", "error", "no_error");
entity("sensor.distributeur_double_deshydratant", "gemini", "desiccant_days_remaining", "4", { unit_of_measurement: "d" });
entity("sensor.distributeur_double_distribue", "gemini", "dispensed", "55", { unit_of_measurement: "g" });
entity("sensor.distributeur_double_prevu", "gemini", "planned", "80", { unit_of_measurement: "g" });
entity("sensor.distributeur_double_distributions", "gemini", "times_dispensed", "3", {}, 45 * 60);
entity("sensor.distributeur_double_mange", "gemini", "amount_eaten", "48", { unit_of_measurement: "g" });
entity("sensor.distributeur_double_repas", "gemini", "times_eaten", "4");
entity("sensor.distributeur_double_gamelle", "gemini", "food_in_bowl", "12", { unit_of_measurement: "g" });
entity("text.distributeur_double_repas_manuel", "gemini", "manual_feed", "0,0", { pattern: "^([0-9]|10),([0-9]|10)$" });
entity("button.distributeur_double_reinit_deshydratant", "gemini", "reset_desiccant", "unknown");

// Eversweet 3 Pro water fountain.
device("fountain", "Living room fountain", "Eversweet 3 Pro");
entity("binary_sensor.fontaine_salon_niveau_eau", "fountain", "water_level", "off", { device_class: "problem" });
entity("sensor.fontaine_salon_filtre", "fountain", "filter", "72", { unit_of_measurement: "%" });
entity("select.fontaine_salon_mode", "fountain", "mode", "smart", { options: ["normal", "smart"] });
entity("switch.fontaine_salon_alimentation", "fountain", "power", "on");
entity("switch.fontaine_salon_lumiere", "fountain", "light", "on");
entity("switch.fontaine_salon_ne_pas_deranger", "fountain", "do_not_disturb", "off");
entity("sensor.fontaine_salon_eau_purifiee", "fountain", "purified_water_today", "14");
entity("sensor.fontaine_salon_energie", "fountain", "energy_usage", "0.012", { unit_of_measurement: "kWh" });
entity("sensor.fontaine_salon_derniere_maj", "fountain", "last_data_update", new Date(Date.now() - 300000).toISOString());
entity("button.fontaine_salon_reinit_filtre", "fountain", "reset_filter", "unknown");

// Jezza34000's integration (https://github.com/Jezza34000/homeassistant_petkit), same `petkit` domain, its own
// translation keys. YumShare Dual-Hopper with Camera (D4SH): two hoppers, one manual feed text per hopper (portions),
// per-hopper amounts without a unit, camera.
const CAMERA_PICTURE = `data:image/svg+xml;base64,${Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><defs><linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a9aa8"/><stop offset="1" stop-color="#4f5d68"/></linearGradient></defs><rect width="320" height="180" fill="url(#f)"/><rect y="118" width="320" height="62" fill="#6b5a4a"/><ellipse cx="160" cy="132" rx="70" ry="18" fill="#d7dde2"/><ellipse cx="160" cy="128" rx="54" ry="11" fill="#9c6b3f"/><circle cx="140" cy="126" r="4" fill="#7a4f2a"/><circle cx="168" cy="129" r="4" fill="#7a4f2a"/><circle cx="182" cy="125" r="3.5" fill="#7a4f2a"/><text x="10" y="20" font-family="monospace" font-size="11" fill="#fff" opacity=".8">2026-11-13 08:12</text></svg>`
).toString("base64")}`;
device("d4sh", "Hallway feeder", "YumShare Dual-hopper with Camera");
entity("binary_sensor.distributeur_couloir_niveau_1", "d4sh", "food_level_1", "off", { device_class: "problem" });
entity("binary_sensor.distributeur_couloir_niveau_2", "d4sh", "food_level_2", "off", { device_class: "problem" });
entity("sensor.distributeur_couloir_statut", "d4sh", "device_status", "online_ac", { options: ["offline", "online_ac", "online_battery", "unknown"] });
entity("sensor.distributeur_couloir_erreur", "d4sh", "error_message", "No error");
entity("sensor.distributeur_couloir_alimentation", "d4sh", "power_type", "main_power");
entity("sensor.distributeur_couloir_batterie", "d4sh", "battery_level", "unknown", { unit_of_measurement: "%" });
entity("sensor.distributeur_couloir_deshydratant", "d4sh", "desiccant_left_days", "17", { unit_of_measurement: "d" });
entity("sensor.distributeur_couloir_distributions", "d4sh", "times_dispensed", "2", {}, 3 * 3600 + 900);
entity("sensor.distributeur_couloir_distribue_1", "d4sh", "total_dispensed_hopper_1", "3");
entity("sensor.distributeur_couloir_distribue_2", "d4sh", "total_dispensed_hopper_2", "2");
entity("sensor.distributeur_couloir_prevu_1", "d4sh", "total_planned_hopper_1", "4");
entity("sensor.distributeur_couloir_prevu_2", "d4sh", "total_planned_hopper_2", "4");
entity("sensor.distributeur_couloir_repas", "d4sh", "times_eaten", "3");
entity("sensor.distributeur_couloir_gamelle", "d4sh", "food_bowl_percentage", "35", { unit_of_measurement: "%" });
entity("text.distributeur_couloir_repas_manuel_1", "d4sh", "manual_feed_dual_h1", "0", { min: 1, max: 2, mode: "text", pattern: "^(1|2|3|4|5|6|7|8|9|10|0)$" });
entity("text.distributeur_couloir_repas_manuel_2", "d4sh", "manual_feed_dual_h2", "0", { min: 1, max: 2, mode: "text", pattern: "^(1|2|3|4|5|6|7|8|9|10|0)$" });
entity("button.distributeur_couloir_reinit_deshydratant", "d4sh", "reset_desiccant", "unknown");
entity("button.distributeur_couloir_croquettes_remplies", "d4sh", "food_replenished", "unknown");
entity("button.distributeur_couloir_annuler_repas", "d4sh", "cancel_manual_feed", "unknown");
entity("switch.distributeur_couloir_camera", "d4sh", "camera", "on");
entity("camera.distributeur_couloir", "d4sh", "camera", "idle", { entity_picture: CAMERA_PICTURE });

// Eversweet Max (Cordless) (CTW3), Jezza34000's integration: battery, pump, no mode select.
device("ctw3", "Bedroom fountain", "Eversweet Max (Cordless)");
entity("binary_sensor.fontaine_chambre_manque_eau", "ctw3", "lack_warning", "off", { device_class: "problem" });
entity("binary_sensor.fontaine_chambre_filtre_a_changer", "ctw3", "replace_filter", "off", { device_class: "problem" });
entity("binary_sensor.fontaine_chambre_piles_faibles", "ctw3", "low_battery", "off", { device_class: "problem" });
entity("binary_sensor.fontaine_chambre_pompe", "ctw3", "pump_running", "on", { device_class: "running" });
entity("sensor.fontaine_chambre_filtre", "ctw3", "filter_percent", "64", { unit_of_measurement: "%" });
entity("sensor.fontaine_chambre_filtre_jours", "ctw3", "filter_left_days", "19", { unit_of_measurement: "d" });
entity("sensor.fontaine_chambre_eau_purifiee", "ctw3", "purified_water", "9");
entity("sensor.fontaine_chambre_energie", "ctw3", "today_pump_run_time", "0.0071", { unit_of_measurement: "kWh" });
entity("sensor.fontaine_chambre_batterie", "ctw3", "battery", "82", { unit_of_measurement: "%" });
entity("switch.fontaine_chambre_alimentation", "ctw3", "power", "on");
entity("switch.fontaine_chambre_voyant", "ctw3", "indicator_light", "on");
entity("switch.fontaine_chambre_ne_pas_deranger", "ctw3", "do_not_disturb", "off");
entity("button.fontaine_chambre_reinit_filtre", "ctw3", "reset_filter", "unknown");
entity("button.fontaine_chambre_pause", "ctw3", "pause", "unknown");

// Jezza34000's feeder also reports the dispensing itself.
entity("binary_sensor.distributeur_couloir_distribution", "d4sh", "feeding", "off", { device_class: "running" });
// Jezza34000's fountain: the do not disturb period running.
entity("binary_sensor.fontaine_chambre_ne_pas_deranger_actif", "ctw3", "do_not_disturb_state", "off");

// Pura MAX litter box, RobertD502's integration: work state, litter level and weight, waste bin, uses, deodorizer.
device("litter", "Litter box", "PURA MAX / PURA MAX 2");
entity("sensor.litiere_etat", "litter", "max_work_state", "idle");
entity("sensor.litiere_niveau", "litter", "litter_level", "80", { unit_of_measurement: "%" });
entity("sensor.litiere_poids", "litter", "litter_weight", "4.6", { unit_of_measurement: "kg" });
entity("binary_sensor.litiere_bac_plein", "litter", "wastebin", "off", { device_class: "problem" });
entity("binary_sensor.litiere_manque", "litter", "litter", "off", { device_class: "problem" });
entity("sensor.litiere_erreur", "litter", "error", "no_error");
entity("sensor.litiere_passages", "litter", "times_used", "3", {}, 2 * 3600 + 1200);
entity("sensor.litiere_dernier_passage", "litter", "last_used_by", "Cat");
entity("sensor.litiere_desodorisant", "litter", "n50_odor_eliminator", "12", { unit_of_measurement: "d" });
entity("button.litiere_nettoyer", "litter", "start_cleaning", "unknown");
entity("button.litiere_desodoriser", "litter", "odor_removal", "unknown");

// Pura MAX 2 litter box, Jezza34000's integration: its own keys, occupancy sensor.
device("t4", "Bathroom litter box", "Pura MAX 2");
entity("sensor.litiere_sdb_etat", "t4", "litter_state", "idle");
entity("sensor.litiere_sdb_statut", "t4", "device_status", "online_ac", { options: ["offline", "online_ac", "online_battery", "unknown"] });
entity("sensor.litiere_sdb_erreur", "t4", "error_message", "No error");
entity("sensor.litiere_sdb_niveau", "t4", "litter_level", "65", { unit_of_measurement: "%" });
entity("sensor.litiere_sdb_poids", "t4", "litter_weight", "3.9", { unit_of_measurement: "kg" });
entity("binary_sensor.litiere_sdb_bac_plein", "t4", "waste_bin", "off", { device_class: "problem" });
entity("binary_sensor.litiere_sdb_manque", "t4", "sand_lack", "off", { device_class: "problem" });
entity("binary_sensor.litiere_sdb_occupee", "t4", "toilet_occupied", "off", { device_class: "occupancy" });
entity("sensor.litiere_sdb_passages", "t4", "times_used", "5", {}, 40 * 60);
entity("sensor.litiere_sdb_dernier_passage", "t4", "last_used_by", "Cat");
entity("sensor.litiere_sdb_desodorisant", "t4", "odor_eliminator_n50_left_days", "20", { unit_of_measurement: "d" });
entity("button.litiere_sdb_nettoyer", "t4", "start_scoop", "unknown");
entity("button.litiere_sdb_desodoriser", "t4", "deodorize", "unknown");

// An Air Magicube purifier: not supported, the cards leave it out.
device("k2", "Purifier", "Air Magicube");
entity("sensor.purificateur_air_purifie", "k2", "air_purified", "120");
// Entities every device of Jezza34000's integration has: they do not make a feeder, a fountain or a litter box.
entity("sensor.purificateur_statut", "k2", "device_status", "online_ac");
entity("sensor.purificateur_erreur", "k2", "error_message", "No error");

// Whisker's Litter-Robot integration (Home Assistant core, `litterrobot` platform): a Litter-Robot 4 and a
// Litter-Robot 3 Connect. Its Feeder-Robot is left out by the cards.
const lr = mockRegistry("litterrobot");
lr.device("lr4", "Laundry Litter-Robot", "Litter-Robot 4");
lr.entity("vacuum.litter_robot_buanderie", "lr4", "litter_box", "docked");
lr.entity("sensor.litter_robot_buanderie_statut", "lr4", "status_code", "rdy", { device_class: "enum" });
lr.entity("sensor.litter_robot_buanderie_tiroir", "lr4", "waste_drawer", "45", { unit_of_measurement: "%" });
lr.entity("sensor.litter_robot_buanderie_litiere", "lr4", "litter_level", "78", { unit_of_measurement: "%" });
lr.entity("sensor.litter_robot_buanderie_poids", "lr4", "pet_weight", "4.6", { unit_of_measurement: "kg", device_class: "weight" });
lr.entity("sensor.litter_robot_buanderie_cycles", "lr4", "total_cycles", "14");
lr.entity("select.litter_robot_buanderie_veilleuse", "lr4", "globe_light", "auto", { options: ["off", "on", "auto"] });
lr.entity("binary_sensor.litter_robot_buanderie_sommeil", "lr4", "sleeping", "off");
lr.entity("button.litter_robot_buanderie_reinit", "lr4", "reset", "unknown");
lr.device("lr3", "Garage Litter-Robot", "Litter-Robot 3 Connect");
lr.entity("vacuum.litter_robot_garage", "lr3", "litter_box", "docked");
lr.entity("sensor.litter_robot_garage_statut", "lr3", "status_code", "rdy", { device_class: "enum" });
lr.entity("sensor.litter_robot_garage_tiroir", "lr3", "waste_drawer", "60", { unit_of_measurement: "%" });
lr.entity("sensor.litter_robot_garage_cycles", "lr3", "total_cycles", "23");
lr.entity("switch.litter_robot_garage_veilleuse", "lr3", "night_light_mode", "off");
lr.entity("button.litter_robot_garage_reinit_tiroir", "lr3", "reset_waste_drawer", "unknown");
lr.device("feeder_robot", "Feeder-Robot", "Feeder-Robot");
lr.entity("sensor.feeder_robot_niveau", "feeder_robot", "food_level", "70", { unit_of_measurement: "%" });
lr.entity("switch.feeder_robot_gravite", "feeder_robot", "gravity_mode", "off");
Object.assign(states, lr.states);
Object.assign(entities, lr.entities);
Object.assign(devices, lr.devices);

// An Aqara C1 feeder through Zigbee2MQTT (`mqtt` platform, no translation key: the roles are read from the entity ids).
// Kept out of the shared registry, as only its own scene shows it. That scene is rendered at AQARA_NOW: what the card
// draws of a schedule follows the clock.
export const AQARA_NOW = Date.UTC(2026, 0, 15, 15, 10);
const z2m = mockRegistry("mqtt");
Object.assign(z2m.device("aqara", "Kibble feeder", "Smart pet feeder C1"), { manufacturer: "Aqara", model_id: "ZNCWWSQ01LM" });
z2m.entity("binary_sensor.kibble_feeder_error", "aqara", null, "off", { device_class: "problem" });
z2m.entity("number.kibble_feeder_portion_weight", "aqara", null, "8", { min: 1, max: 20, step: 1, unit_of_measurement: "g" });
z2m.entity("number.kibble_feeder_serving_size", "aqara", null, "1", { min: 1, max: 10, step: 1 });
z2m.entity("select.kibble_feeder_feed", "aqara", null, "unknown", { options: ["", "START"] });
z2m.entity("select.kibble_feeder_mode", "aqara", null, "schedule", { options: ["schedule", "manual"] });
z2m.entity("sensor.kibble_feeder_feeding_size", "aqara", null, "1");
z2m.entity("sensor.kibble_feeder_feeding_source", "aqara", null, "schedule");
z2m.entity("sensor.kibble_feeder_portions_per_day", "aqara", null, "2");
z2m.entity("sensor.kibble_feeder_weight_per_day", "aqara", null, "16", { unit_of_measurement: "g" });
z2m.entity(
  "sensor.kibble_feeder_schedule",
  "aqara",
  null,
  `[${[[8, 1], [13, 1], [19, 2]].map(([hour, size]) => `{'days': 'everyday', 'hour': ${hour}, 'minute': 0, 'size': ${size}}`).join(", ")}]`
);
z2m.entity("switch.kibble_feeder_led_indicator", "aqara", null, "on");
z2m.entity("switch.kibble_feeder_child_lock", "aqara", null, "off");
for (const s of Object.values(z2m.states)) s.last_changed = s.last_updated = new Date(AQARA_NOW - 7800e3).toISOString();
export const AQARA = { states: z2m.states, entities: z2m.entities, devices: z2m.devices };

// A small pet's cage (kind `habitat`): no integration, it is declared in `devices` (HABITAT). Its sensors are states
// only, with no registry entry. The cleaning date is five days back whatever the day, and the sun is up, so the
// hamster sleeps (a scene sets `sun.sun` to below_horizon to wake it).
const HABITAT_PICTURE = `data:image/svg+xml;base64,${Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><defs><linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9aa8b4"/><stop offset="1" stop-color="#5f6d79"/></linearGradient></defs><rect width="320" height="180" fill="url(#w)"/><rect y="120" width="320" height="60" fill="#d9c08a"/><path d="M0 120q40-14 80 0t80 0 80 0 80 0V132H0Z" fill="#e7d3a0"/><rect x="60" y="66" width="62" height="54" fill="#c98d4f"/><path d="M52 68l39-34 39 34Z" fill="#a2603a"/><path d="M78 120v-18a13 13 0 0 1 26 0v18Z" fill="#3b2415"/><circle cx="232" cy="92" r="42" fill="none" stroke="#8a97a5" stroke-width="5"/><circle cx="232" cy="92" r="4" fill="#6e7b88"/><ellipse cx="160" cy="116" rx="26" ry="19" fill="#e2a038"/><ellipse cx="160" cy="124" rx="19" ry="10" fill="#f8ead0"/><text x="10" y="20" font-family="monospace" font-size="11" fill="#fff" opacity=".8">2026-11-13 08:12</text></svg>`
).toString("base64")}`;
const localDay = (daysAgo) => new Date(Date.now() - daysAgo * 86400000).toLocaleDateString("en-CA");
const cage = mockRegistry("yaml");
cage.entity("sensor.cage_temperature", "", "", "22.4", { unit_of_measurement: "°C", device_class: "temperature", friendly_name: "Cage temperature" });
cage.entity("sensor.cage_humidity", "", "", "55", { unit_of_measurement: "%", device_class: "humidity", friendly_name: "Cage humidity" });
cage.entity("sensor.cage_battery", "", "", "76", { unit_of_measurement: "%", device_class: "battery", friendly_name: "Cage sensor battery" });
cage.entity("input_datetime.cage_cleaned", "", "", localDay(5), { has_date: true, has_time: false, friendly_name: "Cage cleaned" });
cage.entity("camera.cage_camera", "", "", "idle", { entity_picture: HABITAT_PICTURE, friendly_name: "Cage camera" });
cage.entity("sun.sun", "", "", "above_horizon", { friendly_name: "Sun" });
Object.assign(states, cage.states);
export const HABITAT = {
  kind: "habitat",
  name: "Hamster",
  entities: {
    temperature: "sensor.cage_temperature",
    humidity: "sensor.cage_humidity",
    battery_pct: "sensor.cage_battery",
    cleaned: "input_datetime.cage_cleaned",
    camera: "camera.cage_camera",
  },
};
