// Each option contains three short labels (nb, en, zh-Hans) and a complete Norwegian paragraph.
export const chapterOptions = {
  'Politiavhør': {
    recipient: 'Forsvareren',
    options: [
      ['Snakk før avhøret', 'Talk before questioning', '讯问前咨询律师', 'Jeg ønsker å snakke med deg før avhøret. Kan vi avtale en samtale så snart som mulig?'],
      ['Min rolle i saken', 'My role in the case', '我在案件中的身份', 'Kan du forklare hvilken rolle jeg har i saken og hva det betyr for valgene mine under avhøret?']
    ]
  },
  'Pågrepet av politiet': {
    recipient: 'Politiet',
    options: [
      ['Hvorfor er jeg pågrepet?', 'Why was I arrested?', '为什么被捕？', 'Jeg ber om å få vite hvorfor jeg er pågrepet og hva som skjer videre.'],
      ['Kontakt advokat', 'Contact a lawyer', '联系律师', 'Jeg ønsker å snakke med en advokat så snart som mulig. Kan dere hjelpe meg med å få kontakt?']
    ]
  },
  'Fengslingsmøtet': {
    recipient: 'Forsvareren',
    options: [
      ['Forbered møtet', 'Prepare for the hearing', '准备羁押听证会', 'Kan vi gå gjennom hva retten skal ta stilling til, og hvordan jeg kan få fram det jeg ønsker å si?'],
      ['Frister og kontakt', 'Deadlines and contact', '期限与联系限制', 'Kan du forklare hvor lenge en eventuell varetekt kan vare, og hvilke begrensninger som kan gjelde for kontakt med andre?']
    ]
  },
  'Hverdagen i varetekt': {
    recipient: 'Kontaktbetjenten',
    options: [
      ['Hjelp med barna', 'Help with children', '安排孩子的照护', 'Jeg ber om hjelp til å kontakte den som kan ta seg av barna mine, slik at vi får avklart hvem som følger dem opp nå.'],
      ['Bolig og regninger', 'Housing and bills', '住房和账单', 'Jeg ber om hjelp til å kontakte utleier og få oversikt over regninger som snart forfaller.'],
      ['Kontakt med familien', 'Contact my family', '联系家人', 'Kan dere hjelpe meg med å avklare hvordan jeg kan få kontakt med familien min under varetekten?']
    ]
  },
  'Dommen og anke': {
    recipient: 'Forsvareren',
    options: [
      ['Forstå dommen', 'Understand the judgment', '了解判决', 'Kan vi gå gjennom dommen sammen og avklare hva den betyr for meg?'],
      ['Vurder anke', 'Consider an appeal', '评估上诉', 'Jeg ber om en rask vurdering av hva jeg kan anke, hvordan jeg går fram og når fristen går ut.']
    ]
  },
  'Hjelp fra advokat': {
    recipient: 'Advokat',
    options: [
      ['Be om en samtale', 'Request a consultation', '预约律师咨询', 'Jeg ønsker en samtale om saken min. Når kan vi snakke sammen, og hvilke dokumenter bør jeg ha klare?'],
      ['Hva koster det?', 'What will it cost?', '咨询费用是多少？', 'Kan du opplyse om prisen og undersøke om utgiftene kan dekkes før vi avtaler en time?']
    ]
  },
  'Før du møter til soning': {
    recipient: 'Kriminalomsorgen',
    options: [
      ['Når og hvor møter jeg?', 'When and where do I report?', '何时何地报到？', 'Kan dere bekrefte dato, klokkeslett og adresse for oppmøtet og fortelle meg hva jeg bør ta med?'],
      ['Fradrag for varetekt', 'Credit for time on remand', '羁押时间折抵刑期', 'Jeg ber om en skriftlig beregning av soningstiden som viser hvordan eventuell tid i varetekt er regnet med.'],
      ['Ordne ting før oppmøte', 'Prepare before reporting', '入狱前的安排', 'Jeg ønsker en samtale før oppmøte om hvordan jeg kan ordne bolig, økonomi og kontakt med familien under soningen.']
    ]
  },
  'Hvem bestemmer?': {
    recipient: 'Fengselet',
    options: [
      ['Hvem avgjør saken?', 'Who decides my case?', '谁负责决定？', 'Kan dere opplyse hvilken enhet som avgjør saken min og hvem jeg kan kontakte fram til jeg får svar?'],
      ['Hvor sender jeg søknaden?', 'Where do I apply?', '向哪里提交申请？', 'Jeg ber om å få vite hvor jeg skal sende søknaden, hvilke opplysninger som trengs og når jeg kan vente svar.']
    ]
  },
  'Arbeid, skole og dagpenger': {
    recipient: 'Fengselet',
    options: [
      ['Arbeid i fengselet', 'Prison work', '狱内工作', 'Jeg ønsker arbeid under soningen. Kan vi se på ledige plasser som passer erfaringen min og det jeg ønsker å lære?'],
      ['Skole eller kurs', 'School or training', '学校或培训', 'Jeg ønsker å ta utdanning eller kurs under soningen. Kan jeg få en samtale om tilbudene og hjelp til å søke plass?'],
      ['Hvor mye får jeg?', 'How much will I receive?', '能领到多少补贴？', 'Kan dere forklare hvordan dagpengene beregnes for meg, og når de blir utbetalt?']
    ]
  },
  'Fritid og eiendeler': {
    recipient: 'Kontaktbetjenten',
    options: [
      ['Aktiviteter', 'Activities', '休闲活动', 'Jeg ønsker å delta i fritidsaktiviteter. Hva kan jeg velge mellom, og hvordan melder jeg meg på?'],
      ['Ting på cella', 'Items in my cell', '牢房内的个人物品', 'Kan jeg få en oversikt over hva jeg kan ha på cella og hvordan jeg kan få utlevert eiendeler som er lagret?']
    ]
  },
  'Rusprøver': {
    recipient: 'Fengselet',
    options: [
      ['Hvorfor tas prøven?', 'Why is the test needed?', '为什么要检测？', 'Kan dere forklare hvorfor prøven tas, hvordan den gjennomføres og hvordan jeg får svaret?'],
      ['Medisiner og prøvesvar', 'Medication and test results', '药物与检测结果', 'Jeg ber om en samtale med helsepersonell for å avklare om medisiner kan påvirke prøvesvaret.'],
      ['Ny vurdering av prøven', 'Review the result', '复核检测结果', 'Jeg ønsker å få prøvesvaret gjennomgått. Kan dere forklare hvordan jeg kan be om en ny vurdering?']
    ]
  },
  'Helse og medisiner': {
    recipient: 'Helsetjenesten i fengselet',
    options: [
      ['Time hos helsepersonell', 'Health appointment', '预约医护人员', 'Jeg ønsker en time hos helsetjenesten for å snakke om helsen min og få vurdert hvilken hjelp jeg trenger.'],
      ['Faste medisiner', 'Regular medication', '常用药物', 'Jeg ber om hjelp til å avklare hvilke medisiner jeg skal bruke og hvordan jeg får dem i tide.'],
      ['Psykisk helse', 'Mental health', '心理健康', 'Jeg ønsker en fortrolig samtale om psykisk helse og hjelp til å finne en behandling som passer for meg.']
    ]
  },
  'Særlig høyt sikkerhetsnivå': {
    recipient: 'Fengselet',
    options: [
      ['Forklar begrensningene', 'Explain restrictions', '解释限制措施', 'Jeg ber om en skriftlig oversikt over hvilke begrensninger som gjelder for meg, og hvorfor hver av dem er valgt.'],
      ['Ny vurdering', 'Request a review', '重新评估', 'Jeg ber om at dere vurderer om begrensningene kan lettes, og opplyser når saken skal vurderes på nytt.']
    ]
  },
  'Kvinner i fengsel': {
    recipient: 'Fengselet',
    options: [
      ['Helse og trygghet', 'Health and safety', '健康和安全', 'Jeg ønsker en fortrolig samtale om trygghet og helsehjelp. Kan dere sette meg i kontakt med noen som kan følge meg opp?'],
      ['Kontakt med barn', 'Contact with children', '与孩子联系', 'Jeg ønsker å snakke med barneansvarlig om hvordan jeg kan holde kontakten med barna mine under soningen.'],
      ['Tilbud for kvinner', 'Services for women', '女性服刑人员服务', 'Kan dere fortelle hvilke tilbud kvinner har der jeg skal sone, og hvordan jeg kan søke om arbeid, utdanning og aktiviteter?']
    ]
  },
  'Besøk, telefon og brev': {
    recipient: 'Fengselet',
    options: [
      ['Få besøk', 'Arrange a visit', '安排探视', 'Jeg ønsker å få besøk. Kan dere forklare hvem som må søke og hvordan vi bestiller tid?'],
      ['Ringe hjem', 'Call home', '给家人打电话', 'Jeg ønsker hjelp til å ringe hjem. Kan dere forklare hvordan jeg får registrert telefonnumre og avtaler tid for samtaler?'],
      ['Sende og få brev', 'Send and receive letters', '收发信件', 'Kan dere forklare hvordan jeg sender og mottar brev, og hvilke regler som gjelder for posten min?']
    ]
  },
  'Permisjon og framstilling': {
    recipient: 'Fengselet',
    options: [
      ['Søke om permisjon', 'Apply for leave', '申请临时离监', 'Jeg ønsker å søke om permisjon. Kan vi avtale en samtale om formål, reise, tidspunkt og hva jeg må legge ved søknaden?'],
      ['Avtale utenfor fengselet', 'Appointment outside prison', '安排狱外预约', 'Jeg ber om hjelp til å gjennomføre en avtale utenfor fengselet. Kan vi avklare tidspunkt, transport og om jeg trenger følge?']
    ]
  },
  'Når du har barn': {
    recipient: 'Barneansvarlig i fengselet',
    options: [
      ['Besøk med barn', 'Visits with children', '孩子来探视', 'Jeg ønsker å planlegge et besøk som passer for barnet mitt. Kan vi snakke om tidspunkt, besøksrom og hvem som kan følge barnet?'],
      ['Telefon eller video', 'Phone or video calls', '电话或视频通话', 'Jeg ønsker jevnlig kontakt med barnet mitt. Kan vi finne en ordning for telefon eller videosamtaler som passer barnets hverdag?'],
      ['Hjelp til familien', 'Support for my family', '家庭支持', 'Jeg ber om hjelp til å finne noen som kan støtte barnet og familien min under soningen.']
    ]
  },
  'Varsel til fornærmede': {
    recipient: 'Fengselet',
    options: [
      ['Hvem får varsel?', 'Who is notified?', '谁会收到通知？', 'Kan dere forklare om noen vil få varsel ved permisjon eller løslatelse, og når et slikt varsel kan bli sendt?'],
      ['Hva deles?', 'What is shared?', '会透露哪些信息？', 'Jeg ber om å få vite hvilke opplysninger om meg som kan bli gitt videre og hvordan dere vurderer hva som skal deles.']
    ]
  },
  'Søknad eller klage': {
    recipient: 'Fengselet',
    options: [
      ['Hjelp til søknad', 'Help with an application', '协助提出申请', 'Jeg ønsker å sende en søknad. Kan dere hjelpe meg med å finne ut hva jeg må legge ved og hvem som skal behandle den?'],
      ['Klage på vedtak', 'Challenge a decision', '对决定提出申诉', 'Jeg ønsker å klage på et vedtak. Kan dere hjelpe meg med å finne vedtaket, avklare fristen og få klagen til riktig mottaker?'],
      ['Be om begrunnelse', 'Ask for reasons', '要求说明理由', 'Jeg ber om en skriftlig begrunnelse for avgjørelsen og informasjon om hvordan jeg kan be om en ny vurdering.']
    ]
  },
  'Innsyn og taushetsplikt': {
    recipient: 'Fengselet',
    options: [
      ['Se dokumentene mine', 'See my records', '查看本人卷宗', 'Jeg ber om innsyn i dokumentene i saken min og en kopi av det dere kan gi meg tilgang til.'],
      ['Avslag på innsyn', 'Refusal of access', '拒绝查阅文件', 'Kan dere opplyse hvilke dokumenter eller deler jeg ikke får se, hvorfor og hvordan jeg kan klage på avgjørelsen?'],
      ['Hvem får vite hva?', 'Who sees my information?', '谁能看到我的信息？', 'Jeg ber om å få vite hvem som kan få opplysninger om meg, hva som kan deles og hvorfor.']
    ]
  },
  'Visitasjon og kontroll': {
    recipient: 'Fengselet',
    options: [
      ['Hvorfor ble jeg kontrollert?', 'Why was I searched?', '为什么接受检查？', 'Jeg ber om en skriftlig forklaring på hvorfor kontrollen ble gjennomført og hva som ble vurdert i mitt tilfelle.'],
      ['Klage på gjennomføringen', 'Complain about the search', '投诉检查方式', 'Jeg ønsker å klage på måten kontrollen ble gjennomført på. Kan dere hjelpe meg med å få fram min forklaring og sende klagen til riktig instans?'],
      ['Få se rapporten', 'See the report', '查看检查报告', 'Jeg ber om innsyn i rapporten fra kontrollen og eventuelle notater om hva som ble undersøkt.']
    ]
  },
  'Reaksjon etter et regelbrudd': {
    recipient: 'Fengselet',
    options: [
      ['Få vedtaket', 'Get the decision', '索取书面决定', 'Jeg ber om en kopi av vedtaket med begrunnelse og informasjon om hvordan og innen hvilken frist jeg kan klage.'],
      ['Gi min forklaring', 'Give my account', '陈述我的情况', 'Jeg ønsker å gi min egen forklaring. Kan dere avtale en samtale og sørge for at forklaringen min blir tatt med i saken?'],
      ['Klage på reaksjonen', 'Challenge the sanction', '对处分提出申诉', 'Jeg ønsker å klage på reaksjonen og ber om hjelp til å få saken vurdert på nytt. Kan dere opplyse hvem som skal motta klagen?']
    ]
  },
  'Isolasjon og utelukkelse': {
    recipient: 'Fengselet',
    options: [
      ['Hvorfor og hvor lenge?', 'Why and for how long?', '原因和持续时间', 'Jeg ber om en skriftlig begrunnelse for utelukkelsen, hvor lenge den er planlagt å vare og når den skal vurderes på nytt.'],
      ['Tilbake til fellesskapet', 'Return to shared activities', '恢复集体活动', 'Jeg ber om en ny vurdering av om jeg kan delta i fellesskapet igjen. Kan vi avtale hva som skal til for at jeg kan komme tilbake?'],
      ['Hjelp under isolasjon', 'Support during isolation', '隔离期间的支持', 'Jeg ber om en samtale med helsetjenesten og hjelp til å få mer kontakt med andre mens jeg er isolert.']
    ]
  },
  'Tvangsmidler': {
    recipient: 'Fengselet',
    options: [
      ['Be om begrunnelse', 'Ask for reasons', '要求说明理由', 'Jeg ber om å få vite hva som førte til bruk av tvangsmidler, hvor lenge de ble brukt og hvilke andre tiltak som ble vurdert.'],
      ['Få fram min forklaring', 'Give my account', '陈述我的情况', 'Jeg ønsker å gi min forklaring om det som skjedde før, under og etter inngrepet. Kan dere avtale en samtale og legge forklaringen min ved saken?'],
      ['Hjelp etter inngrepet', 'Help after the incident', '事后求助', 'Jeg ber om rask kontakt med helsetjenesten for å få vurdert og dokumentert eventuelle skader etter inngrepet.']
    ]
  },
  'Ny behandling av straffesaken': {
    recipient: 'Advokat',
    options: [
      ['Nye opplysninger', 'New information', '新情况', 'Jeg ønsker å gå gjennom nye opplysninger med deg. Kan du vurdere om de kan ha betydning for dommen og hva jeg bør dokumentere?'],
      ['Vurder gjenåpning', 'Consider reopening the case', '评估是否重审', 'Kan du vurdere om det er grunnlag for å be om gjenåpning av straffesaken og forklare hvordan jeg går fram?']
    ]
  },
  'Menneskerettigheter': {
    recipient: 'Juridisk rådgiver',
    options: [
      ['Vurder et inngrep', 'Review a measure', '评估限制措施', 'Jeg ønsker hjelp til å vurdere et inngrep opp mot menneskerettighetene. Kan vi gå gjennom begrunnelsen, varigheten og følgene for meg?'],
      ['Hvor kan jeg klage?', 'Where can I complain?', '可以向哪里投诉？', 'Kan du hjelpe meg med å finne riktig klageinstans, hvilke frister som gjelder og hva jeg bør legge ved?']
    ]
  },
  'Påvirke regler': {
    recipient: 'Politiker eller organisasjon',
    options: [
      ['Endre regler om kontroll', 'Change search rules', '修改检查规定', 'Jeg ønsker at dere vurderer tydeligere regler for kontroll i fengsel. Jeg foreslår at behovet vurderes for hver enkelt før en inngripende kontroll gjennomføres.'],
      ['Mer kontakt med familien', 'More family contact', '增加与家人的联系', 'Jeg foreslår at innsatte får flere muligheter til å holde kontakt med familien, særlig når lang reisevei gjør besøk vanskelig. Kan dere ta opp dette forslaget?'],
      ['Bedre overgang til frihet', 'Support after release', '改善出狱后的衔接', 'Jeg ønsker at dere vurderer en ordning der innsatte før løslatelse får et møte med NAV og kommunen om bolig, inntekt og oppfølging.']
    ]
  },
  'Jussbuss': {
    recipient: 'Jussbuss',
    options: [
      ['Få hjelp med en sak', 'Get help with a case', '寻求法律援助', 'Jeg ønsker juridisk veiledning om soningen min. Når tar dere imot nye saker, og hvordan kan jeg forklare saken min for dere?'],
      ['Hjelp med en klage', 'Help with a complaint', '协助申诉', 'Kan dere hjelpe meg med å vurdere en klage og fortelle hvilke vedtak og datoer dere trenger fra meg?']
    ]
  },
  'Organisasjoner og frivillige': {
    recipient: 'Organisasjon eller frivillig tjeneste',
    options: [
      ['Noen å snakke med', 'Someone to talk to', '找人谈谈', 'Jeg ønsker kontakt med en frivillig som kan besøke meg eller snakke med meg på telefon. Har dere et tilbud der jeg soner?'],
      ['Hjelp etter løslatelse', 'Help after release', '出狱后的帮助', 'Jeg ønsker støtte etter løslatelse. Kan dere sette meg i kontakt med noen som kan følge meg opp der jeg skal bo?'],
      ['Aktiviteter og nettverk', 'Activities and community', '活动与社交', 'Kan dere hjelpe meg med å finne aktiviteter og et sosialt fellesskap i området der jeg skal bo?']
    ]
  },
  'Søke om rettferdsvederlag': {
    recipient: 'Juridisk rådgiver',
    options: [
      ['Passer ordningen for meg?', 'Could I qualify?', '是否适合申请酌情补偿？', 'Jeg ønsker en vurdering av om rettferdsvederlag kan være aktuelt i saken min. Kan vi gå gjennom det som skjedde og hvilke følger det fikk?'],
      ['Hjelp til søknaden', 'Help with an application', '协助申请', 'Jeg ber om hjelp til å lage en tidslinje, finne relevant dokumentasjon og avklare hvor en eventuell søknad skal sendes.']
    ]
  },
  'Soning på institusjon': {
    recipient: 'Kriminalomsorgen',
    options: [
      ['Vurder soning på institusjon', 'Consider serving time in a facility', '评估在机构内服刑', 'Jeg ønsker å få vurdert om jeg kan sone på en institusjon som gir behandling. Kan vi snakke om hvilke tilbud som kan passe for meg?'],
      ['Hjelp med plass og søknad', 'Find a place and apply', '协助联系机构并申请', 'Jeg ber om hjelp til å undersøke ledige plasser, avklare oppfølging og finne ut hva som må følge med en søknad.']
    ]
  },
  'Soningsavbrudd': {
    recipient: 'Kriminalomsorgen',
    options: [
      ['Pause av helsemessige grunner', 'Break for health reasons', '因健康原因暂停服刑', 'Jeg ønsker å søke om soningsavbrudd av helsemessige grunner. Kan dere hjelpe meg med å avklare behovet, varigheten og hvilken dokumentasjon som kreves?'],
      ['Pause av familiegrunner', 'Break for family reasons', '因家庭原因暂停服刑', 'Jeg ønsker å få vurdert om en situasjon i familien kan gi grunnlag for soningsavbrudd. Kan vi snakke om hva jeg bør dokumentere og hvor lenge en pause kan vare?'],
      ['Når må jeg møte igjen?', 'When must I return?', '何时返回服刑？', 'Kan dere forklare hvordan jeg får beskjed om når og hvor jeg skal møte igjen dersom jeg får soningsavbrudd?']
    ]
  },
  'Benådning': {
    recipient: 'Advokat',
    options: [
      ['Vurder benådning', 'Consider a pardon', '评估赦免申请', 'Jeg ber om en vurdering av om det kan være grunnlag for å søke om benådning i min sak. Kan vi gå gjennom hvilke forhold som kan ha betydning?'],
      ['Hjelp med dokumentasjon', 'Help with documents', '协助准备证明材料', 'Kan du hjelpe meg med å finne relevant dokumentasjon og forklare hvordan en eventuell søknad om benådning skal sendes?']
    ]
  },
  'Flytting mot din vilje': {
    recipient: 'Kriminalomsorgen',
    options: [
      ['Få vedtaket og fristen', 'Get the decision and deadline', '索取决定和申诉期限', 'Jeg ber om å få vedtaket om flytting skriftlig, med begrunnelse og informasjon om hvordan og innen hvilken frist jeg kan klage.'],
      ['Klage på flytting', 'Challenge the transfer', '对转监提出申诉', 'Jeg ønsker å klage på flyttingen. Jeg ber om at dere vurderer hva den vil bety for kontakten med familien og muligheten til å fortsette behandling eller skole.'],
      ['Fortsette behandling eller skole', 'Continue treatment or school', '继续治疗或学习', 'Jeg ber om hjelp til å avklare hvordan behandling eller utdanning kan fortsette dersom jeg blir flyttet.']
    ]
  },
  'Søke om overføring': {
    recipient: 'Kriminalomsorgen',
    options: [
      ['Nærmere familien', 'Closer to family', '转到离家更近的监狱', 'Jeg ønsker å søke om overføring til et fengsel nærmere familien min for å gjøre besøk lettere. Kan dere hjelpe meg med å finne et aktuelt sted?'],
      ['Bedre tilgang til behandling', 'Access to treatment', '获得适合的治疗', 'Jeg ønsker å få vurdert overføring til et fengsel der jeg kan få behandling som passer behovene mine. Kan vi se på aktuelle steder og hva som trengs for å søke?'],
      ['Skole og arbeid', 'Education and work', '学习和工作', 'Jeg ber om hjelp til å undersøke om overføring kan gi meg bedre muligheter til å fullføre utdanning eller få arbeid under soningen.']
    ]
  },
  'Fotlenke': {
    recipient: 'Kriminalomsorgen',
    options: [
      ['Kan jeg få fotlenke?', 'Can I serve with an ankle tag?', '可以申请电子脚环吗？', 'Jeg ønsker å få vurdert soning med elektronisk kontroll. Kan dere forklare hvilke vilkår som gjelder for meg og hvordan jeg søker?'],
      ['Bolig og samtykke', 'Housing and consent', '住房和同住者的同意', 'Kan dere forklare hva som kreves av boligen og hvem som eventuelt må samtykke til at jeg soner med fotlenke?'],
      ['Jobb eller aktivitet', 'Work or activities', '工作或日间活动', 'Jeg ber om hjelp til å avklare hvilken aktivitet på dagtid som kan godkjennes og hvordan jeg kan dokumentere den.']
    ]
  },
  'Soning hjemme': {
    recipient: 'Kriminalomsorgen',
    options: [
      ['Hvilke ordninger finnes?', 'What options are available?', '有哪些居家服刑方式？', 'Jeg ønsker å få vurdert om jeg kan sone hjemme. Kan dere forklare hvilke ordninger som kan være aktuelle og hvordan jeg søker?'],
      ['Hjelp i hverdagen', 'Daily support', '日常生活支持', 'Jeg ber om en samtale om hvordan jeg kan ordne bolig, daglige aktiviteter og nødvendig oppfølging dersom jeg får sone hjemme.']
    ]
  },
  'Soning i et annet land': {
    recipient: 'Advokat',
    options: [
      ['Vurder overføring', 'Consider a transfer', '评估跨国移交服刑', 'Jeg ønsker å undersøke om jeg kan sone i et annet land. Kan du forklare hvilke forhold som har betydning og hvordan jeg går fram?'],
      ['Familie og tilknytning', 'Family and ties abroad', '家庭和国外联系', 'Kan vi gå gjennom hvordan jeg kan dokumentere tilknytning til landet og hvor familien min bor før en eventuell søknad?']
    ]
  },
  'Forvaring': {
    recipient: 'Forsvareren',
    options: [
      ['Forstå dommen', 'Understand the sentence', '了解保安监禁判决', 'Kan vi gå gjennom dommen om forvaring og avklare hva tidsrammen og en eventuell minstetid betyr i min sak?'],
      ['Søke om prøveløslatelse', 'Apply for release on probation', '申请假释', 'Jeg ønsker å vite når jeg kan søke om prøveløslatelse og hva jeg kan gjøre nå for å forberede søknaden.']
    ]
  },
  'Prøveløslatelse': {
    recipient: 'Kriminalomsorgen',
    options: [
      ['Når blir saken vurdert?', 'When will my case be reviewed?', '何时评估假释？', 'Jeg ber om å få vite når prøveløslatelse skal vurderes for meg, og hvilke vilkår som kan bli aktuelle.'],
      ['Plan for tiden ute', 'Plan for life outside', '制定出狱后的计划', 'Jeg ønsker hjelp til å lage en plan for bolig, aktivitet og oppfølging før vurderingen av prøveløslatelse.'],
      ['Hjelp til søknad', 'Help with an application', '协助申请', 'Kan dere hjelpe meg med å avklare hva jeg må sende inn, hvem som skal ha det og når det må være klart?']
    ]
  },
  'Den første dagen ute': {
    recipient: 'Kontaktbetjenten',
    options: [
      ['Et sted å sove', 'A place to sleep', '安排住宿', 'Jeg ber om hjelp til å finne et sted å bo fra første dag etter løslatelse. Kan vi kontakte kommunen og NAV i god tid?'],
      ['Reise hjem', 'Travel home', '安排回家交通', 'Jeg ønsker hjelp til å planlegge reisen fra fengselet og avklare hvordan jeg kan få ordnet billett eller transport.'],
      ['Hvem kan jeg ringe?', 'Who can I call?', '可以联系谁？', 'Kan vi avtale hvem jeg kan kontakte den første dagen ute og sørge for at jeg har telefonnummer og tidspunkt for oppfølging?']
    ]
  },
  'Gjeld og regninger': {
    recipient: 'NAV',
    options: [
      ['Økonomisk rådgivning', 'Financial advice', '财务咨询', 'Jeg ønsker en time med en økonomisk rådgiver for å få oversikt over gjeld, regninger og frister og lage en plan for betaling.'],
      ['Hjelp til betalingsutsettelse', 'Help requesting more time to pay', '协助申请延期付款', 'Jeg ber om hjelp til å kontakte dem jeg skylder penger og undersøke om jeg kan få mer tid til å betale eller avtale avdrag.']
    ]
  },
  'Utvisning': {
    recipient: 'Advokat',
    options: [
      ['Sjekk fristen raskt', 'Check the deadline urgently', '尽快核对期限', 'Jeg trenger rask hjelp med en utvisningssak. Kan du gå gjennom brevet fra utlendingsmyndighetene med meg og avklare fristen for å svare eller klage?'],
      ['Familie og tilknytning', 'Family and ties to Norway', '家庭和与挪威的联系', 'Jeg ønsker hjelp til å få fram hva en eventuell utvisning vil bety for familien min, og hvordan jeg kan dokumentere tilknytningen min til Norge.']
    ]
  },
  'Penger fra NAV': {
    recipient: 'NAV',
    options: [
      ['Før jeg skal inn', 'Before imprisonment', '入狱前的补助', 'Jeg skal inn til soning og ønsker å vite hva som skjer med eventuelle ytelser fra NAV. Kan dere forklare hva jeg må melde fra om og når?'],
      ['Under soning', 'During imprisonment', '服刑期间的补助', 'Jeg ber om en oversikt over hvilke ytelser som kan være aktuelle under soning og hjelp til å søke om det jeg kan få.'],
      ['Ved løslatelse', 'On release', '出狱时的补助', 'Jeg ønsker å avklare inntekten min etter løslatelse. Kan dere opplyse om jeg må søke på nytt og hjelpe meg med å unngå et opphold i utbetalingene?']
    ]
  },
  'Jobb etter soning': {
    recipient: 'NAV',
    options: [
      ['Møte før løslatelse', 'Meeting before release', '出狱前会面', 'Jeg ønsker et møte før løslatelse om jobb eller utdanning. Kan vi avtale en tid og finne ut hvilke tilbud som passer for meg?'],
      ['Dokumentere erfaring', 'Document my experience', '证明工作和培训经历', 'Jeg ber om hjelp til å få dokumentert arbeid og kurs under soningen, slik at jeg kan bruke erfaringen i jobbsøknader.'],
      ['Hjelp med jobbsøk', 'Help finding work', '协助求职', 'Jeg ønsker hjelp til å finne aktuelle jobber, lage CV og komme i kontakt med arbeidsgivere før løslatelse.']
    ]
  }
};
