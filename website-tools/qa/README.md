# Nettleserprøver for filmreisen

Kjør fra roten av det private repoet, etter at kandidatens `website/public/` er hydrert etter oppskriften i [website-tools/README.md](../README.md). En kjøring bruker kandidatens egne sider, mediefiler, funksjon for hendelser og integritetsmanifest, og skriver nye kvitteringer til en separat mappe.

## Oppsett

Bruk Node 24, Python 3.12 og FFmpeg med FFprobe og H.264-støtte. Den verifiserte kombinasjonen på Linux var Playwright 1.62.0, Chromium 156, WebKit 26.5 og FFmpeg 7.1.5. Playwright kan installere de to nettleserne og systembibliotekene med administratorrettigheter på en egen QA-maskin. For en eksisterende, kompatibel installasjon kan du angi `QA_CHROMIUM` og `QA_WEBKIT` med kjørbare stier.

```sh
python3 -m venv .venv-journey
. .venv-journey/bin/activate
python -m pip install -r website-tools/qa/requirements.txt
python -m playwright install --with-deps chromium webkit
```

Dagbokprøven bruker et eget, uendret utdrag av den historiske produksjonsversjonen. Blant annet inngår den opprinnelig publiserte artikkelen, datofeltene og mottakersiden. Kommandoene henter utdraget fra den SHA-låste Git-versjonen.

```sh
qa_archive=$(mktemp -d)
git archive d6d4cc594f8327439845ab19cf9e2db1f20d4906 \
  website/PUBLIC-SHA256.json website/public/dagbok website/public/en/dagbok \
  | tar -x -C "$qa_archive"
export JOURNEY_VERIFIED_BASELINE="$qa_archive/website"
```

## Avgrenset regresjon for fellesromstatus

Etter installasjon av Playwright kan denne prøven kjøres uten Vercel-tilgang eller hydrering av mediefiler:

```sh
python website-tools/qa/community-status-regression.py
# Med eksisterende Chromium på Linux:
QA_CHROMIUM=/usr/bin/chromium python website-tools/qa/community-status-regression.py
```

Prøven kjører kandidatens `workshop-community.js` i Chromium, med syntetiske HTTP-svar og alle eksterne forespørsler blokkert. Den kontrollerer norsk og engelsk: én tilgjengelig statusmelding ved 503, nytt mislykket forsøk og overgang til eksplisitt stengt tjeneste. Den tester ikke den separate kreative tjenesten og erstatter ikke full release-attestering.

## Kjøring

```sh
qa_receipts=$(mktemp -d)
python website-tools/qa/journey-acceptance.py --root website --out "$qa_receipts" --homepage
python website-tools/qa/certify-journey.py --root website --proofdir "$qa_receipts" --homepage
```

Alle fire målinger må gjelde samme manifest. Den siste kommandoen validerer filene med kandidatens egen `release-acceptance.mjs`. Legg til `--write` når de godkjente kvitteringene skal over i `website/release-evidence/` og `website/RELEASE-ACCEPTANCE.json`. Etter en endring i offentlige filer kreves nye målinger. Ingen av kommandoene publiserer til Vercel.

Hver motor testes på norsk og engelsk. Mobilprøven måler visningsflate, rotasjon, scrollposisjon og inngangen til filmen. En egen skrivebordskontekst tester rulling frem og tilbake med musehjul og at bildet blir stående ved stopp. De viste bildene sammenlignes med en uavhengig videodekoder, FFprobe-tidsstempler og bilder dekodet av FFmpeg. Nettverkskontrollene sjekker innlastede JS- og CSS-filer samt reelle byteområdeforespørsler. WebKit kan rapportere en forskjøvet videotid, som i så fall føres som estimert i kvitteringen.

Dagbokprøven kontrollerer norske og engelske artikkelfiler mot opprinnelig godkjente bytes med den dokumenterte rettingen av innsattnummer, og tester Bergen-filteret, datoene, forfatter- og tekstfiltrene, kildeankrene og mottakersiden. Kvitteringene dokumenterer mobilvisning på Linux. Fysisk iPhone, kunstnerisk vurdering av filmen og ekstern postlevering krever egne prøver.

Med `--homepage` lagres også kontroll og skjermbilder ved 320, 390 og 1440 piksler i kvitteringsmappen. Kontrollen måler portbladenes vannrette bevegelse ved datobytte, henter pikselprøver fra det dekodede verket i gullrammen og sjekker kildefilen mot manifestet. Den åpner diamantvalgene med mus, berøring i Chromium og tastatur. Alle JPEG-filer verifiseres ved SHA-256 under attestering. Behold mappen som del av utgivelsens QA-arkiv.
