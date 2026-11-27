# Innosocia 2.0 – arbejdspakke 1 (ikke frigivet)

Baseline: `main` commit `a4d5dd38b28eb928734fb9be858bc627610cf3e3`. Mandat: Fra viden til handling, 27. november 2026.

## Kortlægning og beslutninger

- Behold Astro 6, statisk output, Node ≥22.12, sitemap, eksisterende content collections, MIT-licens og manuel deployment. Ingen nye npm-afhængigheder, runtime, database eller AI. Oprindelig Nordicway-plan er afløst af selvhosting i repositoryets dokumentation. Ingen ændringer i DNS, mail, reverse proxy eller deploy-script.
- Den komplette filstruktur på baseline er læst via GitHub. Ingen `.github/workflows` i træet. Actions-listningsendpoint var ikke tilgængeligt; eksterne triggere og faktisk serverkonfiguration er ikke verificeret. Deploydokumentationen beskriver manuel udgivelse fra main. Scriptet bruger `rsync --delete`; det må ikke køres til produktion uden godkendelse.
- Ny navigation: `/`, `/vaerktoejer/`, `/fagbibliotek/`, `/om/`. Gamle URL'er og content collections bevares på deres eksisterende placering. Apps (Finance, Planta, Strength), essays, projekter, principper, kontakt, samarbejde, status, nu, build-log, arkitektur og downloads er tilgængelige under Om/arkiv. Status, build-log og downloads bevares af hensyn til eksisterende drift. De gamle apps præsenteres ikke som socialfaglige moduler. Tidligere forside, om-tekst og privatlivsside kan findes i baseline-commit; ingen gamle indholdsfiler slettes. Ingen omdirigering nødvendig ved uændret URL. Eksterne links er ikke fuldt verificeret. De gamle sidernes indhold skal gennemgås yderligere for historisk mærkning.
- Systemfont erstatter Google Fonts (fjern ekstern fontanmodning). Nyt roligt designsystem i workshop.css, uden at fjerne CSS nødvendig for gamle sider. Gammel social-preview beholdes midlertidigt; gennemgå før udgivelse. Fire hovedlinks, synlig tastaturfokus, skip-link, formularlabels, native kontroller, ingen nye animationer. Ikke en WCAG-certificering.
- Bibliotekets metadata er adskilt fra software i `src/data/books.mjs`. Fem værksider viser uverificeret udgivelsesstatus; ingen opdigtede PDF-links, versioner eller licenser. Når publicering er godkendt, angiv status `udgivet`, version, licens og download-URL. Ved behov tilføj kapitel-ID'er og faglige referencer i metadata. Ingen kildetekster er leveret i denne arbejdspakke.

## Modulkontrakt

1. Tilføj `src/modules/<id>/manifest.mjs` med id, title, description, task, version, status, enabled, modes, data, sources og href (`/vaerktoejer/<id>/`). ID skal være unikt og stabilt.
2. Tilføj en Astro-komponent i modulets mappe og registrér manifest+komponent i `src/modules/registry.ts`. Forside, katalog og statisk modulroute bruger samme filtrerede register. Kun enabled + beta/stable genererer offentlige værktøjsruter. Ændring af register kræver rebuild, ikke ændring af andre moduler. Deaktivér ved `enabled:false` (ingen route genereret; korrekt 404 på server skal verificeres). Planlagte moduler ligger i Om-sidens udviklingsplan, ikke i kataloget.
3. Hold ren domænelogik og browsercontroller adskilt. System Navigator har `public/modules/system-navigator/{model,controller}.mjs`. Fælles filtransport er `public/modules/core/files.mjs`. Brug versionsmærket data og validering ved import. Brug aldrig HTML-injektion med brugerinput. Ingen personoplysninger. Ingen automatisk persistens i denne pakke; manuel filimport/-eksport giver kontrol. Et senere fælles lagerlag kan etableres, når et modul har et reelt behov.
4. Tilføj tests under `tests/`. Brug modulmetadata til faglige kilder, version, status og databehandling. Faglige kildehenvisninger er inspiration, ikke dokumentation for valideret effekt. Vurder egen faglig metode, usikkerhed og begrænsninger før release.

## System Navigator 0.1.0

Arbejd: Mål, borgerperspektiv, barrierer, aktørens formelle mandat og faktiske indflydelse, position, grundlag, interesser og kontakt; alternativer med gevinst, risiko og forudsætning; handling, ansvar, frist og tærskel for eskalering. Gennemskuelig, deterministisk strukturel feedback; ingen point eller automatisk myndighedsafgørelse. Lær: aktøranalyse og frontlinjearbejde. Træn: fiktiv boligovergang med redigerbar case. Ikke en dynamisk simulation. Ingen særskilt grafisk netværkskort eller juridisk motor i denne version.

Faglig inspiration: Bryson (2004), doi:10.1080/14719030410001675722; Lipsky (2010), Street-Level Bureaucracy, Russell Sage Foundation. Den konkrete arbejdsmodel er en ny Innosocia-syntese, som kræver faglig gennemgang og brugertest. Ingen garanti for gyldig vurdering eller effekt. Værktøjet må ikke forsinke akut handling. Filer er ukrypterede; sidehukommelse forsvinder ved genindlæsning. Serverlogs og tredjepartslinks er særskilt fra arbejdsdata.

## Før commit og frigivelse

Kør i rigtig checkout (ingen produktionsdeployment):

```sh
npm ci
npm audit
node --test tests/*.test.mjs
npm run build
npm run preview
```

Kontrollér de fire hovedsider, alle fem værksider, System Navigator, gamle URL'er, robots.txt, sitemap og status.json. Kontrollér Astro-build, moduldeaktivering og import/eksport med malformed filer, fokus, zoom, kontrast, tastatur, skærmlæser og reflow ved 320/375/768/1280px. Tjek browserens netværkslog og gamle sidernes eksterne ressourcer. Serverens fallback til `/index.html` for ukendte ruter er dokumenteret: vurder 404-konfiguration før release. Kontrollér GitHub Actions og eventuelle eksterne deploytriggere på nyt tidspunkt. Godkend release og boglicenser særskilt. Opdater status efter godkendelse. Deploy ikke fra arbejdspakken.

Denne pakke er en lokal ændringspakke; ingen branch eller commit på GitHub. Fuldt Astro-build og audit kunne ikke udføres i det netværksisolerede miljø. Modulmodel og browserarbejdsflade kan testes uafhængigt af Astro.

## Testresultat fra arbejdspakken

- Node v22.16.0: 6/6 modeltests bestået; syntakskontrol af browsercontroller og fælles filtransport bestået.
- Chromium med den selvstændige HTML-arbejdsflade indlæst direkte som HTML: tilføj/fjern aktør, opdatering af indflydelsesoverblik, fiktiv case, refleksionsfeedback, ændringer efter feedback, JSON/Markdown-eksport, rydning, gyldig/ugyldig import bestået. Ingen observerede eksterne HTTP-anmodninger eller JavaScript-fejl i testforløbet. Ingen vandret overflow ved 320/375/768/1280 px i det testede indhold.
- Miljøet blokerede `file://`-navigation, så browserprøven brugte direkte HTML-indlæsning. Lokal filåbning på brugerens egen enhed er ikke verificeret. Astro-integration, komplet site, tastatur/skærmlæser-audit, faktiske live URL'er og npm audit/build er ikke godkendt/testet her.


## Revision: webbaseret fagbibliotek
Tidligere projektsider fjernes fra webbuild efter ejerens beslutning. Git-historik bevares. Fagafsnit udgives som Markdown via en content collection; se docs/fagbibliotek.md. Dette afløser tidligere beslutninger om arkiv og PDF-udgivelser.
