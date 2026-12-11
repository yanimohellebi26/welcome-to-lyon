import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const css = await readFile(new URL('../app/lyon.css', import.meta.url), 'utf8');
const tokens = (selector) =>
  Object.fromEntries(
    [
      ...css.match(selector)[1].matchAll(/--([\w-]+):\s*(#[\da-f]{3,6})\s*;/gi),
    ].map((m) => [m[1], m[2]]),
  );
const day = tokens(/:root\s*\{([^}]+)\}/);
const night = { ...day, ...tokens(/\.night-mode\s*\{([^}]+)\}/) };
function luminance(hex) {
  let v = hex.slice(1);
  if (v.length === 3) v = [...v].map((c) => c + c).join('');
  const rgb = [0, 2, 4]
    .map((i) => parseInt(v.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
}
for (const [theme, values] of [
  ['day', day],
  ['night', night],
]) {
  for (const [fg, bg] of [
    ['ink', 'paper'],
    ['ink', 'surface'],
    ['subtle', 'surface'],
    ['primary-foreground', 'action'],
    ['display-accent', 'paper'],
  ]) {
    const a = luminance(values[fg]),
      b = luminance(values[bg]);
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    console.log(`${theme} ${fg}/${bg}: ${ratio.toFixed(2)}:1`);
    assert.ok(
      ratio >= 4.5,
      `${theme}: insufficient text contrast for ${fg}/${bg}`,
    );
  }
}
