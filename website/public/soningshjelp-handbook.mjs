const handbook = 'https://foreninger.uio.no/jussbuss/saksomrader/fengselsrett/brosjyrer/fangehandboka-8-utgave---21.02.25.pdf';

// Page numbers refer to the eighth edition. Each entry lists Bokmål, English and Simplified Chinese.
const groups = [
  {
    film: 'startcase',
    label: ["Politi, varetekt og dom","Police, remand and trial","警方、羁押与审判"],
    chapters: [
      {
        page: 33,
        title: ["Politiavhør","Police interview","警方讯问"],
        advice: ["Spør hvilken rolle du har i saken. Snakk med forsvareren før du bestemmer deg for å forklare deg.","Ask in what capacity you are being questioned. Speak to your lawyer before deciding whether to give a statement.","先问清自己在案件中的身份，再和律师商量是否作出陈述。"],
        topic: 'legal-help'
      },
      {
        page: 37,
        title: ["Pågrepet av politiet","Arrest","被警方拘留"],
        advice: ["Spør hvorfor du er holdt tilbake og når du kan snakke med en advokat.","Ask why you are being held and when you can speak to a lawyer.","问清被拘留的原因，以及何时可以联系律师。"],
        topic: 'legal-help'
      },
      {
        page: 45,
        title: ["Fengslingsmøtet","Remand hearing","羁押听证"],
        advice: ["Retten avgjør om du skal sitte i varetekt. Be forsvareren forklare fristen og eventuelle begrensninger på kontakt.","The court decides whether to keep you in custody. Ask your lawyer about the time limit and any restrictions on contact.","法院决定是否继续羁押。请律师解释期限和联系外界的限制。"],
        topic: 'legal-help'
      },
      {
        page: 61,
        title: ["Hverdagen i varetekt","Life on remand","候审期间的生活"],
        advice: ["Hvem tar seg av barna, boligen og regningene? Be om hjelp til å kontakte dem som kan ordne dette.","Who will look after your children, home and bills? Ask for help contacting people who can take care of them.","谁来照顾孩子、看管住房、支付账单？请工作人员帮你联系能处理这些事的人。"],
        topic: 'coordination'
      },
      {
        page: 67,
        title: ["Dommen og anke","Judgment and appeal","判决与上诉"],
        advice: ["Gå gjennom dommen med forsvareren. Spør hva du kan anke, hvordan det gjøres og når fristen går ut.","Read the judgment with your lawyer. Ask what you can appeal, how to do it and when the deadline falls.","和律师一起看判决书，问清上诉范围、方式和期限。"],
        topic: 'legal-help'
      },
      {
        page: 101,
        title: ["Hjelp fra advokat","Legal help","律师帮助"],
        advice: ["Fortell hva saken gjelder. Spør om du kan få dekket utgiftene før du bestiller en time.","Explain what the case is about. Ask whether your costs can be covered before booking an appointment.","说明案件内容，预约前先问清律师费是否可以报销。"],
        topic: 'legal-help'
      }
    ]
  },
  {
    film: 'everyday',
    label: ["Hverdagen i fengselet","Daily life in prison","监狱日常生活"],
    chapters: [
      {
        page: 83,
        title: ["Før du møter til soning","Starting your sentence","入狱前的准备"],
        advice: ["Sjekk oppmøtested og dato i innkallingen. Be om en beregning som viser hvordan eventuell varetekt er trukket fra.","Check the date and address on your notice. Ask for a calculation showing how time on remand has been credited.","核对通知中的报到日期和地点。索取刑期计算表，了解羁押时间如何折抵。"]
      },
      {
        page: 115,
        title: ["Hvem bestemmer?","Who decides?","谁负责作决定？"],
        advice: ["Spør hvem som tar avgjørelsen i din sak. Skriv ned navnet på enheten, så du vet hvor du skal henvende deg.","Ask who makes the decision in your case. Write down the name of the office you should contact.","问清哪个部门负责你的申请，记下部门名称，方便后续联系。"]
      },
      {
        page: 153,
        title: ["Arbeid, skole og dagpenger","Work, study and allowances","工作、学习和补贴"],
        advice: ["Fortell hva du har gjort før og hva du vil lære. Spør hvilke tilbud som har ledig plass og hva du får utbetalt.","Explain your experience and what you want to learn. Ask about available places and what you will be paid.","说明你的经历和学习目标，询问空缺名额和补贴金额。"]
      },
      {
        page: 163,
        title: ["Fritid og eiendeler","Free time and belongings","休闲与个人物品"],
        advice: ["Be om en liste over hva du kan ha på cella og hvordan du kan melde deg på aktiviteter.","Ask what you can keep in your cell and how to sign up for activities.","询问牢房里可以存放哪些物品，以及如何报名参加活动。"]
      },
      {
        page: 175,
        title: ["Rusprøver","Drug testing","药物检测"],
        advice: ["Spør hvilken prøve du skal ta og hvorfor. Fortell helsepersonell om medisiner som kan påvirke resultatet.","Ask what test is required and why. Tell medical staff about medicines that could affect the result.","问清检测项目和原因，告知医护人员可能影响结果的药物。"]
      },
      {
        page: 261,
        title: ["Helse og medisiner","Health and medication","健康与用药"],
        advice: ["Be om en time hos helsetjenesten. Si fra med en gang hvis du står i fare for å gå tom for faste medisiner.","Ask for a medical appointment. Tell staff immediately if you might run out of regular medication.","预约医疗服务。如果常用药快用完了，立即告诉医护人员。"],
        topic: 'treatment'
      },
      {
        page: 339,
        title: ["Særlig høyt sikkerhetsnivå","Very high security","特别高安全等级"],
        advice: ["Be om å få vite hvilke begrensninger som gjelder for deg, hvorfor de er valgt og når de vurderes på nytt.","Ask which restrictions apply to you, why they were imposed and when they will be reviewed.","问清适用于你的限制、原因和复审时间。"],
        topic: 'complaints'
      },
      {
        page: 371,
        title: ["Kvinner i fengsel","Women in prison","女性服刑人员"],
        advice: ["Spør om tilbudet der du skal sone. Ta opp behov for helsehjelp, trygghet og kontakt med barn tidlig.","Ask what support is available where you will serve your sentence. Raise healthcare, safety and family needs early.","了解服刑地点提供的服务，尽早提出医疗、安全及联系孩子方面的需求。"],
        topic: 'coordination'
      }
    ]
  },
  {
    film: 'family',
    label: ["Barn, besøk og kontakt","Children, visits and contact","孩子、探视与联系"],
    chapters: [
      {
        page: 220,
        title: ["Besøk, telefon og brev","Visits, calls and letters","探视、电话与书信"],
        advice: ["Avklar hvem som må søke om besøk, hvordan dere bestiller tid og hvilke regler som gjelder for samtaler og brev.","Find out who needs to apply, how to book a visit and what rules apply to calls and letters.","确认谁需要申请、如何预约，以及通话和通信有哪些规定。"]
      },
      {
        page: 239,
        title: ["Permisjon og framstilling","Leave and escorted trips","临时离监与押送外出"],
        advice: ["Skriv hvor du skal, hvorfor og når du må være tilbake. Spør om turen krever følge fra fengselet.","State where you need to go, why and when you must return. Ask whether an escort is required.","写明目的地、外出原因和返回时间，询问是否需要工作人员陪同。"]
      },
      {
        page: 360,
        title: ["Når du har barn","When you have children","有孩子的服刑人员"],
        advice: ["Be om å snakke med barneansvarlig. Fortell hva barnet trenger for å kunne ha kontakt med deg.","Ask to speak to the staff member responsible for children. Explain what your child needs to stay in touch.","联系负责儿童事务的工作人员，说明孩子需要哪些帮助才能与你保持联系。"],
        topic: 'children'
      },
      {
        page: 387,
        title: ["Varsel til fornærmede","Notifying victims","通知受害人"],
        advice: ["Spør om noen vil få varsel om permisjon eller løslatelse, og hvilke opplysninger som blir gitt.","Ask whether anyone will receive notice of your leave or release and what information they will receive.","询问临时离监或出狱时是否会通知他人，以及通知包含哪些信息。"]
      }
    ]
  },
  {
    film: 'rights',
    label: ["Avslag, klage og rettigheter","Decisions, complaints and rights","驳回、申诉与权利"],
    chapters: [
      {
        page: 124,
        title: ["Søknad eller klage","Applications and complaints","申请或申诉"],
        advice: ["Finn vedtaket og datoen du fikk det. Skriv hva du vil ha endret og hvorfor. Sjekk fristen og mottakeren i brevet.","Find the decision and date you received it. Explain what you want changed and why. Check the deadline and recipient in the letter.","找出决定书，记下收到日期，写明希望改变的内容和理由。核对期限和收件人。"],
        topic: 'complaints'
      },
      {
        page: 141,
        title: ["Innsyn og taushetsplikt","Access to records and confidentiality","查阅材料与保密"],
        advice: ["Be om dokumentene i saken din. Hvis du får avslag, spør hvilke deler som er holdt tilbake og hvorfor.","Request your case documents. If access is refused, ask what was withheld and why.","申请查阅案件材料。如被拒绝，询问哪些部分被保留以及原因。"],
        topic: 'access'
      },
      {
        page: 168,
        title: ["Visitasjon og kontroll","Searches","搜查与检查"],
        advice: ["Noter tidspunkt, hva som ble undersøkt og hvordan kontrollen foregikk. Be om å få vite grunnlaget for inngrepet.","Record when the search happened, what was searched and how. Ask what justified the search.","记下检查时间、对象和过程，询问采取这些措施的依据。"],
        topic: 'complaints'
      },
      {
        page: 178,
        title: ["Reaksjon etter et regelbrudd","Disciplinary action","违规处分"],
        advice: ["Be om vedtaket skriftlig. Sjekk hva fengselet mener skjedde og legg til din egen forklaring.","Request the decision in writing. Check the prison’s account and add your own explanation.","索取书面决定，核对监狱对事件的描述，并补充自己的说明。"],
        topic: 'complaints'
      },
      {
        page: 189,
        title: ["Isolasjon og utelukkelse","Isolation and exclusion","隔离与限制集体活动"],
        advice: ["Spør hvorfor du er holdt utenfor fellesskapet, hvor lenge det varer og når du kan få en ny vurdering.","Ask why you are separated from others, how long this will last and when it will be reviewed.","问清为何被隔离、持续多久以及何时重新评估。"],
        topic: 'complaints'
      },
      {
        page: 210,
        title: ["Tvangsmidler","Use of force","强制措施"],
        advice: ["Skriv ned hva som skjedde før, under og etter inngrepet. Be om begrunnelsen og kontakt helsetjenesten ved skade.","Record what happened before, during and after the incident. Ask for reasons and seek medical help if injured.","记录措施实施前、中、后的情况，要求说明理由。如有受伤，联系医护人员。"],
        topic: 'complaints'
      },
      {
        page: 394,
        title: ["Ny behandling av straffesaken","Reopening a criminal case","刑事案件重审"],
        advice: ["Har du nye opplysninger? Skriv hva de viser og hvordan de kan påvirke dommen. Ta dem med til en advokat.","Have new information? Explain what it shows and how it could affect the judgment. Take it to a lawyer.","有新证据吗？写明证据内容及其对判决可能产生的影响，再交给律师。"],
        topic: 'legal-help'
      },
      {
        page: 472,
        title: ["Menneskerettigheter","Human rights","人权"],
        advice: ["Beskriv inngrepet, hvor lenge det varte og hva det gjorde med deg. Spør en rådgiver hvilke klagemuligheter du har.","Describe what happened, how long it lasted and how it affected you. Ask an adviser about complaint options.","描述发生的事、持续时间和对你的影响，向咨询人员了解申诉渠道。"],
        topic: 'complaints'
      },
      {
        page: 508,
        title: ["Påvirke regler","Changing rules","推动规则改变"],
        advice: ["Beskriv regelen du vil endre, hvem den rammer og hva du foreslår i stedet. Send innspillet til en organisasjon eller politiker.","Explain which rule you want to change, who it affects and what you propose instead. Contact an organisation or elected representative.","说明想改变的规则、受影响的人和修改建议，联系社会组织或民选代表。"]
      },
      {
        page: 512,
        title: ["Jussbuss","Jussbuss","Jussbuss 法律援助"],
        advice: ["Sjekk når Jussbuss tar imot nye saker. Ha datoer, vedtak og spørsmålet ditt klart når du tar kontakt.","Check when Jussbuss accepts new cases. Have dates, the decision and your question ready.","查询 Jussbuss 接收新案件的时间，准备好日期、决定书和具体问题。"],
        topic: 'legal-help'
      },
      {
        page: 519,
        title: ["Organisasjoner og frivillige","Organisations and volunteers","社会组织与志愿者"],
        advice: ["Velg hva du trenger hjelp til. Spør om noen kan følge deg opp der du bor eller skal flytte til.","Identify what you need help with. Ask whether someone can support you where you live or plan to move.","明确需要哪种帮助，询问居住地或计划搬去的地方是否有人能提供后续支持。"],
        topic: 'follow-up'
      },
      {
        page: 524,
        title: ["Søke om rettferdsvederlag","Applying for ex gratia compensation","申请酌情补偿"],
        advice: ["Lag en tidslinje over det som skjedde og hvilke følger det fikk. Spør en rådgiver om denne ordningen passer saken din.","Make a timeline of events and their effects. Ask an adviser whether this scheme fits your case.","按时间顺序列出事件及其后果，咨询该补偿制度是否适用于你的案件。"],
        topic: 'legal-help'
      }
    ]
  },
  {
    film: 'transfer',
    label: ["Bytte soningssted eller ta pause","Transfers, alternatives and breaks","转监、其他服刑方式与暂停服刑"],
    chapters: [
      {
        page: 274,
        title: ["Soning på institusjon","Serving a sentence in a care facility","在治疗机构服刑"],
        advice: ["Spør om behandling på institusjon kan passe. Be om hjelp til å avklare plass, oppfølging og søknad.","Ask whether residential treatment could be suitable. Get help checking availability, support and how to apply.","询问是否适合在治疗机构服刑，了解名额、后续支持和申请方式。"],
        topic: 'treatment'
      },
      {
        page: 282,
        title: ["Soningsavbrudd","Sentence interruption","暂停服刑"],
        advice: ["Forklar hvorfor du trenger en pause, hvor lenge og hva som kan dokumentere behovet. Spør når du må møte igjen.","Explain why you need a break, how long and what evidence you can provide. Ask when you must return.","说明需要暂停的原因、时长和证明材料，确认何时必须返回。"]
      },
      {
        page: 287,
        title: ["Benådning","Pardon","赦免"],
        advice: ["Be en advokat vurdere om det er grunnlag for å søke. Finn frem dokumentasjon på de særlige forholdene i saken.","Ask a lawyer whether you have grounds to apply. Gather evidence of the exceptional circumstances in your case.","请律师评估是否有申请依据，收集说明特殊情况的材料。"],
        topic: 'legal-help'
      },
      {
        page: 292,
        title: ["Flytting mot din vilje","Involuntary transfer","非自愿转监"],
        advice: ["Be om et skriftlig vedtak. Forklar hva flyttingen betyr for besøk, behandling eller skole, og sjekk klagefristen.","Request a written decision. Explain the impact on visits, treatment or study and check the appeal deadline.","索取书面决定，说明转监对探视、治疗或学习的影响，核对申诉期限。"],
        topic: 'complaints'
      },
      {
        page: 296,
        title: ["Søke om overføring","Requesting a transfer","申请转监"],
        advice: ["Skriv hvilket sted du ønsker og hvorfor. Forklar hvordan flytting kan gjøre det lettere å få besøk eller behandling.","Name the place you want to move to and explain how it could improve access to visits or treatment.","写明希望转到哪里，以及转监如何方便探视或治疗。"]
      },
      {
        page: 303,
        title: ["Fotlenke","Electronic monitoring","电子脚环"],
        advice: ["Spør om vilkårene for elektronisk kontroll. Avklar bolig, aktivitet på dagtid og hva andre i hjemmet må samtykke til.","Ask about eligibility, housing, daytime activities and consent from other people in the home.","了解申请条件、住房、日间活动及同住人员需要同意的事项。"]
      },
      {
        page: 320,
        title: ["Soning hjemme","Serving your sentence at home","居家服刑"],
        advice: ["Be om å få vite hvilke ordninger som kan passe deg. Forklar hva du trenger av hjelp og hvordan hverdagen hjemme vil fungere.","Ask which arrangements might apply. Describe the support you need and how you would manage daily life at home.","询问适用的安排，说明所需支持及居家日常生活计划。"]
      },
      {
        page: 329,
        title: ["Soning i et annet land","Serving a sentence abroad","在国外服刑"],
        advice: ["Spør en advokat om overføring er mulig. Oppgi hvilket land du har tilknytning til og hvor familien din bor.","Ask a lawyer whether transfer is possible. Explain your ties to the country and where your family lives.","向律师咨询能否移交服刑，说明与该国的联系以及家人的居住地。"],
        topic: 'legal-help'
      },
      {
        page: 345,
        title: ["Forvaring","Preventive detention","预防性拘禁"],
        advice: ["Gå gjennom dommen med forsvareren. Spør om tidsrammen, eventuell minstetid og når du kan søke om prøveløslatelse.","Review the judgment with your lawyer. Ask about the time frame, any minimum term and when you can apply for parole.","与律师核对判决，了解期限、最低服刑时间及何时能申请假释。"],
        topic: 'legal-help'
      }
    ]
  },
  {
    film: 'release',
    label: ["Løslatelse, bolig og økonomi","Release, housing and money","出狱、住房与财务"],
    chapters: [
      {
        page: 375,
        title: ["Prøveløslatelse","Parole","假释"],
        advice: ["Be om datoen for vurderingen. Forbered en plan for bolig, aktivitet og oppfølging. Spør hvilke vilkår som kan gjelde.","Ask when your case will be reviewed. Prepare a plan for housing, activities and support. Ask about possible conditions.","确认审查日期，准备住房、活动和后续支持计划，了解可能的条件。"],
        topic: 'coordination'
      },
      {
        page: 385,
        title: ["Den første dagen ute","Your first day out","出狱第一天"],
        advice: ["Avklar hvor du skal sove, hvordan du kommer dit og hvem du kan ringe. Be om hjelp i god tid hvis du mangler bolig.","Plan where to sleep, how to get there and whom to call. Ask early for help if you have nowhere to stay.","安排住宿和交通，记下联系人。没有住处时尽早求助。"],
        topic: 'housing'
      },
      {
        page: 402,
        title: ["Gjeld og regninger","Debt and bills","债务与账单"],
        advice: ["Lag en oversikt over krav og frister. Be NAV om økonomisk rådgivning og spør kreditorene om betalingsutsettelse.","List what you owe and when it is due. Ask NAV for financial advice and creditors for extra time to pay.","列出欠款和期限，向 NAV 咨询财务问题，并向债权人申请延期付款。"],
        topic: 'debt'
      },
      {
        page: 422,
        title: ["Utvisning","Expulsion","驱逐出境"],
        advice: ["Finn brevet fra utlendingsmyndighetene. Sjekk fristen og kontakt advokat raskt. Fortell om familie og tilknytning til Norge.","Find the immigration letter. Check the deadline and contact a lawyer promptly. Explain your family and other ties to Norway.","找出移民部门的来信，核对期限，尽快联系律师，说明家庭情况及与挪威的联系。"],
        topic: 'legal-help'
      },
      {
        page: 449,
        title: ["Penger fra NAV","NAV benefits","NAV 福利"],
        advice: ["Fortell NAV når du skal inn eller ut av fengsel. Spør hva som skjer med ytelsene dine, og om du må søke på nytt.","Tell NAV when you will enter or leave prison. Ask what happens to your benefits and whether you need to reapply.","告知 NAV 入狱或出狱日期，询问福利会如何变化以及是否需要重新申请。"],
        topic: 'coordination'
      },
      {
        page: 465,
        title: ["Jobb etter soning","Work after prison","出狱后的工作"],
        advice: ["Be om dokumentasjon på arbeid og kurs i fengselet. Avtal et møte med NAV om jobb eller utdanning før løslatelse.","Ask for records of work and training in prison. Arrange a meeting with NAV about jobs or education before release.","索取狱中工作和培训证明，出狱前与 NAV 约谈就业或教育安排。"],
        topic: 'follow-up'
      }
    ]
  }
];

export function renderHandbook(view, language, selectTopic, openInterview) {
  const index = ['nb', 'en', 'zh'].indexOf(language);
  const local = (...texts) => texts[index];
  const section = document.createElement('section');
  section.className = 'handbook';
  const heading = document.createElement('h2');
  heading.tabIndex = -1;
  section.append(heading);
  view.append(section);

  function control(label, action, style = '') {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.className = style;
    button.addEventListener('click', action);
    return button;
  }

  function showGroups(focus = false) {
    heading.textContent = local('Hva gjelder det?', 'What do you need help with?', '你需要哪方面的帮助？');
    const grid = document.createElement('div');
    grid.className = 'handbook-groups';
    for (const group of groups) {
      grid.append(control(group.label[index], () => showGroup(group)));
    }
    const letter = control(local('Lag et brev', 'Write a letter', '写一封信'), openInterview, 'primary');
    section.replaceChildren(heading, grid, letter);
    if (focus) heading.focus();
  }

  function showGroup(group) {
    heading.textContent = group.label[index];
    const back = control(local('← Alle temaer', '← All topics', '← 所有主题'), () => showGroups(true), 'plain');
    const film = control(local('Se kort film', 'Watch a short video', '观看短片'), () => {
      const player = document.createElement('video');
      player.controls = true;
      player.playsInline = true;
      player.setAttribute('aria-label', group.label[index]);
      const path = '/assets/inmaite/' + group.film + '-' + language;
      const captions = document.createElement('track');
      captions.kind = 'captions';
      captions.srclang = language === 'zh' ? 'zh-Hans' : language;
      captions.label = local('Norsk', 'English', '简体中文');
      captions.src = path + '.vtt';
      captions.default = true;
      player.append(captions);
      player.src = path + '.mp4';
      film.replaceWith(player);
      player.focus();
      player.play().catch(() => {});
    });
    const list = document.createElement('div');
    list.className = 'handbook-chapters';
    for (const chapter of group.chapters) {
      const item = document.createElement('details');
      const title = document.createElement('summary');
      title.textContent = chapter.title[index];
      const text = document.createElement('p');
      text.textContent = chapter.advice[index];
      const source = document.createElement('a');
      source.href = handbook + '#page=' + chapter.page;
      source.target = '_blank';
      source.rel = 'noopener noreferrer';
      source.textContent = local(
        'Jussbuss · Fangehåndboka, side ' + chapter.page + ' (PDF)',
        'Jussbuss · Prison handbook, page ' + chapter.page + ' (PDF in Norwegian)',
        'Jussbuss · 服刑人员手册第 ' + chapter.page + ' 页（挪威语 PDF）'
      );
      item.append(title, text, source);
      if (chapter.topic) {
        item.append(control(local('Lag et brev om dette', 'Write a letter about this', '就此事写信'),
          () => selectTopic(chapter.topic), 'primary'));
      }
      list.append(item);
    }
    section.replaceChildren(heading, back, film, list);
    heading.focus();
  }

  showGroups();
}
