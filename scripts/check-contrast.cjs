// CI gate for spec 0002: every required token pair must pass WCAG 2.2 AA.
// Reads the same data.json and pair list that the app's contrast.ts uses.
const fs = require('fs');
const path = require('path');
const { hex, score } = require('wcag-contrast');

const root = path.resolve(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'data.json'), 'utf8'));
const pairs = JSON.parse(
  fs.readFileSync(path.join(root, 'src/theme/contrastPairs.json'), 'utf8')
);

const cases = Object.keys(data.themes)
  .filter((mode) => data.themes[mode].colors)
  .map((mode) => ({ label: mode, colors: data.themes[mode].colors }));

const system = data.themes.system;
cases.push({
  label: 'system(light)',
  colors: data.themes[system.lightScheme].colors,
});
cases.push({
  label: 'system(dark)',
  colors: data.themes[system.darkScheme].colors,
});

let failures = 0;
for (const themeCase of cases) {
  for (const pair of pairs) {
    const ratio = hex(themeCase.colors[pair.foreground], themeCase.colors[pair.background]);
    if (ratio < pair.minRatio) {
      failures++;
      console.error(
        `FAIL ${themeCase.label} ${pair.foreground}/${pair.background}: ${ratio.toFixed(2)} < ${pair.minRatio} (${score(ratio)})`
      );
    }
  }
}

if (failures) {
  console.error(`Contrast gate failed with ${failures} failing pair(s).`);
  process.exit(1);
}

console.log(`Contrast gate passed: ${pairs.length} pairs x ${cases.length} theme cases.`);
