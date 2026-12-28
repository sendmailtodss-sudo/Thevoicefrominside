// Språkvalget på forsiden og i rommene.
export const language = () => { const l = document.documentElement.lang; return l.startsWith('zh') ? 'zh' : l.startsWith('en') ? 'en' : 'no'; };

// Språk: originalteksten huskes, så man kan bytte fram og tilbake. [engelsk, kinesisk]
const WORDS = {
 "Vi anklager Kriminalomsorgen for å drive fengslene på en måte som systematisk bryter mennesker ned. Gang på gang blir det som skjer, forsvart med «lover og regler som gjelder i et fengsel».": [
  "We accuse the Norwegian Correctional Service of running prisons in a way that systematically wears people down. Time and again, what happens inside is justified by invoking “the laws and rules that apply in prison”.",
  "我们指责挪威惩教部门的监狱管理方式正在系统性地摧垮人。监狱里发生的事，一次又一次被冠以“监狱里适用的法律和规定”之名。"
 ],
 "Vi mener at fengslene altfor ofte tar imot mennesker med relativt håndterbare problemer og sender dem tilbake til samfunnet med alvorlige traumer, et opparbeidet hat mot myndighetene, opplevelser av seksuelle overgrep og i mange tilfeller en avhengighet av Subutex.": [
  "We believe that far too often, people enter prison with fairly manageable problems and return to society carrying severe trauma, a deep resentment of the authorities, experiences of sexual assault and, in many cases, a dependence on Subutex.",
  "我们认为，太多人入狱时面临的问题原本还可以应对，回到社会时，却带着严重的创伤、对当局积累的怨恨和遭受性侵犯的经历。许多人还对 Subutex 产生了依赖。"
 ],
 "Og så forventer vi at de skal fungere bedre i samfunnet enn de gjorde før de ble fengslet.": [
  "And then we expect them to cope better in society than they did before we locked them up.",
  "然后，我们却指望他们比入狱前更能适应社会。"
 ],
 "Hvorfor vi kaller det en «forretningsmodell»": [
  "Why we call it a “business model”",
  "我们为什么称之为“商业模式”"
 ],
 "Hvor mye bidrar systemet selv til overdosedødsfallene og kriminaliteten det er satt til å forebygge? Det er det vi vil undersøke.": [
  "How much does the system itself contribute to the overdose deaths and crime it is supposed to prevent? That’s what we want to investigate.",
  "这个本应预防犯罪和药物过量致死的制度，本身在多大程度上促成了这些悲剧？这正是我们想查清的问题。"
 ],
 "Når konsekvensene blir synlige, øker presset på politikerne. «Noen må gjøre noe.» Svaret blir gjerne mer politi, mer kontroll, strengere straffer og større fullmakter til staten.": [
  "When the consequences become visible, pressure mounts on politicians. “Someone has to do something.” The answer is often more police, tighter controls, harsher sentences and greater powers for the state.",
  "当后果显现，公众就会向政界施压：“总得有人做点什么。”而回应往往是增加警力、加强管控、加重刑罚，赋予国家更大的权力。"
 ],
 "Det er dette vi litt provoserende kaller en forretningsmodell. Vi bruker stadig mer på å behandle symptomene. Hvis årsakene får stå i fred, er systemet selv med på å skape behovet for sin egen vekst.": [
  "This is what we provocatively call a business model. We spend more and more treating the symptoms. If we leave the causes alone, the system itself helps create the demand for its own expansion.",
  "我们故意用了“商业模式”这个有点刺耳的说法。我们花越来越多的钱处理表象。如果根源始终无人触碰，制度本身就在为自己的扩张制造需求。"
 ],
 "Hva gjør vi for å hjelpe unge før de havner i fengsel? Og hvem følger deg opp når du går ut porten med angst, PTSD eller rusproblemer? Vi vil vite hva slags ettervern som faktisk kan forebygge overdoser og tilbakefall.": [
  "What are we doing for young people before they end up in prison? And who supports you when you walk out with anxiety, PTSD or substance use problems? We want to know what kind of support after release can actually prevent overdoses and reoffending.",
  "年轻人入狱前，我们能为他们做什么？当你带着焦虑、创伤后应激障碍（PTSD）或药物依赖走出监狱，谁会继续帮你？我们想知道什么样的出狱后支持能真正预防药物过量和再次犯罪。"
 ],
 "Innsynskrav fra innsiden": [
  "Requests for access from inside",
  "来自狱中的查阅资料申请"
 ],
 "Noe av det vi er mest stolte av, er at så mange innsatte fikk tro på at det nytter å si fra, dokumentere det de opplever og fortelle historiene sine.": [
  "One of the things we’re proudest of is that so many people in prison came to believe that speaking up, documenting what happens to them and telling their stories can make a difference.",
  "最让我们自豪的事之一，是许多服刑人员开始相信，站出来发声、记录自己的遭遇、讲述自己的故事，确实可能带来改变。"
 ],
 "Fra innsiden er det sendt flere innsynskrav.": [
  "Several requests for access to records have been sent from inside prison.",
  "服刑人员已从狱中提交多份查阅资料申请。"
 ],
 "Én dagbok, mange stemmer": [
  "One diary, many voices",
  "一本日记，许多人的声音"
 ],
 "Dagbok fra innsiden ble til i et norsk fengsel. Bak hvert innsattnummer er det et menneske som forteller sin egen historie.": [
  "Diary from Inside began in a Norwegian prison. Behind each inmate number is a person telling their own story.",
  "《狱中日记》诞生于挪威的一所监狱。每个囚号背后，都有一个人在讲述自己的故事。"
 ],
 "Her kan innsatte og tidligere innsatte fortelle hva som skjedde på avdelingen, i luftegården eller da de ba om hjelp. Der vi kan legge fram vedtak, svar og rapporter, skal du kunne lese dem sammen med innlegget. Så kan du se hva den innsatte forteller, hva fengselet skriver, og selv vurdere om det henger sammen.": [
  "Here, current and former prisoners can describe what happened on their wing, in the exercise yard or when they asked for help. Where we can share decisions, replies and reports, you should be able to read them alongside the entry. Compare the person’s account with the prison’s and decide for yourself whether they add up.",
  "正在服刑和曾经服刑的人都可以在这里讲述监区里、放风场上或求助时发生的事。在可以公开决定书、答复和报告的情况下，我们希望让你对照日记一起阅读。服刑人员怎么说，监狱怎么写，两者是否吻合，由你自己判断。"
 ],
 "Bokplanen": [
  "The book we’re planning",
  "出书计划"
 ],
 "Får vi en bokavtale, skal en kurator velge ut 99 innlegg fra dagboken til «99 problemer og 1 ass. direktør». Dagboken fortsetter på nett, også for dem som ikke kommer med i boka.": [
  "If we secure a publishing deal, a curator will select 99 diary entries for “99 problemer og 1 ass. direktør” (99 Problems and One Assistant Director). The diary will continue online, including entries that don’t make the book.",
  "如果签下出版合同，将由一位策展人从日记中选出 99 篇文章，编入《99 problemer og 1 ass. direktør》（《99 个问题和一位副监狱长》）。网络日记将继续更新，未入选的文章也会保留。"
 ],
 "Planen er å dele 80 % av bokinntektene mellom alle som har skrevet innlegg. Har du minst én tekst i boka, får du to andeler til sammen, ellers én andel.": [
  "The plan is to share 80% of the book income among everyone who contributed entries. If at least one of your texts is in the book, you get two shares in total; otherwise you get one.",
  "我们计划把图书收入的 80% 分给所有投稿者。只要您有至少一篇文章入选本书，您总共获得两份；否则获得一份。"
 ],
 "Les om bokprosjektet": [
  "Explore the book project",
  "了解出书计划"
 ],
 "Én telefon ut": [
  "One phone call from prison",
  "从狱中打出的一通电话"
 ],
 "Når fengselet begrunner et alvorlig inngrep i livet ditt, skal du kunne svare med samme kraft. Punkt for punkt.": [
  "When a prison justifies a serious intrusion into your life, you should be able to answer with equal force. Point by point.",
  "当监狱为严重干预你生活的决定提出理由时，你也应该能够逐条作出同样有力的回应。"
 ],
 "Målet vårt er at alle innsatte skal kunne komme i gang med en klage med én kort telefon til noen de stoler på. Også den som sitter med et vedtak i hånda og verken har PC eller tilgang til nettet.": [
  "Our goal is for every prisoner to be able to start an appeal with one short call to someone they trust. Even if all they have is the decision on paper, with no computer or internet access.",
  "我们的目标是让每位服刑人员只需给信任的人打一个简短的电话，就能开始准备申诉。即使手里只有一份纸质决定书，没有电脑，也无法上网。"
 ],
 "Si at du har fått avslag på besøk fordi det mangler et vedlegg. Du mener du leverte det. Da må klagen få fram når du leverte det, hvem som tok imot det, og at du ber om at fengselet finner vedlegget og vurderer saken på nytt.": [
  "Suppose a visit was refused because an attachment was missing. You believe you handed it in. The appeal should say when you submitted it, who received it and that you want the prison to locate it and reconsider the decision.",
  "比如，监狱以缺少附件为由拒绝了探视申请，但你记得已经交过。申诉应写清你何时提交、谁接收了附件，并要求监狱查找附件，重新审查申请。"
 ],
 "Slik kan dere bruke Klagehjelp": [
  "How to use the appeal tool together",
  "怎样一起使用申诉助手"
 ],
 "Den du ringer, åpner Klagehjelp. Avtal om dere vil bruke høyttaler. Samtaler kan bli kontrollert. Hopp over navn og følsomme opplysninger.": [
  "The person you call opens the appeal tool. Agree whether to use speakerphone. Calls may be monitored. Leave out names and sensitive details.",
  "接电话的人打开申诉助手。双方先商量是否使用免提。通话可能受到监听，请略去姓名和敏感信息。"
 ],
 "Les opp begrunnelsen og klageveiledningen, noen setninger om gangen. Hjelperen kan bruke lokal talegjenkjenning der det støttes, eller skrive det du sier. Be om å få teksten lest tilbake.": [
  "Read out the reasons and appeal instructions a few sentences at a time. Your helper can use on-device speech recognition where supported or type what you say. Ask them to read it back.",
  "每次读几句决定理由和申诉说明。在设备支持的情况下，对方可以使用本地语音识别，也可以手动记录。请对方把文字读回来让你核对。"
 ],
 "Si hva som er feil, hva som mangler og hva du vil ha endret. Gå gjennom utkastet sammen. Sjekk fristen og hvor klagen skal sendes i vedtaket med en gang.": [
  "Explain what’s wrong, what’s missing and what you want changed. Review the draft together. Check the decision immediately for the deadline and where to send the appeal.",
  "说明哪里有误、遗漏了什么、你希望怎样修改。一起检查草稿。请立即核对决定书上的申诉期限和接收单位。"
 ],
 "Du kan få hjelp til å skrive og selv sende klagen. Skal en venn eller et familiemedlem opptre på dine vegne, må vedkommende som hovedregel legge fram skriftlig fullmakt. En telefon alene ordner ikke det. Klagehjelp lager et utkast. Dere må selv sende det inn.": [
  "You can get help drafting the appeal and submit it yourself. A friend or relative acting on your behalf generally needs to provide written authorisation. A phone call alone doesn’t arrange that. The tool prepares a draft. You or your representative must submit it.",
  "你可以请人帮忙起草，再自行提交。如果由亲友代理，通常需要出示书面授权书。仅凭电话不能完成授权。工具只生成草稿，须由你或代理人提交。"
 ],
 "Åpne Klagehjelp": [
  "Open the appeal tool",
  "打开申诉助手"
 ],
 "Hva mer kan InmAIte hjelpe deg med?": [
  "What else can InmAIte help you with?",
  "InmAIte 还能帮你做什么？"
 ],
 "Vi vil at du skal kunne finne ut hvilke rettigheter du har, også dem du ikke visste at du kunne spørre om. Du skal slippe å lese en hel håndbok for å finne ut hva du kan be om, hvem du skal spørre og hvordan du skal formulere det.": [
  "We want you to be able to find out what rights you have, including those you never knew to ask about. You shouldn’t have to read an entire handbook to work out what you can request, who to ask or how to put it into words.",
  "我们希望你能了解自己有哪些权利，哪怕是从没听说过的权利。你不应该为了弄清能申请什么、向谁申请、怎么写，就不得不读完整本手册。"
 ],
 "Hva må på plass før du skal inn? Hva kan du be om mens du soner? Hvem kan hjelpe deg med bolig, behandling eller økonomi før du slipper ut?": [
  "What do you need to arrange before going in? What can you ask for while serving your sentence? Who can help with housing, treatment or money before release?",
  "入狱前要安排什么？服刑期间可以提出哪些请求？出狱前，谁能帮你解决住房、治疗或经济问题？"
 ],
 "Velg det som gjelder deg. Med noen få trykk kan du for eksempel be om kontakt med NAV, et ansvarsgruppemøte eller hjelp til å holde kontakt med barna dine. Du får korte forklaringer fra Fangehåndboka og et brev du kan lagre som PDF eller skrive ut. Du kan bruke skjermtastaturet til navnet ditt.": [
  "Choose what applies to you. In a few clicks you can ask to speak with NAV, request a meeting with the services involved in your care or ask for help staying in touch with your children. You get short explanations based on the Prisoners’ Handbook and a letter to save as a PDF or print. You can enter your name using the on-screen keyboard.",
  "选出符合你情况的选项。点几下就可以请求联系挪威劳工与福利管理局（NAV）、召集负责你个案的各方开会，或寻求帮助与孩子保持联系。你可以阅读根据《囚犯手册》整理的简短说明，生成信件并保存为 PDF 或打印。姓名可用屏幕键盘输入。"
 ],
 "Åpne Soningshjelp": [
  "Open custody support",
  "打开服刑帮助"
 ],
 "Har andre fått samme avslag som deg? Fikk de samme begrunnelse? I dag kan du finne temaer i en tekst du har sladdet. Målet er å kunne sammenligne anonymiserte saker på tvers av fengsler. Vi har ikke åpnet for innsamling av vedtak.": [
  "Have others received the same refusal? Were the reasons the same? Today you can identify themes in text you’ve redacted. Our goal is to compare anonymised cases across prisons. We aren’t accepting decisions for collection.",
  "别人也收到过同样的拒绝吗？理由一样吗？目前，你可以从已遮盖个人信息的文字中提取主题。我们的目标是比较不同监狱的匿名案件。目前尚未开放决定书征集。"
 ],
 "Åpne Rettsspeil": [
  "Open Rettsspeil",
  "打开 Rettsspeil"
 ],
 "Et prosjekt som kan leve videre": [
  "A project that can carry on",
  "让这个项目延续下去"
 ],
 "Målet vårt er at de som har betrodd oss historiene sine, skal oppleve at det faktisk kommer noe ut av det. Vi vil at arbeidet skal kunne fortsette uavhengig av enkeltpersoner. Derfor trenger vi flere som vil bidra.": [
  "Our goal is for the people who trusted us with their stories to see something come of it. We want this work to continue without depending on any one person. That’s why we need more people to get involved.",
  "我们的目标是让把故事托付给我们的人看到切实的结果。我们希望这项工作能一直继续下去，不依赖于任何一个人。因此，我们需要更多人参与。"
 ],
 "Du kan lese et vedtak med et kritisk blikk, teste om en klage lar seg skrive på en kort telefonsamtale, eller bidra med kode. Hvis vi bruker KI til å finne motstridende begrunnelser, må den som leser, kunne sjekke kildene selv.": [
  "You can scrutinise a decision, test whether it’s possible to draft an appeal during a short call or contribute code. If we use AI to spot conflicting reasons, readers must be able to check the sources themselves.",
  "你可以仔细审读一份决定书，测试能否在一次简短通话中起草申诉，或贡献代码。如果我们用人工智能发现理由之间的矛盾，读者必须能够自行核对原始资料。"
 ],
 "Derfor holder vi arbeidet adskilt. Du kan støtte en kunstner eller arrangere et verksted uten å måtte stille deg bak kritikken vår. Vi står selv for det vi skriver om myndighetene.": ["That’s why we keep the two activities separate. You can support an artist or run a workshop without endorsing our criticism. We take responsibility for what we write about public authorities.", "所以我们把这两项工作分开。你可以支持艺术家或开设工作坊，无需认同我们的批评。我们对自己发表的有关公共机构的内容负责。"],
 "For å holde et musikkverksted i et fengsel må en organisasjon ofte samarbeide med fengselet. På den andre siden av denne nettsiden kan vi samtidig stille ledelsen i det samme fengselet kritiske spørsmål.": ["An organisation running a music workshop in a prison often needs to work with that prison. On the other side of this site, we may be challenging decisions by the very same prison management.", "一个机构要在监狱里开设音乐工作坊，往往需要监狱的配合。与此同时，本站的倡议板块可能正在质疑这所监狱管理层的决定。"],
 "Hvorfor har galleriet sin egen inngang?": ["Why does the gallery have its own entrance?", "为什么画廊有独立入口？"],
 "Alle. Du kan sende inn kunst og musikk, skrive, produsere eller hjelpe en annen med å få et verk ut til publikum. Du trenger ingen tilknytning til fengsel. Målet er også at innsatte skal kunne tjene penger på det de lager.": ["Anyone. You can submit art and music, write, produce or help someone reach an audience. You don’t need any connection to prison. We also want people in prison to be able to earn money from their work.", "任何人都可以投稿、写作、制作音乐，或帮助他人把作品带给观众。你无需有服刑经历。我们也希望服刑人员能通过创作获得收入。"],
 "Hvem kan bli med?": ["Who can take part?", "谁能参与？"],
 "Et bilde kan bli liggende i en celle. En låt kan bli på en harddisk. Jeg vil at den som har laget verket, skal få vise det fram og få navnet sitt på det, eller bruke et kunstnernavn.": ["A drawing can stay in a cell. A song can sit on a hard drive. I want the people who made them to reach an audience and get credit under their own name or a name they choose.", "一幅画可能一直留在牢房里，一首歌可能一直存在硬盘里。我希望创作者有机会展示作品，用本名或艺名署名。"],
 "Hvem får se det du lager mens du soner?": ["Who gets to see what you make in prison?", "你在狱中创作的作品，谁能看到？"],
 "Om galleriet": ["About the gallery", "关于画廊"],
 "Tilbake til forsiden": ["Back to home", "返回首页"],
 "Støtt aktivismen": ["Support our activism", "支持倡议行动"],
 "Du kan bidra med kode, kildekontroll og testing. Hvis vi bruker KI til å finne motstridende begrunnelser, må leseren kunne gå tilbake til kilden og sjekke selv.": ["You can contribute code, check sources and test tools. If we use AI to identify conflicting reasons, readers must be able to check the original sources themselves.", "你可以贡献代码、核实来源或测试工具。如果我们用人工智能找出互相矛盾的理由，读者必须能够回到原始资料自行核实。"],
 "Hvem må svare for vedtakene?": ["Who answers for these decisions?", "谁应当为这些决定负责？"],
 "Hvem følger deg opp hvis du går ut porten med angst, PTSD eller rusproblemer? Hvem må svare når noen dør av en overdose etter løslatelse? Vi vil undersøke hva isolasjon og krenkelser gjør med folk, hvordan unge kan få hjelp tidligere, og hva slags ettervern som kan forebygge overdoser og tilbakefall til kriminalitet.": ["Who helps you if you leave prison with anxiety, PTSD or substance use problems? Who answers when someone dies of an overdose after release? We want to investigate the effects of isolation and abuse, how young people can get help sooner and what support after release can prevent overdoses and reoffending.", "如果你带着焦虑、创伤后应激障碍或药物依赖走出监狱，谁会继续帮助你？有人出狱后因用药过量死亡，谁来回应？我们想了解隔离和侵犯尊严的经历对人的影响，如何让年轻人更早得到帮助，以及哪些出狱后的支持能预防用药过量和再次犯罪。"],
 "Hva skal du løslates til?": ["What are you coming home to?", "出狱后，等待你的是什么？"],
 "Om aktivismen": ["About our activism", "关于倡议行动"],
 "Støtt galleriet": [
  "Support the gallery",
  "支持画廊"
 ],
 "Finn fristen og lag et klageutkast.": [
  "Find the deadline and draft your appeal.",
  "查看期限，起草申诉书。"
 ],
 "Få korte svar fra Fangehåndboka.": [
  "Get short answers from the Prison Handbook.",
  "查看《服刑人员手册》的简明解答。"
 ],
 "Finn temaer i en sladdet tekst.": [
  "Find topics in a redacted text.",
  "从已隐去个人信息的文本中找出主题。"
 ],
 "Stem på forslag": ["Vote on proposals","为提案投票"],
 "The Voice from Inside – prison diary, book and art": ["The Voice from Inside – prison diary, book and art","来自内部的声音 · 监狱日记、书籍与艺术"],
 "Stemmen fra innsiden – fengselsdagbok, bok og kunst": ["The Voice from Inside – prison diary, book and art","来自内部的声音 · 监狱日记、书籍与艺术"],
 "Hovedmeny": ["Main menu","主菜单"],

 "Boken": ["Book","书籍"],
 "Hva skulle du ønske folk visste om livet i fengsel?": ["What do you wish people knew about life in prison?", "关于狱中生活，您最希望大家了解什么？"],
 "Vi vil samle 99 innlegg fra Dagbok fra innsiden i én bok.": ["We want to collect 99 posts from Diary from the Inside in one book.", "我们想把《来自内部的日记》中的99篇文章汇编成书。"],
 "Vi trenger jurister til å lese klageutkast og fagfolk som kan vurdere personvernet i Rettsspeil.": ["We need lawyers to review draft complaints and specialists to assess privacy in Rettsspeil.", "我们需要法律专业人士审阅申诉草稿，也需要专家评估 Rettsspeil 的隐私保护。"],
 "Vi kan foreløpig ikke ta imot penger.": ["We can’t accept donations yet.", "目前暂不接受捐款。"],
 "Kan dere hjelpe med bolig, rusproblemer eller et sted å møtes? Fortell oss hva dere tilbyr og hvor.": ["Can you help with housing, addiction or a place to meet? Tell us what you offer and where.", "您能提供住房帮助、成瘾支持或聚会场所吗？请告诉我们服务内容和所在地区。"],
 "Frivillige og organisasjoner": ["Volunteers and organisations", "志愿者和机构"],
 "Hva kan du bidra med før og etter løslatelse?": ["How can you help before and after release?", "您能在服刑人员获释前后提供什么帮助？"],
  "Kunst": [
    "Art",
    "美术"
  ],
  "Send inn": [
    "Submit work",
    "投稿"
  ],
  "Nettbutikk": [
    "Shop",
    "网店"
  ],
  "Forum": [
    "Forum",
    "互助论坛"
  ],
  "Støtt": [
    "Support",
    "支持"
  ],
  "Dagboken": [
    "Diary",
    "日记"
  ],
  "InmAIte": [
    "InmAIte",
    "InmAIte"
  ],
  "Rettsspeil": [
    "Rettsspeil",
    "Rettsspeil"
  ],
  "Galleri i 3D": [
    "3D gallery",
    "3D 画廊"
  ],
  "Musikk": [
    "Music",
    "音乐"
  ],
  "Verkstedet": [
    "Workshop",
    "工作坊"
  ],
  "Butikken": [
    "Shop",
    "商店"
  ],
  "Meny": [
    "Menu",
    "菜单"
  ],
  "Lukk": [
    "Close",
    "关闭"
  ],
 "99 problemer": [
  "99 Problems",
  "99个问题"
 ],
 "Del siden": ["Share page", "分享网页"],
 "Del på X": ["Share on X", "分享到X"],
 "Del galleriet": ["Share gallery", "分享画廊"],
 "Støtt prosjektet": [
  "Support us",
  "支持本项目"
 ],
 "Galleriet": [
  "The Gallery",
  "画廊"
 ],
 "Webshop": [
  "Web Shop",
  "网店"
 ],
 "Forumet": [
  "The Forum",
  "论坛"
 ],
 "Om oss": [
  "About us",
  "关于我们"
 ],
 "Kontakt": [
  "Contact",
  "联系"
 ],
 "Se på Facebook": [
  "View on Facebook",
  "在Facebook上查看"
 ],
 "Hit, men ikke lenger": [
  "This far, but no further",
  "到此为止"
 ],
 "På rastgården": [
  "In the exercise yard",
  "在放风场"
 ],
 "Alarmen!": [
  "The alarm!",
  "警报！"
 ],
 "Svaret mitt til regionen": [
  "My reply to the region",
  "我给大区的答复"
 ],
 "O-Dog": [
  "O-Dog",
  "O-Dog"
 ],
 "Vi krever svar!": [
  "We demand answers!",
  "我们要求答复！"
 ],
 "G.I. Joe": [
  "G.I. Joe",
  "G.I. Joe"
 ],
 "Fem minutter i skolegangen": [
  "Five minutes in the school corridor",
  "学校走廊里的五分钟"
 ],
 "Normalitetsprinsippet": [
  "The principle of normality",
  "正常化原则"
 ],
 "Kampsportutstyr · 500 fights": [
  "Martial arts gear · 500 fights",
  "格斗装备 · 500场比赛"
 ],
 "Når dørene til kunnskapen stenges": [
  "When the doors to knowledge close",
  "当知识之门关闭"
 ],
 "Skolebenken": [
  "The school bench",
  "课桌"
 ],
 "Treningsbeltet": [
  "The training belt",
  "训练腰带"
 ],
 "Fanger til gjenbruk": [
  "Prisoners for reuse",
  "可回收的囚犯"
 ],
 "LAR bak murene": [
  "Opioid treatment behind the walls",
  "高墙内的阿片类替代治疗"
 ],
 "GJENBRUK": [
  "REUSE",
  "再利用"
 ],
 "GJENBRUK II": [
  "REUSE II",
  "再利用 II"
 ],
 "UNDER OVERFLATEN": [
  "BELOW THE SURFACE",
  "表面之下"
 ],
 "Boken: 99 problemer og 1 ass. direktør": [
  "The book: 99 Problems and 1 Assistant Director",
  "书：99个问题和1个副所长"
 ],
 "Dagboken: nyeste innlegg øverst, rull for å se eldre innlegg": [
  "The diary: newest post at the top, scroll for older posts",
  "日记：最新文章在最上面，滚动查看更早的文章"
 ],
 "Fengselsporten med krone, skjold med diamant og stålbokstavene KriminalSorgen og Dagbok fra innsiden": [
  "The prison gate with a crown, a shield with a diamond and the steel letters KriminalSorgen and Diary from the inside",
  "监狱大门，有皇冠、带钻石的盾牌，以及钢制字母 KriminalSorgen 和“来自内部的日记”"
 ],
 "Galleriet fra filmen: en lys hvit hall med gullrammer, spørsmålstegn og en gyllen dør i enden": [
  "The gallery from the film: a bright white hall with gold frames, question marks and a golden door at the end",
  "电影中的画廊：明亮的白色大厅，金色画框、问号，尽头有一扇金门"
 ],
 "Fengselet: del siden og mer": [
  "The prison: share this page and more",
  "监狱：分享本页及更多"
 ],
 "Galleriet: del siden og mer": [
  "The gallery: share this page and more",
  "画廊：分享本页及更多"
 ],
 "Hovedmeny fengselet": [
  "Main menu, the prison",
  "主菜单：监狱"
 ],
 "Hovedmeny galleriet": [
  "Main menu, the gallery",
  "主菜单：画廊"
 ],
 "Kunstverk fra innsiden": [
  "Artworks from the inside",
  "来自内部的艺术作品"
 ],
 "Spill av filmen": [
  "Play the film",
  "播放影片"
 ],
 "Språk": [
  "Language",
  "语言"
 ],
 "Ikke lagt ut på Facebook ennå": [
  "Not on Facebook yet",
  "尚未发布到Facebook"
 ],
 "Liker:": [
  "Likes:",
  "点赞："
 ],
 "Kommentarer:": [
  "Comments:",
  "评论："
 ],
 "Se verket": [
  "See the work",
  "查看作品"
 ],
 "Kunstneren": [
  "The artist",
  "艺术家"
 ],
 "Del på Facebook": [
  "Share on Facebook",
  "分享到Facebook"
 ],
 "Diamanten: spill av filmen": [
  "The diamond: play the film",
  "钻石：播放影片"
 ],
 "Fengselet": [
  "The prison",
  "监狱"
 ],
 "Dagbok fra innsiden": [
  "Diary from the inside",
  "来自内部的日记"
 ],
 "Hopp til innholdet": [
  "Skip to content",
  "跳到内容"
 ],
 "Til forsiden": [
  "To the front page",
  "返回首页"
 ],
 "InmAIte – hjelp fra innsiden": [
  "InmAIte – help from the inside",
  "InmAIte – 来自内部的帮助"
 ],
 "Hva trenger du hjelp med?": [
  "What do you need help with?",
  "您需要什么帮助？"
 ],
 "Sladd navn, numre og andre kjennetegn før du bruker et vedtak.": [
  "Remove names, numbers and other identifying details before using a decision.",
  "使用决定书前，请隐去姓名、编号及其他身份信息。"
 ],
 "Klagehjelp": [
  "Complaint help",
  "申诉帮助"
 ],
 "Les vedtaket, finn fristen og få et klageutkast du kan sende.": [
  "Read the decision, find the deadline and get a draft complaint you can send.",
  "阅读决定、找到截止日期，并获得可寄出的申诉草稿。"
 ],
 "Start klagen": [
  "Start the complaint",
  "开始申诉"
 ],
 "Soningshjelp": [
  "Custody support",
  "服刑帮助"
 ],
 "Familie, penger, bolig og helse: velg tema og få et brev til rett mottaker.": [
  "Family, money, housing and health: choose a topic and get a letter to the right recipient.",
  "家庭、金钱、住房和健康：选择主题，获得写给相应机构的信件。"
 ],
 "Velg tema": [
  "Choose a topic",
  "选择主题"
 ],
 "Se hvilke temaer Rettsspeil finner i en sladdet tekst.": [
  "See which topics Rettsspeil finds in a redacted text.",
  "查看 Rettsspeil 能从已隐去身份信息的文本中识别出哪些主题。"
 ],
 "Prøv Rettsspeil": [
  "Try Rettsspeil",
  "试用 Rettsspeil"
 ],
 "99 problemer og 1 ass. direktør – bok om livet i fengsel": [
  "99 Problems and 1 Assistant Director – a book about prison life",
  "99个问题和1个副所长 · 关于监狱生活的书"
 ],
 "Boken 99 problemer og 1 ass. direktør, stående på et betonggulv i en celle": [
  "The book 99 Problems and 1 Assistant Director, standing on a concrete floor in a cell",
  "《99个问题和1个副所长》一书，立在牢房的水泥地上"
 ],
 "problemer": [
  "Problems",
  "个问题"
 ],
 "og 1 ass. direktør": [
  "and 1 Assistant Director",
  "和1个副所长"
 ],
 "Ufiltrerte historier fra innsatte i norske fengsler. Vi vil samle 99 innlegg fra Dagbok fra innsiden i én bok.": [
  "Unfiltered stories from people in Norwegian prisons. We want to bring 99 posts from Diary from the Inside together in one book.",
  "挪威监狱里服刑者的真实讲述。我们希望把《来自内部的日记》中的99篇文章汇编成书。"
 ],
 "Planlagt 2027": [
  "Planned for 2027",
  "计划于2027年"
 ],
 "Bidra med din historie": [
  "Share your story",
  "分享您的故事"
 ],
 "Les dagboken": [
  "Read the diary",
  "阅读日记"
 ],
 "Slik blir boken til": [
  "How the book is made",
  "这本书如何诞生"
 ],
 "Innsatte skriver": [
  "Inmates write",
  "囚犯写作"
 ],
 "Historiene publiseres i Dagbok fra innsiden, rå og ufiltrert.": [
  "The stories are published in Diary from the inside, raw and unfiltered.",
  "故事原汁原味地发表在《来自内部的日记》中。"
 ],
 "En kurator velger": [
  "A curator selects the stories",
  "编选人选稿"
 ],
 "Får vi en bokavtale, velger en kurator ut 99 innlegg til boken.": [
  "If we secure a book deal, a curator will select 99 posts for the book.",
  "如果签订出版合同，编选人将选出99篇文章收入书中。"
 ],
 "80 % til skribentene": [
  "80% for the writers",
  "作者共享80%的收入"
 ],
 "Får vi en bokavtale, deler vi 80 % av bokinntektene mellom alle som har skrevet innlegg. Har du minst én tekst i boka, får du to andeler til sammen, ellers én andel.": [
  "If we secure a book deal, we’ll share 80% of the book’s income among everyone who wrote a post. If at least one of your texts is in the book, you get two shares in total; otherwise you get one.",
  "如果签订出版合同，我们会将本书收入的80%分给所有投稿人。只要您有至少一篇文章入选本书，您总共获得两份；否则获得一份。"
 ],
 "Les fra boken": [
  "Read from the book",
  "阅读书摘"
 ],
 "Utdrag": [
  "Excerpts",
  "节选"
 ],
 "Støtt prosjektet – Fengselet": [
  "Support us – The prison",
  "支持本项目 – 监狱"
 ],
 "Støtt prosjektet – Galleriet": [
  "Support us – The gallery",
  "支持本项目 – 画廊"
 ],
 "Hjelp innsatte å bli hørt, få rettighetene sine og komme seg videre.": [
  "Help inmates to be heard, get their rights and move on.",
  "帮助囚犯被听见、获得应有的权利并重新开始。"
 ],
 "Organisasjoner og stiftelser": [
  "Organisations and foundations",
  "组织与基金会"
 ],
 "Støtt forebygging, ettervern og nye muligheter for innsatte.": [
  "Support prevention, aftercare and new opportunities for inmates.",
  "支持预防、出狱后的照护以及囚犯的新机会。"
 ],
 "Gi penger": [
  "Give money",
  "捐款"
 ],
 "Gaver og abonnement åpner når avtaler og betalingsløsning er på plass.": [
  "Donations and subscriptions open when agreements and a payment solution are in place.",
  "协议和付款方式就绪后，将开放捐款和订阅。"
 ],
 "Kommer": [
  "Coming",
  "即将推出"
 ],
 "Fagfolk": [
  "Professionals",
  "专业人士"
 ],
 "Jurister, journalister og forskere kan hjelpe med klagehjelp, Rettsspeil og boken.": [
  "Lawyers, journalists and researchers can help with complaints, Rettsspeil and the book.",
  "律师、记者和研究人员可以协助申诉、Rettsspeil 和本书。"
 ],
 "Kontakt prosjektet": [
  "Contact the project",
  "联系本项目"
 ],
 "Alt avtales med de som er med, før noe starter.": [
  "Everything is agreed with those involved before anything starts.",
  "一切都会在开始之前与参与者商定。"
 ],
 "Gi kreativiteten en vei videre.": [
  "Give creativity a way forward.",
  "为创造力开辟道路。"
 ],
 "Gi et studio, en mentor, materialer, en utstilling eller hjelp med produksjon.": [
  "Offer a studio, a mentor, materials, an exhibition or help with production.",
  "提供工作室、导师、材料、展览或制作方面的帮助。"
 ],
 "Salg og deling av inntekter åpner når avtaler, priser og betalingsløsning er på plass.": [
  "Sales and income sharing open when agreements, prices and a payment solution are in place.",
  "协议、价格和付款方式就绪后，将开放销售和收入分成。"
 ],
 "Kunstnere og skapere": [
  "Artists and creators",
  "艺术家与创作者"
 ],
 "Bli mentor, eller hjelp med miksing, film, design eller produksjon.": [
  "Become a mentor, or help with mixing, film, design or production.",
  "成为导师，或协助混音、影片、设计或制作。"
 ]
};
const PATTERNS = [[/INNSATT/g, ['INMATE', '囚犯']], [/Innsatt/g, ['Inmate', '囚犯']], [/, kommer$/, [', coming', '，即将推出']]];
export const column = () => ({ no: -1, en: 0, zh: 1 })[language()];
export const translate = (text, k) => {
  if (k < 0) return text;
  const key = text.trim();
  if (WORDS[key]) return text.replace(key, () => WORDS[key][k]);
  return PATTERNS.reduce((out, [pattern, to]) => out.replace(pattern, to[k]), text);
};
const texts = new WeakMap(), attributes = new WeakMap();
let changed = () => {}, title;
function setLanguage(lang) {
  document.documentElement.lang = { zh: 'zh-Hans', en: 'en' }[lang] || 'nb';
  const k = column();
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node; (node = walk.nextNode());) {
    if (node.parentElement.closest('.lang, #cap .name')) continue;
    if (!texts.has(node)) texts.set(node, node.nodeValue);
    node.nodeValue = translate(texts.get(node), k);
  }
  for (const el of document.querySelectorAll('body [aria-label], body [alt], body [title]')) {
    if (el.closest('.lang button')) continue;
    if (!attributes.has(el)) attributes.set(el, ['aria-label', 'alt', 'title'].filter(a => el.hasAttribute(a)).map(a => [a, el.getAttribute(a)]));
    for (const [name, value] of attributes.get(el)) el.setAttribute(name, translate(value, k));
  }
  // Engelsk tekst får engelske sider der de finnes. Kinesisk har ingen egne sider ennå.
  for (const el of document.querySelectorAll('[data-en]')) {
    const target = new URL(lang === 'en' ? el.dataset.en : el.dataset.no, location.href);
    if (lang === 'zh' && target.origin === location.origin) target.searchParams.set('lang', 'zh-Hans');
    el.href = lang === 'zh' && el.dataset.zh ? el.dataset.zh : target.href;
  }
  for (const b of document.querySelectorAll('.lang button')) b.setAttribute('aria-pressed', String(b.lang === lang));
  title ??= document.title;
  document.title = translate(title, k);
  changed();
}
for (const button of document.querySelectorAll('.lang button')) button.addEventListener('click', () => {
  setLanguage(button.lang);
  const url = new URL(location.href);
  if (url.searchParams.has('lang') || location.pathname === '/en/' || document.body.classList.contains('room')) {
    url.searchParams.set('lang', button.lang === 'zh' ? 'zh-Hans' : button.lang);
    history.replaceState(null, '', url);
  }
  try { localStorage.setItem('tvfi-lang', button.lang); } catch { /* Valget gjelder da bare nå. */ }
});

export function startLanguage(onChange = () => {}) {
  changed = onChange;
  document.querySelector('.lang').hidden = false;
  let saved = 'nb';
  try { saved = localStorage.getItem('tvfi-lang') || 'nb'; } catch { /* Norsk er standard. */ }
  const requested = new URLSearchParams(location.search).get('lang');
  if (location.pathname === '/en/') saved = 'en';
  if (requested === 'zh-Hans') saved = 'zh';
  if (requested === 'en' || requested === 'nb') saved = requested;
  if (saved !== 'nb' || location.pathname === '/en/') setLanguage(saved);
}
