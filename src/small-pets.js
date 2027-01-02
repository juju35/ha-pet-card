// ---------------------------------------------------------------------------
// Pets: one enclosure (a cushion for a cat or a dog) and one animal per kind of pet, awake or asleep
// ---------------------------------------------------------------------------
import { ICONS } from "./core.js";

// The comfortable temperatures of a bird, in °C.
const BIRD_TEMP = [18, 27];
// The `animal` option of a cage, when it is awake (`night` for the nocturnal ones, by day for the others) and its
// comfortable temperatures in °C (`temp`: those of a rodent, HABITAT_DEFAULTS, when left out); `free`: no cage.
export const SMALL_PETS = {
  cat: { icon: ICONS.cat, temp: [15, 28], free: true },
  dog: { icon: ICONS.paw, temp: [15, 28], free: true },
  hamster: { night: true },
  russian_hamster: { night: true },
  roborovski: { night: true },
  gerbil: {},
  duprasi: { night: true },
  mouse: { night: true },
  spiny_mouse: { night: true },
  rat: { night: true },
  guinea_pig: { temp: [18, 24] },
  degu: {},
  chinchilla: { night: true, temp: [10, 21] },
  rabbit: { icon: ICONS.rabbit, temp: [16, 22] },
  ferret: { temp: [15, 24] },
  canary: { icon: ICONS.bird, temp: BIRD_TEMP },
  budgie: { icon: ICONS.bird, temp: BIRD_TEMP },
  zebra_finch: { icon: ICONS.bird, temp: BIRD_TEMP },
  lovebird: { icon: ICONS.bird, temp: BIRD_TEMP },
  cockatiel: { icon: ICONS.bird, temp: BIRD_TEMP },
  grey_parrot: { icon: ICONS.bird, temp: BIRD_TEMP },
};
// The `cage` option: the hamster has two; every other pet has its own.
export const HAMSTER_CAGES = ["terrarium", "bars"];
export const petOf = (v) => (typeof v === "string" && Object.hasOwn(SMALL_PETS, v) ? v : "hamster");
export const cageOf = (v) => (HAMSTER_CAGES.includes(v) ? v : HAMSTER_CAGES[0]);

// The drawings, in the 80 x 94 box of the other pictures. Their helpers and palettes are kept in here: the card's
// modules share one scope. The pose is the picture at rest too: with reduced motion nothing moves, the pet still
// sleeps, runs or perches. o: { active, animal, cage }.
export const habitatArt = (() => {
  const HAMSTER = {
    fur: ["#f7c676", "#e5a044", "#c67d29"],
    dark: "#a8611c",
    cream: "#fdf3e1",
    ear: "#b9764a",
    farEar: "#a5663c",
    pink: "#f2a5a0",
    farPaw: "#d98a86",
    farLeg: "#b9762c",
    hindLeg: "#e3a045",
    foreLeg: "#eaad55",
    ink: "#24140c",
  };
  const furDef = (c) =>
    `<radialGradient id="pa-hmfur" cx=".42" cy=".28" r=".85"><stop offset="0" stop-color="${c[0]}"/><stop offset=".55" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></radialGradient>`;
  const defs =
    '<linearGradient id="pa-hmwood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9a468"/><stop offset="1" stop-color="#b27a43"/></linearGradient>' +
    '<linearGradient id="pa-hmbed" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1dfb2"/><stop offset="1" stop-color="#d2b275"/></linearGradient>';
  // ~100 wide, facing left
  const run = (H, still) => {
    const hind = (c, p) =>
      `<path d="M-10-5C-13 3-9 9-2 11C2 13 4 15 3.5 18.5L9 19.5C11 13 10 9 11 3C12-6 6-12-1-11C-6-11-9-9-10-5Z" fill="${c}"/><path d="M9.5 17.5C5 16.5-3 18-7 20.5C-9 22-8 23.6-5 23.6L6 23.4C10 23 12 19 9.5 17.5Z" fill="${p}"/>`;
    const fore = (c, p) =>
      `<path d="M-6-5C-7 3-5 9-3.5 18.5L2.5 19C3 11 6 5 6-3C5-9-5-10-6-5Z" fill="${c}"/><path d="M2.8 17.8C-1 17-7 19-9 21.2C-10 23-8.5 23.8-6 23.7L1 23.5C4 23.2 4.8 19 2.8 17.8Z" fill="${p}"/>`;
    const leg = (x, y, b, g) => `<g transform="translate(${x} ${y})"><g${still ? "" : ` class="hm-leg${b}"`}>${g}</g></g>`;
    return `${leg(-20, -23.5, "", fore(H.farLeg, H.farPaw))}${leg(33, -23.5, " b", hind(H.farLeg, H.farPaw))}
<g class="${still ? "hm-chew" : "hm-bob"}"><g transform="translate(0 2.8) scale(.93 1.14)">${H.runTail || `<path d="M50-30q8-3 9 0t-8 4Z" fill="${H.pink}"/>`}
<path d="M-31-45C-29-52-22-55-18-51C-16-46-20-41-26-40Z" fill="${H.farEar}"/>
<path d="M-55-28C-52-36-43-44-31-46C-20-49-6-51 10-51C32-52 50-44 53-31C55-20 47-13 34-12C18-9-2-9-18-12C-30-13-38-17-44-20C-51-21-57-23-55-28Z" fill="url(#pa-hmfur)"/>
<path d="M-22-47C-10-50 0-51 12-51C33-52 50-44 53-31C42-41 28-44 12-43C-2-42-14-42-22-47Z" fill="${H.dark}" opacity=".45"/>
<path d="M-53-23C-45-26-38-25-31-20C-18-14 6-17 32-16C24-11 8-9-4-10C-20-10-32-14-44-20C-48-21-52-21-53-23Z" fill="${H.cream}"/>
${H.hood ? `<path d="M-55-28C-52-36-43-44-31-46C-20-49-10-50.6-4-51C-7-40-7-28-14-17C-24-16-40-20-53-23C-55-25-56-26-55-28Z" fill="${H.hood}"/>` : ""}<path d="M-27-24C-24-31-18-34-11-35C-10-27-14-20-22-17Z" fill="${H.dark}" opacity=".5"/>
<g transform="translate(-19 -44) rotate(38) scale(${H.earK || 1})"><ellipse rx="7.6" ry="9.6" cy="-4" fill="${H.ear}"/><ellipse rx="4.7" ry="6.5" cy="-3.4" fill="${H.pink}"/></g>
<g class="hm-eye"><circle cx="-38" cy="-35" r="4.2" fill="${H.ink}"/><circle cx="-39.5" cy="-36.7" r="1.5" fill="#fff"/></g>
<ellipse cx="-55" cy="-28.5" rx="2.7" ry="2.2" fill="#e8757f"/><path d="M-52.5-25q3 2.6 7 1.6" fill="none" stroke="${H.ink}" stroke-width="1.2" stroke-linecap="round"/>
<path d="M-46-28l11-5M-46-26l12 0M-45-24l10 4" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".9"/>
<path d="M4-37l7 .5M17-33l7 .8M6-27l7 .3M24-40l7 1.5" stroke="${H.dark}" stroke-width="1.3" stroke-linecap="round" opacity=".4"/></g></g>
${leg(34, -23.5, "", hind(H.hindLeg, H.pink))}${leg(-22, -23.5, " b", fore(H.foreLeg, H.pink))}`;
  };
  const sleep = (H) => `<g class="hm-breath">${H.sleepTail || `<path d="M44 18q8 0 7 4t-9 2Z" fill="${H.pink}"/>`}
<path d="M-40 16C-42-10-20-33 8-32C35-31 50-10 48 11C47 26 32 31 4 31C-24 31-39 29-40 16Z" fill="url(#pa-hmfur)"/>
<path d="M-14-26C-2-32 14-33 26-28C42-21 50-5 48 9C40-9 24-19 6-19C-4-19-11-21-14-26Z" fill="${H.dark}" opacity=".45"/>
<path d="M-6 31C6 20 28 18 44 22C36 30 22 31 4 31Z" fill="${H.cream}"/>
<path d="M14 26c-3-14 8-23 20-20" fill="none" stroke="${H.dark}" stroke-width="1.5" stroke-linecap="round" opacity=".5"/>
<ellipse cx="8" cy="29.5" rx="10" ry="3.4" fill="${H.pink}"/><path d="M0 28.5v2M3 27.8v2" stroke="#d97f7c" stroke-width="1" stroke-linecap="round"/>
<ellipse cx="-29" cy="-10" rx="6.5" ry="8" fill="${H.farEar}" transform="rotate(-24 -29 -10)"/>
<path d="M-50 18C-49 6-41-6-26-8C-10-10 3 0 4 14C5 26-6 31-22 31C-38 31-51 28-50 18Z" fill="${H.hood || "url(#pa-hmfur)"}"/>${H.mask || ""}
<path d="M-48 20C-40 15-32 17-26 21C-18 26-8 24-1 24C-6 30-14 31-24 31C-38 31-47 28-48 20Z" fill="${H.cream}"/>
<path d="M-14 17C-10 10-6 7-1 5C2 13 0 20-7 23Z" fill="${H.dark}" opacity=".5"/>
<ellipse cx="-9" cy="-8" rx="8.5" ry="9.6" fill="${H.ear}" transform="rotate(26 -9 -8)"/><ellipse cx="-9.6" cy="-7" rx="5.3" ry="6.6" fill="${H.pink}" transform="rotate(26 -9 -7)"/>
<path d="M-37 11.5q4.5 4 9 .5M-36 13.5l-2 1.6M-32.5 14.8l-.6 2.2" fill="none" stroke="${H.ink}" stroke-width="1.9" stroke-linecap="round"/>
<ellipse cx="-49" cy="17.5" rx="2.9" ry="2.4" fill="#e8757f"/><path d="M-48 20.5q2 3 6 2" fill="none" stroke="${H.ink}" stroke-width="1.2" stroke-linecap="round"/>
<path d="M-43 19l-13-2M-43 21.5l-12 3.5" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity=".9"/>
<ellipse cx="-34" cy="30" rx="6.5" ry="3" fill="${H.pink}"/><ellipse cx="-22" cy="30.5" rx="6" ry="2.8" fill="${H.pink}"/>
<path d="M10-8l5 2M22-6l5 3M6 4l5 2" stroke="${H.dark}" stroke-width="1.3" stroke-linecap="round" opacity=".45"/></g>`;
  const at = (x, y, k, s) => `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
  const wheel = (x, y, r, on, c) => {
    const n = 12;
    let rungs = "",
      sp = "";
    for (let i = 0; i < n; i++) {
      const a = (i * 2 * Math.PI) / n + 0.2,
        cx = Math.cos(a),
        sy = Math.sin(a);
      rungs += `M${((r - 2.6) * cx).toFixed(2)} ${((r - 2.6) * sy).toFixed(2)}L${((r - 0.8) * cx).toFixed(2)} ${((r - 0.8) * sy).toFixed(2)}`;
    }
    for (let i = 0; i < 3; i++) {
      const a = (i * 2 * Math.PI) / 3 - Math.PI / 2;
      sp += `M0 0L${((r - 2.6) * Math.cos(a)).toFixed(2)} ${((r - 2.6) * Math.sin(a)).toFixed(2)}`;
    }
    return `<path d="M${x} ${y}L${x - r * 0.62} ${y + r + 3.2}M${x} ${y}L${x + r * 0.62} ${y + r + 3.2}" stroke="#7d8a97" stroke-width="1.7" stroke-linecap="round"/><g transform="translate(${x} ${y})"><g class="hm-wheel${on ? " run" : ""}"><circle r="${r}" fill="${c[2]}" /><circle r="${r - 1.6}" fill="none" stroke="${c[0]}" stroke-width="3.2"/><path d="${rungs}" stroke="${c[1]}" stroke-width=".8" stroke-linecap="round"/><path d="${sp}" stroke="${c[0]}" stroke-width="1.3" opacity=".55"/></g><circle r="2.2" fill="${c[1]}"/><circle r=".8" fill="#fff" opacity=".8"/></g>`;
  };
  const zz = (p) =>
    p
      .map(
        ([x, y, k, d]) =>
          `<g transform="translate(${x} ${y}) scale(${k})"><path class="hm-z" d="M0 0h4.6l-4.6 5.8h4.6" fill="none" stroke="#5b86bd" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" style="animation-delay:${-d}s"/></g>`,
      )
      .join("");
  const flecks = (l) =>
    l
      .map(
        ([x, y], i) =>
          `<path d="M${x} ${y}q1.3-${0.6 + (i % 3) * 0.3} 2.6 0" stroke="${i % 3 ? "#c9a663" : "#fff3d2"}" stroke-width=".7" fill="none" stroke-linecap="round" transform="rotate(${((i * 47) % 70) - 35} ${x} ${y})"/>`,
      )
      .join("");
  const seeds = (x, y) =>
    `<g transform="translate(${x} ${y})"><path d="M-6 0h12l-1.6 4.6h-8.8Z" fill="#e2725b"/><path d="M-5.5 1.6h11" stroke="#fff" stroke-width=".7" opacity=".5"/><ellipse rx="6" ry="1.5" fill="#b9543f"/><path d="M-3.5-.4l1.5-1.6 1 1.7M-.6-.3L1-2.3l1.2 2M2.6-.3l1.2-1.3.6 1.3" fill="#4a3a30" stroke="#efe6d8" stroke-width=".3"/></g>`;
  const bottle = (x, y) =>
    `<g transform="translate(${x} ${y})"><rect x="-3" y="0" width="6" height="14" rx="2" fill="#e8f6ff" stroke="#8fb4cf" stroke-width=".6"/><path d="M-2.7 5h5.4v7a1.7 1.7 0 0 1-1.7 1.7h-2a1.7 1.7 0 0 1-1.7-1.7Z" fill="#6ec1ee"/><rect x="-2" y="13.8" width="4" height="2.2" rx=".6" fill="#e2725b"/><path d="M0 16v2.5l2.6 2.8" fill="none" stroke="#8a97a5" stroke-width="1.1" stroke-linecap="round"/><path d="M-1.6 2v8" stroke="#fff" stroke-width=".7" stroke-linecap="round" opacity=".9"/></g>`;
  const house = (x, y) =>
    `<g transform="translate(${x} ${y})"><rect x="-9" y="-12" width="18" height="15" rx="1" fill="url(#pa-hmwood)"/><path d="M-9-8h18M-9-4h18M-9 0h18" stroke="#8f5d30" stroke-width=".5" opacity=".7"/><path d="M-4.2 3v-5.3a4.2 4.2 0 0 1 8.4 0V3Z" fill="#3d2415"/><path d="M-4.2 3v-5.3a4.2 4.2 0 0 1 8.4 0V3" fill="none" stroke="#8f5d30" stroke-width=".7"/><path d="M-12-11L0-20.5 12-11l-1.5 1.9L0-17.3-10.5-9.1Z" fill="#b5523b"/><path d="M-12-11L0-20.5 12-11" fill="none" stroke="#d9785f" stroke-width=".7" stroke-linejoin="round"/><path d="M-1.7-12.3c-1.6-1.6 1-2.9 1.7-1.2c.7-1.7 3.3-.4 1.7 1.2L0-10.6Z" fill="#fff1dc"/></g>`;
  const onWheel = (p, x, y, r, k, lip) => {
    const R = r - 3.2,
      h = 28 * k;
    return `<g transform="translate(${x} ${y}) rotate(9) translate(0 ${(Math.sqrt(R * R - h * h) + 0.7).toFixed(2)}) scale(${k})">${run(p)}</g><path d="M${(x - r * 0.77).toFixed(2)} ${(y + r * 0.5).toFixed(2)}A${(r * 0.918).toFixed(2)} ${(r * 0.918).toFixed(2)} 0 0 0 ${(x + r * 0.77).toFixed(2)} ${(y + r * 0.5).toFixed(2)}" fill="none" stroke="${lip}" stroke-width="1" stroke-linecap="round"/>`;
  };
  const barsCage = (o) => {
    let back = "";
    for (let x = 9; x <= 71; x += 4.43) back += `M${x.toFixed(1)} 17V64`;
    const f = [
      [9, 65],
      [15, 67],
      [21, 65.5],
      [27, 68],
      [33, 66],
      [39, 68.5],
      [45, 66],
      [51, 68],
      [57, 66],
      [63, 67.5],
      [69, 65.5],
      [12, 73],
      [24, 75],
      [36, 73],
      [48, 76],
      [60, 73.5],
      [68, 76],
    ];
    return (
      furDef(HAMSTER.fur) +
      defs +
      '<linearGradient id="pa-hmtray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#62d0c5" stop-opacity=".5"/><stop offset="1" stop-color="#23968d" stop-opacity=".85"/></linearGradient>' +
      '<ellipse cx="40" cy="87.5" rx="37" ry="3.2" fill="url(#pa-fl)"/>' +
      '<path d="M6 64V22a8 8 0 0 1 8-8h52a8 8 0 0 1 8 8v42Z" fill="#eaf3f9" opacity=".94"/>' +
      `<path d="${back}M6 30H74M6 46H74" stroke="#b6c3ce" stroke-width=".6"/>` +
      bottle(14, 22) +
      house(19, 62) +
      wheel(53, 41.5, 18.5, o.active, ["#6a8fd8", "#3f62ab", "rgba(219,231,252,.55)"]) +
      (o.active ? onWheel(HAMSTER, 53, 41.5, 18.5, 0.27, "#9db9ee") : "") +
      '<path d="M5 64.5q6-3 12-1.5t12 .2 12 .3 12-.8 12 .8 10-.8L73 84H7.5Z" fill="url(#pa-hmbed)"/>' +
      flecks(f) +
      (o.active
        ? seeds(33, 62)
        : seeds(68, 62) +
          at(41, 51.8, 0.41, sleep(HAMSTER)) +
          '<path d="M17 64.5q5-3 10-1t10-.3 11 .3 10-.4 8 1.4v2H17Z" fill="#f1dfb2"/>' +
          zz([
            [23, 41, 0.8, 0],
            [28, 34, 1, 1.6],
            [33.5, 26, 1.25, 3.2],
          ])) +
      '<path d="M6 65V22a8 8 0 0 1 8-8h52a8 8 0 0 1 8 8v43" fill="none" stroke="#8494a3" stroke-width="2.2"/><path d="M7 60V22.5a7.3 7.3 0 0 1 7.3-7.3" fill="none" stroke="#fff" stroke-width=".7" opacity=".7"/>' +
      '<path d="M30 13.5q0-4.5 4.5-4.5h11q4.5 0 4.5 4.5" fill="none" stroke="#2f9e95" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M3.5 66h73l-2.3 16.2a4 4 0 0 1-4 3.4H9.8a4 4 0 0 1-4-3.4Z" fill="url(#pa-hmtray)"/><path d="M9 71l1.5 10" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".45"/>' +
      '<rect x="2" y="63.8" width="76" height="4.2" rx="2.1" fill="#3bb3a8"/><path d="M4.5 65h71" stroke="#fff" stroke-width=".7" stroke-linecap="round" opacity=".55"/><rect x="3.5" y="60" width="3.6" height="7" rx="1.2" fill="#e2725b"/><rect x="72.9" y="60" width="3.6" height="7" rx="1.2" fill="#e2725b"/><circle class="led" cx="69" cy="80" r="1.4"/>'
    );
  };
  const terrarium = (o) => {
    const f = [
      [8, 55],
      [17, 56],
      [38, 55.5],
      [46, 57],
      [56, 55.5],
      [66, 57],
      [52, 64],
      [62, 67],
      [70, 63],
      [8, 62],
      [55, 74],
      [66, 77],
      [46, 80],
      [30, 82.5],
      [14, 81],
      [71, 71],
      [49, 70],
    ];
    return (
      furDef(HAMSTER.fur) +
      defs +
      '<linearGradient id="pa-hmglass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".45" stop-color="#cfe6f4" stop-opacity=".04"/><stop offset="1" stop-color="#cfe6f4" stop-opacity=".16"/></linearGradient>' +
      '<ellipse cx="40" cy="88" rx="38" ry="3" fill="url(#pa-fl)"/><rect x="4" y="17" width="72" height="68" rx="2.5" fill="#e6f1f8" opacity=".95"/>' +
      '<path d="M10 53c-1-9 0-15-3-22M10 45c-3-2-4-5-3.5-8M10 41c3-2 4-5 3.5-8M9.5 36c-3-2-3.5-4-3-7" fill="none" stroke="#6fae5c" stroke-width="1.3" stroke-linecap="round"/>' +
      bottle(70, 20) +
      wheel(45, 36.3, 17, o.active, ["#d9a468", "#94602f", "rgba(250,236,214,.6)"]) +
      (o.active ? onWheel(HAMSTER, 45, 36.3, 17, 0.25, "#ecc793") : "") +
      '<path d="M4 54.5q8-3.5 14-1.5t12-.5 13 1 13-.7 11 .4 9-1V82.5a2.5 2.5 0 0 1-2.5 2.5h-67A2.5 2.5 0 0 1 4 82.5Z" fill="url(#pa-hmbed)"/><path d="M4 65q12-3 24 0t26-1 22 1V74q-12 3-24 .5T27 75 4 74Z" fill="#c9a663" opacity=".22"/>' +
      flecks(f) +
      '<path d="M13 54c-3 5-4 9-2.5 14C8 79 18 82.5 30 82.3C42 82.5 50 78 48.5 69.5C47 61 37 58.5 28 59C22 59.3 20 58 21.5 53.5Z" fill="#6b4526"/><path d="M14.8 54c-2.5 5-3.3 9-1.8 14C11 77.5 19 80.8 30 80.6C40.5 80.8 47.5 77 46.3 70C45 62.5 36 60.3 28 60.7C20.5 61 18.3 58 19.8 54Z" fill="#8a5d36"/>' +
      '<path d="M14 75.5q4-3.5 8-1.5 4-3 9 0 5-2.5 8 .3 4-1 5.5 1.5C41 80 36 80.7 30 80.6 22 80.7 16 79.5 14 75.5Z" fill="#fffaf0"/>' +
      (o.active
        ? '<path d="M24 73.5l1.4-2.6 1.3 2.7ZM29 73l1.6-2.4 1 2.7ZM33.5 73.8l1.2-2.3 1.3 2.3Z" fill="#4a3a30" stroke="#efe6d8" stroke-width=".3"/>'
        : at(31.2, 69.3, 0.3, sleep(HAMSTER)) +
          '<path d="M15 77q4-2 7 0t8 0 8 .2 7-.8c-3 3.6-9 4.2-15 4.2S17.5 80 15 77Z" fill="#fffaf0"/>' +
          zz([
            [17, 50, 0.8, 0],
            [21, 43, 1, 1.6],
            [25.5, 35, 1.25, 3.2],
          ])) +
      seeds(65, 53.5) +
      '<rect x="4" y="17" width="72" height="68" rx="2.5" fill="url(#pa-hmglass)" stroke="#9db4c4" stroke-width="1.2"/><path d="M8 48V25l9-6M8 24.5l5-4" stroke="#fff" stroke-width="1.3" stroke-linecap="round" fill="none" opacity=".55"/>' +
      '<rect x="2.5" y="12" width="75" height="6.5" rx="2" fill="url(#pa-hmwood)"/><path d="M4 14.2h72" stroke="#f0cd9c" stroke-width=".6" opacity=".8"/><path d="M12 16.3h22M46 16.3h22" stroke="#6b4526" stroke-width="1.2" stroke-dasharray="1.4 1.2" opacity=".7"/><rect x="36" y="9.8" width="8" height="3" rx="1.5" fill="#94602f"/>' +
      '<rect x="2.5" y="82" width="75" height="5" rx="1.8" fill="url(#pa-hmwood)"/><circle class="led" cx="72" cy="84.5" r="1.3"/>'
    );
  };

  const INK = "#24140c",
    group = (c, s) => `<g class="${c}">${s}</g>`;
  const sleepZ = (x, y, k = 1.25) =>
    zz([
      [x, y, 0.8, 0],
      [x + 4, y - 7, 1, 1.6],
      [x + 8.5, y - 15, k, 3.2],
    ]);
  const SHADOW = '<ellipse cx="40" cy="87.5" rx="37" ry="3.2" fill="url(#pa-fl)"/>';
  const wood = "url(#pa-hmwood)";
  const eye = (x, y, r, shut) =>
    shut
      ? `<path d="M${x - r} ${y}q${r} ${r * 0.95} ${r * 2} 0" fill="none" stroke="${INK}" stroke-width="1.7" stroke-linecap="round"/>`
      : `<g class="hm-eye"><circle cx="${x}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.4}" r="${r * 0.36}" fill="#fff"/></g>`;
  const lines = (d, c, w = 1.3, o = 0.45) => `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none" opacity="${o}"/>`;
  // ---- palettes
  const longTail = (c) => `<path d="M50-28C66-30 70-14 86-20" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`;
  const wrapTail = (c) => `<path d="M44 20C62 24 52 37 20 35.5L-6 36" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`;
  const MOUSE = {
    ...HAMSTER,
    fur: ["#c3c7d0", "#969ba8", "#6f7482"],
    dark: "#4d5261",
    cream: "#f3f1ee",
    ear: "#8a8f9d",
    farEar: "#6f7482",
    farLeg: "#6f7482",
    hindLeg: "#959aa7",
    foreLeg: "#a3a8b4",
    earK: 1.35,
    runTail: longTail("#f0aba6"),
    sleepTail: wrapTail("#f0aba6"),
  };
  const RAT = {
    ...HAMSTER,
    fur: ["#ffffff", "#f3ede4", "#d8cdbf"],
    dark: "#c9bba9",
    cream: "#ffffff",
    ear: "#6b5243",
    farEar: "#4f3b30",
    farLeg: "#cfc3b4",
    hindLeg: "#efe8de",
    foreLeg: "#6b5243",
    hood: "#5b4437",
    runTail: longTail("#eaa9a2"),
    sleepTail: wrapTail("#eaa9a2"),
  };
  const GERBIL = {
    ...HAMSTER,
    fur: ["#e9c79a", "#cd9d64", "#a87743"],
    dark: "#6f4a25",
    cream: "#fff8ec",
    ear: "#a87850",
    farEar: "#8f6340",
    sleepTail:
      '<path d="M44 20C60 26 50 37 22 35.5L0 36" fill="none" stroke="#b98a55" stroke-width="4.5" stroke-linecap="round"/><path d="M8 36L-6 36" stroke="#4a3020" stroke-width="6" stroke-linecap="round"/>',
  };
  const FERRET = {
    ...HAMSTER,
    fur: ["#cdb08a", "#94704b", "#5e412a"],
    dark: "#3d2919",
    cream: "#f3e6d2",
    ear: "#f0e2cc",
    farEar: "#d9c7ab",
    hood: "#f1e3cd",
    earK: 0.8,
    sleepTail: '<path d="M46 14C62 22 48 38 14 35" fill="none" stroke="#3d2919" stroke-width="8" stroke-linecap="round"/>',
    mask: '<path d="M-44 10C-38 2-24 2-20 10C-24 19-38 19-44 10Z" fill="#4a3322"/>',
  };
  // ---- animals
  const gerbilUp = () =>
    group(
      "hm-look",
      `<path d="M16-6C34 2 44-8 58-4" fill="none" stroke="#b98a55" stroke-width="4" stroke-linecap="round"/><path d="M50-6L62-3" stroke="#4a3020" stroke-width="6.5" stroke-linecap="round"/>
<path d="M-15-2C-21-18-17-40-9-53C-2-61 11-59 15-46C21-30 25-14 21-2Z" fill="url(#pa-hmfur)"/><path d="M-15-4C-20-20-16-40-9-51C-2-44 1-24-1-3Z" fill="#fff8ec"/><ellipse cx="9" cy="-12" rx="12" ry="12" fill="#cd9d64"/>
<ellipse cx="9" cy="-81" rx="6" ry="7.5" fill="#8f6340" transform="rotate(24 9 -81)"/><path d="M-28-63C-26-73-15-82-2-80C9-78 13-67 9-57C3-50-10-49-19-54C-25-57-28-59-28-63Z" fill="url(#pa-hmfur)"/><path d="M-27-61C-20-62-14-60-9-53C-14-51-19-53-21-55C-25-57-27-59-27-61Z" fill="#fff8ec"/>
<g transform="rotate(8 0 -82)"><ellipse cx="0" cy="-83" rx="6.5" ry="8" fill="#a87850"/><ellipse cx="-.5" cy="-82" rx="4" ry="5.4" fill="#f2a5a0"/></g>${eye(-13, -68, 4.4)}<ellipse cx="-27.5" cy="-63" rx="2.5" ry="2" fill="#e8757f"/>${lines("M-21-60l-12-2M-21-58l-11 3", "#fff", 1, 0.9)}
<path d="M-4-44C-12-44-17-40-20-36" fill="none" stroke="#cd9d64" stroke-width="6" stroke-linecap="round"/><path d="M-2-38C-9-37-14-34-17-31" fill="none" stroke="#dcb27c" stroke-width="6" stroke-linecap="round"/><circle cx="-20" cy="-35" r="3" fill="#f2a5a0"/><circle cx="-17.5" cy="-30" r="3" fill="#f2a5a0"/><path d="M-22-35l-5-4 1 5Z" fill="#4a3a30"/>
<ellipse cx="-4" cy="-1.5" rx="15" ry="3.2" fill="#f2a5a0"/>`,
    );
  const guineaPig = (sl) =>
    group(
      sl ? "hm-breath" : "hm-chew",
      `${sl ? "" : '<ellipse cx="-22" cy="-1.5" rx="7" ry="2.8" fill="#d98a86"/><ellipse cx="38" cy="-1.5" rx="8" ry="2.8" fill="#d98a86"/>'}
<path d="M-54-22C-54-39-39-50-22-50C2-56 32-54 46-39C57-26 55-7 44-3L-34-3C-47-5-54-11-54-22Z" fill="#fff6e8"/><path d="M-47-36C-38-48-22-50-8-52C-4-40-10-27-23-23C-35-21-45-26-47-36Z" fill="#c67b35"/><path d="M12-53.5C31-54 46-43 51-30C55-16 51-6 44-3L23-3C13-18 7-38 12-53.5Z" fill="#3f322c"/><path d="M12-53.5C22-54 31-51 38-46C28-46 18-44 11-40C10-45 10-50 12-53.5Z" fill="#66544a"/>
<path d="M-54-20C-46-15-30-14-20-20C-12-14-14-6-20-3L-34-3C-47-5-54-11-54-20Z" fill="#fffdf8"/><path d="M-22-50C-10-52-2-45-6-37C-12-31-24-36-26-43Z" fill="#8f5324"/><path d="M-19-47C-12-48-7-43-9.5-38.5C-14-36-20-39-21-43Z" fill="#eaa39a"/>
${eye(-38, -33, 4.2, sl)}<ellipse cx="-53" cy="-24" rx="2.8" ry="2.3" fill="#e8757f"/><path d="M-52-20q3 3 7 1.5" fill="none" stroke="${INK}" stroke-width="1.2" stroke-linecap="round"/>${lines("M-6-46l7-3M0-38l8-2M-2-28l8-1M28-40l8 3M32-28l8 2", "#b99b7c", 1.3, 0.5)}
<ellipse cx="-34" cy="-2" rx="7.5" ry="3" fill="#f2a5a0"/><ellipse cx="25" cy="-2" rx="9" ry="3" fill="#f2a5a0"/>${sl ? "" : '<path d="M-52-19l-14 6M-51-18l-11 9M-52-20l-15 1" stroke="#a9b84f" stroke-width="1.8" stroke-linecap="round"/>'}`,
    );
  const sitting = (c, sl) => `${c.tail}
${group(
  sl ? "hm-breath" : "hm-look",
  `<path d="M-27-4C-36-20-30-42-12-49C10-55 33-44 35-21C36-8 30-1 21 0L-18 0C-23 0-26-1-27-4Z" fill="url(#pa-hmfur)"/><path d="M-27-4C-34-18-30-34-20-42C-10-34-8-14-14 0L-18 0C-23 0-26-1-27-4Z" fill="${c.cream}"/><path d="M20-2C6-2 4-20 16-26" fill="none" stroke="${c.line}" stroke-width="1.5" opacity=".5" stroke-linecap="round"/>
<g transform="${sl ? "translate(4 8) rotate(-6 -20 -46)" : ""}"><ellipse cx="-26" cy="-69" rx="8.5" ry="10" fill="${c.farEar}" transform="rotate(-16 -26 -69)"/><path d="M-47-47C-45-60-32-69-16-67C-3-65 2-52-3-42C-10-32-25-32-36-36C-43-39-47-42-47-47Z" fill="url(#pa-hmfur)"/><path d="M-46-44C-38-46-30-44-24-35C-29-34-34-36-36-37C-42-39-46-41-46-44Z" fill="${c.cream}"/>
<g transform="rotate(12 -10 -74)"><ellipse cx="-9" cy="-71" rx="10.5" ry="11.5" fill="${c.ear}"/><ellipse cx="-9.5" cy="-70" rx="7" ry="8" fill="#e9b0ab"/></g>${eye(-30, -52, 4.8, sl)}<ellipse cx="-46.5" cy="-47" rx="2.6" ry="2.1" fill="#d9838a"/>${lines("M-40-44l-17-5M-40-42l-18 1M-39-40l-15 7", "#fff", 1, 0.95)}</g>
<ellipse cx="-20" cy="-22" rx="6" ry="4" fill="${c.arm}" transform="rotate(30 -20 -22)"/><ellipse cx="-12" cy="-1" rx="12" ry="3" fill="#e9b0ab"/>`,
)}`;
  const ferretRun = () => {
    const leg = (x, y, b, c, h) =>
      `<g transform="translate(${x} ${y})"><g class="hm-leg${b}"><path d="M-6-4C-6 4-4 8-4 ${h - 3}L3 ${h - 3}C4 8 7 3 6-4Z" fill="${c}"/><ellipse cx="-3" cy="${h - 1.5}" rx="6.5" ry="3" fill="${c}"/></g></g>`;
    return `${leg(-26, -18, "", "#2c1d12", 18)}${leg(38, -18, " b", "#2c1d12", 18)}<g class="hm-bob"><path d="M44-26C58-34 66-20 84-24C74-12 56-10 44-14Z" fill="#3d2919"/>
<path d="M-66-26C-64-38-50-44-38-39C-24-36-14-46 6-50C30-52 48-40 50-22C50-12 44-8 36-8C22-8 14-18 2-17C-10-16-16-8-26-7C-40-7-50-12-58-16C-64-19-67-22-66-26Z" fill="url(#pa-hmfur)"/><path d="M-14-43C0-50 26-52 40-39C28-41 8-42-8-36Z" fill="#3d2919" opacity=".5"/>
<path d="M-66-26C-64-37-54-42-45-41C-39-33-42-18-51-13C-60-16-67-21-66-26Z" fill="#f1e3cd"/><path d="M-60-32C-54-37-44-35-41-28C-46-23-56-24-60-32Z" fill="#4a3322"/><circle cx="-37" cy="-43" r="5" fill="#d9c7ab"/><circle cx="-43" cy="-43" r="5.4" fill="#f1e3cd"/><circle cx="-43" cy="-42.5" r="3" fill="#eaa9a2"/>${eye(-52, -31, 2.9)}<ellipse cx="-66" cy="-25" rx="2.7" ry="2.2" fill="#d9707a"/>${lines("M-60-21l-9 3M-60-22l-11-1", "#fff", 1, 0.9)}</g>${leg(34, -18, "", "#4a3322", 18)}${leg(-30, -18, " b", "#4a3322", 18)}`;
  };
  // bird: b body, v belly, w wing, f face, k beak, t tail; facing left, feet at 0,0
  const BIRDS = {
    canary: { b: "#ffd83d", v: "#ffeb8a", w: "#f0b91c", f: "#ffe04f", k: "#f2a07a", t: "#e5ab12", tl: 20, s: 0.44 },
    budgie: {
      b: "#58c04d",
      v: "#86db6e",
      w: "#e9dc55",
      f: "#ffe95c",
      k: "#c9b25b",
      t: "#2c6fb5",
      tl: 36,
      s: 0.46,
      hook: 1,
      pair: { b: "#4aa3e0", v: "#83c8f3", w: "#e8eef3", f: "#ffffff", t: "#2a4f9a" },
      x: "budgie",
    },
    cockatiel: { b: "#a7adb6", v: "#bfc4cb", w: "#868d98", f: "#ffe875", k: "#8b8f96", t: "#7b818c", tl: 40, s: 0.5, hook: 1, x: "cockatiel" },
    zebra: {
      b: "#b4b9c2",
      v: "#fdfaf4",
      w: "#8e867c",
      f: "#b4b9c2",
      k: "#e8472f",
      t: "#2f2b2b",
      tl: 15,
      s: 0.42,
      x: "zebra",
      pair: { b: "#c0b7ab", w: "#94897c", f: "#c0b7ab", x: "plain", k: "#ee7c3e" },
    },
    lovebird: {
      b: "#57b947",
      v: "#7ed063",
      w: "#3a9a43",
      f: "#ff8a5c",
      k: "#f3dcb8",
      t: "#2f86c9",
      tl: 13,
      s: 0.48,
      hook: 1,
      x: "love",
      pair: { b: "#4fb0c9", v: "#8ad3e2", w: "#2f8fae", f: "#fff3df", t: "#3b6fc0" },
    },
    grey: { b: "#959ba6", v: "#c0c5cd", w: "#707784", f: "#b9bec7", k: "#2b2c31", t: "#e23b32", tl: 16, s: 0.62, hook: 1, x: "grey" },
  };
  const bird = (p, sl, b = "") => {
    const x = p.x;
    const foot = '<path d="M-4-7V-1M4-6V-1" stroke="#d98d6a" stroke-width="2"/><path d="M-7.5 0q3.5-3 7 0M.5 0q3.5-3 7 0" stroke="#d98d6a" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
    const tail = `<path d="M4-14L15-12L${12 + p.tl * 0.42} ${p.tl}L${5 + p.tl * 0.42} ${p.tl + 1}Z" fill="${p.t}"/><path d="M9-12L${8.5 + p.tl * 0.42} ${p.tl - 1}" stroke="#000" stroke-width=".8" opacity=".25"/>`;
    if (sl)
      return `${tail}<g class="hm-breath"><path d="M-17-24C-18-42-8-52 3-52C15-52 21-40 19-24C18-8 10-3 1-3C-9-3-16-9-17-24Z" fill="${p.b}"/><path d="M-17-24C-18-38-12-46-6-48C-4-30-4-14-2-3C-10-4-16-10-17-24Z" fill="${p.v}"/>
<path d="M-13-46C-11-60 9-62 14-49C16-40 8-34-1-34C-9-35-14-39-13-46Z" fill="${p.f}"/>${x === "cockatiel" ? '<path d="M-2-57C2-66 10-68 17-66C11-63 8-59 6-55Z" fill="#ffe875"/><circle cx="-1" cy="-43" r="3.6" fill="#f08a3c"/>' : ""}${x === "zebra" ? '<circle cx="-2" cy="-42.5" r="3.8" fill="#ee8a35"/>' : ""}${x === "budgie" ? lines("M4-57q4 1 6 3M7-53q4 1 6 4", "#3a3f35", 1.2, 0.8) : ""}${x === "grey" ? '<ellipse cx="-3" cy="-47" rx="6" ry="4.5" fill="#eceef1"/>' : ""}
<path d="M-8-47q3 2.6 6 0" stroke="${INK}" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M3-44C12-44 20-34 19-18C10-20 0-28 0-38Z" fill="${p.w}"/>${x === "budgie" ? lines("M5-39q6 1 9 6M5-34q7 2 11 7M8-28q5 2 8 5", "#3a3f35", 1.4, 0.75) : ""}<path d="M7-43.5l5 1.5-4 2.5Z" fill="${p.k}"/></g><path d="M0-5V-1" stroke="#d98d6a" stroke-width="2"/><path d="M-4 0q4-3 8 0" stroke="#d98d6a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    return `<g class="hm-hop${b}">${tail}<path d="M-13-42C-18-28-14-10-4-5C4-2 12-6 16-16C21-30 14-46 3-54Z" fill="${p.b}"/><path d="M-13-42C-18-28-14-10-4-5C0-4 3-4 5-6C-2-14-4-30-3-44Z" fill="${p.v}"/>${x === "zebra" ? `${lines("M-13-36q5 2 9 0M-14-32q6 2 10 0M-14.5-28q6 2 11 0", "#2f2b2b", 1.1, 0.75)}<path d="M-2-14C2-12 6-9 7-7C11-9 13-12 14-15C8-15 2-16-2-14Z" fill="#b5602c"/><circle cx="3" cy="-12" r=".8" fill="#fff"/><circle cx="7" cy="-11" r=".8" fill="#fff"/>` : ""}
${x === "cockatiel" ? '<path d="M-6-62C-4-73 4-79 12-80C7-74 5-68 3-61Z" fill="#ffe875"/><path d="M-3-62C1-70 6-74 12-75C8-70 6-65 4-60Z" fill="#e9cf4e"/>' : ""}<path d="M-17-52C-17-61-9-65-3-64C6-63 10-56 8-48C6-42-2-39-9-40C-14-42-17-46-17-52Z" fill="${p.f}"/>${x === "love" ? `<path d="M-3-64C6-63 10-56 8-48C6-43 2-41-2-40C1-48 1-57-3-64Z" fill="${p.b}"/>` : ""}
${x === "budgie" ? `${lines("M1-62q4 2 6 6M-1-59q5 2 7 7M1-53q3 2 5 6", "#3a3f35", 1.2, 0.85)}<circle cx="-9" cy="-44" r="1.6" fill="#5a4fb0"/><circle cx="-5" cy="-42.5" r="1.2" fill="#23251f"/><circle cx="-12" cy="-42.5" r="1.2" fill="#23251f"/>` : ""}${x === "cockatiel" ? '<circle cx="-3" cy="-49" r="4" fill="#f08a3c"/>' : ""}${x === "zebra" ? '<circle cx="-3" cy="-48.5" r="4.4" fill="#ee8a35"/><path d="M-12-52L-10.5-44" stroke="#2f2b2b" stroke-width="1.4"/><path d="M-14.5-51L-13.5-44" stroke="#fff" stroke-width="1.4"/>' : ""}${x === "grey" ? '<path d="M-16-55C-12-61-3-60-1-54C-1-48-8-46-14-47Z" fill="#eef0f3"/>' : ""}
${p.hook ? `<path d="M-15-57C-24-58-27-49-21.5-43C-20-47-17-47-14-47Z" fill="${p.k}"/>${x === "budgie" ? '<ellipse cx="-16.5" cy="-56" rx="2.2" ry="1.6" fill="#5b86d6"/>' : ""}` : `<path d="M-15-55L-26-49.5L-15-45Z" fill="${p.k}"/><path d="M-24-50L-15-49.5" stroke="#000" stroke-width=".6" opacity=".35"/>`}${x === "love" ? '<circle cx="-8" cy="-54" r="4" fill="#fff"/>' : ""}${eye(-8, -54, x === "grey" ? 2.3 : 2.6)}
<path d="M-1-41C11-42 19-28 20-4C11-4 0-14-3-29Z" fill="${p.w}"/>${x === "budgie" ? lines("M2-37q6 1 9 6M1-32q7 2 12 8M2-26q8 2 13 9M5-19q6 2 11 7", "#3a3f35", 1.5, 0.75) : x === "cockatiel" ? '<path d="M-1-38C5-34 11-24 15-9C7-14 0-24-1-38Z" fill="#fff" opacity=".9"/>' : x === "grey" ? lines("M2-34q6 3 9 9M4-26q6 3 9 9M7-18q5 2 8 7", "#4f5663", 1.6, 0.7) : lines("M4-30q7 6 11 19M1-26q6 8 12 17", "#000", 1, 0.18)}</g>${foot}`;
  };
  // ---- enclosures
  const tower = (o) => {
    let b = "";
    for (let x = 13; x <= 67; x += 4.5) b += `M${x} 13V80`;
    return `${SHADOW}<rect x="9" y="9" width="62" height="74" rx="2.5" fill="${o.bg || "#eaf1f5"}" opacity=".95"/><path d="${b}M9 27H71M9 62H71" stroke="${o.wire}" stroke-width=".6" opacity=".55"/>`;
  };
  const towerFront = (o) =>
    `<rect x="9" y="9" width="62" height="74" rx="2.5" fill="none" stroke="${o.frame}" stroke-width="2.6"/><rect x="5.5" y="77.5" width="69" height="7.5" rx="2" fill="${o.tray}"/><path d="M8 79.3h64" stroke="#fff" stroke-width=".8" opacity=".4" stroke-linecap="round"/><circle class="led" cx="70" cy="81.6" r="1.3"/><path d="M11 84.5v2.5M69 84.5v2.5" stroke="${o.frame}" stroke-width="3" stroke-linecap="round"/>`;
  const shelf = (x, y, w, c = wood) => `<rect x="${x}" y="${y}" width="${w}" height="2.8" rx="1.1" fill="${c}"/>`;
  const hammock = (x, y, w, c, c2, inside) =>
    `<path d="M${x - 3} ${y - 10}L${x} ${y}M${x + w + 3} ${y - 10}L${x + w} ${y}" stroke="#8a97a5" stroke-width=".9"/><path d="M${x} ${y}q${w / 2} 9 ${w} 0v3H${x}Z" fill="${c2}"/>${inside}<path d="M${x - 1} ${y - 1}C${x + w * 0.2} ${y + 7} ${x + w * 0.8} ${y + 7} ${x + w + 1} ${y - 1}C${x + w - 1} ${y + 17} ${x + 1} ${y + 17} ${x - 1} ${y - 1}Z" fill="${c}"/><path d="M${x + 4} ${y + 7}q${w / 2 - 4} 7 ${w - 8} 0" stroke="#fff" stroke-width=".9" stroke-dasharray="1.5 1.8" fill="none" opacity=".75"/>`;
  const ladder = (x1, y1, x2, y2) => {
    let r = "";
    for (let i = 1; i < 6; i++) {
      const t = i / 6,
        x = x1 + (x2 - x1) * t,
        y = y1 + (y2 - y1) * t;
      r += `M${(x - 2.4).toFixed(1)} ${(y - 0.8).toFixed(1)}l4.8 1.6`;
    }
    return `<path d="M${x1 - 2} ${y1}L${x2 - 2} ${y2}M${x1 + 2.4} ${y1}L${x2 + 2.4} ${y2}" stroke="#b27a43" stroke-width="1.3" stroke-linecap="round"/><path d="${r}" stroke="#d9a468" stroke-width="1.2"/>`;
  };
  const gerbil = (o) => {
    let b = "";
    for (let x = 10; x <= 70; x += 5) b += `M${x} 12V38`;
    return (
      furDef(GERBIL.fur) +
      defs +
      SHADOW +
      `<rect x="5" y="11" width="70" height="29" rx="3" fill="#eaf1f5" opacity=".95"/><rect x="4" y="38" width="72" height="47" fill="#e6f1f8" opacity=".95"/><path d="${b}M5 24H75" stroke="#b3bfca" stroke-width=".6"/>` +
      bottle(12, 17) +
      '<path d="M4 47q10-3 18-1t16-.5 16 .8 22-.6V83H4Z" fill="url(#pa-hmbed)"/><path d="M4 58q18-3 36 0t36-1V68q-18 3-36 .5T4 69Z" fill="#c9a663" opacity=".25"/>' +
      flecks([
        [8, 50],
        [66, 51],
        [70, 60],
        [36, 58],
        [8, 70],
        [70, 74],
        [37, 79],
        [58, 52],
      ]) +
      '<path d="M56 46C58 54 62 58 60 66C62 76 54 80 46 79.5C36 80 30 76 24 72C16 76 9 71 10 64C11 57 20 55 26 58C33 61 38 66 45 63C52 61 53 54 50 46Z" fill="#6b4526"/><path d="M54.5 46C56 54 60 58 58 66C59.5 74 53 78 46 77.7C37 78 32 74 25 70C18 73.5 11.5 69.5 12 64.5C13 59 20 57 25.5 60C33 64 39 68 46 65C54 62 54.5 54 51.5 46Z" fill="#8a5d36"/><path d="M34 73.5q6-3 11-1.5t11-1c1 5-5 6.8-10 6.7-5 .2-9-1.5-12-4.2Z" fill="#fffaf0"/>' +
      '<path d="M14 66.5l1.3-2.5 1.3 2.5ZM18 67l1.4-2.7 1.2 2.7Z" fill="#4a3a30" stroke="#efe6d8" stroke-width=".3"/>' +
      `<ellipse cx="66" cy="46" rx="7" ry="2" fill="#7fa9c9"/><path d="M59 46q1 4.5 7 4.5t7-4.5Z" fill="#5f8fb4"/><ellipse cx="66" cy="45.8" rx="5.8" ry="1.3" fill="#f6ecd2"/>` +
      (o.active ? at(33, 46.5, 0.36, gerbilUp()) : `${at(46, 68, 0.25, sleep(GERBIL))}<path d="M35 75q6-1.5 11 0t10-1.5c-2 4-6 4.3-10 4.2-5 .2-8-.7-11-2.7Z" fill="#fffaf0"/>${sleepZ(47, 41)}`) +
      '<path d="M5 38V14a3 3 0 0 1 3-3h64a3 3 0 0 1 3 3v24" fill="none" stroke="#64748b" stroke-width="2"/><rect x="4" y="39" width="72" height="46" rx="1.5" fill="url(#pa-hmglass)" stroke="#9db4c4" stroke-width="1.2"/><rect x="2.5" y="37" width="75" height="3.6" rx="1.5" fill="#64748b"/><rect x="2.5" y="82.5" width="75" height="4.5" rx="1.6" fill="#64748b"/><circle class="led" cx="72" cy="84.7" r="1.3"/>' +
      glassDef
    );
  };
  const glassDef =
    '<linearGradient id="pa-hmglass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".45" stop-color="#cfe6f4" stop-opacity=".04"/><stop offset="1" stop-color="#cfe6f4" stop-opacity=".16"/></linearGradient>';
  const guineaPen = (o) => {
    let b = "";
    for (let x = 7; x <= 73; x += 5.5) b += `M${x} 30V74`;
    for (let y = 36; y < 74; y += 6) b += `M4 ${y}H76`;
    return (
      furDef(HAMSTER.fur) +
      defs +
      SHADOW +
      `<rect x="4" y="29" width="72" height="46" fill="#eef3f0" opacity=".95"/><path d="${b}" stroke="#a9b6bd" stroke-width=".7"/><path d="M4 29H76M28 29V74M52 29V74" stroke="#7f8d98" stroke-width="1.7"/><path d="M4 28v46M76 28v46" stroke="#7f8d98" stroke-width="2.4" stroke-linecap="round"/>` +
      '<g><path d="M8 40h17v4l-3 12H11L8 44Z" fill="#e8f0e2" opacity=".6"/><path d="M8 42l-3-6M11 41l-2-8M14 41l0-9M17 41l2-9M20 41l4-7M23 42l4-4M10 50l-4 4M22 50l4 5M13 54l-2 5M18 54l1 6" stroke="#a9b84f" stroke-width="1.3" stroke-linecap="round"/><path d="M9 44q8 4 15 0M10 48q7 4 13 0M12 52q5 3 9 0" stroke="#8fa03e" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M8 40h17M8 40l3 16h11l3-16M13 40l1.5 16M20 40l-1.5 16" stroke="#8a97a5" stroke-width="1" fill="none"/></g>' +
      '<path d="M50 73V60a11 11 0 0 1 22 0v13Z" fill="#c58ad0"/><path d="M50 73V60a11 11 0 0 1 22 0" fill="none" stroke="#e3b5ea" stroke-width="1.2"/><path d="M55 73v-8.5a6 6 0 0 1 12 0V73Z" fill="#5d3767"/>' +
      bottle(47, 38) +
      '<path d="M3 72h74v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3Z" fill="#4f9d8a"/><path d="M3 72q4 2.5 9 0t9 0 9 0 9 0 9 0 9 0 9 0 11 0v3H3Z" fill="#7cc5b1"/><circle class="led" cx="71" cy="81" r="1.4"/>' +
      (o.active ? at(39, 74, 0.5, guineaPig(false)) : at(40, 74.5, 0.5, guineaPig(true)) + sleepZ(20, 46)) +
      '<g transform="translate(66 74)"><path d="M-6-1C-8-8-1-9 0-7C3-9 8-7 6-1C4 3-4 3-6-1Z" fill="#ee6a4a"/><path d="M0-7q0-3 2.5-3.5" stroke="#4f8a3a" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M-3.5-5q-1.5 2-.5 4" stroke="#fff" stroke-width=".8" opacity=".7" fill="none" stroke-linecap="round"/></g>'
    );
  };
  const rat = (o) => {
    const c = { wire: "#8f9bb0", frame: "#4a5568", tray: "#4a6fa5" };
    return (
      furDef(RAT.fur) +
      defs +
      tower(c) +
      shelf(9, 57, 44, "#6f93c9") +
      shelf(44, 34, 27, "#6f93c9") +
      ladder(58, 37, 48, 57) +
      ladder(20, 60, 30, 77) +
      bottle(65, 40) +
      seeds(62, 31.5) +
      `<g transform="translate(58 71)"><path d="M-10 6V-1a10 9 0 0 1 20 0V6Z" fill="#e08a4f"/><path d="M-5 6V0a5 5.5 0 0 1 10 0V6Z" fill="#6e3a1a"/></g>` +
      hammock(15, 25, 26, "#e06c86", "#a83f58", o.active ? "" : at(28.5, 24.5, 0.24, sleep(RAT)) + sleepZ(43, 27, 1.05)) +
      (o.active ? at(31.5, 57, 0.3, run(RAT)) : "") +
      towerFront(c)
    );
  };
  const ferret = (o) => {
    const c = { wire: "#9aa79f", frame: "#3f5a52", tray: "#3f7a6a" };
    return (
      furDef(FERRET.fur) +
      defs +
      tower(c) +
      shelf(9, 61, 38, "#7fb3a3") +
      ladder(50, 63, 58, 78) +
      `<rect x="46" y="43" width="25" height="15" rx="7.5" fill="#f0a35e"/><path d="M53 43v15M59 43v15M65 43v15" stroke="#d07f3a" stroke-width="1.2"/><ellipse cx="48.5" cy="50.5" rx="4.5" ry="7.5" fill="#7a431b"/><ellipse cx="48.5" cy="50.5" rx="4.5" ry="7.5" fill="none" stroke="#ffc791" stroke-width="1.3"/>` +
      bottle(65, 15) +
      `<g transform="translate(20 73)"><circle r="4" fill="#e2574c"/><path d="M-3.8-1q3.8 2.5 7.6 0" stroke="#fff" stroke-width="1" fill="none"/></g>` +
      hammock(16, 25, 34, "#5f8fd0", "#34589a", o.active ? "" : at(33.5, 24.5, 0.3, sleep(FERRET)) + sleepZ(46, 27)) +
      (o.active ? at(31.5, 61, 0.26, ferretRun()) : "") +
      towerFront(c)
    );
  };
  const CHINCHILLA = {
    fur: ["#c5cbd6", "#949cac", "#6b7386"],
    farEar: "#767e8f",
    ear: "#8b93a3",
    arm: "#aab1bf",
    line: "#565e70",
    cream: "#f5f4f2",
    tail: '<path d="M24-6C50-2 58-24 50-44C47-52 35-49 38-39C41-25 34-17 20-16Z" fill="#7b8394"/><path d="M44-44C48-34 48-24 42-16" fill="none" stroke="#565e70" stroke-width="3" stroke-linecap="round" opacity=".6"/>',
  };
  const chinchilla = (o) => {
    const c = { wire: "#9b93a8", frame: "#5a4f6b", tray: "#7a6694" };
    return (
      furDef(CHINCHILLA.fur) +
      defs +
      tower(c) +
      shelf(9, 60, 40) +
      shelf(46, 42, 25) +
      shelf(9, 27, 20) +
      bottle(65, 14) +
      `<g transform="translate(58 70)"><path d="M-10-2a10 8 0 0 1 20 0v5a4 4 0 0 1-4 4H-6a4 4 0 0 1-4-4Z" fill="#8fc7d9"/><ellipse cx="0" cy="-1" rx="6.5" ry="5.5" fill="#4b7d91"/><path d="M-6 1q6-3 12 0-1 4-6 4t-6-4Z" fill="#efe7d8"/></g><path d="M50 41l2-6M54 41l-1-7M57 41l3-6" stroke="#a9b84f" stroke-width="1.2" stroke-linecap="round"/><path d="M16 26c0-3 5-3 5 0" stroke="#b27a43" stroke-width="2" fill="none"/>` +
      at(32.5, 60, 0.4, sitting(CHINCHILLA, !o.active)) +
      (o.active ? "" : sleepZ(16, 33, 1.1)) +
      towerFront(c)
    );
  };
  const mouse = (o) => {
    let b = "";
    for (let x = 9; x <= 71; x += 4.43) b += `M${x.toFixed(1)} 27V64`;
    return (
      furDef(MOUSE.fur) +
      defs +
      SHADOW +
      '<path d="M6 65V32a7 7 0 0 1 7-7h54a7 7 0 0 1 7 7V65Z" fill="#eef1f9" opacity=".95"/>' +
      `<path d="${b}M6 38H74M6 51H74" stroke="#b9bfd2" stroke-width=".6"/>` +
      '<path d="M17 25V17a6 6 0 0 1 6-6h20a6 6 0 0 1 6 6v8" fill="none" stroke="#f7b733" stroke-width="7.5" opacity=".55"/><path d="M13.5 25V17a9.5 9.5 0 0 1 9.5-9.5h20A9.5 9.5 0 0 1 52.5 17v8M20.5 25V17a2.5 2.5 0 0 1 2.5-2.5h20a2.5 2.5 0 0 1 2.5 2.5v8" fill="none" stroke="#e09a16" stroke-width="1"/><path d="M12 24.5h10M44 24.5h10" stroke="#e2574c" stroke-width="3" stroke-linecap="round"/>' +
      wheel(53, 46.5, 14.5, o.active, ["#b46ad0", "#7d3f99", "rgba(244,230,250,.6)"]) +
      (o.active ? onWheel(MOUSE, 53, 46.5, 14.5, 0.195, "#dba9ee") : "") +
      '<path d="M5 64.5q6-2.5 12-1.2t12 .2 12 .3 12-.8 12 .8 10-.8L73 83H7.5Z" fill="url(#pa-hmbed)"/><path d="M9 64C8 57 14 52 22 52.5C31 52 37 57 36 64Z" fill="#f4ead6"/><path d="M11 61q5-6 11-6t11 6M14 58l-4-3M20 54l-2-4M27 54l3-4M32 58l4-3M16 62q6-4 13 0" stroke="#d8c59c" stroke-width="1.1" fill="none" stroke-linecap="round"/>' +
      (o.active
        ? '<ellipse cx="22.5" cy="60.5" rx="6" ry="4" fill="#7d6440"/>'
        : `<ellipse cx="22.5" cy="59.5" rx="11" ry="6" fill="#7d6440"/>${at(23, 58.2, 0.21, sleep(MOUSE))}<path d="M10 64q3-3.5 7-2t6 0 6 .2 7 1.8v1H10Z" fill="#f4ead6"/>${sleepZ(17, 46)}`) +
      seeds(40, 62.5) +
      '<path d="M6 65V32a7 7 0 0 1 7-7h54a7 7 0 0 1 7 7V65" fill="none" stroke="#8088a5" stroke-width="2"/><linearGradient id="pa-hmtray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a88be0" stop-opacity=".5"/><stop offset="1" stop-color="#6a49b0" stop-opacity=".88"/></linearGradient><path d="M3.5 66h73l-2.3 16.2a4 4 0 0 1-4 3.4H9.8a4 4 0 0 1-4-3.4Z" fill="url(#pa-hmtray)"/><rect x="2" y="63.8" width="76" height="4.2" rx="2.1" fill="#7a58c4"/><path d="M4.5 65h71" stroke="#fff" stroke-width=".7" stroke-linecap="round" opacity=".5"/><circle class="led" cx="69" cy="80" r="1.4"/>'
    );
  };
  const CAGES = { canary: ["#c9a24a", "#e2574c"], budgie: ["#7f93ad", "#3b82c4"], zebra: ["#a07850", "#c8743c"], lovebird: ["#6f9a7c", "#4c9a5e"] };
  const smallCage = (k, o) => {
    const p = BIRDS[k],
      [m, t] = CAGES[k];
    let b = "";
    for (let i = 0; i <= 12; i++) {
      const x = 12 + i * 4.667,
        h = 30 - 22 * Math.sqrt(Math.max(0, 1 - ((x - 40) / 30) ** 2));
      b += `M${x.toFixed(1)} 74V32Q${x.toFixed(1)} ${h.toFixed(1)} 40 9`;
    }
    const two = p.pair ? { ...p, ...p.pair } : null,
      s = p.s;
    return (
      defs +
      SHADOW +
      `<path d="M10 74V32C10 17 24 9 40 9S70 17 70 32V74Z" fill="#eef4f8" opacity=".93"/><path d="${b}" fill="none" stroke="${m}" stroke-width=".6" opacity=".55"/><path d="M10 32H70M10 52H70" stroke="${m}" stroke-width=".8" opacity=".7"/>` +
      '<path d="M62 32c-3 3-3 9 0 12c2-3 2-9 0-12Z" fill="#fff" stroke="#c7ccd2" stroke-width=".6"/>' +
      `<path d="M10.5 66H69.5" stroke="#a9743f" stroke-width="2.6" stroke-linecap="round"/><path d="M10.5 66H69.5" stroke="#d9a468" stroke-width=".9" stroke-linecap="round"/>` +
      (o.active
        ? `<g transform="translate(37 12)"><g class="hm-swing"><g transform="translate(-37 -12)"><path d="M28 13L24 47M46 13L50 47" stroke="#8a97a5" stroke-width=".9"/><path d="M22 47H52" stroke="#a9743f" stroke-width="2.6" stroke-linecap="round"/>${at(36, 46, s, bird(p, false))}</g></g></g>` +
          (two ? at(56, 65, s * 0.94, `<g transform="scale(-1 1)">${bird(two, false, " b")}</g>`) : "") +
          (k === "canary" || k === "zebra"
            ? '<g class="hm-note"><path d="M17 27v-7l5-1.3v7" fill="none" stroke="#5b86bd" stroke-width="1.1"/><ellipse cx="15.7" cy="27.2" rx="1.7" ry="1.3" fill="#5b86bd"/><ellipse cx="20.7" cy="25.9" rx="1.7" ry="1.3" fill="#5b86bd"/></g>'
            : "")
        : `<path d="M36 13L33 38M44 13L47 38" stroke="#8a97a5" stroke-width=".9"/><path d="M31 38H49" stroke="#a9743f" stroke-width="2.4" stroke-linecap="round"/>` +
          at(two ? 32 : 40, 65, s * 1.05, bird(p, true)) +
          (two ? at(48, 65, s, bird(two, true)) : "") +
          sleepZ(two ? 21 : 29, 40, 1.1)) +
      `<rect x="8" y="55" width="8" height="8" rx="1.5" fill="${t}" opacity=".9"/><path d="M9 57q3-2 6 0" stroke="#f3dca6" stroke-width="1.6" fill="none"/>` +
      `<path d="M10 74V32C10 17 24 9 40 9S70 17 70 32V74" fill="none" stroke="${m}" stroke-width="2.2"/><circle cx="40" cy="5.5" r="3" fill="none" stroke="${m}" stroke-width="1.7"/><path d="M6 73h68l-1.5 9.5a3 3 0 0 1-3 2.5h-59a3 3 0 0 1-3-2.5Z" fill="${t}"/><rect x="5" y="71.5" width="70" height="3.6" rx="1.8" fill="${m}"/><path d="M10 77.5l.8 4" stroke="#fff" stroke-width="1.3" opacity=".45" stroke-linecap="round"/><circle class="led" cx="68" cy="80.5" r="1.4"/>`
    );
  };
  const bigCage = (k, o) => {
    const p = BIRDS[k],
      m = k === "grey" ? "#454b57" : "#8b93a0",
      t = k === "grey" ? "#5a6170" : "#c9a227";
    let b = "";
    for (let x = 12; x <= 68; x += 4.667) b += `M${x.toFixed(1)} 18V76`;
    return (
      defs +
      SHADOW +
      '<path d="M8 76V20q32-10 64 0V76Z" fill="#eef3f6" opacity=".95"/>' +
      `<path d="${b}M8 34H72M8 62H72" stroke="${m}" stroke-width=".7" opacity=".5"/>` +
      `<path d="M9 62C24 57 34 63 46 60S64 58 71 61" fill="none" stroke="#8f5d30" stroke-width="4" stroke-linecap="round"/><path d="M9 61.3C24 56.3 34 62.3 46 59.3" fill="none" stroke="#c08a52" stroke-width="1.2" stroke-linecap="round"/><path d="M54 60l6-9" stroke="#8f5d30" stroke-width="2.6" stroke-linecap="round"/>` +
      '<path d="M62 18v8" stroke="#8a97a5" stroke-width=".9"/><rect x="59" y="26" width="6" height="4" rx="1" fill="#e2574c"/><circle cx="62" cy="33" r="3" fill="#f7b733"/><path d="M59 36.5h6l-3 5.5Z" fill="#4c9ad0"/>' +
      `<g transform="translate(16 70)"><path d="M-6 0h12l-1.5 6h-9Z" fill="#aeb8c2"/><ellipse rx="6" ry="1.6" fill="#6b4c33"/><circle cx="-2" cy="-1" r="1.3" fill="#d98b3a"/><circle cx="1.5" cy="-1" r="1.3" fill="#7db04c"/></g>` +
      at(o.active ? 36 : 37, o.active ? 58.3 : 58.3, p.s, bird(p, !o.active)) +
      (o.active ? "" : sleepZ(18, 26)) +
      `<path d="M8 76V20q32-10 64 0V76" fill="none" stroke="${m}" stroke-width="2.6"/><path d="M34 13.5q6-6 12 0" fill="none" stroke="${m}" stroke-width="2"/><rect x="4.5" y="74.5" width="71" height="9" rx="2.2" fill="${t}"/><path d="M8 76.5h64" stroke="#fff" stroke-width=".8" opacity=".35" stroke-linecap="round"/><circle class="led" cx="70" cy="80" r="1.4"/><path d="M12 83.5v3M68 83.5v3" stroke="${m}" stroke-width="3" stroke-linecap="round"/>`
    );
  };

  // ---- more rodents, and the rabbit
  const RUSSIAN = {
    ...HAMSTER,
    fur: ["#c9c3bb", "#a19a92", "#7b746d"],
    dark: "#4a4440",
    cream: "#fbf9f5",
    ear: "#8d857d",
    farEar: "#746d66",
    farLeg: "#7b746d",
    hindLeg: "#a8a199",
    foreLeg: "#b4ada5",
    earK: 0.85,
  };
  const ROBOROVSKI = {
    ...HAMSTER,
    fur: ["#f3d3a0", "#dcae6c", "#b98647"],
    dark: "#a87437",
    cream: "#ffffff",
    ear: "#c79a68",
    farEar: "#ab7f50",
    farLeg: "#c08f52",
    hindLeg: "#dfb475",
    foreLeg: "#e6c08a",
    earK: 1.1,
  };
  const DUPRASI = {
    ...HAMSTER,
    fur: ["#efdcb8", "#d6b783", "#b3905a"],
    dark: "#94703f",
    cream: "#ffffff",
    ear: "#d9a58f",
    farEar: "#bd8b76",
    farLeg: "#b3905a",
    hindLeg: "#d9bc8a",
    foreLeg: "#e0c698",
    runTail:
      '<path d="M48-30C56-36 74-37 80-30C84-24 74-17 64-19C56-20 50-22 48-26Z" fill="#f0b3a8"/><path d="M58-33q-2 6 0 13M66-34q-2 7 0 14M73-33q-1 6 0 11" stroke="#d98f84" stroke-width="1.3" fill="none" opacity=".7"/>',
    sleepTail: '<path d="M42 20C56 18 62 30 50 36C40 40 24 39 22 35C22 31 34 32 42 20Z" fill="#f0b3a8"/>',
  };
  const SPINY = {
    ...HAMSTER,
    fur: ["#d9b08a", "#b3835a", "#875b38"],
    dark: "#4f3018",
    cream: "#fffaf2",
    ear: "#a58674",
    farEar: "#8a6d5c",
    farLeg: "#875b38",
    hindLeg: "#b98a61",
    foreLeg: "#c49a74",
    earK: 1.25,
    runTail: longTail("#c99a8c"),
    sleepTail: wrapTail("#c99a8c"),
  };
  const spines = (sl) =>
    sl
      ? lines("M0-24l6-6M8-25l7-5M16-25l7-4M24-22l7-3M31-17l7-2M36-10l7 0M8-17l7-5M17-16l7-4M25-12l7-2", "#3d2412", 1.5, 0.75)
      : lines("M2-45l8-5M11-46l8-4M20-45l8-3M29-43l8-2M37-38l8 0M43-32l8 2M8-39l8-4M18-39l8-3M28-36l8-1M36-30l7 1M15-33l8-2M26-29l7 0", "#3d2412", 1.5, 0.75);
  const DEGU = {
    fur: ["#c79f6e", "#96703f", "#6a4b28"],
    farEar: "#7a5a45",
    ear: "#8d6a52",
    arm: "#a98356",
    line: "#4a331c",
    cream: "#f2dfbf",
    tail: '<path d="M24-6C44-2 56-10 58-28" fill="none" stroke="#8a6a4a" stroke-width="4.5" stroke-linecap="round"/><path d="M53-22C52-34 56-44 62-46C66-38 65-28 61-21Z" fill="#2f1f12"/>',
  };
  const rabbit = (sl) => {
    const ear = (x, r, c, i) =>
      `<g transform="translate(${x} -60) rotate(${r})"><g class="${sl ? "" : "hm-ear"}"><path d="M-7 2C-12-16-9-36-1-38C8-37 10-16 6 2Z" fill="${c}"/>${i ? '<path d="M-3.5-2C-7-16-5-30-.5-32C4-31 5.5-16 3-2Z" fill="#efb1ab"/>' : ""}</g></g>`;
    return (
      group(
        sl ? "hm-breath" : "hm-chew",
        `<circle cx="43" cy="-13" r="8.5" fill="#fff"/><circle cx="45" cy="-11" r="6" fill="#ebe4da"/>${sl ? ear(-15, 74, "#9c7a58", 0) : ear(-23, -8, "#9c7a58", 0)}
<path d="M-26-2C-33-22-21-40 0-44C25-48 44-32 44-12C44-4 39 0 31 0L-19 0C-23 0-25-1-26-2Z" fill="url(#pa-hmfur)"/><path d="M-26-2C-32-18-27-32-16-39C-9-28-10-12-14 0L-19 0C-23 0-25-1-26-2Z" fill="#fffaf2"/><path d="M36-2C16 2 0-10 8-24C16-34 34-32 41-22" fill="none" stroke="#8a6846" stroke-width="1.5" stroke-linecap="round" opacity=".5"/>
<path d="M-48-45C-48-58-35-67-20-65C-7-63-3-52-8-42C-14-33-28-31-39-35C-45-37-48-40-48-45Z" fill="url(#pa-hmfur)"/><path d="M-48-46C-42-49-34-46-29-37C-32-34-36-34-39-35C-45-37-48-40-48-46Z" fill="#fffaf2"/>${sl ? ear(-12, 84, "#b8946e", 1) : ear(-13, 14, "#b8946e", 1)}
${eye(-30, -52, 4.3, sl)}<ellipse cx="-47.5" cy="-46" rx="2.5" ry="2" fill="#e08a8a"/><path d="M-46-43q2 3 5 2" fill="none" stroke="${INK}" stroke-width="1.1" stroke-linecap="round"/>${lines("M-40-43l-15-3M-40-41l-15 3", "#fff", 1, 0.95)}
<ellipse cx="20" cy="-1.5" rx="16" ry="4" fill="#d9b48c"/><ellipse cx="-20" cy="-1.5" rx="9" ry="3.2" fill="#fffaf2"/>`,
      ) +
      (sl
        ? ""
        : '<g transform="translate(-68 -33) rotate(165)"><path d="M0-3.5C8-4 18-1 22 1C17 4 7 5 0 3.5Z" fill="#f0843c" transform="scale(-1 1)"/><path d="M2-2l8-5M3 0h9M2 2l8 4" stroke="#5a9a42" stroke-width="2" stroke-linecap="round"/></g>')
    );
  };
  const RABBIT_FUR = ["#dcbd98", "#b8946e", "#946f4b"];
  // a glass tank: `c` frame colours, `scene` what stands in it
  const tank = (c, scene) =>
    defs +
    glassDef +
    SHADOW +
    `<rect x="4" y="17" width="72" height="66" rx="2.5" fill="${c.bg}" opacity=".96"/>${scene}<rect x="4" y="17" width="72" height="66" rx="2.5" fill="url(#pa-hmglass)" stroke="#9db4c4" stroke-width="1.2"/><path d="M8 48V25l9-6" stroke="#fff" stroke-width="1.3" stroke-linecap="round" fill="none" opacity=".55"/><rect x="2.5" y="12" width="75" height="6.5" rx="2" fill="${c.f}"/><path d="M12 15.3h22M46 15.3h22" stroke="${c.d}" stroke-width="1.3" stroke-dasharray="1.4 1.2"/><rect x="2.5" y="81" width="75" height="6" rx="1.8" fill="${c.f}"/><circle class="led" cx="72" cy="84" r="1.3"/>`;
  const sand = (y, a = "#f3dca8", b = "#ddb873") =>
    `<linearGradient id="pa-hmsand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><path d="M4 ${y}q14-6 28-1t26-1 18-1V83H4Z" fill="url(#pa-hmsand)"/>` +
    [8, 14].map((d) => `<path d="M8 ${y + d}q8-2.5 15 0t15 0M44 ${y + d + 3}q7-2 13 0t13 0" stroke="#c79c58" stroke-width=".8" fill="none" opacity=".55" stroke-linecap="round"/>`).join("");
  const cactus = (x, y) =>
    `<path d="M${x} ${y}V${y - 19}M${x} ${y - 8}h-5v-6M${x} ${y - 5}h5v-7" stroke="#5f9f5a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M${x} ${y - 1}V${y - 18}" stroke="#8cc486" stroke-width=".8" stroke-dasharray="1.2 1.8"/><circle cx="${x}" cy="${y - 21.5}" r="1.8" fill="#ef7d9a"/>`;
  const robo = (o) => {
    const arch =
      '<path d="M8 66C7 50 15 45 25 46C36 44 44 51 43 66Z" fill="#a08a78"/><path d="M8 66C7 50 15 45 25 46C31 45 36 47 39 51C28 49 16 51 13 66Z" fill="#c2ad99"/><path d="M14 66C14 56 19 53 26 53.5C33 53 37 57 37 66Z" fill="#4b3a30"/>';
    return (
      furDef(ROBOROVSKI.fur) +
      tank(
        { bg: "#fdf1dc", f: "#8a6f5a", d: "#5b4638" },
        cactus(68, 60) +
          wheel(51, 38.5, 14.5, o.active, ["#e59a5c", "#b5672c", "rgba(255,240,222,.65)"]) +
          (o.active ? onWheel(ROBOROVSKI, 51, 38.5, 14.5, 0.19, "#ffd0a3") : "") +
          sand(61) +
          arch +
          (o.active ? at(24, 73, 0.19, run(ROBOROVSKI, true)) : at(27, 62.5, 0.17, sleep(ROBOROVSKI)) + at(20.5, 63.5, 0.17, sleep(ROBOROVSKI)) + sleepZ(20, 40)) +
          seeds(62, 70),
      )
    );
  };
  const duprasi = (o) => {
    return (
      furDef(DUPRASI.fur) +
      tank(
        { bg: "#eaf3f5", f: "#5d7f86", d: "#36535a" },
        bottle(68, 20) +
          '<path d="M10 58C8 44 6 38 12 26M10 46q-5-3-5-9M11 40q5-3 6-9" stroke="#b08a5a" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
          sand(60, "#f6e6c4", "#dfc28d") +
          '<path d="M45 66a13.5 13.5 0 0 1 27 0v3H45Z" fill="#cc6f4a"/><path d="M45 66a13.5 13.5 0 0 1 27 0" fill="none" stroke="#e8987a" stroke-width="2.4"/><path d="M49.5 69V66a9 9 0 0 1 18 0v3Z" fill="#5e2c1a"/>' +
          (o.active ? at(29, 71, 0.33, run(DUPRASI)) : at(58.5, 63.2, 0.17, sleep(DUPRASI)) + sleepZ(48, 44)) +
          (o.active ? "" : '<path d="M14 72q3-1.5 5 0M23 74q3-1.5 5 0M32 72q3-1.5 5 0" stroke="#b9904f" stroke-width="1.2" fill="none" stroke-linecap="round"/>') +
          seeds(40, 76),
      )
    );
  };
  const spiny = (o) => {
    const R = run(SPINY).replace('<g class="hm-eye">', `${spines(0)}<g class="hm-eye">`),
      S = sleep(SPINY).replace('<ellipse cx="8" cy="29.5"', `${spines(1)}<ellipse cx="8" cy="29.5"`);
    return (
      furDef(SPINY.fur) +
      tank(
        { bg: "#f1ece4", f: "#6b6f76", d: "#3f4348" },
        sand(68, "#eccf9d", "#cfa565") +
          '<path d="M34 72L38 52L52 44L74 47L76 72Z" fill="#8f8478"/><path d="M38 52L52 44L74 47L60 54Z" fill="#b5a99a"/><path d="M60 54L58 72" stroke="#6f655a" stroke-width="1"/><path d="M4 74L6 60L20 56L32 61L36 74Z" fill="#a0958a"/><path d="M6 60L20 56L32 61L18 65Z" fill="#c4b9ab"/><path d="M41 72C41 63 45 60 49.5 60C54 60 57 63 57 72Z" fill="#3e352d"/><path d="M10 57C8 50 12 46 9 38M9.5 48q-4-1-5-5M10.5 44q4-1 5-5" stroke="#7d9a55" stroke-width="1.5" fill="none" stroke-linecap="round"/>' +
          (o.active ? at(53, 48.5, 0.25, R) : at(49.5, 68.3, 0.15, S) + sleepZ(40, 40)) +
          seeds(20, 76),
      )
    );
  };
  const russian = (o) => {
    let b = "";
    for (let x = 9; x <= 71; x += 4.43) b += `M${x.toFixed(1)} 23V64`;
    return (
      furDef(RUSSIAN.fur) +
      defs +
      SHADOW +
      '<path d="M6 65V28a7 7 0 0 1 7-7h54a7 7 0 0 1 7 7V65Z" fill="#edf6f4" opacity=".95"/>' +
      `<path d="${b}M6 36H74M6 50H74" stroke="#b4c6c4" stroke-width=".6"/>` +
      bottle(67, 25) +
      wheel(24, 43.5, 16, o.active, ["#5fc29a", "#2f8d68", "rgba(222,246,236,.6)"]) +
      (o.active ? onWheel(RUSSIAN, 24, 43.5, 16, 0.21, "#a5e6cb") : "") +
      '<path d="M5 64.5q6-2.5 12-1.2t12 .2 12 .3 12-.8 12 .8 10-.8L73 83H7.5Z" fill="url(#pa-hmbed)"/>' +
      (o.active ? "" : `${at(57, 58.8, 0.2, sleep(RUSSIAN))}<path d="M44 65q4-3 8-1.5t7 0 6 0 6 1.5Z" fill="#fffaf0"/>`) +
      '<path d="M41 65C41 50 48 45 57 45C66 45 73 50 73 65Z" fill="#7cc7ec" opacity=".28"/><path d="M41 65C41 50 48 45 57 45C66 45 73 50 73 65" fill="none" stroke="#3f97c4" stroke-width="1.3"/><path d="M43 56H71M49 48V56M57 45V56M65 48V56M45.5 56V65M68.5 56V65" stroke="#3f97c4" stroke-width=".6" opacity=".55"/><path d="M45 57C46 51 49 48.5 52 47.5" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".85"/>' +
      (o.active ? '<path d="M50.5 65V61a6.5 6.5 0 0 1 13 0v4Z" fill="#23536e" opacity=".75"/>' : sleepZ(47, 40)) +
      '<path d="M6 65V28a7 7 0 0 1 7-7h54a7 7 0 0 1 7 7V65" fill="none" stroke="#7b928f" stroke-width="2"/><path d="M31 20.5q0-4.5 4.5-4.5h9q4.5 0 4.5 4.5" fill="none" stroke="#e0803a" stroke-width="2.4" stroke-linecap="round"/><linearGradient id="pa-hmtray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb870" stop-opacity=".55"/><stop offset="1" stop-color="#d9742c" stop-opacity=".88"/></linearGradient><path d="M3.5 66h73l-2.3 16.2a4 4 0 0 1-4 3.4H9.8a4 4 0 0 1-4-3.4Z" fill="url(#pa-hmtray)"/><rect x="2" y="63.8" width="76" height="4.2" rx="2.1" fill="#e88a3f"/><path d="M4.5 65h71" stroke="#fff" stroke-width=".7" stroke-linecap="round" opacity=".5"/><circle class="led" cx="69" cy="80" r="1.4"/>'
    );
  };
  const deguCage = (o) => {
    const c = { wire: "#a39a86", frame: "#5f5340", tray: "#8a7350" };
    return (
      furDef(DEGU.fur) +
      defs +
      tower(c) +
      '<path d="M9 40C24 34 34 44 48 36S64 30 71 32" stroke="#7d5a34" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M9 39.2C24 33.2 34 43.2 48 35.2" stroke="#b48a58" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M50 35l7-12M57 23l4-3M55 27l-4-5" stroke="#7d5a34" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="61.5" cy="18.5" rx="3.5" ry="1.9" fill="#7fae5a" transform="rotate(-30 61.5 18.5)"/><ellipse cx="50" cy="20.5" rx="3.3" ry="1.8" fill="#93c06b" transform="rotate(30 50 20.5)"/>' +
      bottle(15, 14) +
      shelf(9, 68, 34) +
      '<g transform="translate(58 77)"><rect x="-12" y="-17" width="24" height="17" rx="1" fill="url(#pa-hmwood)"/><path d="M-12-11.5h24M-12-6h24" stroke="#8f5d30" stroke-width=".6" opacity=".7"/><path d="M-14-17L0-24.5 14-17Z" fill="#7a5230"/><path d="M-6 0v-6a6 6 0 0 1 12 0V0Z" fill="#3d2415"/></g><path d="M48 77l-4-5M46 77l-1-6M50 77l1-4" stroke="#a9b84f" stroke-width="1.2" stroke-linecap="round"/>' +
      at(30.5, 68, 0.38, sitting(DEGU, !o.active)) +
      (o.active ? "" : sleepZ(12, 42, 1.05)) +
      towerFront(c)
    );
  };
  const hutch = (o) => {
    let b = "";
    for (let i = 0; i < 13; i++)
      b += `M${6 + i * 5.7} 30L${Math.min(74.5, 6 + i * 5.7 + 44)} ${Math.min(74, 30 + (74.5 - 6 - i * 5.7))}M${74.4 - i * 5.7} 30L${Math.max(6, 74.4 - i * 5.7 - 44)} ${Math.min(74, 30 + (74.4 - i * 5.7 - 6))}`;
    return (
      furDef(RABBIT_FUR) +
      defs +
      SHADOW +
      '<rect x="5" y="28" width="70" height="47" fill="#f4ede2"/><rect x="5" y="28" width="25" height="47" fill="#c08a52"/><path d="M5 37h25M5 46h25M5 55h25M5 64h25" stroke="#8f5d30" stroke-width=".7" opacity=".6"/><path d="M9 75V56a8.5 9 0 0 1 17 0V75Z" fill="#4a2e1c"/>' +
      `<clipPath id="pa-hmmesh"><rect x="30" y="29" width="45" height="45"/></clipPath><path d="${b}" stroke="#a9a08f" stroke-width=".5" clip-path="url(#pa-hmmesh)" opacity=".8"/>` +
      bottle(68, 34) +
      '<path d="M5 75q4-3 8-1.5t8 0 8 0 8 0 8 0 8 0 8 0 8 0 6 .5V80H5Z" fill="#e6cf8a"/><path d="M10 75l-3-4M17 75l2-4M33 75l-3-3M60 75l3-4M68 75l2-4M52 75l-1-3" stroke="#cdb25e" stroke-width="1.2" stroke-linecap="round"/>' +
      at(42, 75.5, 0.44, rabbit(!o.active)) +
      (o.active ? "" : sleepZ(16, 53, 1.1)) +
      '<path d="M5 28V80M75 28V80M30 28V34" stroke="#9a6a3c" stroke-width="3.4"/><path d="M1 29L12 15H68L79 29Z" fill="#6b8f5e"/><path d="M1 29L12 15H68L79 29" fill="none" stroke="#8fb381" stroke-width="1" /><path d="M7 21.5H73M4 25.5H76" stroke="#557549" stroke-width=".8"/><rect x="3" y="78.5" width="74" height="6" rx="1.5" fill="#9a6a3c"/><path d="M5 80h70" stroke="#c99a63" stroke-width=".9"/><path d="M10 84v4M70 84v4" stroke="#7d5430" stroke-width="3.6" stroke-linecap="round"/><circle class="led" cx="71" cy="81.8" r="1.3"/>'
    );
  };

  // A cat and a dog live in the house: no cage, a round cushion on the floor.
  const cushion = (c) =>
    `<ellipse cx="40" cy="84" rx="37" ry="3.6" fill="#000" opacity=".14"/><path d="M4 76C4 70 20 67 40 67C60 67 76 70 76 76C76 83 62 86 40 86C18 86 4 83 4 76Z" fill="${c[1]}"/><ellipse cx="40" cy="74" rx="33" ry="6.6" fill="${c[0]}"/><path d="M9 79.5C18 84 62 84 71 79.5" fill="none" stroke="${c[2]}" stroke-width="1" stroke-linecap="round" stroke-dasharray="2.4 2.2"/>`;
  const cat = (o) => {
    const fur = furDef(["#f6b56b", "#e8954a", "#c87230"]);
    const line = 'fill="none" stroke="#b9622a" stroke-width="1.7" stroke-linecap="round"';
    const whiskers = (x, y) => `<path d="M${x - 7} ${y}l-8-1.4M${x - 7} ${y + 2}l-8 1.4M${x + 7} ${y}l8-1.4M${x + 7} ${y + 2}l8 1.4" stroke="#fff" stroke-width=".7" stroke-linecap="round" opacity=".9"/>`;
    const ears = '<path d="M26 31L25.5 14.5L37 23Z" fill="url(#pa-hmfur)"/><path d="M28 27L27.8 18.6L34 23.4Z" fill="#f2a5a0"/><path d="M54 31L54.5 14.5L43 23Z" fill="url(#pa-hmfur)"/><path d="M52 27L52.2 18.6L46 23.4Z" fill="#f2a5a0"/>';
    if (!o.active)
      return `${fur}${cushion(["#8fb8de", "#5f8fbf", "#dcebf8"])}<g class="hm-breath"><path d="M17 74C14 58 27 47 44 47C61 47 70 58 67 71C65 78 54 79 42 79C30 79 19 79 17 74Z" fill="url(#pa-hmfur)"/><path d="M42 48.5l1 7M50 49l-.5 7M57.5 52.5l-2.5 6" ${line}/><path d="M66 66C69 78 52 81 38 79.5" fill="none" stroke="#d9823c" stroke-width="6.5" stroke-linecap="round"/><path d="M40 79.6l-4-.6" stroke="#fdf3e1" stroke-width="6.5" stroke-linecap="round"/><g transform="translate(-11 30) rotate(-5 40 36)">${ears}<path d="M24 36C24 27 31 22.5 40 22.5C49 22.5 56 27 56 36C56 44 49 48 40 48C31 48 24 44 24 36Z" fill="url(#pa-hmfur)"/><path d="M40 23.5v5M35.5 24.5l.8 4M44.5 24.5l-.8 4" ${line}/><ellipse cx="40" cy="42" rx="7.5" ry="4.8" fill="#fdf3e1"/><path d="M29.5 36.5q3.4 3 6.8 0M43.7 36.5q3.4 3 6.8 0" fill="none" stroke="#3a2417" stroke-width="1.5" stroke-linecap="round"/><path d="M38.4 38.8h3.2L40 40.6Z" fill="#e8757f"/>${whiskers(40, 41)}</g></g>${sleepZ(58, 36, 1.1)}`;
    return `${fur}${cushion(["#8fb8de", "#5f8fbf", "#dcebf8"])}<g transform="translate(55 72)"><g class="hm-swing"><path d="M0 0C12 1 16-7 12.5-14C10.5-19 13-23 16-22" fill="none" stroke="#d9823c" stroke-width="5" stroke-linecap="round"/><path d="M13.4-21.4L16-22" stroke="#fdf3e1" stroke-width="5" stroke-linecap="round"/></g></g><path d="M24 75C21 58 29 43 40 43C51 43 59 58 56 75C52 78.5 28 78.5 24 75Z" fill="url(#pa-hmfur)"/><path d="M25.5 61l5 1M25 67l5 .4M54.5 61l-5 1M55 67l-5 .4" ${line}/><path d="M33 47C31 58 34 68 40 68C46 68 49 58 47 47Z" fill="#fdf3e1"/><path d="M33 60V75M47 60V75" stroke="#c87230" stroke-width="1" stroke-linecap="round" opacity=".55"/><ellipse cx="34.5" cy="76" rx="5.2" ry="3" fill="#fdf3e1"/><ellipse cx="45.5" cy="76" rx="5.2" ry="3" fill="#fdf3e1"/><g class="hm-look">${ears}<path d="M24 36C24 27 31 22.5 40 22.5C49 22.5 56 27 56 36C56 44 49 48 40 48C31 48 24 44 24 36Z" fill="url(#pa-hmfur)"/><path d="M40 23.5v5.5M35.5 24.5l.8 4.2M44.5 24.5l-.8 4.2M25 36.5l3.5.4M55 36.5l-3.5.4" ${line}/><ellipse cx="40" cy="42" rx="7.5" ry="4.8" fill="#fdf3e1"/><g class="hm-eye"><ellipse cx="33" cy="35" rx="3.3" ry="3.7" fill="#9ccb5a"/><ellipse cx="33" cy="35" rx="1.3" ry="3.2" fill="#24140c"/><circle cx="34" cy="33.6" r=".8" fill="#fff"/><ellipse cx="47" cy="35" rx="3.3" ry="3.7" fill="#9ccb5a"/><ellipse cx="47" cy="35" rx="1.3" ry="3.2" fill="#24140c"/><circle cx="48" cy="33.6" r=".8" fill="#fff"/></g><path d="M38.2 39h3.6L40 41Z" fill="#e8757f"/><path d="M40 41v1.4M40 42.4q-2 2.2-4 .6M40 42.4q2 2.2 4 .6" fill="none" stroke="#3a2417" stroke-width="1" stroke-linecap="round"/>${whiskers(40, 41)}</g>`;
  };
  const dog = (o) => {
    const fur = furDef(["#d9a26a", "#bd8048", "#955c2e"]);
    const ear = (s) => `<path d="M${40 + s * 13} 23C${40 + s * 21} 22 ${40 + s * 23} 33 ${40 + s * 20} 42C${40 + s * 18} 46 ${40 + s * 14} 44 ${40 + s * 13} 38Z" fill="#7a4a26"/>`;
    const head = '<path d="M25 34C25 24 31 19.5 40 19.5C49 19.5 55 24 55 34C55 45 49 50 40 50C31 50 25 45 25 34Z" fill="url(#pa-hmfur)"/><path d="M40 20C37 25 37 30 34.5 35C31 39 32 49.5 40 49.5C48 49.5 49 39 45.5 35C43 30 43 25 40 20Z" fill="#fdf3e1"/>';
    const nose = '<path d="M36.4 37.4C36.4 35.6 43.6 35.6 43.6 37.4C43.6 39.6 41.4 41 40 41C38.6 41 36.4 39.6 36.4 37.4Z" fill="#2b1a12"/><ellipse cx="38.8" cy="37.2" rx="1.1" ry=".6" fill="#fff" opacity=".7"/>';
    if (!o.active)
      return `${fur}${cushion(["#e6a7a0", "#c4716b", "#fbe6e3"])}<g class="hm-breath"><path d="M67 70C74 70 75 64 72 60" fill="none" stroke="#a96c38" stroke-width="5" stroke-linecap="round"/><path d="M20 74C20 58 34 50 48 50C62 50 71 59 70 71C69 78 58 79 45 79C33 79 21 79 20 74Z" fill="url(#pa-hmfur)"/><path d="M52 79C50 70 56 64 63 65C70 66 71 76 66 79Z" fill="#a96c38"/><ellipse cx="53" cy="78" rx="7" ry="3" fill="#fdf3e1"/><path d="M17 79.4h17" stroke="#fdf3e1" stroke-width="5.6" stroke-linecap="round"/><g transform="translate(-13 28)">${head}${ear(-1)}${ear(1)}<path d="M29 32q3 2.8 6 0M45 32q3 2.8 6 0" fill="none" stroke="#2b1a12" stroke-width="1.6" stroke-linecap="round"/>${nose}<path d="M40 41v2.4M40 43.4q-2.4 2.2-5 .4M40 43.4q2.4 2.2 5 .4" fill="none" stroke="#2b1a12" stroke-width="1.1" stroke-linecap="round"/></g></g>${sleepZ(56, 38, 1.1)}`;
    return `${fur}${cushion(["#e6a7a0", "#c4716b", "#fbe6e3"])}<g transform="translate(56 69)"><g class="hm-swing"><path d="M0 0C8 0 13-6 13-14" fill="none" stroke="#a96c38" stroke-width="5.4" stroke-linecap="round"/><path d="M13-12.6V-14" stroke="#fdf3e1" stroke-width="5.4" stroke-linecap="round"/></g></g><path d="M23 75C20 58 28 44 40 44C52 44 60 58 57 75C52 78.5 28 78.5 23 75Z" fill="url(#pa-hmfur)"/><path d="M32 49C30 60 33 69 40 69C47 69 50 60 48 49Z" fill="#fdf3e1"/><path d="M33 61V75M47 61V75" stroke="#955c2e" stroke-width="1" stroke-linecap="round" opacity=".55"/><ellipse cx="34" cy="76" rx="5.8" ry="3.2" fill="#fdf3e1"/><ellipse cx="46" cy="76" rx="5.8" ry="3.2" fill="#fdf3e1"/><path d="M28.5 49.5C34 54 46 54 51.5 49.5" fill="none" stroke="#3f97c4" stroke-width="3.2" stroke-linecap="round"/><circle cx="40" cy="55.2" r="2.6" fill="#f5c542" stroke="#c9971f" stroke-width=".6"/><g class="hm-look">${head}${ear(-1)}${ear(1)}<g class="hm-eye"><circle cx="32.5" cy="32" r="2.9" fill="#2b1a12"/><circle cx="33.5" cy="31" r="1" fill="#fff"/><circle cx="47.5" cy="32" r="2.9" fill="#2b1a12"/><circle cx="48.5" cy="31" r="1" fill="#fff"/></g><path d="M37.6 44.6C37.4 50.6 42.6 50.6 42.4 44.6Z" fill="#ef7d8a"/>${nose}<path d="M40 41v2.4M40 43.4q-2.4 2.4-5.4.4M40 43.4q2.4 2.4 5.4.4" fill="none" stroke="#2b1a12" stroke-width="1.1" stroke-linecap="round"/></g>`;
  };

  const SCENES = {
    cat,
    dog,
    hamster: (o) => (o.cage === "bars" ? barsCage(o) : terrarium(o)),
    russian_hamster: russian,
    roborovski: robo,
    gerbil,
    duprasi,
    mouse,
    spiny_mouse: spiny,
    rat,
    guinea_pig: guineaPen,
    degu: deguCage,
    chinchilla,
    rabbit: hutch,
    ferret,
    canary: (o) => smallCage("canary", o),
    budgie: (o) => smallCage("budgie", o),
    zebra_finch: (o) => smallCage("zebra", o),
    lovebird: (o) => smallCage("lovebird", o),
    cockatiel: (o) => bigCage("cockatiel", o),
    grey_parrot: (o) => bigCage("grey", o),
  };
  return (o) => SCENES[petOf(o.animal)](o);
})();
