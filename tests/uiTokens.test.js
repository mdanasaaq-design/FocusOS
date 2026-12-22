import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../src/index.css", import.meta.url), "utf8");
const tailwind = readFileSync(new URL("../tailwind.config.js", import.meta.url), "utf8");

function blockFor(selector) {
  const start = css.indexOf(selector);
  assert.notEqual(start, -1, `Missing CSS block: ${selector}`);
  const open = css.indexOf("{", start);
  let depth = 0;
  for (let index = open; index < css.length; index += 1) {
    if (css[index] === "{") depth += 1;
    if (css[index] === "}") {
      depth -= 1;
      if (depth === 0) return css.slice(open + 1, index);
    }
  }
  throw new Error(`Unclosed CSS block: ${selector}`);
}

function readRgb(block, token) {
  const match = block.match(new RegExp(`--focusos-${token}:\\s*(\\d+)\\s+(\\d+)\\s+(\\d+)`));
  assert.ok(match, `Missing RGB token: ${token}`);
  return match.slice(1).map(Number);
}

function luminance(rgb) {
  const [red, green, blue] = rgb.map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrastRatio(first, second) {
  const values = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

const defaultTokens = blockFor(":root");
const highContrastTokens = blockFor("html.high-contrast {");
const defaultBackgrounds = ["ink-950", "ink-900", "ink-800", "ink-700"].map((token) => readRgb(defaultTokens, token));
const highContrastBackgrounds = ["ink-950", "ink-900", "ink-800", "ink-700"].map((token) => readRgb(highContrastTokens, token));
const textTokens = ["parchment-100", "parchment-200", "parchment-300", "brass-400", "brass-500", "teal-400", "clay-400"];

for (const token of textTokens) {
  const foreground = readRgb(defaultTokens, token);
  for (const background of defaultBackgrounds) {
    assert.ok(contrastRatio(foreground, background) >= 4.5, `Default ${token} fails 4.5:1 contrast on a semantic surface.`);
  }
}

for (const token of textTokens) {
  const foreground = readRgb(highContrastTokens, token);
  for (const background of highContrastBackgrounds) {
    assert.ok(contrastRatio(foreground, background) >= 4.5, `High-contrast ${token} fails 4.5:1 contrast on a semantic surface.`);
  }
}

for (const contract of [
  'html[data-density="compact"]',
  'html[data-density="spacious"]',
  'html[data-ui-scale="large"]',
  'html[data-ui-scale="extra-large"]',
  "html.high-contrast :focus-visible",
  "html.reduced-motion",
  "@media (prefers-reduced-motion: reduce)",
  "@media (forced-colors: active)",
]) {
  assert.ok(css.includes(contract), `Missing presentation contract: ${contract}`);
}

assert.ok(tailwind.includes("--focusos-${token}"), "Tailwind semantic colours must resolve through CSS tokens.");
process.stdout.write("UI design-token contracts passed (default/high-contrast AA contrast, density, scaling, focus and motion).\n");
