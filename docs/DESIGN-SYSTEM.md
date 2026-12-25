# Design system

The reader has just arrived, often on a phone, and wants one answer: what do I do next? Pages are lists to act on, in the order they matter, with real photographs of Lyon.

- **Type**: one family, Schibsted Grotesk, 17 px body.
- **Colour**: white or navy ground, blue for anything that can be pressed. Yellow marks a deadline, green a free entry, red a missed deadline. A word always carries the meaning as well.
- **Themes**: each token in `app/lyon.css` holds its light and dark value with `light-dark()`. The theme follows the system; the choice in the header is kept for a year in the `lyon-appearance` cookie, applied by a short script in `app/layout.tsx` before the first paint. The server ignores it, so cached pages suit every reader.
- **Contrast**: `scripts/check-design-contrast.mjs` reads the real values and fails under 4.5:1 for text and 3:1 for field borders. CI runs it.
- **Controls**: native inputs, 44 px targets, visible focus, no motion beyond colour changes.
- **Images**: photographs under free licences only, credited in the footer ([credits](ASSET-CREDITS.md)). No generated image.
