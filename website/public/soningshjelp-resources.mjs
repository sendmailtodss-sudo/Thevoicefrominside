// Public information and contact routes reviewed on 2026-12-02.
// These links do not send the local draft or establish an agreement with a provider.
const resources = {
  prison: {
    url: 'https://www.kriminalomsorgen.no/finn-fengsel',
    nb: ['Kriminalomsorgen – finn fengsel', 'Finn kontaktveien til det aktuelle fengselet før du ber om et møte.'],
    en: ['Norwegian Correctional Service – find a prison', 'Find the contact route for the relevant prison before requesting a meeting.'],
  },
  'child-support': {
    url: 'https://www.nav.no/barnebidrag',
    enUrl: 'https://www.nav.no/barnebidrag/en',
    nb: ['NAV – barnebidrag', 'Se hvordan NAV behandler fastsetting og endring av barnebidrag, og hvilke opplysninger en søknad trenger.'],
    en: ['NAV – child support', 'See how NAV handles setting or changing child support and what information an application needs.'],
  },
  'child-arrears-nav': {
    url: 'https://www.nav.no/barnebidrag#slette-bidragsgjeld',
    nb: ['NAV – søke om sletting av bidragsgjeld', 'Les vilkårene og søknadsveien for allerede opparbeidet bidragsgjeld.'],
    en: ['NAV – applying to write off child support arrears', 'Read the criteria and application route for arrears that have already built up.'],
  },
  'child-arrears-payment': {
    url: 'https://www.skatteetaten.no/person/betaling-og-innkreving/tema/barnebidrag-og-andre-underholdsbidrag/betalingsavtale/',
    nb: ['Skatteetaten – betalingsavtale for bidragsgjeld', 'Bruk innkrevingsveiledningen hvis du trenger å be om en betalingsavtale for utestående bidrag.'],
    en: ['Norwegian Tax Administration – payment plans for child support arrears', 'Use the collection guidance if you need to request a payment plan for outstanding support.'],
  },
  'child-support-private': {
    url: 'https://www.nav.no/barnebidrag#lage-privat-avtale',
    enUrl: 'https://www.nav.no/barnebidrag/en#how-private-agreement',
    nb: ['NAV – veiledning og mal for privat avtale', 'Send forslaget til den andre parten i avtalen. NAV har en mal dere kan bruke. Sjekk egne vilkår for eventuell offentlig innkreving eller opparbeidet gjeld.'],
    en: ['NAV – guidance and template for private agreements', 'Send your proposal to the other party to the agreement. NAV provides a template you can use. Check any existing public collection or arrears separately.'],
  },
  'debt-counselling': {
    url: 'https://www.nav.no/okonomi-gjeld',
    enUrl: 'https://www.nav.no/okonomi-gjeld/en',
    nb: ['NAV – økonomi- og gjeldsrådgivning', 'Se hvordan du får rådgivning og hvilke opplysninger det er nyttig å samle.'],
    en: ['NAV – financial advice and debt counselling', 'See how to get advice and what information to gather.'],
  },
  'debt-settlement': {
    url: 'https://www.politiet.no/tjenester/namsmann-og-forliksrad/gjeldsordning/soke-gjeldsordning',
    nb: ['Politiet – søke namsmannen om gjeldsordning', 'Følg namsmannens veiledning for søknad om gjeldsordning. Bruk rådgivning eller kontakt riktig kreditor hvis spørsmålet gjelder utsettelse av en bestemt betaling.'],
    en: ['Norwegian Police – apply for a debt settlement', 'Follow the enforcement officer’s guidance for a debt settlement application. For deferring a particular payment, seek advice or contact the relevant creditor.'],
  },
  'digital-access': {
    url: 'https://www.kriminalomsorgen.no/parorende?tab=p%C3%A5r%C3%B8rende-til-innsatte-og-straffed%C3%B8mte-internett%2C-e-post-og-sosiale-medier',
    nb: ['Kriminalomsorgen – digitale gjøremål under soning', 'Les om KOMPASS og spør det aktuelle fengselet hvordan det kan tilrettelegge for den konkrete oppgaven.'],
    en: ['Norwegian Correctional Service – digital tasks in prison', 'Read about KOMPASS and ask the relevant prison what support it can offer for the task you need to do.'],
  },
  eid: {
    url: 'https://samarbeid.digdir.no/minid/korleis-skaffe-minid/3641',
    nb: ['Digdir – hvordan få MinID', 'Se hvordan MinID kan opprettes. Sjekk med den aktuelle tjenesten hvilken elektronisk ID den godtar.'],
    en: ['Norwegian Digitalisation Agency – how to get MinID', 'See how to set up MinID. Check which electronic ID the individual service accepts.'],
  },
  'nav-authorisation': {
    url: 'https://www.nav.no/fullmakt',
    enUrl: 'https://www.nav.no/fullmakt/en',
    nb: ['NAV – gi fullmakt', 'Avgrens hva den andre personen kan gjøre for deg, og bruk fullmakten som gjelder den tjenesten du trenger. Hold passord og innloggingskoder for deg selv.'],
    en: ['NAV – power of attorney', 'Specify what the other person can do for you. Follow the procedure for the service you need and keep your passwords and login codes private.'],
  },
  visitor: {
    url: 'https://www.rodekors.no/tilbudene/visitortjenesten/',
    nb: ['Røde Kors – visitortjenesten', 'Les hvordan tilbudet fungerer og spør det aktuelle fengselet om kontaktveien.'],
    en: ['Norwegian Red Cross – prison visitors', 'Read how the service works and ask the relevant prison how to contact it.'],
  },
  network: {
    url: 'https://www.rodekors.no/tilbudene/nettverk-etter-soning/',
    nb: ['Røde Kors – Nettverk etter soning', 'Finn ut hva nettverket tilbyr og undersøk hvilke tilbud som finnes der du skal bo.'],
    en: ['Norwegian Red Cross – post-release support network', 'See what the network offers and check what is available where you plan to live.'],
  },
  wayback: {
    url: 'https://www.wayback.no/kontakt/',
    nb: ['WayBack – kontakt og lokallag', 'Finn riktig lokallag og spør om tilbud og hvordan du kan ta kontakt før eller etter løslatelse.'],
    en: ['WayBack – contact and local groups', 'Find the relevant local group and ask what support is available before or after release.'],
  },
  lar: {
    url: 'https://www.helsenorge.no/rus-og-avhengighet/legemiddelassistert-behandling-lar/',
    nb: ['Helsenorge – legemiddelassistert rehabilitering (LAR)', 'Les om LAR og ta opp eventuell henvisning eller videre behandling med helsetjenesten.'],
    en: ['Helsenorge – opioid substitution treatment (LAR)', 'Read about LAR and discuss any referral or continued treatment with your healthcare service.'],
  },
  dps: {
    url: 'https://www.helsenorge.no/psykisk-helse/psykisk-helsehjelp-for-voksne/',
    enUrl: 'https://www.helsenorge.no/en/psykisk-helse/mental-healthcare-for-adults-in-norway/',
    nb: ['Helsenorge – psykisk helsehjelp for voksne', 'Les om lokale tilbud og henvisning til distriktspsykiatrisk senter (DPS) eller annen spesialist.'],
    en: ['Helsenorge – mental healthcare for adults', 'Read about local services and referrals to a district psychiatric centre (DPS) or another specialist.'],
  },
  'prison-healthcare': {
    url: 'https://www.kriminalomsorgen.no/straff-i-fengsel',
    nb: ['Kriminalomsorgen – helsetjenester i fengsel', 'Velg «Helsetjenester» for å se hvem som har ansvar, og hvordan kontakt og oppfølging foregår mens du soner.'],
    en: ['Norwegian Correctional Service – healthcare in prison', 'Open the “Helsetjenester” section for information about who is responsible and how to arrange care while in prison.'],
  },
  'prison-complaint': {
    url: 'https://www.kriminalomsorgen.no/straff-i-fengsel',
    nb: ['Kriminalomsorgen – klage under soning', 'Velg «Klageadgang under straffegjennomføring». Se vedtaket og veiledningen for mottaker, frist og innsending i din sak.'],
    en: ['Norwegian Correctional Service – complaints during a sentence', 'Open “Klageadgang under straffegjennomføring”. Check the decision and official guidance for the recipient, deadline and submission route in your case.'],
  },
  sivilombudet: {
    url: 'https://www.sivilombudet.no/klage/',
    enUrl: 'https://www.sivilombudet.no/en/file-a-complaint/',
    nb: ['Sivilombudet – klageveiledning', 'Les når og hvordan du kan klage til ombudet, inkludert hva du må gjøre i ordinære klagekanaler først.'],
    en: ['Parliamentary Ombud – filing a complaint', 'Check when and how to complain, including which regular complaint routes you need to use first.'],
  },
  tilsynsradet: {
    url: 'https://www.sivilrett.no/tilsynsradet-for-kriminalomsorgen',
    nb: ['Tilsynsrådet for kriminalomsorgen', 'Se rådets tilsynsoppgaver og gjeldende kontaktvei via sekretariatet eller ledelsen. Bruk klageveien for vedtaket hvis du vil klage på det.'],
    en: ['Supervisory Council for the Correctional Service', 'See what the council oversees and how to contact its secretariat or leadership. Follow the appeal route in your decision if you want to challenge it.'],
  },
  'free-legal-aid': {
    url: 'https://www.sivilrett.no/fri-rettshjelp/hvordan-soker-jeg-fri-rettshjelp',
    nb: ['Sivilrettsforvaltningen – søke fri rettshjelp', 'Bruk veiledningen for digital søknad eller papirskjema og se hvordan du avklarer hvilken søknadsvei som gjelder.'],
    en: ['Norwegian Civil Affairs Authority – apply for legal aid', 'Use the guidance for digital or paper applications to find the route that applies to your case.'],
  },
  'legal-aid-recipient': {
    url: 'https://www.sivilrett.no/fri-rettshjelp/oversikt-over-hvor-du-skal-sende-soknad-med-brev-eller-e-post',
    nb: ['Fri rettshjelp – finn riktig mottaker', 'Finn Statsforvalteren eller annen oppgitt mottaker for saken før du bruker en godkjent innsendingskanal.'],
    en: ['Legal aid – find the right recipient', 'Check which County Governor office or other authority handles your case, then use its approved submission channel.'],
  },
  'jussbuss-intake': {
    url: 'https://foreninger.uio.no/jussbuss/om/saksbehandling/',
    nb: ['Jussbuss – saksmottak', 'Les hvordan Jussbuss tar inn saker, og sjekk gjeldende tider og kontaktvei før du sender opplysninger.'],
    en: ['Jussbuss – how to ask for legal help', 'Read how Jussbuss takes on cases. Check its current intake hours and contact channel before sharing information.'],
  },
  'jussbuss-prison': {
    url: 'https://foreninger.uio.no/jussbuss/saksomrader/fengselsrett/index.html',
    nb: ['Jussbuss – fengselsrett', 'Se eksempler på spørsmål de arbeider med og bruk saksmottaket for å be om bistand.'],
    en: ['Jussbuss – prison law', 'See examples of the issues the service handles and use its intake process to ask for help.'],
  },
  housing: {
    url: 'https://www.nav.no/midlertidig-botilbud',
    enUrl: 'https://www.nav.no/midlertidig-botilbud/en',
    nb: ['NAV – midlertidig botilbud', 'Les om midlertidig bolig i en nødssituasjon og kontakt NAV-kontoret som gjelder for deg.'],
    en: ['NAV – temporary emergency accommodation', 'Read about temporary accommodation in an emergency and contact the NAV office that covers your situation.'],
  },
};

const resourceIdsByAction = {
  meeting: ['prison'],
  'child-nav': ['child-support', 'child-arrears-nav', 'child-arrears-payment'],
  'child-private': ['child-support-private'],
  'debt-pause': ['debt-counselling'],
  'debt-advice': ['debt-counselling', 'debt-settlement'],
  'digital-id': ['digital-access', 'eid'],
  authorisation: ['nav-authorisation'],
  visitor: ['visitor'],
  network: ['network'],
  wayback: ['wayback'],
  treatment: ['lar', 'dps'],
  provider: ['prison-healthcare'],
  complaint: ['prison-complaint', 'sivilombudet', 'tilsynsradet'],
  sivilombudet: ['sivilombudet'],
  tilsynsradet: ['tilsynsradet'],
  'legal-aid': ['free-legal-aid', 'legal-aid-recipient'],
  jussbuss: ['jussbuss-intake', 'jussbuss-prison'],
  housing: ['housing'],
};

export function getSoningshjelpResources(actionId, locale = 'nb') {
  if (!Object.hasOwn(resourceIdsByAction, actionId)) return [];

  const language = /^en(?:-|$)/i.test(locale) ? 'en' : 'nb';
  return resourceIdsByAction[actionId].map(id => {
    const resource = resources[id];
    const [label, note] = resource[language];
    const useEnglishUrl = language === 'en' && resource.enUrl;
    return {
      id,
      label,
      url: useEnglishUrl || resource.url,
      note: language === 'en' && !useEnglishUrl ? note + ' Page in Norwegian.' : note,
    };
  });
}
