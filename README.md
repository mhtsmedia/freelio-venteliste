# Freelio venteliste

Landingsside med venteliste for Freelio. Egen nettside, adskilt fra appen.

- Ren HTML og CSS, ingen rammeverk og ingen biblioteker. Forsiden er ca. 31 kB komprimert, inkludert fonten.
- Skjemaet sender rett til Supabase REST med publishable-nøkkelen. Nøklene ligger ikke i koden. De settes inn ved bygging fra miljøvariabler.
- Ventelisten ligger i et eget schema, `venteliste`, i Supabase-prosjektet. Den er adskilt fra appens tabeller i `public`.

## Filer

| Fil | Hva |
| --- | --- |
| `src/index.html` | Landingssiden |
| `src/personvern.html` | Personvern for ventelisten |
| `src/og.png` | Bildet som vises når lenken deles |
| `innstillinger.json` | Tilbudet (plasser, gebyr, varighet), vanlig gebyr, eksempelpris, kontakt-e-post og nettadresse |
| `build.mjs` | Bygger `src/` til `dist/` og setter inn tall og nøkler |
| `supabase/migrations/20261201120000_venteliste.sql` | Tabell og tilgangsregler |
| `tools/lag-og-bilde.cjs` | Lager `src/og.png` på nytt |

## Endre tilbudet

Endre `innstillinger.json`, for eksempel `"plasser": 200`. Alle tekster på siden, i personvernet og i metatags oppdateres ved neste bygging. Kjør `node tools/lag-og-bilde.cjs` hvis delingsbildet også skal oppdateres.

## Sett opp Supabase (én gang)

1. Supabase, **SQL Editor**, **New query**. Lim inn hele `supabase/migrations/20261201120000_venteliste.sql` og trykk **Run**.
2. **Project Settings**, **Data API**, **Exposed schemas**: legg til `venteliste` og trykk **Save**.
3. Påmeldingene ser du i **Table Editor**. Velg schema `venteliste` øverst til venstre.

Anonyme besøkende kan bare legge til rader. De kan ikke lese, endre eller slette.

## Publiser på GitHub Pages

1. Repoet: **Settings**, **Secrets and variables**, **Actions**, **New repository secret**:
   - `SUPABASE_URL`: f.eks. `https://xxxx.supabase.co`
   - `SUPABASE_PUBLISHABLE_KEY`: publishable-nøkkelen (aldri secret / service_role)
2. **Settings**, **Pages**, **Source**: velg **GitHub Actions**.
3. Push til `main`. Siden bygges og publiseres automatisk.

## Kjør lokalt

```bash
cp .env.example .env
```

Fyll inn verdiene i `.env`, så:

```bash
node build.mjs
```

```bash
python3 -m http.server 8000 --directory dist
```

Åpne http://localhost:8000.

## Se påmeldinger med SQL

```sql
select email, role, area, source, created_at
from venteliste.waitlist
order by created_at;
```

De første 100 er de 100 øverste radene.
