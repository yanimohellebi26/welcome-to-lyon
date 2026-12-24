import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const css = await readFile(new URL('../app/lyon.css', import.meta.url), 'utf8');
const pairs = [
  ...css.matchAll(/--([\w-]+): light-dark\((#[\da-f]{6}), (#[\da-f]{6})\)/g),
];
function luminance(hex) {
  const rgb = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
}
for (const [theme, column] of [
  ['light', 2],
  ['dark', 3],
]) {
  const color = Object.fromEntries(pairs.map((m) => [m[1], m[column]]));
  for (const [fg, bg, least] of [
    ['ink', 'paper', 7],
    ['ink', 'surface', 7],
    ['subtle', 'paper', 4.5],
    ['subtle', 'surface', 4.5],
    ['action', 'paper', 4.5],
    ['action', 'surface', 4.5],
    ['on-action', 'action', 4.5],
    ['on-action', 'action-hover', 4.5],
    ['on-mark', 'mark', 4.5],
    ['good', 'paper', 4.5],
    ['good', 'surface', 4.5],
    ['bad', 'paper', 4.5],
    ['field', 'paper', 3],
  ]) {
    const [a, b] = [luminance(color[fg]), luminance(color[bg])];
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    console.log(`${theme} ${fg}/${bg}: ${ratio.toFixed(2)}:1`);
    assert.ok(ratio >= least, `${theme}: ${fg} on ${bg} needs ${least}:1`);
  }
}
