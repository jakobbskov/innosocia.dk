# Midlertidig offentlig landingsside

Den eksisterende platformskode i src/ og public/ er bevaret. Astro bygger midlertidigt kun landing/src og landing/public. Der udgives ingen gamle værktøjer, fagbiblioteksruter eller statusdata.

Validér med npm ci, npm audit --audit-level=low, npm run build og python3 scripts/check-landing.py. Brug den eksisterende Node-version fra .nvmrc. Efter validering fast-forward main og push. Kør bash scripts/deploy-landing.sh fra den rene main. Scriptet tager en lokal kopi af den eksisterende live-webrod, viser rsync dry-run og kræver JA før deployment. Det anvender den eksisterende Pi, SSH-bruger og webrod. Ingen ændringer i DNS, mail, reverse proxy eller serverkonfiguration.

Den gamle scripts/deploy.sh bevares, men kan ikke bruges til landing-buildet, da den kræver gamle ruter. Ukendte URL'er kan vise landingssiden med HTTP 200 pga. den eksisterende nginx-fallback; ingen proxyændring er foretaget.

Ved rollback: brug den kendte gode Git-revision og den oprindelige deployment-procedure, eller gendan den lokale webrodskopi med rsync efter at have verificeret dens indhold. Ingen automatisk rollback foretages.

HTML-forlægget er browserafprøvet. Denne Astro-integration skal bygges og kontrolleres lokalt inden merge og deployment.
