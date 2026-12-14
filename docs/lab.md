# Innosocia Lab

Den offentlige udgave i landing/public/lab fungerer uden konto, cookies, browserlager eller indsendelse. Svar holdes i fanens hukommelse. Ingen konkret sagsbehandling. Ved ny udgave skal alle seks moduler, tastatur, mobilvisning og udskrift kontrolleres.

## Lokal test med indsendelse

Brug Node 24 eller den af projektet krævede nyere Node 22 med indbygget SQLite. Kør fra projektroden med fiktive svar.

    node --test tests/lab.test.mjs
    node service/lab.mjs

Åbn http://127.0.0.1:8765/lab/ og kontrollér deltagertekst og kvittering. Se optællingen med node service/oversigt.mjs. Testdatabasen ligger i .innosocia-lab/pilot01.sqlite under brugerens hjemmemappe. Stop serveren før du fjerner testdatabasen. Oversigten tæller indsendelser, ikke personer. Fritekst forbliver i den private database. Før/efter-forskelle kan også skyldes nye oplysninger og gentagelse.

## Separat aktivering på serveren

Aftal ansvar, formål, adgang, hjemmel, information, sletning, logning og backup inden indsamling. Fritekst kan indeholde personoplysninger. Serveren opbevarer besvarelser ukrypteret i SQLite. Den rydder svar ældre end 30 dage ved opstart og derefter hver time. Kontrollér også driftsstop, sikkerhedskopier og beskyttelse af lagermediet. Afklar behov for adgangsbegrænsning, da offentlige links kan videresendes.

Kør service/lab.mjs med separat driftsbruger og samme version af landing/public/lab/lab.js som i frontend. Brug LAB_MODE=collect, LAB_ORIGIN=https://innosocia.dk, LAB_DB med en privat absolut sti uden for projekt, dist og webrod, og LAB_INFO med den godkendte deltagerinformation. Processen skal kun være tilgængelig fra den interne proxy på port 8765. LAB_HOST er som standard 127.0.0.1. I separat isoleret container kan den bindes til 0.0.0.0 uden offentlig port. Tilpas service/nginx.example, kontrollér proxy og kanonisk oprindelse, og test med fiktive svar. GET /api/lab/v1 giver deltagerinformation, POST modtager svar. Ingen offentlige læseruter.

Aktivér først derefter i en godkendt ændring med <meta name="lab-collection" content="enabled"> i Lab-sidens head. Kontrollér kvittering, gentagelse og afbrudt forbindelse i browseren. Fjern markøren og luk proxyens API ved tilbageførsel. En statisk deploy starter ikke serveren.
