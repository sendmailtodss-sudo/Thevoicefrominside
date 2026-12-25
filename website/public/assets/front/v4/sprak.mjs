// Språkvalget på forsiden og i rommene.
export const language = () => { const l = document.documentElement.lang; return l.startsWith('zh') ? 'zh' : l.startsWith('en') ? 'en' : 'no'; };

// Språk: originalteksten huskes, så man kan bytte fram og tilbake. [engelsk, kinesisk]
const WORDS = {
 "Støtt galleriet": [
  "Support the gallery",
  "支持画廊"
 ],
 "Finn fristen og lag et klageutkast.": [
  "Find the deadline and draft your appeal.",
  "查看期限，起草申诉书。"
 ],
 "Skriv et brev om familie, økonomi, bolig eller helse.": [
  "Write a letter about family, money, housing or health.",
  "就家庭、经济、住房或健康问题写信。"
 ],
 "Finn temaer i en sladdet tekst.": [
  "Find topics in a redacted text.",
  "从已隐去个人信息的文本中找出主题。"
 ],
 "Stem på forslag": ["Vote on proposals","为提案投票"],
 "Stemmen fra innsiden — kunst, fortellinger og forandring": ["The Voice from Inside — art, stories and change","来自内部的声音 · 艺术、故事与改变"],
 "Hovedmeny": ["Main menu","主菜单"],
 "Fellesskapet": ["Community","互助社区"],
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
 "Fengselet: følg oss og mer": [
  "The prison: follow us and more",
  "监狱：关注我们及更多"
 ],
 "Galleriet: følg oss og mer": [
  "The gallery: follow us and more",
  "画廊：关注我们及更多"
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
 "Mer i InmAIte": [
  "More in InmAIte",
  "InmAIte 的更多内容"
 ],
 "Soningsplanlegger": [
  "Sentence planner",
  "服刑计划表"
 ],
 "99 problemer og 1 ass. direktør – boken": [
  "99 Problems and 1 Assistant Director – the book",
  "99个问题和1个副所长 – 书"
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
 "Får vi en bokavtale, deler vi 80 % av bokinntektene mellom alle som har skrevet innlegg. Du får to andeler for hvert innlegg som blir valgt, og én for hvert av de andre.": [
  "If we secure a book deal, we’ll share 80% of the book’s income among everyone who wrote a post. You’ll receive two shares for each post selected and one for each of your other posts.",
  "如果签订出版合同，我们会将本书收入的80%分给所有投稿人。每篇入选文章分得两份，每篇未入选文章分得一份。"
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
