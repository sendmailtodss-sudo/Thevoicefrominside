import {pdfButton} from './assets/inmaite/letters.mjs';
import {addDictation} from './assets/inmaite/dictation.mjs';
import { topics, interpretSituation, makeDraft } from './soningshjelp-catalog.mjs';
import { getSoningshjelpResources } from './soningshjelp-resources.mjs';
import { renderHandbook } from './soningshjelp-handbook.mjs';

const en = document.documentElement.lang === 'en';
const lang = en ? 'en' : 'no';
// Only fixed interface strings are translated. Letters remain in the recipient language.
const zh = !en && new URLSearchParams(location.search).get('lang') === 'zh-Hans';
const strings = {
  "Situasjonen": "当前情况",
  "Temaer": "主题",
  "Detaljer": "详细信息",
  "Neste steg": "下一步",
  "Brev": "信件",
  "Jeg soner en dom": "我正在服刑",
  "Jeg venter på å starte soningen": "我在等待入狱服刑",
  "Jeg sitter i varetekt": "我被羁押候审",
  "Jeg nærmer meg eller har kommet til løslatelse": "我即将获释或已经获释",
  "Annen situasjon / vil ikke oppgi": "其他情况或不愿透露",
  "soner en dom": "正在服刑",
  "venter på å starte soningen": "在等待入狱服刑",
  "sitter i varetekt": "被羁押候审",
  "nærmer deg eller har kommet til løslatelse": "即将获释或已经获释",
  "← Tilbake": "← 返回",
  "Hva trenger du å ordne?": "您需要办理什么？",
  "Skriv noen ord for å få forslag til temaer og opplysninger du kan bekrefte. Du kan også gå rett til temalisten.": "可用挪威语简述情况，系统会建议相关主题。您也可以直接查看主题列表。",
  "Situasjonen min (valgfritt)": "我的情况（选填）",
  "For eksempel: Jeg sitter i varetekt, har barn og har fått lavere inntekt.": "例如：Jeg sitter i varetekt, har barn og har fått lavere inntekt.",
  "Hva beskriver situasjonen din nå? (valgfritt)": "以下哪项符合您目前的情况？（选填）",
  "Se temaer →": "查看主题 →",
  "har barn": "有孩子",
  "har fått lavere inntekt": "收入减少了",
  "Jeg oppfatter at du ": "根据您的描述，您可能",
  "Opplysninger du vil bruke (valgfritt)": "要使用的信息（选填）",
  "Utelat soningssituasjonen": "不填写服刑情况",
  "Jeg har barn": "我有孩子",
  "Inntekten min har gått ned": "我的收入减少了",
  "Hvilke temaer passer?": "哪些主题与您有关？",
  "Velg temaene du vil arbeide med. Du kan velge både foreslåtte og andre temaer.": "可选择推荐的主题或其他主题。",
  "Mine temaer": "我的主题",
  "Forslag fra teksten din": "根据您的描述推荐",
  "Bekreft temaer →": "确认主题 →",
  "Hva bør brevene ta hensyn til?": "信中需要考虑哪些情况？",
  "Svar når du vet. Du kan gå videre med spørsmål åpne.": "只回答您清楚的问题，其余可留空。",
  "Opplysninger om barn (valgfritt)": "子女信息（选填）",
  "Hvordan er eventuelt barnebidrag ordnet?": "子女抚养费如何安排？",
  "Privat avtale": "私人协议",
  "Usikker / ikke aktuelt": "不确定或不适用",
  "Endring i økonomien": "经济状况变化",
  "Har du allerede en behandler eller behandlingskontakt? (valgfritt)": "您是否已有负责治疗的医护人员？（选填）",
  "Ja": "是",
  "Nei": "否",
  "Usikker": "不确定",
  "Behandler, team eller avdeling (valgfritt)": "医护人员、团队或科室（选填）",
  "For eksempel LAR-team, DPS eller fastlege": "例如 LAR 团队、DPS 或家庭医生",
  "Velg neste steg →": "选择下一步 →",
  "Hopp over detaljene": "跳过详细信息",
  "Slik kan du levere valgte brev": "如何递交所选信件",
  "Har du tilgang til BankID nå? (valgfritt)": "您现在能使用 BankID 吗？（选填）",
  "Bruk mottakerens offisielle kanal. Du kan også skrive ut brevet eller lagre det som PDF på neste steg.": "请使用收件方的官方渠道。下一步也可以打印或保存为 PDF。",
  "På neste steg kan du skrive ut brevet eller lagre det som PDF. Se mottakerens veiledning for papirskjema, postadresse eller en annen løsning uten BankID.": "下一步可以打印或保存为 PDF。请查阅收件方有关纸质表格、邮寄地址或无需 BankID 的说明。",
  "Hva vil du gjøre først?": "您想先做什么？",
  "Velg ett eller flere brev. Du får lese og endre hvert utkast.": "请选择一封或多封信。每份草稿均可阅读和修改。",
  "Passer svaret ditt. ": "与您的回答相符。",
  "Til: ": "收件人：",
  "Lag brevutkast →": "生成挪威语草稿 →",
  "Les og tilpass brevene dine": "阅读并修改信件",
  "Fyll inn det mottakeren trenger. Ved utskrift velger du skriver eller «Lagre som PDF». Send eventuelle brev selv.": "填写收件人需要的信息。打印时可选择打印机或保存为 PDF。请自行寄送。",
  "Avsender og returadresse (valgfritt)": "寄件人及回邮地址（选填）",
  "Svarene er endret siden du redigerte brevet. Behold teksten eller erstatt den med et nytt utkast.": "您修改信件后又更改了回答。可保留现有文本或换用新草稿。",
  "Behold min tekst": "保留我的文本",
  "Erstatt med nytt utkast": "换用新草稿",
  "Mottaker og postadresse": "收件人及邮寄地址",
  "Brevtekst": "正文",
  "Kopi av dette brevet (valgfritt)": "抄送（选填）",
  "Postadresse til ": "邮寄地址：",
  "Veiledning og kontaktveier": "指南及联系方式",
  "Skriv ut dette brevet / PDF": "打印此信或保存为 PDF",
  "Last ned brevet som PDF": "下载该信的 PDF 文件",
  "Last ned alle brevene i én PDF": "将全部信件下载为一个 PDF 文件",
  "Skriv ut alle brevene / PDF": "打印所有信件或保存为 PDF",
  "Fyll ut navn og velg hva fullmakten gjelder": "填写姓名并选择授权范围",
  "Ditt navn": "您的姓名",
  "Navn på fullmektigen": "代理人姓名",
  "Saken det gjelder": "相关事项",
  "Fullmakten utløper": "授权截止日期",
  "Hva kan fullmektigen gjøre?": "代理人可以做什么？",
  "Levere dette brevet": "递交这封信",
  "Motta svar på dette brevet": "接收这封信的回复",
  "Be om innsyn i den oppgitte saken": "申请查阅相关案件材料",
  "Sett inn fullmakten i brevteksten": "在正文中插入授权书",
  "Knappen erstatter brevteksten med valgene dine. Kontroller om tjenesten har eget skjema.": "此按钮会按您的选择替换正文。请确认有关部门是否有专用表格。",
  "Steg ": "步骤 ",
  " av ": " / ",
  "Tøm alle svar og brevutkast i denne fanen?": "清除此标签页中的所有回答及草稿？",
  "Svaret ditt er endret. Vi fjernet det tidligere valget av mottaker. Velg brevet du trenger nå.": "您的回答已更改，请重新选择所需信件。",
  "Ansvarsgruppemøte": "协调会议",
  "Forslag til ansvarsgruppemøte": "申请召开协调会议",
  "Barn og barnebidrag": "子女及抚养费",
  "Endring av barnebidrag hos Nav": "向 Nav 申请调整抚养费",
  "Forslag til endret privat bidragsavtale": "提议修改私人抚养费协议",
  "Økonomi og gjeld": "财务与债务",
  "Betalingsutsettelse eller midlertidig bero": "申请延期付款或暂缓催收",
  "Veiledning om gjeldsordning": "咨询债务重组",
  "BankID, post og fullmakt": "BankID、邮寄及授权",
  "Hjelp til å finne riktig innsendingsmåte": "咨询递交方式",
  "Utkast til avgrenset fullmakt": "有限授权书草稿",
  "Besøk og nettverk under og etter soning": "服刑期间及出狱后的探访与支持",
  "Forespørsel om besøk av en visitør": "申请志愿者探访",
  "Kontakt om Nettverk etter soning": "联系出狱后支持网络",
  "Ønske om oppfølging fra WayBack": "申请 WayBack 后续支持",
  "Rus, helse og behandlingskontakt": "成瘾、健康与治疗",
  "Forespørsel om behandlingsvei": "咨询治疗途径",
  "Kontakt med eksisterende behandler": "联系现有医护人员",
  "Klage på et vedtak eller forhold": "对决定或相关情况提出申诉",
  "Utkast til klage": "申诉信草稿",
  "Fri rettshjelp og annen juridisk hjelp": "免费法律援助及其他法律帮助",
  "Følgebrev til søknad om fri rettshjelp per post": "邮寄法律援助申请的附信",
  "Henvendelse om hjelp fra Jussbuss": "向 Jussbuss 求助",
  "Bolig": "住房",
  "Forespørsel om boligrådgivning": "申请住房咨询"
};
const t = (no, english) => en ? english : zh ? strings[no] ?? no : no;
const labelFor = label => t(label.no, label.en);
if (zh) {
  document.documentElement.lang = 'zh-Hans';
  document.title = '服刑帮助 · 来自高墙内的声音';
  const set = (selector, value) => document.querySelector(selector).textContent = value;
  set('.skip','跳到问题');
  set('.mast a','来自高墙内的声音');
  set('.intro a','← 返回 InmAIte');
  document.querySelector('.intro a').href='/rom/inmaite/?lang=zh-Hans';
  set('h1','服刑帮助');
  set('.intro p','选择主题，点开想了解的内容，查看简明解答和 Jussbuss《服刑人员手册》的对应页码。中文界面未经独立审核，收件人、参考资料和信件使用挪威语。');
  document.querySelector('#interview').setAttribute('aria-label','问题与信件');
  set('aside h2','如何使用您的回答');
  set('aside p','回答仅保留在此标签页中。请勿填写姓名或身份证号码。关闭或刷新页面后，回答会消失。');
  set('aside p:nth-of-type(2)','由您决定信件内容及收件人。寄出前请核对地址和期限。');
  set('#reset','清空回答');
  set('aside a','下载离线版（挪威语和英语，ZIP）');
  set('.mast [hreflang="zh-Hans"]','Norsk');
  document.querySelector('.mast [hreflang="zh-Hans"]').href='/soningshjelp/';
  document.querySelector('.mast [hreflang="zh-Hans"]').hreflang='nb';
}
const view = document.querySelector('#interview');
const reset = document.querySelector('#reset');
const stages = [
  t('Situasjonen', 'Your situation'), t('Temaer', 'Topics'),
  t('Detaljer', 'Details'), t('Neste steg', 'Next steps'), t('Brev', 'Letters')
];
const contexts = [
  ['prison', t('Jeg soner en dom', 'I am serving a sentence')],
  ['before', t('Jeg venter på å starte soningen', 'I am waiting to start my sentence')],
  ['remand', t('Jeg sitter i varetekt', 'I am on remand')],
  ['release', t('Jeg nærmer meg eller har kommet til løslatelse', 'I am approaching release or have been released')],
  ['other', t('Annen situasjon / vil ikke oppgi', 'Other situation / prefer not to say')]
];
const contextDescriptions = {
  prison: t('soner en dom', 'are serving a sentence'),
  before: t('venter på å starte soningen', 'are waiting to start serving your sentence'),
  remand: t('sitter i varetekt', 'are on remand'),
  release: t('nærmer deg eller har kommet til løslatelse', 'are approaching release or have been released'),
};
const deliveryActions = new Set([
  'child-nav', 'debt-pause', 'debt-advice', 'digital-id', 'authorisation', 'complaint', 'legal-aid', 'housing',
]);
const blank = () => ({
  situation: '', context: '', hasChildren: false, topics: [], income: [], bankid: '',
  existingTreatment: '', clinician: '', author: '',
});
let answers = blank();
let stage = 0;
let actions = [];
let letters = new Map();
const changedRecipients = new Set();

function node(tag, text = '', className = '') {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (className) el.className = className;
  return el;
}
function button(label, click, cls = '') {
  const b = node('button', label, cls);
  b.type = 'button';
  b.addEventListener('click', click);
  return b;
}
function field(parent, label, value, set, multiline = false) {
  const wrapper = node('label', '', 'field');
  const input = node(multiline ? 'textarea' : 'input');
  input.value = value;
  input.autocomplete = 'off';
  input.spellcheck = false;
  input.addEventListener('input', () => set(input.value));
  wrapper.append(node('span', label), input);
  parent.append(wrapper);
  return input;
}
function choices(parent, legend) {
  const group = node('fieldset');
  group.append(node('legend', legend));
  parent.append(group);
  return group;
}
function option(parent, name, id, label, checked, change, radio = false, note = '') {
  const row = node('label', '', 'option');
  const input = node('input');
  input.type = radio ? 'radio' : 'checkbox';
  input.name = name;
  input.value = id;
  input.checked = checked;
  input.addEventListener('change', () => change(input.checked));
  const text = node('span', label);
  if (note) text.append(node('small', note));
  row.append(input, text);
  parent.append(row);
}
function toggle(values, id, checked) {
  return checked ? [...new Set([...values, id])] : values.filter(item => item !== id);
}
function relevantActions() {
  return topics.filter(topic => answers.topics.includes(topic.id)).flatMap(topic => topic.actions);
}
function move(to) {
  stage = to;
  render();
  view.querySelector('h2').focus();
}
function title(text) {
  const h = node('h2', text); h.tabIndex = -1; view.append(h);
}
function nav(next, go, disabled = false) {
  const bar = node('div', '', 'navigation');
  if (stage > 0) bar.append(button(t('← Tilbake', '← Back'), () => move(stage - 1), 'plain'));
  if (next) {
    const forward = button(next, go, 'primary');
    forward.disabled = disabled;
    bar.append(forward);
  }
  view.append(bar);
  return bar;
}
function situation() {
  const progress = view.querySelector('.progress');
  progress.hidden = true;
  const interview = node('div');
  interview.hidden = true;
  renderHandbook(view, zh ? 'zh' : en ? 'en' : 'nb', topic => {
    answers.topics = toggle(answers.topics, topic, true);
    move(1);
  }, () => {
    view.querySelector('.handbook').hidden = true;
    progress.hidden = false;
    interview.hidden = false;
    interview.querySelector('h2').focus();
  });
  const first = view.childElementCount;
  title(t('Hva trenger du å ordne?', 'What do you need to sort out?'));
  view.append(node('p', t('Skriv noen ord for å få forslag til temaer og opplysninger du kan bekrefte. Du kan også gå rett til temalisten.', 'Write a few words to get suggestions for topics and details you can confirm. You can also go straight to the topic list.')));
  const input = field(view, t('Situasjonen min (valgfritt)', 'My situation (optional)'), answers.situation, v => answers.situation = v, true);
  input.maxLength = 12000;
  if (!zh) addDictation(input, view);
  input.placeholder = t('For eksempel: Jeg sitter i varetekt, har barn og har fått lavere inntekt.', 'For example: I am on remand, have children and my income has fallen.');
  const group = choices(view, t('Hva beskriver situasjonen din nå? (valgfritt)', 'Which describes your situation now? (optional)'));
  for (const [id, label] of contexts) option(group, 'context', id, label, answers.context === id, () => answers.context = id, true);
  nav(t('Se temaer →', 'Review topics →'), () => move(1));
  interview.append(...Array.from(view.children).slice(first));
  interview.prepend(button(zh ? '← 所有主题' : t('← Alle temaer', '← All topics'), () => move(0), 'plain'));
  view.append(interview);
}
function reviewFacts(interpretation) {
  const facts = [
    contextDescriptions[interpretation.context],
    interpretation.hasChildren && t('har barn', 'have children'),
    interpretation.reducedIncome && t('har fått lavere inntekt', 'have a lower income'),
  ].filter(Boolean);
  if (facts.length) {
    const summary = new Intl.ListFormat(en ? 'en-GB' : 'nb').format(facts);
    view.append(node('p', t('Jeg oppfatter at du ', 'My understanding is that you ') + summary + '.', 'note'));
  }

  const contextOptions = contexts.filter(([id]) =>
    id !== 'other' && (id === interpretation.context || id === answers.context));
  const showChildren = interpretation.hasChildren || answers.hasChildren;
  const showIncome = interpretation.reducedIncome || answers.income.includes('reduced');
  if (!contextOptions.length && !showChildren && !showIncome) return;
  const group = choices(view, t('Opplysninger du vil bruke (valgfritt)', 'Details you want to use (optional)'));
  if (contextOptions.length > 1) {
    for (const [id, label] of contextOptions) {
      option(group, 'confirmed-context', id, label, answers.context === id, () => answers.context = id, true);
    }
    option(group, 'confirmed-context', '', t('Utelat soningssituasjonen', 'Leave out my custody situation'),
      !answers.context, () => answers.context = '', true);
  } else {
    for (const [id, label] of contextOptions) {
      option(group, 'confirmed-context', id, label, answers.context === id, checked => {
        answers.context = checked ? id : '';
      });
    }
  }
  if (showChildren) {
    option(group, 'confirmed-details', 'children', t('Jeg har barn', 'I have children'), answers.hasChildren,
      checked => answers.hasChildren = checked);
  }
  if (showIncome) {
    option(group, 'confirmed-details', 'reduced', t('Inntekten min har gått ned', 'My income has fallen'),
      answers.income.includes('reduced'), checked => answers.income = toggle(answers.income, 'reduced', checked));
  }
}
function review() {
  title(t('Hvilke temaer passer?', 'Which topics fit?'));
  const interpretation = interpretSituation(answers.situation);
  reviewFacts(interpretation);
  view.append(node('p', t('Velg temaene du vil arbeide med. Du kan velge både foreslåtte og andre temaer.', 'Choose the topics you want to work on. You can select suggested or other topics.')));
  const group = choices(view, t('Mine temaer', 'My topics'));
  for (const topic of topics) option(group, 'topics', topic.id, labelFor(topic.label), answers.topics.includes(topic.id), checked => {
    answers.topics = toggle(answers.topics, topic.id, checked);
    forward.disabled = !answers.topics.length;
  }, false, interpretation.topics.includes(topic.id) ? t('Forslag fra teksten din', 'Suggested from your text') : '');
  const forward = nav(t('Bekreft temaer →', 'Confirm topics →'), () => {
    if (!answers.topics.includes('children')) {
      answers.income = answers.income.filter(id => id === 'reduced');
    }
    for (const id of changedRecipients) if (!answers.topics.includes(id)) changedRecipients.delete(id);
    if (!answers.topics.some(id => ['children','debt','housing'].includes(id))) answers.income = [];
    actions = actions.filter(id => relevantActions().some(action => action.id === id));
    move(2);
  }, !answers.topics.length).lastElementChild;
}
function details() {
  title(t('Hva bør brevene ta hensyn til?', 'What should the letters take into account?'));
  view.append(node('p', t('Svar når du vet. Du kan gå videre med spørsmål åpne.', 'Answer what you know. You can continue with questions unanswered.')));
  if (answers.topics.includes('children')) {
    const family = choices(view, t('Opplysninger om barn (valgfritt)', 'Details about children (optional)'));
    option(family, 'confirmed-details', 'children', t('Jeg har barn', 'I have children'), answers.hasChildren,
      checked => answers.hasChildren = checked);
    const group = choices(view, t('Hvordan er eventuelt barnebidrag ordnet?', 'How is any child maintenance arranged?'));
    for (const [id, label] of [['nav', 'NAV'], ['private', t('Privat avtale', 'Private agreement')], ['unsure', t('Usikker / ikke aktuelt', 'Unsure / does not apply')]]) {
      option(group, 'maintenance', id, label, answers.income.includes(id), () => {
        answers.income = [...answers.income.filter(v => !['nav','private','unsure'].includes(v)), id];
        // A different agreement may have a different addressee. Keep edits with their own letter.
        const selected = actions.filter(action => !['child-nav', 'child-private'].includes(action) || action === 'child-' + id);
        if (selected.length !== actions.length) changedRecipients.add('children');
        actions = selected;
      }, true);
    }
  }
  if (answers.topics.some(id => ['children','debt','housing'].includes(id))) {
    const group = choices(view, t('Endring i økonomien', 'Change in finances'));
    option(group, 'income', 'reduced', t('Inntekten min har gått ned', 'My income has fallen'), answers.income.includes('reduced'),
      checked => answers.income = toggle(answers.income, 'reduced', checked));
  }
  if (answers.topics.includes('treatment')) {
    const group = choices(view, t('Har du allerede en behandler eller behandlingskontakt? (valgfritt)', 'Do you already have a treatment contact? (optional)'));
    for (const [id, label] of [['yes', t('Ja', 'Yes')], ['no', t('Nei', 'No')], ['unsure', t('Usikker', 'Unsure')]]) {
      option(group, 'existing-treatment', id, label, answers.existingTreatment === id, () => {
        answers.existingTreatment = id;
        clinician.parentElement.hidden = id !== 'yes';
        if (id !== 'yes' && actions.includes('provider')) {
          actions = actions.filter(action => action !== 'provider');
          changedRecipients.add('treatment');
        }
      }, true);
    }
    const clinician = field(view, t('Behandler, team eller avdeling (valgfritt)', 'Clinician, team or department (optional)'),
      answers.clinician, value => answers.clinician = value);
    clinician.placeholder = t('For eksempel LAR-team, DPS eller fastlege', 'For example an LAR team, a DPS clinic or your GP');
    clinician.maxLength = 160;
    clinician.parentElement.hidden = answers.existingTreatment !== 'yes';
  }
  const bar = nav(t('Velg neste steg →', 'Choose next steps →'), () => move(3));
  bar.before(button(t('Hopp over detaljene', 'Skip these details'), () => move(3), 'plain'));
}
function deliveryOptions() {
  const section = node('section', '', 'note');
  section.append(node('h3', t('Slik kan du levere valgte brev', 'How to deliver your selected letters')));
  const group = choices(section, t('Har du tilgang til BankID nå? (valgfritt)', 'Can you use BankID now? (optional)'));
  for (const [id, label] of [['yes', t('Ja', 'Yes')], ['no', t('Nei', 'No')], ['unsure', t('Usikker', 'Unsure')]]) {
    option(group, 'bankid', id, label, answers.bankid === id, () => {
      answers.bankid = id;
      updateAdvice();
    }, true);
  }
  const advice = node('p');
  advice.setAttribute('role', 'status');
  const sources = node('ul');
  section.append(advice, sources);

  function updateAdvice() {
    advice.textContent = answers.bankid === 'yes'
      ? t('Bruk mottakerens offisielle kanal. Du kan også skrive ut brevet eller lagre det som PDF på neste steg.', 'Use the recipient’s official channel. You can also print the letter or save it as a PDF in the next step.')
      : t('På neste steg kan du skrive ut brevet eller lagre det som PDF. Se mottakerens veiledning for papirskjema, postadresse eller en annen løsning uten BankID.', 'In the next step you can print the letter or save it as a PDF. Check the recipient’s guidance for paper forms, a postal address or another option without BankID.');
  }

  view.append(section);
  return () => {
    const selected = actions.filter(id => deliveryActions.has(id));
    section.hidden = !selected.length;
    sources.replaceChildren();
    if (!selected.length) return;
    updateAdvice();
    const resources = new Map(selected.flatMap(id =>
      getSoningshjelpResources(id, en ? 'en' : 'nb')).map(resource => [resource.url, resource]));
    for (const resource of resources.values()) {
      const link = node('a', resource.label);
      link.href = resource.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      const item = node('li');
      item.append(link);
      sources.append(item);
    }
  };
}
function chooseActions() {
  title(t('Hva vil du gjøre først?', 'What would you like to do first?'));
  view.append(node('p', t('Velg ett eller flere brev. Du får lese og endre hvert utkast.', 'Choose one or more letters. You can read and edit each draft.')));
  for (const topic of topics.filter(item => answers.topics.includes(item.id))) {
    const group = choices(view, labelFor(topic.label));
    if (changedRecipients.has(topic.id)) group.append(node('p', t(
      'Svaret ditt er endret. Vi fjernet det tidligere valget av mottaker. Velg brevet du trenger nå.',
      'Your answer changed. Your previous recipient selection was cleared. Choose the letter you need now.'
    ), 'route-note'));
    const suggested = topic.id === 'children' && answers.income.find(value => ['nav', 'private'].includes(value));
    const preferred = suggested ? 'child-' + suggested
      : topic.id === 'treatment' && answers.existingTreatment === 'yes' ? 'provider' : null;
    const ordered = [...topic.actions].sort((a, b) => Number(b.id === preferred) - Number(a.id === preferred));
    for (const action of ordered) option(group, 'actions', action.id, labelFor(action.label), actions.includes(action.id), checked => {
      actions = toggle(actions, action.id, checked);
      if (checked && changedRecipients.delete(topic.id)) {
        group.querySelector('.route-note')?.remove();
      }
      forward.disabled = !actions.length;
      updateDelivery();
    }, false, (action.id === preferred ? t('Passer svaret ditt. ', 'Matches your answer. ') : '') + t('Til: ', 'To: ') + action.recipient[lang]);
  }
  const updateDelivery = deliveryOptions();
  updateDelivery();
  const forward = nav(t('Lag brevutkast →', 'Prepare letters →'), () => move(4), !actions.length).lastElementChild;
}
function drafts() {
  title(t('Les og tilpass brevene dine', 'Review and edit your letters'));
  view.append(node('p', t('Fyll inn det mottakeren trenger. Ved utskrift velger du skriver eller «Lagre som PDF». Send eventuelle brev selv.', 'Add what the recipient needs. When printing, select your printer or “Save as PDF”. You send any letters yourself.')));
  field(view, t('Avsender og returadresse (valgfritt)', 'Sender and return address (optional)'), answers.author, v => answers.author = v, true);
  for (const action of relevantActions().filter(a => actions.includes(a.id))) {
    const block = node('article', '', 'letter');
    block.append(node('h3', labelFor(action.label)));
    const { context, hasChildren, income, bankid, existingTreatment, clinician } = answers;
    const fresh = makeDraft(action.id, { context, hasChildren, income, bankid, existingTreatment, clinician }, lang);
    const defaultRecipient = action.id === 'provider' && existingTreatment === 'yes' && clinician.trim()
      ? clinician.trim() : action.recipient[lang];
    let letter = letters.get(action.id);
    if (!letter) {
      letter = {body:fresh, original:fresh, recipient:defaultRecipient, defaultRecipient, copies:[], copyAddresses:{}};
      letters.set(action.id,letter);
    } else if (fresh !== letter.original) {
      if (letter.body === letter.original) letter.body = fresh;
      else {
        const update = node('div', '', 'note');
        update.append(node('p', t('Svarene er endret siden du redigerte brevet. Behold teksten eller erstatt den med et nytt utkast.', 'Your answers changed after you edited this letter. Keep your text or replace it with a new draft.')));
        update.append(button(t('Behold min tekst', 'Keep my text'), () => { letter.original = fresh; update.remove(); }),
          button(t('Erstatt med nytt utkast', 'Replace with new draft'), () => {letter.body = fresh; letter.original = fresh; render();}));
        block.append(update);
      }
      if (letter.body === fresh) letter.original = fresh;
    }
    if (letter.recipient === letter.defaultRecipient) letter.recipient = defaultRecipient;
    letter.defaultRecipient = defaultRecipient;
    field(block, t('Mottaker og postadresse', 'Recipient and postal address'), letter.recipient, v => letter.recipient = v, true);
    const bodyField = field(block, t('Brevtekst', 'Letter text'), letter.body, value => letter.body = value, true);
    bodyField.className = 'letter-body';
    if (action.id === 'authorisation') addAuthorisationFields(block, letter, bodyField);
    if (action.copies?.length) {
      const group = choices(block, t('Kopi av dette brevet (valgfritt)', 'Copy of this letter (optional)'));
      for (const copy of action.copies) {
        option(group, action.id+'-copies', copy.id, copy.label[lang], letter.copies.includes(copy.id), checked => {
          letter.copies = toggle(letter.copies, copy.id, checked);
          address.parentElement.hidden = !checked;
        }, false, copy.purpose[lang]);
        const address = field(group, t('Postadresse til ', 'Postal address for ') + copy.label[lang],
          letter.copyAddresses[copy.id] || '', value => letter.copyAddresses[copy.id] = value, true);
        address.parentElement.hidden = !letter.copies.includes(copy.id);
      }
    }
    const resources = getSoningshjelpResources(action.id, en ? 'en' : 'nb');
    if (resources.length) {
      const guides = node('details', '', 'letter-guides');
      guides.append(node('summary', t('Veiledning og kontaktveier', 'Guidance and contact routes')));
      for (const resource of resources) {
        const link = node('a', resource.label, 'resource-link');
        link.href = resource.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        const row = node('p', '', 'resource');
        row.append(link, document.createTextNode(' · ' + resource.note));
        guides.append(row);
      }
      block.append(guides);
    }
    block.append(button(t('Skriv ut dette brevet / PDF', 'Print this letter / PDF'), () => printLetters([action])));
    block.append(pdfButton(t('Last ned brevet som PDF', 'Download letter as PDF'), () => asPages([action]), action.id));
    view.append(block);
  }
  if (actions.length > 1) view.append(pdfButton(t('Last ned alle brevene i én PDF', 'Download all letters in one PDF'),
    () => asPages(relevantActions().filter(a => actions.includes(a.id))), en ? 'letters' : 'brev'));
  nav(actions.length > 1 ? t('Skriv ut alle brevene / PDF', 'Print all letters / PDF') : null,
    () => printLetters(relevantActions().filter(a => actions.includes(a.id))));
}
function addAuthorisationFields(block, letter, bodyField) {
  const letterText = (no, english) => en ? english : no;
  const fields = node('details', '', 'letter-guides');
  fields.append(node('summary', t('Fyll ut navn og velg hva fullmakten gjelder', 'Enter names and choose the scope')));
  const form = letter.authorisation ||= {grantor:'', delegate:'', reference:'', until:'', scope:[]};
  for (const [key, label] of [
    ['grantor', t('Ditt navn', 'Your name')], ['delegate', t('Navn på fullmektigen', 'Name of representative')],
    ['reference', t('Saken det gjelder', 'Case reference')], ['until', t('Fullmakten utløper', 'Valid until')]
  ]) {
    const input = field(fields, label, form[key], value => form[key] = value);
    if (key === 'until') input.type = 'date';
    else input.maxLength = 240;
  }
  const group = choices(fields, t('Hva kan fullmektigen gjøre?', 'What may the representative do?'));
  const permissions = [
    ['deliver', letterText('Levere dette brevet', 'Deliver this letter')],
    ['receive', letterText('Motta svar på dette brevet', 'Receive the reply to this letter')],
    ['records', letterText('Be om innsyn i den oppgitte saken', 'Request access to records in this case')]
  ];
  for (const [id, label] of permissions) option(group, 'authorisation-scope', id, zh ? strings[label] : label, form.scope.includes(id),
    checked => form.scope = toggle(form.scope, id, checked));
  fields.append(button(t('Sett inn fullmakten i brevteksten', 'Insert the authorisation into the letter'), () => {
    const blank = '________________';
    const scope = permissions.filter(([id]) => form.scope.includes(id)).map(([,label]) => label);
    const until = form.until ? new Intl.DateTimeFormat(en ? 'en-GB' : 'nb-NO', {timeZone:'UTC'}).format(new Date(form.until+'T12:00:00Z')) : blank;
    const name = form.grantor.trim() || blank;
    const delegate = form.delegate.trim() || blank;
    const ref = form.reference.trim() || blank;
    const recipient = letter.recipient.trim() || blank;
    const body = [letterText('Jeg, ', 'I, ')+name+letterText(', gir ', ', authorise ')+delegate+letterText(' avgrenset fullmakt i saken ', ' to act in the case ')+ref+letterText(' hos ', ' with ')+recipient+'.',
      letterText('Fullmakten omfatter bare disse handlingene:', 'This authorisation is limited to the following actions:')+'\n'+(scope.length ? scope.map(item => '• '+item).join('\n') : blank),
      letterText('Fullmakten gjelder fra signering til ', 'Valid from signature until ')+until+'.',
      letterText('Sted og dato: ', 'Place and date: ')+blank, letterText('Fullmaktsgivers underskrift: ', 'Signature of the person granting authorisation: ')+blank].join('\n\n');
    bodyField.value=body; letter.body=body; bodyField.focus();
  }));
  fields.append(node('p', t('Knappen erstatter brevteksten med valgene dine. Kontroller om tjenesten har eget skjema.',
    'The button replaces the letter text with your choices. Check whether the service requires its own form.')));
  bodyField.closest('label').before(fields);
}
function asPages(selected) {
  const t = (no, english) => en ? english : no;
  preparePrint(selected);
  const printout = document.querySelector('#printout');
  const pages = Array.from(printout.children, article => ({
    title: article.querySelector('h2').textContent,
    paragraphs: Array.from(article.querySelectorAll('p'), p => p.textContent)
  }));
  printout.replaceChildren();
  return pages;
}
function printLetters(selected) {
  preparePrint(selected);
  window.print();
}
function preparePrint(selected) {
  const out = document.querySelector('#printout'); out.replaceChildren();
  for (const action of selected) {
    const letter = letters.get(action.id);
    const copies = (action.copies || []).filter(c => letter.copies.includes(c.id));
    for (const copy of [null, ...copies]) {
      const page = node('article');
      if (copy) {
        const address = letter.copyAddresses[copy.id];
        page.append(node('p', t('Kopi til ', 'Copy for ') + copy.label[lang] + (address ? '\n' + address : '')));
      }
      page.append(node('p', t('Fra: ', 'From: ') + (answers.author || '____________________')),
        node('p', t('Til: ', 'To: ') + (letter.recipient || '____________________')),node('h2',action.label[lang]),node('p',letter.body));
      if (copies.length) page.append(node('p', t('Kopi: ', 'Copies: ') + copies.map(c=>c.label[lang]).join(', ')));
      out.append(page);
    }
  }
}
window.addEventListener('beforeprint', () => {
  if (stage === 4 && !document.querySelector('#printout').childElementCount) {
    preparePrint(relevantActions().filter(action => actions.includes(action.id)));
  }
});
window.addEventListener('afterprint', () => document.querySelector('#printout').replaceChildren());
function render() {
  view.replaceChildren(); document.querySelector('#printout').replaceChildren();
  const progress = node('p',t('Steg ', 'Step ') + (stage+1) + t(' av ', ' of ') + stages.length + ' · ' + stages[stage], 'progress');
  view.append(progress);
  [situation, review, details, chooseActions, drafts][stage]();
  reset.hidden = false;
}
function clear() {
  answers = blank(); actions = []; letters = new Map(); changedRecipients.clear(); move(0);
}
reset.addEventListener('click', () => {
  if (window.confirm(t('Tøm alle svar og brevutkast i denne fanen?', 'Clear all answers and draft letters in this tab?'))) clear();
});
window.addEventListener('pageshow', event => { if (event.persisted) clear(); });
if (location.hash === '#fullmakt') {
  answers.topics = ['access'];
  actions = ['authorisation'];
  stage = 4;
}
render();
