# Udgivelse af faglige afsnit

Fagbiblioteket er en Astro Content Collection, ikke en PDF-samling. Hvert afsnit er en Markdown-fil i `src/content/fagafsnit/`. Et værk kan udgives i vilkårlig rækkefølge; `order` bestemmer læserækkefølgen inden for værket. `chapter` grupperer afsnit på værkets indholdsfortegnelse. Brug samme kapitelnavn og fortløbende rækkefølge. Temaer kan genbruges på tværs af værkerne, og temaoversigterne dannes automatisk.

## Skabelon

Kopiér denne skabelon til en ny `.md`-fil. Erstat felterne og indsæt det godkendte manuskript. `updated` skal være en dato i anførselstegn. Brug en stabil `slug`, og behold den ved revisioner.

```markdown
---
title: "Afsnittets titel"
slug: "afsnittets-titel"
book: "hovedbogen"
chapter: "Kapitel 1 – Kapitelnavn"
order: 10
summary: "Kort faglig introduktion."
themes: [faglig-doemmekraft, organisatorisk-navigation]
status: kladde
# Udfyld alle nedenstående felter før udgivelse:
# version: "1.0.0"
# updated: "2026-11-27"
# author: "Forfatterens navn"
# license: "Valgt licens"
tools: [system-navigator]
related: []
---

## Første underafsnit

Indsæt den godkendte tekst her. Brug almindelig Markdown, faglige referencer og links.

## Referencer

Indsæt de faktiske referencer, som understøtter teksten.
```

Værk-id'er: `hovedbogen`, `vaerk-a`, `vaerk-b`, `vaerk-c`, `vaerk-d`.

Tema-id'er og visningsnavne vedligeholdes i `src/data/books.mjs`. Nye tema-id'er virker også uden registrering, men får et simpelt visningsnavn. `related` er en liste af `værk-id/afsnit-slug`. `tools` understøtter aktuelt System Navigator. Udgivne afsnit vises automatisk på deres egen URL, i værkets indholdsfortegnelse, på temasider og i et søgbart statisk JSON-indeks. Udgivne afsnit kræver forfatter, version, dato, licens og tekst. Dubletter i URL eller rækkefølge afvises. Kildekontrol er fortsat en redaktionel opgave.

## Publicering og revision

1. Arbejd på en lokal branch. Hold private manuskripter uden for dette offentlige Git-repository, også hvis de er markeret `kladde`. En kladde udelades fra webbuild, men GitHub-repositoryet er offentligt.
2. Udfyld metadata og skift til `status: udgivet`, når indhold og licens er godkendt.
3. Kør `npm audit`, `node --test tests/system-navigator.test.mjs` og `npm run build`. Kontrollér afsnittet i preview.
4. Commit og push, merge til main efter godkendelse, deploy efter den eksisterende driftsprocedure. Ingen automatisk produktionspublicering er aktiveret.
5. Ved revision ændres tekst, version og dato. Git bevarer historikken; sitet viser seneste udgave, ikke en offentlig historikvisning af gamle versioner.

Ingen PDF er påkrævet. Et eventuelt PDF-exportspor kan tilføjes senere, uden at ændre den primære webudgivelse.
