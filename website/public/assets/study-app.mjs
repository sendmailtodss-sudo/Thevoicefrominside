import {hasRisk, topicCodes} from './study-privacy.mjs';
import { t as tr, uiLabel as labelFor, translateWorkNote, chinese } from './study-i18n.mjs';
import { CATEGORIES, STATE_LABELS, REVIEW_STATES, MAX_TEXT, reviewLocally, makePrivateWorkNote } from './study-core.mjs';

const zhMessages = {
  "Velg en .txt-fil på høyst 1 MB. PDF/OCR er ikke aktivert.": "请选择最大 1 MB 的 .txt 文件。",
  "Teksten er for lang. Bruk maksimalt 160 000 tegn i én lokal gjennomgang.": "文本过长。",
  "Tekstfilen er lest i denne fanen. Den er ikke lastet opp.": "文件仅在此页面读取，未上传。",
  "Filen kunne ikke leses.": "无法读取文件。",
  "Skjema, utdrag og arbeidsnotat er tømt. Dette er ikke en garanti for sikker sletting fra enheten.": "已清空表单和笔记，不保证设备上无痕迹。",
  "Arbeidsnotat for din gjennomgang": "私人核对笔记",
  "Treffene nedenfor er tekstutdrag, ikke konstaterte feil. Les hele dokumentet og relevante vedlegg. Ingen del av dette notatet går inn i teststatistikken.": "匹配的是原文片段。请核对全文及附件，结果不计入示例。",
  "Mulige paragrafhenvisninger i teksten (må kontrolleres manuelt): ": "需核对的条文：",
  "Ingen treff.": "未找到。",
  "Datoer gjenkjent: ": "识别出的日期：",
  "Ingen ordlyd gjenkjent med de faste søkereglene. Det betyr ikke at plikten er brutt.": "未匹配到相关词语，不能据此认定违规。",
  "Din foreløpige registrering": "初步判断",
  "Hva bør undersøkes, og hvorfor?": "需要核查什么？为什么？",
  "Hva taler imot mistanken, eller mangler?": "有何反证或缺失材料？",
  "Lokal gjennomgang er klar. Ingen juridisk sannsynlighet er beregnet.": "本地检查已完成，不提供法律判断。",
  "Teksten overskrider 160 000 tegn.": "超过16万个字符。",
  "Lim inn tekst eller velg en tekstfil først.": "请粘贴文字或选择文件。"
};
const t = key => chinese ? zhMessages[key] : tr(key);
const zhTopics = [
 ['法律依据与版本','请核查作出决定时适用的条文版本。'],
 ['理由和个案评估','事实、规定与结论如何关联？有没有相反的证据？'],
 ['通知与陈述机会','当事人何时以何种方式获得陈述机会？'],
 ['调查依据','有哪些文件和证词？缺少哪些材料？'],
 ['干预与替代措施','是否考虑替代方式、干预程度和持续时间？'],
 ['通知和签收','区分决定日期、发送日期与签收日期。'],
 ['申诉渠道和期限','核对本案适用的申诉渠道及期限。'],
 ['公正性','有无具体事实表明可能存在利益冲突？']
];
const translated = new Map(CATEGORIES.flatMap((c,i)=>[[c.title,zhTopics[i][0]],[c.question,zhTopics[i][1]]]));
for(const [i,state] of REVIEW_STATES.slice(0,3).entries()) translated.set(STATE_LABELS[state],['需进一步核查','未发现问题','材料不足'][i]);
const uiLabel = key => chinese ? translated.get(key) : labelFor(key);
const byId = id => document.getElementById(id);
const element = (tag, text, className) => { const node = document.createElement(tag); if (text !== undefined) node.textContent = text; if (className) node.className = className; return node; };
let localReview = null, readRevision = 0;
const source = byId('study-source'), reviewBox = byId('study-review');
function localStatus(message, error = false) { const node = byId('study-status'); node.textContent = message; node.classList.toggle('error', error); }
function download(name, data) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2) + '\n'], { type: 'application/json;charset=utf-8' }));
  const link = element('a'); link.href = url; link.download = name; document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const redacted = byId('study-redacted');
const verified = byId('study-verified');
const picker = byId('study-file');
const analyze = byId('study-analyze');
const langIndex = new URLSearchParams(location.search).get('lang') === 'zh-Hans' ? 2 : document.documentElement.lang === 'en' ? 1 : 0;
const words = (no,en,zh) => [no,en,zh][langIndex];
const warning = words('Mulig personopplysning. Fjern den før du fortsetter. Kontrollen finner ikke alt.', 'Possible personal data. Remove it before continuing. The check cannot detect everything.', '可能含有个人信息。请先删除。自动检查无法发现所有信息。');
const checkLabel = words('Jeg har sladdet navn, kontaktopplysninger, identifikasjonsnumre og detaljer som kan røpe hvem saken gjelder, også for andre personer.', 'I have redacted names, contact details, identifiers and details that could identify anyone, including other people in the document.', '我已遮盖姓名、联系方式、身份号码和其他可能识别当事人或第三方的信息。');
const verifyLabel = words('Jeg har kontrollert akkurat denne teksten på nytt før lokal analyse.', 'I have checked this exact text again before local analysis.', '我已在本地分析前重新核对这段文字。');
byId('study-redacted-label').textContent = checkLabel;
byId('study-verified-label').textContent = verifyLabel;
function updateGate() {
  byId('entry').hidden = byId('entry').disabled = !redacted.checked;
  picker.disabled = source.disabled = !redacted.checked;
  verified.disabled = !redacted.checked || !source.value.trim() || hasRisk(source.value);
  analyze.disabled = verified.disabled || !verified.checked;
}
function resetGate() {
  verified.checked = false;
  updateGate();
}
redacted.addEventListener('change', () => {
  if (!redacted.checked) clearLocal();
  resetGate();
});
verified.addEventListener('change', () => { invalidateReview(); updateGate(); });
function checkEdits() {
  readRevision++;
  invalidateReview();
  resetGate();
  localStatus(hasRisk(source.value) ? warning : '', hasRisk(source.value));
}

function invalidateReview() {
  localReview = null;
  reviewBox.replaceChildren(); reviewBox.hidden = true; byId('study-export-wrap').hidden = true;
}
function clearLocal() {
  redacted.checked = false;
  readRevision++; source.value = ''; byId('study-file').value = ''; byId('study-complete').checked = false;
  invalidateReview(); resetGate(); localStatus('');
}
clearLocal();
byId('study-local-form').addEventListener('submit', event => event.preventDefault());
source.addEventListener('input', checkEdits);
byId('study-authority').addEventListener('change', invalidateReview);
byId('study-complete').addEventListener('change', invalidateReview);
byId('study-file').addEventListener('change', async event => {
  const file = event.target.files?.[0];
  picker.value = '';
  if (!redacted.checked || !file) return;
  const version = ++readRevision;
  source.value = '';
  byId('study-complete').checked = false;
  invalidateReview();
  resetGate();
  if (!/\.txt$/i.test(file.name) || file.size > 1024 * 1024) { event.target.value = ''; localStatus(t('Velg en .txt-fil på høyst 1 MB. PDF/OCR er ikke aktivert.'), true); return; }
  try {
    const text = await file.text(); if (version !== readRevision) return;
    if (text.length > MAX_TEXT) { localStatus(t('Teksten er for lang. Bruk maksimalt 160 000 tegn i én lokal gjennomgang.'), true); return; }
    if (!redacted.checked || hasRisk(text)) { localStatus(warning, true); return; }
    source.value = text; resetGate(); localStatus(t('Tekstfilen er lest i denne fanen. Den er ikke lastet opp.'));
  } catch { if (version === readRevision) localStatus(t('Filen kunne ikke leses.'), true); }
});
byId('study-clear').addEventListener('click', () => { clearLocal(); localStatus(t('Skjema, utdrag og arbeidsnotat er tømt. Dette er ikke en garanti for sikker sletting fra enheten.')); });
window.addEventListener('pagehide', clearLocal);
window.addEventListener('pageshow', event => { if (event.persisted) clearLocal(); });
byId('study-analyze').addEventListener('click', () => {
  try {
    updateGate();
    if (analyze.disabled || hasRisk(source.value)) { invalidateReview(); return; }
    localReview = reviewLocally(source.value, { authority: byId('study-authority').value, completeMaterial: byId('study-complete').checked });
    reviewBox.replaceChildren(); reviewBox.hidden = false; byId('study-export-wrap').hidden = false;
    const intro = element('div', undefined, 'review-intro');
    intro.append(element('h3', t('Arbeidsnotat for din gjennomgang')), element('p', t('Treffene nedenfor er tekstutdrag, ikke konstaterte feil. Les hele dokumentet og relevante vedlegg. Ingen del av dette notatet går inn i teststatistikken.')), element('p', t('Mulige paragrafhenvisninger i teksten (må kontrolleres manuelt): ') + (localReview.sections.join(', ') || t('Ingen treff.'))), element('p', t('Datoer gjenkjent: ') + (localReview.dates.join(', ') || t('Ingen treff.'))));
    const codes = topicCodes(source.value);
    const summary = element('details');
    summary.append(element('summary', words('Se hva som kan kodes uten fritekst','Preview structured topics without the source text','预览不含原文的主题编码')));
    summary.append(element('p', words('Bare søketreff. Kodene blir ikke sendt eller lagret.','Keyword matches only. Codes are not sent or saved.','仅显示关键词匹配结果。不会发送或保存编码。')));
    const list = element('ul');
    for (const category of CATEGORIES) {
      if (codes.includes(category.id)) list.append(element('li', uiLabel(category.title)));
    }
    summary.append(list);
    reviewBox.append(intro, summary);
    for (const category of localReview.categories) {
      const card = element('details', undefined, 'review-card');
      card.append(element('summary', uiLabel(category.title) + ' (' + category.matches.length + ')'), element('p', uiLabel(category.question)));
      if (category.matches.length) for (const quote of category.matches) card.append(element('blockquote', quote));
      else card.append(element('p', t('Ingen ordlyd gjenkjent med de faste søkereglene. Det betyr ikke at plikten er brutt.'), 'small'));
      const stateLabel = element('label', t('Din foreløpige registrering')); stateLabel.htmlFor = 'review-state-' + category.id;
      const select = element('select'); select.id = stateLabel.htmlFor;
      for (const state of REVIEW_STATES.filter(s => s !== 'lawyer_confirmed_procedural_issue')) { const option = element('option', uiLabel(STATE_LABELS[state])); option.value = state; select.append(option); }
      select.value = 'not_assessable'; select.addEventListener('change', () => { category.reviewState = select.value; }); stateLabel.append(select);
      const grid = element('div', undefined, 'review-edit');
      for (const [field, title] of [['reviewerReason', t('Hva bør undersøkes, og hvorfor?')], ['counterevidence', t('Hva taler imot mistanken, eller mangler?')]]) {
        const label = element('label', title), area = element('textarea'); area.id = `review-${field}-${category.id}`; area.rows = 3; area.maxLength = 3000; label.htmlFor = area.id;
        area.addEventListener('input', () => { category[field] = area.value; }); label.append(area); grid.append(label);
      }
      card.append(stateLabel, grid); reviewBox.append(card);
    }
    localStatus(t('Lokal gjennomgang er klar. Ingen juridisk sannsynlighet er beregnet.'));
  } catch (error) { localStatus(error.message === 'TEXT_TOO_LONG' ? t('Teksten overskrider 160 000 tegn.') : t('Lim inn tekst eller velg en tekstfil først.'), true); }
});
byId('study-export').addEventListener('click', () => { if (localReview) download('rettsspeil-privat-arbeidsnotat.json', translateWorkNote(makePrivateWorkNote(localReview))); });

const labels = {
  "title": [
    "100 vedtak. 100 mennesker.",
    "100 decisions. 100 people.",
    "100 份决定，100 个人。"
  ],
  "intro": [
    "Hva ser vi når vi legger avslag på besøk ved siden av hverandre?",
    "What stands out when we compare refusals of prison visits?",
    "把探视申请被拒的决定放在一起，能看出什么？"
  ],
  "demo": [
    "Oppdiktet eksempel · ett vedtak per person",
    "Fictional example · one decision per person",
    "虚构示例 · 每人一份决定"
  ],
  "topics": [
    "Velg hva du vil undersøke",
    "Choose a pattern",
    "选择要查看的模式"
  ],
  "repeat": [
    "Sikkerhet som grunn",
    "Security cited",
    "安全理由"
  ],
  "deadline": [
    "Ingen frist i teksten",
    "No deadline in the text",
    "未写明期限"
  ],
  "alternative": [
    "Alternativ omtalt",
    "Alternative mentioned",
    "提到替代方案"
  ],
  "ex1": [
    "«Besøk avslås av sikkerhetshensyn.» Hva står det om den enkelte i resten av vedtaket?",
    "“The visit is refused for security reasons.” What does the rest of each decision say about the individual?",
    "“出于安全考虑，拒绝探视申请。”决定书的其余部分是否考虑了个人情况？"
  ],
  "ex2": [
    "Her står ingen klagefrist. Fikk personene fristen i et eget brev eller vedlegg?",
    "No appeal deadline appears here. Was it provided in a separate letter or attachment?",
    "这里没有写明申诉期限。是否通过其他信件或附件告知了期限？"
  ],
  "ex3": [
    "Disse tekstene nevner videobesøk. Hva avgjorde hvem som fikk tilbudet?",
    "These texts mention video visits. What determined who was offered one?",
    "这些文本提到了视频探视。哪些因素决定了谁能获得这种安排？"
  ],
  "same": [
    "Besøk avslås av sikkerhetshensyn.",
    "The visit is refused for security reasons.",
    "出于安全考虑，拒绝探视申请。"
  ],
  "other": [
    "Besøksrommet er stengt på grunn av reparasjon.",
    "The visiting room is closed for repairs.",
    "探视室因维修关闭。"
  ],
  "time": [
    "Klagefrist i dette eksemplet er 14 dager.",
    "This example gives a 14-day appeal deadline.",
    "本示例的申诉期限为14天。"
  ],
  "video": [
    "Videobesøk er vurdert.",
    "A video visit was considered.",
    "已考虑视频探视。"
  ],
  "result": [
    "av 100",
    "of 100",
    "/ 100"
  ],
  "group": [
    "Fengsel",
    "Prison",
    "监狱"
  ],
  "read": [
    "Les to eksempler",
    "Compare two examples",
    "对照两个示例"
  ],
  "legend": [
    "Én rute per person. Fylte ruter viser treff. Et mønster gir grunn til å stille spørsmål, men beviser ingen feil.",
    "One square per person. Filled squares are matches. A pattern raises questions but does not prove wrongdoing.",
    "每格代表一人。实心格为匹配结果。规律值得追问，但不能证明存在错误。"
  ],
  "local": [
    "Undersøk ditt eget vedtak",
    "Check your own decision",
    "查看自己的决定书"
  ],
  "private": [
    "Bare i denne fanen. Søk etter norske ord og temaer. Teksten sendes ingen steder og holdes utenfor eksemplet.",
    "Search for Norwegian terms in this tab only. Your text is never sent or added to the example.",
    "仅在此页面搜索挪威语关键词。文本不会发送或加入示例。"
  ],
  "remove": [
    "Fjern dette fra en kopi før du begynner",
    "Remove these from a copy before you start",
    "开始前，请从副本中删除以下信息"
  ],
  "who": [
    "Navn, underskrifter, telefon, e-post og adresser. Husk andre personer, også barn.",
    "Names, signatures, phone numbers, emails and addresses. Include other people, especially children.",
    "姓名、签名、电话、邮箱和地址，包括他人和儿童的信息。"
  ],
  "ids": [
    "Fødselsnummer, innsattnummer, saksnummer og andre ID-er.",
    "National ID, prisoner numbers, case numbers and other identifiers.",
    "个人身份号码、囚号、案号和其他标识。"
  ],
  "what": [
    "Datoer, steder, helseopplysninger og særtrekk som sammen kan avsløre hvem det gjelder. Kontrollen finner ikke alt.",
    "Dates, places, health details and combinations of clues that could identify someone. The check can miss details.",
    "日期、地点、健康信息及能推断身份的细节组合。自动检查可能有遗漏。"
  ],
  "authority": [
    "Hvem fattet vedtaket?",
    "Who made the decision?",
    "决定机构"
  ],
  "file": [
    "Åpne sladdet tekstfil (.txt, maks 1 MB)",
    "Open redacted text (.txt, max 1 MB)",
    "打开已脱敏文本（.txt，最大 1 MB）"
  ],
  "source": [
    "Lim inn sladdet tekst",
    "Paste redacted text",
    "粘贴已脱敏文本"
  ],
  "complete": [
    "Jeg har også sett på vedlegg og tidligere avgjørelser.",
    "I’ve also reviewed attachments and earlier decisions.",
    "我也已查看附件和此前的决定。"
  ],
  "submit": [
    "Undersøk teksten",
    "Check text",
    "检查文本"
  ],
  "clear": [
    "Tøm",
    "Clear",
    "清空"
  ],
  "save": [
    "Lagre privat arbeidsnotat",
    "Save private notes",
    "保存私人笔记"
  ],
  "warn": [
    "Notatet kan inneholde tekstutdrag. Sjekk før du deler det.",
    "Notes may contain excerpts. Review before sharing.",
    "笔记可能包含原文片段，请在分享前核对。"
  ],
  "help": [
    "Treff er søkeord, ingen juridisk vurdering.",
    "Matches are keywords, not a legal assessment.",
    "关键词匹配不构成法律评估。"
  ],
  "lang": [
    "Språk",
    "Language",
    "语言"
  ],
  "office0": [
    "Kriminalomsorgen",
    "Correctional Service",
    "惩教部门"
  ],
  "office1": [
    "NAV",
    "NAV",
    "NAV"
  ],
  "office2": [
    "Barnevernet",
    "Child welfare",
    "儿童福利机构"
  ],
  "office3": [
    "Statsforvalteren",
    "County Governor",
    "郡长办公室"
  ],
  "office4": [
    "Tilsynsrådet",
    "Supervisory Council",
    "监督委员会"
  ],
  "office5": [
    "Sivilombudet",
    "Parliamentary Ombud",
    "议会监察专员"
  ]
};
// Synthetic texts only. Each row stands for a different fictional visitor.
const L = key => labels[key][langIndex];
document.documentElement.lang = ['nb','en','zh-Hans'][langIndex];
for (const el of document.querySelectorAll('[data-label]')) el.textContent=L(el.dataset.label);
const lang = byId('language');
lang.value = String(langIndex);
lang.ariaLabel=L('lang');
lang.onchange=()=>location.assign(['/rettsspeil/','/en/rettsspeil/','/rettsspeil/?lang=zh-Hans'][lang.value]);
byId('back').href='/rom/inmaite/'+['','?lang=en','?lang=zh-Hans'][langIndex];
const fictional = Array.from({length:100}, (_,i)=>{
  const group = i < 50 ? 0 : 1, n = i % 50;
  const parts = [n*17%50 < [36,12][group] ? 'same' : 'other'];
  if(n*7%50 >= [6,16][group]) parts.push('time');
  if(n*11%50 < [9,27][group]) parts.push('video');
  return {group, text:parts.map(L).join(' ')};
});
const choices=[...document.querySelectorAll('.patterns button')];
function showPattern(index){
  choices.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
  const hit = row=>[row.text.includes(L('same')),!row.text.includes(L('time')),row.text.includes(L('video'))][index];
  const matches=fictional.filter(hit);
  byId('total').textContent=matches.length+' '+L('result');
  byId('question').textContent=L('ex'+(index+1));
  for(const group of [0,1]){
    const rows=fictional.filter(row=>row.group===group);
    const count=rows.filter(hit).length;
    byId('group'+group).textContent=L('group')+' '+['A','B'][group]+' · '+count+'/50 ('+count*2+' %)';
    byId('grid'+group).replaceChildren(...rows.map(row=>element('i','',hit(row)?'hit':'')));
  }
  byId('pair').replaceChildren(...[matches[0],fictional.find(r=>!hit(r))].map(r=>element('blockquote','#'+(fictional.indexOf(r)+1)+' · '+r.text)));
}
choices.forEach((b,i)=>b.onclick=()=>showPattern(i));
showPattern(0);
