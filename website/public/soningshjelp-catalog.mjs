// The interview works locally. Only an explicitly selected action becomes a draft.
const bilingual = (no, en) => ({ no, en });

function action(id, label, recipient, body, copies) {
  return copies ? { id, label, recipient, body, copies } : { id, label, recipient, body };
}

const complaintCopies = [
  {
    id: 'sivilombudet',
    label: bilingual('Sivilombudet', 'The Parliamentary Ombud'),
    purpose: bilingual(
      'En kopi til orientering. En egen klage til Sivilombudet har egne vilkår og fremgangsmåte.',
      'A copy for information. Complaining to the Parliamentary Ombud is a separate process with its own conditions.'
    )
  },
  {
    id: 'tilsynsradet',
    label: bilingual('Tilsynsrådet for kriminalomsorgen', 'The Supervisory Council for Correctional Services'),
    purpose: bilingual(
      'En kopi til orientering om forhold under tilsynsrådets ansvarsområde.',
      'A copy for information about conditions within the council’s supervisory remit.'
    )
  }
];

export const topics = [
  {
    id: 'coordination',
    label: bilingual('Ansvarsgruppemøte', 'Coordination meeting'),
    actions: [
      action('meeting', bilingual('Forslag til ansvarsgruppemøte', 'Proposed coordination meeting'),
        bilingual('[Koordinator eller kontaktperson]', '[Coordinator or contact person]'),
        bilingual(
          'Jeg ønsker et ansvarsgruppemøte om [hva jeg ønsker hjelp med].\n\nForslag til deltakere: [personer eller tjenester jeg ønsker å invitere].\nForslag til tidspunkt og møteform: [fyll inn].\n\nForslag til saksliste\n1. Hva ønsker jeg å oppnå?\n2. Hvem kan bidra med hva?\n3. Hvem følger opp hver avtale, og når?\n\nTa gjerne kontakt med meg for å avklare deltakelse og hvilke opplysninger jeg ønsker delt før invitasjonen sendes.',
          'I would like a coordination meeting about [what I need help with].\n\nProposed participants: [people or services I would like to invite].\nSuggested time and meeting format: [complete].\n\nProposed agenda\n1. What would I like to achieve?\n2. What can each participant contribute?\n3. Who will follow up each agreement, and when?\n\nPlease contact me about participation and what information I wish to share before the invitations go out.'
        ))
    ]
  },
  {
    id: 'children',
    label: bilingual('Barn og barnebidrag', 'Children and child support'),
    actions: [
      action('child-nav', bilingual('Endring av barnebidrag hos Nav', 'Change to child support through Nav'),
        bilingual('Nav', 'Nav'),
        bilingual(
          'Jeg ber om å få vurdert en endring av barnebidraget.\n\nDagens vedtak eller avtale: [dato og eventuell referanse].\nInntekt før og nå: [beløp og perioder].\nØnsket endring og begrunnelse: [beskriv kort].\n\nOpplys hvilket søknadsskjema og hvilken dokumentasjon jeg skal bruke for at saken kan behandles.',
          'I am asking for a review of my child support amount.\n\nCurrent decision or agreement: [date and reference, if any].\nPrevious and current income: [amounts and periods].\nChange requested and reasons: [brief description].\n\nPlease tell me which application form and supporting documents I should use for the review.'
        )),
      action('child-private', bilingual('Forslag til endret privat bidragsavtale', 'Proposed change to a private child support agreement'),
        bilingual('[Den andre parten i bidragsavtalen]', '[Other party to the child support agreement]'),
        bilingual(
          'Jeg ønsker å drøfte en endring i den private avtalen vår om barnebidrag.\n\nAvtalen det gjelder: [dato].\nMitt forslag: [beløp, virkningsdato og eventuell periode].\nGrunnen til forslaget: [fyll inn].\n\nKan du gi meg tilbakemelding på forslaget? Dersom vi blir enige, kan vi skrive ned hva vi har avtalt.',
          'I would like to discuss a change to our private child support agreement.\n\nAgreement concerned: [date].\nMy proposal: [amount, start date and duration if applicable].\nReason for the proposal: [complete].\n\nPlease let me know what you think. If we agree, we can record the changes in writing.'
        ))
    ]
  },
  {
    id: 'debt',
    label: bilingual('Økonomi og gjeld', 'Finances and debt'),
    actions: [
      action('debt-pause', bilingual('Betalingsutsettelse eller midlertidig bero', 'Payment deferral or temporary hold'),
        bilingual('[Kreditor eller innkrevingsinstans]', '[Creditor or collection agency]'),
        bilingual(
          'Jeg ber dere vurdere en betalingsutsettelse eller å sette innkrevingen midlertidig i bero.\n\nKrav eller referanse: [fyll inn].\nØnsket periode og hva jeg kan betale: [fyll inn].\nBegrunnelse: [fyll inn].\n\nJeg ber om et skriftlig svar som viser hvilke renter, gebyrer og frister som vil gjelde.',
          'Please consider deferring payment or temporarily putting collection on hold.\n\nClaim or reference: [complete].\nRequested period and what I can pay: [complete].\nReason: [complete].\n\nPlease confirm in writing what interest, fees and deadlines would apply.'
        )),
      action('debt-advice', bilingual('Veiledning om gjeldsordning', 'Advice on a formal debt settlement'),
        bilingual('[Økonomi- og gjeldsrådgiver]', '[Financial and debt adviser]'),
        bilingual(
          'Jeg ønsker en samtale om økonomien min og om gjeldsordning kan være aktuelt.\n\nKort oversikt over inntekter, utgifter og gjeld: [fyll inn det som er relevant].\nDet jeg trenger hjelp til først: [fyll inn].\n\nKan dere avtale en samtale og forklare hvilke dokumenter jeg bør ta med, og hvordan jeg eventuelt søker?',
          'I would like advice about my finances and whether a formal debt settlement might be appropriate.\n\nOverview of income, expenses and debt: [add relevant details].\nMy first priority: [complete].\n\nCould we arrange a meeting to discuss which documents to bring and how I could apply?'
        ))
    ]
  },
  {
    id: 'access',
    label: bilingual('BankID, post og fullmakt', 'BankID, post and authorisation'),
    actions: [
      action('digital-id', bilingual('Hjelp til å finne riktig innsendingsmåte', 'Help finding a submission method'),
        bilingual('[Tjenesten som skal motta henvendelsen]', '[Service receiving the request]'),
        bilingual(
          'Jeg trenger å sende inn [hva henvendelsen gjelder].\n\nKan dere opplyse om hvilke innsendingsmåter og identitetsdokumenter dere godtar, og om dere har et eget papirskjema? Ved innsending per post ber jeg om riktig postadresse.',
          'I need to submit [type of request].\n\nPlease tell me which submission methods and identification documents you accept, and whether there is a paper form. If I can submit by post, please confirm the postal address.'
        )),
      action('authorisation', bilingual('Utkast til avgrenset fullmakt', 'Draft limited authorisation'),
        bilingual('[Tjenesten fullmakten skal brukes hos]', '[Service for which the authorisation will be used]'),
        bilingual(
          'Jeg, [fullmaktsgivers navn], gir [fullmektigens navn] fullmakt til å [beskriv nøyaktig hvilke handlinger] i saken [referanse] hos [tjeneste].\n\nOpplysninger fullmektigen kan få: [avgrens].\nFullmakten gjelder fra [dato] til [dato].\n\nSted og dato: [fyll inn].\nFullmaktsgivers underskrift: [signer etter kontroll av mottakerens krav].',
          'I, [name of person giving authorisation], authorise [representative’s name] to [specify the actions] regarding [reference] at [service].\n\nInformation the representative may receive: [define limits].\nValid from [date] until [date].\n\nPlace and date: [complete].\nSignature of the person granting authorisation: [sign after checking the recipient’s requirements].'
        ))
    ]
  },
  {
    id: 'follow-up',
    label: bilingual('Besøk og nettverk under og etter soning', 'Visits and support during and after custody'),
    actions: [
      action('visitor', bilingual('Forespørsel om besøk av en visitør', 'Request for a volunteer visitor'),
        bilingual('[Besøkskontakt ved fengselet eller Røde Kors]', '[Prison visitor contact or Norwegian Red Cross]'),
        bilingual(
          'Jeg ønsker informasjon om muligheten for besøk av en visitør fra Røde Kors ved [fengsel].\n\nKan dere fortelle hvordan jeg melder interesse, hvordan besøkene avtales og hvem jeg kan snakke med lokalt?',
          'I would like information about visits from a Norwegian Red Cross volunteer at [prison].\n\nPlease tell me how to express interest, how visits are arranged and whom I can speak to locally.'
        )),
      action('network', bilingual('Kontakt om Nettverk etter soning', 'Enquiry about Nettverk etter soning'),
        bilingual('Røde Kors – Nettverk etter soning', 'Norwegian Red Cross – Nettverk etter soning'),
        bilingual(
          'Jeg ønsker å høre om Nettverk etter soning i [område]. Jeg ønsker støtte til [aktivitet, kontakt eller overgang jeg vil forberede].\n\nKan dere opplyse om lokale tilbud, hvordan jeg melder interesse, og om en kontaktperson jeg velger kan delta i en første samtale?',
          'I would like information about the Nettverk etter soning programme in [area]. I would like support with [activity, contact or transition].\n\nPlease tell me about local options, how to express interest, and whether a contact person of my choice can join an introductory conversation.'
        )),
      action('wayback', bilingual('Ønske om oppfølging fra WayBack', 'Request for support from WayBack'),
        bilingual('WayBack', 'WayBack'),
        bilingual(
          'Jeg ønsker kontakt med WayBack om oppfølging i [sted eller område].\n\nDette ønsker jeg hjelp med: [fyll inn].\nØnsket tidspunkt for første samtale: [fyll inn].\n\nKan dere si hva dere kan tilby og hvordan jeg kommer i kontakt med riktig person?',
          'I would like to contact WayBack about support in [place or area].\n\nI would like help with: [complete].\nPreferred time for a first conversation: [complete].\n\nPlease let me know what support is available and how I can reach the right person.'
        ))
    ]
  },
  {
    id: 'treatment',
    label: bilingual('Rus, helse og behandlingskontakt', 'Substance use, health and treatment contacts'),
    actions: [
      action('treatment', bilingual('Forespørsel om behandlingsvei', 'Enquiry about access to treatment'),
        bilingual('[Fengselshelsetjenesten eller annen helsekontakt]', '[Prison health service or other health contact]'),
        bilingual(
          'Jeg ønsker en samtale om helsehjelp eller behandling. Jeg vil gjerne vite hvilke tilbud som kan passe for meg.\n\nMitt mål med samtalen: [fyll inn].\nKan dere forklare hvem jeg bør kontakte, og om jeg trenger en henvisning?',
          'I would like to discuss access to healthcare or treatment and learn what support might suit my needs.\n\nMy goal for the conversation: [complete].\nWhom should I contact, and would I need a referral?'
        )),
      action('provider', bilingual('Kontakt med eksisterende behandler', 'Contact with an existing treatment provider'),
        bilingual('[Min behandler eller avdeling]', '[My treatment provider or department]'),
        bilingual(
          'Jeg ønsker å avtale kontakt om min videre oppfølging hos [behandler eller avdeling].\n\nDet jeg ønsker å avklare før neste samtale: [fyll inn].\nTid og kontaktmåte som passer: [fyll inn].\n\nKan dere gi meg en avtale eller beskjed om hvem jeg skal kontakte?',
          'I would like to arrange contact about continuing my care with [provider or department].\n\nWhat I would like to discuss: [complete].\nSuitable time and contact method: [complete].\n\nPlease offer an appointment or tell me whom I should contact.'
        ))
    ]
  },
  {
    id: 'complaints',
    label: bilingual('Klage på et vedtak eller forhold', 'Complaint about a decision or conditions'),
    actions: [
      action('complaint', bilingual('Utkast til klage', 'Draft complaint'),
        bilingual('[Mottaker oppgitt i vedtaket eller riktig klageinstans]', '[Recipient named in the decision or appropriate complaints body]'),
        bilingual(
          'Jeg ønsker å klage på [vedtak eller forhold].\n\nDato og eventuell referanse: [fyll inn].\nHva som skjedde: [beskriv kort, med datoer].\nHvorfor jeg mener det bør endres: [fyll inn].\nDet jeg ber om: [konkret endring].\nRelevante vedlegg: [bare det som trengs].\n\nJeg ber om bekreftelse på mottak.',
          'I wish to complain about [decision or conditions].\n\nDate and reference, if available: [complete].\nWhat happened: [brief description with dates].\nWhy I believe a change is needed: [complete].\nWhat I am requesting: [specific change].\nRelevant attachments: [only what is needed].\n\nPlease confirm receipt.'
        ), complaintCopies)
    ]
  },
  {
    id: 'legal-help',
    label: bilingual('Fri rettshjelp og annen juridisk hjelp', 'Legal aid and other legal help'),
    actions: [
      action('legal-aid', bilingual('Følgebrev til søknad om fri rettshjelp per post', 'Cover letter for a postal legal aid application'),
        bilingual('[Mottaker for den aktuelle rettshjelpsordningen]', '[Recipient for the applicable legal aid scheme]'),
        bilingual(
          'Jeg søker fri rettshjelp i forbindelse med [sakstype og hva jeg trenger hjelp til].\n\nKort om saken og eventuell frist: [fyll inn].\nSøknadsskjema og vedlegg jeg sender sammen med brevet: [oppgi dokumentene].\n\nJeg ber om bekreftelse på mottak og beskjed dersom det trengs flere opplysninger.',
          'I am applying for legal aid concerning [type of case and help needed].\n\nBrief description and any deadline: [complete].\nApplication form and supporting documents enclosed: [list].\n\nPlease confirm receipt and let me know if you need more information.'
        )),
      action('jussbuss', bilingual('Henvendelse om hjelp fra Jussbuss', 'Enquiry to Jussbuss for legal help'),
        bilingual('Jussbuss', 'Jussbuss'),
        bilingual(
          'Jeg ønsker å høre om Jussbuss kan bistå med [sakstype].\n\nSpørsmålet mitt: [fyll inn].\nViktig dato eller frist: [fyll inn hvis aktuelt].\n\nKan dere si om saken er innenfor deres tilbud og hvordan jeg kan gi dere nødvendig informasjon på en egnet måte?',
          'I would like to ask whether Jussbuss can help with [type of case].\n\nMy question: [complete].\nImportant date or deadline: [add if relevant].\n\nPlease tell me whether this falls within your service and how I can provide any necessary information appropriately.'
        ))
    ]
  },
  {
    id: 'housing',
    label: bilingual('Bolig', 'Housing'),
    actions: [
      action('housing', bilingual('Forespørsel om boligrådgivning', 'Housing advice request'),
        bilingual('[Boligkontakt i kommunen eller Nav]', '[Municipal housing contact or Nav]'),
        bilingual(
          'Jeg ønsker veiledning om bolig i [kommune eller område].\n\nDette trenger jeg å avklare: [for eksempel leieforhold eller bolig etter løslatelse].\nAktuell dato: [fyll inn hvis relevant].\n\nKan dere opplyse om aktuelle tilbud og riktig fremgangsmåte?',
          'I would like housing advice in [municipality or area].\n\nWhat I need to clarify: [for example, a tenancy or housing after release].\nRelevant date: [complete if applicable].\n\nPlease explain what support is available and how I can apply.'
        ))
    ]
  }
];

// Match explicit words in either interface language. Suggestions never become draft answers.
const topicPatterns = {
  coordination: /\b(ansvarsgruppe\w*|koordin(?:ator|ering)\w*|coordination meeting|coordinator)\b/,
  children: /\b(barn(?:a|et|ebidrag\w*)?|bidragsavtale\w*|child(?:ren)?|child support)\b/,
  debt: /\b(gjeld\w*|okonomi\w*|betalingsutsettelse\w*|kreditor\w*|inkasso\w*|debt\w*|financ\w*|creditor\w*|payment deferral)\b/,
  access: /\b(bank\s?id|fullmakt\w*|papirskjema\w*|per post|pr post|by post|postal|authori[sz]ation|power of attorney)\b/,
  'follow-up': /\b(visitor\w*|besok\w*|rode kors|red cross|wayback|way back|nettverk etter soning|aftercare|volunteer visit\w*)\b/,
  treatment: /\b(rus(?:utfordring\w*|problem\w*|medisin\w*|poliklinikk\w*|behandling\w*)?|behandler\w*|behandling\w*|lar-behandling|dps|spesialisthelsetjenest\w*|health|treatment|addiction|substance use|mental health)\b/,
  complaints: /\b(klag(?:e\w*|a)|complain\w*|appeal\w*|sivilombud\w*|tilsynsrad\w*)\b/,
  'legal-help': /\b(jussbuss|fri rettshjelp|rettshjelp|juridisk hjelp|legal aid|legal help)\b/,
  housing: /\b(bolig\w*|husleie\w*|leieforhold\w*|housing|tenancy|rent)\b/
};

function normalise(text) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ø', 'o')
    .replaceAll('æ', 'ae').replace(/[’‘]/g, "'").replace(/\bi'm\b/g, 'i am').trim();
}

const contextStatements = {
  remand: /^(?:(?:sitter|er) (?:na )?i varetekt|am (?:currently )?(?:on remand|in pretrial detention))\b/,
  prison: /^(?:soner (?:na )?(?:en dom|i fengsel|fengselsstraff)|am (?:currently )?serving (?:a |my )?sentence)\b/,
  before: /^(?:venter pa a starte soningen|am waiting to start (?:serving )?my sentence)\b/,
  release: /^(?:naermer meg loslatelse|har blitt loslatt|am approaching release|have been released|was released)\b/,
};
const childrenStatement = /^(?:har (?:egne )?barn|have (?:my own |a )?(?:child(?:ren)?|kids?))\b/;
const reducedIncomeStatement = /^(?:har (?:fatt )?lavere inntekt|have (?:a |had a )?lower income|(?:inntekten min|min inntekt) har (?:gatt ned|falt|blitt redusert)|my income (?:has )?(?:fallen|fell|dropped|decreased))\b/;
const reportedStatement = /^(?:(?:min|mitt|mine|my) (?!inntekt\b|income\b)|han\b|hun\b|de\b|he\b|she\b|they\b|(?:broren|sosteren|vennen|partneren|barnet) min\b|jeg (?:hjelper|spor for|skriver for)\b|i (?:am helping|am asking for|help)\b)/;
const negatedStatement = /\b(?:ikke|ingen|no|not|don't|doesn't|never)\b/;
const uncertainStatement = /\b(?:kanskje|muligens|hvis|tidligere|maybe|might|if|used to|previously)\b/;

export function interpretSituation(text = '') {
  const sentences = String(text).match(/[^.!?;\n]+[.!?]?/gu) ?? [];
  const possibleContexts = new Set();
  const matchedTopics = new Set();
  let hasChildren = false;
  let reducedIncome = false;
  for (const sentence of sentences) {
    if (/[«»“”"]/.test(sentence) || sentence.endsWith('?')) continue;
    let continuesOwnStatement = false;
    let reportedContext = false;
    for (const part of sentence.split(/,|\s+(?:og|and|men|but)\s+/i)) {
      const words = normalise(part);
      const ownStatement = /^(?:jeg|i)\s+/.test(words) || /^(?:inntekten min|min inntekt|my income)\b/.test(words);
      const aboutOthers = reportedStatement.test(words) || (reportedContext && !ownStatement);
      reportedContext = aboutOthers;
      const negated = negatedStatement.test(words);
      if (!aboutOthers && !negated) {
        for (const [id, pattern] of Object.entries(topicPatterns)) {
          if (pattern.test(words) || (id === 'treatment' && /\bLAR\b/.test(part))) matchedTopics.add(id);
        }
      }
      if (!aboutOthers && /^(?:jeg har ikke|i (?:do not|don't) have) bank\s?id\b/.test(words)) {
        matchedTopics.add('access');
      }

      const eligible = !aboutOthers && !negated && !uncertainStatement.test(words) && (ownStatement || continuesOwnStatement);
      continuesOwnStatement = false;
      if (!eligible) continue;
      const claim = words.replace(/^(?:jeg|i)\s+/, '');
      const context = Object.entries(contextStatements).find(([, pattern]) => pattern.test(claim))?.[0];
      const children = childrenStatement.test(claim);
      const income = reducedIncomeStatement.test(claim);
      if (context) possibleContexts.add(context);
      hasChildren ||= children;
      reducedIncome ||= income;
      continuesOwnStatement = Boolean(context || children || income);
    }
  }
  if (hasChildren) matchedTopics.add('children');
  if (reducedIncome) matchedTopics.add('debt');
  return {
    topics: topics.filter(topic => matchedTopics.has(topic.id)).map(topic => topic.id),
    context: possibleContexts.size === 1 ? [...possibleContexts][0] : '',
    hasChildren,
    reducedIncome,
  };
}

export function inferTopics(text = '') {
  return interpretSituation(text).topics;
}

const byAction = new Map(topics.flatMap(topic => topic.actions.map(item => [item.id, item])));

export function makeDraft(actionId, answers = {}, lang = 'no') {
  const item = byAction.get(actionId);
  if (!item) return '';
  const locale = lang === 'en' ? 'en' : 'no';
  const english = locale === 'en';
  const parts = [item.body[locale]];
  if (actionId === 'provider' && answers.existingTreatment === 'yes' && typeof answers.clinician === 'string') {
    const clinician = answers.clinician.trim();
    if (clinician) {
      parts[0] = parts[0].replace(english ? '[provider or department]' : '[behandler eller avdeling]', () => clinician);
    }
  }

  const financialLetter = ['child-nav', 'child-private', 'debt-pause', 'debt-advice', 'housing'].includes(actionId);
  if ((actionId === 'child-nav' || actionId === 'child-private') && answers.hasChildren === true) {
    parts.push(english ? 'I have children.' : 'Jeg har barn.');
  }
  if (financialLetter && answers.income?.includes('reduced')) {
    const context = {
      prison: bilingual('Inntekten min er redusert under soning.', 'My income has fallen while serving my sentence.'),
      remand: bilingual('Inntekten min er redusert mens jeg sitter i varetekt.', 'My income has fallen while I am on remand.'),
      before: bilingual('Jeg venter på å starte soningen, og inntekten min er redusert.', 'I am waiting to start serving my sentence, and my income has fallen.')
    };
    parts.push(context[answers.context]?.[locale] ?? (english ? 'My income has fallen.' : 'Inntekten min er redusert.'));
  }
  if (actionId === 'digital-id' && answers.bankid === 'no') {
    parts.push(english ? 'I need an option I can use without BankID.' : 'Jeg trenger en løsning jeg kan bruke uten BankID.');
  }
  if (actionId === 'digital-id' && answers.bankid === 'yes') {
    parts.push(english ? 'I can use BankID. Please send me a link to your official submission channel.' : 'Jeg kan bruke BankID. Send meg gjerne en lenke til deres offisielle innsendingskanal.');
  }
  return parts.join('\n\n');
}
