// Lager src/og.png (1200x630) fra tools/og.html. Kjør på nytt hvis tilbudet endres:
//   node tools/lag-og-bilde.cjs
// Krever Playwright med Chromium.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async () => {
  const rot = path.join(__dirname, '..');
  const inn = JSON.parse(fs.readFileSync(path.join(rot, 'innstillinger.json'), 'utf8'));
  const logo = fs.readFileSync(path.join(__dirname, 'wordmark.svg'), 'utf8');
  const tilbud = `De første ${inn.tilbud.plasser} får ${inn.tilbud.gebyrProsent} % gebyr`;
  const html = fs.readFileSync(path.join(__dirname, 'og.html'), 'utf8')
    .replace('%%LOGO%%', logo).replace('%%TILBUD%%', tilbud);
  const tmp = path.join(__dirname, '.og-tmp.html');
  fs.writeFileSync(tmp, html);
  const nett = await chromium.launch();
  const side = await nett.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await side.goto('file://' + tmp);
  await side.evaluate(() => document.fonts.ready);
  await side.screenshot({ path: path.join(rot, 'src', 'og.png') });
  await nett.close();
  fs.unlinkSync(tmp);
  console.log('Laget src/og.png');
})();
