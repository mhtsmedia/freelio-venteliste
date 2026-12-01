// Bygger nettsiden fra src/ til dist/.
// Setter inn tall fra innstillinger.json og Supabase-nøkler fra miljøvariabler.
// Ingen avhengigheter. Kjør: node build.mjs
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, readdirSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';

const ROT = new URL('.', import.meta.url).pathname;
const SRC = join(ROT, 'src');
const DIST = join(ROT, 'dist');

// Leser .env lokalt hvis den finnes. På GitHub kommer verdiene fra Secrets.
const envFil = join(ROT, '.env');
if (existsSync(envFil)) {
  for (const linje of readFileSync(envFil, 'utf8').split('\n')) {
    const m = linje.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}

const url = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
const nokkel = process.env.SUPABASE_PUBLISHABLE_KEY || '';
if (!/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)) {
  console.error('Mangler eller feil SUPABASE_URL. Den skal se slik ut: https://xxxx.supabase.co');
  process.exit(1);
}
if (!/^[A-Za-z0-9._-]+$/.test(nokkel)) {
  console.error('Mangler eller feil SUPABASE_PUBLISHABLE_KEY.');
  process.exit(1);
}
if (/service_role|^sb_secret_/.test(nokkel) || nokkel.includes('"role":"service_role"')) {
  console.error('Dette ser ut som den hemmelige nøkkelen. Bruk publishable-nøkkelen.');
  process.exit(1);
}

const inn = JSON.parse(readFileSync(join(ROT, 'innstillinger.json'), 'utf8'));
const kr = (n) => new Intl.NumberFormat('nb-NO').format(n).replace(/\s/g, ' ') + ' kr';
const gebyrKr = Math.round((inn.eksempelPris * inn.gebyrProsent) / 100);

const verdier = {
  SUPABASE_URL: url,
  SUPABASE_KEY: nokkel,
  NETTADRESSE: inn.nettadresse.replace(/\/?$/, '/'),
  KONTAKT_EPOST: inn.kontaktEpost,
  GEBYR: String(inn.gebyrProsent),
  TILBUD_PLASSER: String(inn.tilbud.plasser),
  TILBUD_GEBYR: String(inn.tilbud.gebyrProsent),
  TILBUD_VARIGHET: inn.tilbud.varighet,
  EKSEMPEL_PRIS: kr(inn.eksempelPris),
  EKSEMPEL_GEBYR: '−' + kr(gebyrKr),
  EKSEMPEL_UTBETALT: kr(inn.eksempelPris - gebyrKr),
  AAR: String(new Date().getFullYear()),
};

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });
cpSync(SRC, DIST, { recursive: true });

for (const fil of readdirSync(DIST)) {
  if (extname(fil) !== '.html') continue;
  const sti = join(DIST, fil);
  let html = readFileSync(sti, 'utf8').replace(/\{\{([A-Z_]+)\}\}/g, (hele, navn) => {
    if (!(navn in verdier)) throw new Error(`Ukjent felt ${hele} i ${fil}`);
    return verdier[navn];
  });
  writeFileSync(sti, html);
}

console.log(`Bygget til dist/ (${url}).`);
