// Renders the cards with mock PetKit data and saves the README screenshots, plus one looping GIF per
// animation (mini card zoom, feed popup, level changes) — the GIFs need ffmpeg on PATH.
// A capture whose pixels did not change keeps its file untouched (see pixels.mjs).
// Usage: npm run build && npm run screenshots
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { devices, entities, states } from "./mock-states.mjs";
import { replaceIfChanged } from "./pixels.mjs";
import { gifs, shots } from "./screenshot-scenes.mjs";
import { mine } from "./shard.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const cardJs = readFileSync(`${root}dist/pet-card.js`, "utf8");

const THEMES = {
  light: {
    "--primary-background-color": "#e8eaed",
    "--secondary-background-color": "#ececec",
    "--card-background-color": "#ffffff",
    "--primary-text-color": "#212121",
    "--secondary-text-color": "#727272",
    "--divider-color": "rgba(0,0,0,.12)",
  },
  dark: {
    "--primary-background-color": "#111111",
    "--secondary-background-color": "#282828",
    "--card-background-color": "#1c1c1c",
    "--primary-text-color": "#e1e1e1",
    "--secondary-text-color": "#9b9b9b",
    "--divider-color": "rgba(225,225,225,.12)",
  },
};

// Minimal stand-in for Home Assistant's <ha-card>.
const HA_CARD = `customElements.define("ha-card", class extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" }).innerHTML =
      "<style>:host{display:block;background:var(--card-background-color);border-radius:12px;" +
      "border:1px solid var(--divider-color);color:var(--primary-text-color);overflow:hidden}</style><slot></slot>";
  }
});`;

const page_html = (theme, width) => `<!doctype html><html><head><meta charset="utf-8">
<style>
  :root { ${Object.entries(THEMES[theme]).map(([k, v]) => `${k}:${v};`).join("")} }
  body { margin: 0; padding: 16px; background: var(--primary-background-color); color: var(--primary-text-color);
         font-family: Roboto, "Segoe UI", Helvetica, Arial, sans-serif; width: ${width}px; }
</style></head><body><div id="root"></div></body></html>`;

// Fresh page with the card mounted; window.__card points to it for the GIF scenarios.
const openCard = async (browser, s) => {
  const page = await browser.newPage({ deviceScaleFactor: 2, viewport: { width: 1000, height: 2400 } });
  page.on("pageerror", (err) => console.error(`${s.file}: ${err.message}`));
  if (s.now) await page.clock.setFixedTime(s.now);
  await page.setContent(page_html(s.theme, s.width));
  await page.addScriptTag({ content: HA_CARD });
  await page.addScriptTag({ content: cardJs });
  await page.evaluate(
    ({ type, config, states, entities, devices, overrides, clicks, dark }) => {
      const el = document.createElement(type);
      el.setConfig({ type: `custom:${type}`, ...config });
      const next = { ...states };
      for (const [id, o] of Object.entries(overrides || {})) next[id] = { ...next[id], ...o, attributes: { ...next[id].attributes, ...o.attributes } };
      el.hass = { states: next, entities, devices, language: "en", locale: { language: "en" }, themes: { darkMode: dark }, callService: () => {} };
      document.getElementById("root").appendChild(el);
      window.__card = el;
      // Mouse clicks (detail 1) on the card: an open popup or the zoomed-in view, without a keyboard focus ring.
      for (const sel of clicks || [])
        el.shadowRoot.querySelector(sel)?.dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true, detail: 1 }));
    },
    { type: s.type, config: s.config, states, entities, devices, ...s.registry, overrides: s.states ?? null, clicks: s.clicks ?? [], dark: s.theme === "dark" }
  );
  return page;
};

// A mouse click (detail 1, as a user's) on a shadow DOM element of the card.
const clickSel = (sel) =>
  window.__card.shadowRoot.querySelector(sel)?.dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true, detail: 1 }));

// The animated elements drawn with their computed style, their animation off. Chromium draws an animated element in a
// layer of its own, whose edges vary by a few pixels with the load of the machine: enough for another GIF palette.
const holdStill = async () => {
  const styles = new Map(); // element → its animated properties
  for (const a of window.__born.keys()) {
    const { target, pseudoElement } = a.effect;
    if (!target || pseudoElement) continue;
    if (!styles.has(target)) styles.set(target, new Set());
    for (const { offset, computedOffset, easing, composite, ...props } of a.effect.getKeyframes())
      for (const name of Object.keys(props)) styles.get(target).add(name);
  }
  // Every value is read before any is set: an element may inherit from another.
  const held = [...styles].map(([el, names]) => {
    const now = getComputedStyle(el);
    return { el, style: el.getAttribute("style"), values: [...names].map((name) => [name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`), now[name]]) };
  });
  for (const { el, values } of held) {
    for (const [name, value] of values) el.style.setProperty(name, value, "important");
    el.style.setProperty("animation-name", "none", "important");
  }
  window.__held = held;
  await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
};

// Their animations back, new ones: started at the beginning of the GIF, as the ones they replace.
const letGo = () => {
  for (const { el, style } of window.__held) style === null ? el.removeAttribute("style") : el.setAttribute("style", style);
  window.__born.clear();
};

const recordGif = async (browser, g, fps = 15) => {
  const page = await openCard(browser, g);
  await page.waitForTimeout(400);
  // Size the frame on the tallest state (list open, card zoomed in), then come back to the initial state.
  for (const sel of g.measure ?? []) await page.evaluate(clickSel, sel);
  await page.waitForTimeout(400);
  const box = await page.locator("#root").boundingBox();
  const clip = { x: 0, y: 0, width: g.width + 32, height: Math.ceil(box.height) + 32 };
  for (const sel of g.measure ?? []) await page.evaluate(clickSel, sel);
  await page.waitForTimeout(400);

  const dir = mkdtempSync(join(tmpdir(), "pc-frames-"));
  await page.evaluate(() => {
    window.__born = new Map(); // animation → time of the event that started it
    window.__eventAt = 0;
  });
  const events = [...g.events];
  // Without an event, only animations that loop; an event also starts transitions, which must run on.
  const loops = !events.length;
  const frames = Math.round(fps * g.seconds);
  for (let i = 0; i < frames; i++) {
    const t = (i * 1000) / fps;
    while (events.length && events[0].at * 1000 <= t) {
      const e = events.shift();
      await page.evaluate(
        ({ sel, overrides, t }) => {
          window.__eventAt = t;
          const el = window.__card;
          if (sel) el.shadowRoot.querySelector(sel)?.dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true, detail: 1 }));
          if (overrides) {
            const next = { ...el.hass.states };
            for (const [id, o] of Object.entries(overrides))
              next[id] = { ...next[id], ...o, attributes: { ...next[id].attributes, ...o.attributes } };
            el.hass = { ...el.hass, states: next };
          }
        },
        { sel: e.click ?? null, overrides: e.states ?? null, t }
      );
    }
    await page.evaluate((t) => {
      // The card's transitions live in its shadow roots, which document.getAnimations() does not list: without
      // them they ran in real time and each render of a GIF caught them at a different point. Every shadow root,
      // nested ones included; a root's getAnimations() also lists those of ::before / ::after pseudo-elements.
      const found = new Set();
      const walk = (root) => {
        for (const a of root.getAnimations()) found.add(a);
        for (const el of root.querySelectorAll("*")) if (el.shadowRoot) walk(el.shadowRoot);
      };
      walk(document);
      for (const a of found) {
        if (!window.__born.has(a)) window.__born.set(a, window.__eventAt);
        a.pause();
        a.currentTime = Math.max(0, t - window.__born.get(a));
      }
    }, t);
    if (loops) await page.evaluate(holdStill);
    await page.screenshot({ path: join(dir, `f${String(i).padStart(3, "0")}.png`), clip });
    if (loops) await page.evaluate(letGo);
  }
  await page.close();
  const out = `${root}screenshots/${g.file}.gif`;
  const fresh = join(dir, "out.gif");
  // Deterministic GIF: one palette computed from all the frames and an ordered (Bayer) dither, no random dithering.
  execFileSync("ffmpeg", [
    "-y", "-loglevel", "error", "-framerate", String(fps), "-i", join(dir, "f%03d.png"),
    "-vf", `scale=${clip.width}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=bayer:bayer_scale=4`,
    "-loop", "0", fresh,
  ]);
  const written = replaceIfChanged(fresh, out);
  rmSync(dir, { recursive: true });
  console.log(`screenshots/${g.file}.gif${written ? "" : " (unchanged)"}`);
};

// CHROMIUM_PATH: a browser of your own (no Playwright download); it runs without its sandbox (containers).
// --disable-partial-raster: a repaint redraws whole tiles. With partial raster, only the changed area of a tile is
// redrawn over its previous content, so anti-aliased edges depended on the frames drawn before (CI timing).
const browser = await chromium.launch({
  ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}),
  args: [...(process.env.CHROMIUM_PATH ? ["--no-sandbox"] : []), "--disable-partial-raster"],
});
const shotDir = mkdtempSync(join(tmpdir(), "pc-shots-"));
for (const s of shots.filter(mine)) {
  // A fresh page for each capture: the card script declares its classes and custom elements once per page.
  const page = await openCard(browser, s);
  await page.waitForTimeout(800);
  const box = await page.locator("#root").boundingBox();
  const fresh = join(shotDir, `${s.file}.png`);
  await page.screenshot({
    path: fresh,
    clip: { x: 0, y: 0, width: s.width + 32, height: Math.ceil(box.height) + 32 },
    animations: "disabled",
  });
  const written = replaceIfChanged(fresh, `${root}screenshots/${s.file}.png`);
  console.log(`screenshots/${s.file}.png${written ? "" : " (unchanged)"}`);
  await page.close();
}
rmSync(shotDir, { recursive: true });
for (const g of gifs.filter(mine)) await recordGif(browser, g);
await browser.close();
