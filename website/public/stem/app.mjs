const lang = new URLSearchParams(location.search).get('lang');
const i = lang==='zh-Hans'?2:lang==='en'?1:0;
const t=(...x)=>x[i];
const proposals=[
 ['kroppsvisitasjon','','',
 t('Ingen avkledning på gruppemistanke','No strip searches on group suspicion alone','不得仅因集体受到怀疑就要求脱衣检查'),
 t('Bør det være forbudt å tvinge en innsatt til å kle av seg bare fordi noen på avdelingen kan ha brukt mobil eller hasj?','Should it be illegal to force someone to undress solely because someone on their wing may have used a phone or cannabis?','是否应禁止仅因怀疑同一监区有人使用手机或大麻，就强迫服刑人员脱衣？'),
 t('Krev en konkret begrunnelse for hver person. Dokumenter hvorfor et mindre inngripende tiltak ikke er nok.','Require an individual reason and a written explanation of why a less intrusive measure would not suffice.','须逐人说明具体理由，并书面解释为何侵扰更小的措施不足。')],
 ['barn','','',t('Et nytt besøk for barnet','A replacement visit for the child','为孩子另约探视时间'),
 t('Bør fengselet tilby en ny tid innen sju dager når det avlyser et avtalt besøk med barn?','Should the prison offer a new date within seven days when it cancels a child’s visit?','如果监狱取消了孩子的探视，是否应在七天内提出新的探视时间？'),
 t('Familien får et nytt forslag uten å måtte søke på nytt. Tidspunkt og kontaktform avtales med hensyn til barnet.','Offer a new appointment without requiring the family to reapply. Consider the child’s needs when arranging contact.','无需家属重新申请。应根据孩子的需要商定时间和联系方式。')],
 ['tvang','','',t('Etter bruk av tvang','After the use of force','使用强制措施之后'),
 t('Bør alle som har vært på sikkerhetscelle, få tilbud om en uavhengig gjennomgang?','Should everyone placed in a security cell be offered an independent review?','是否应让每位被关进安全监室的人都有机会接受独立复核？'),
 t('La den innsatte legge ved sin egen forklaring. En person som ikke deltok, går gjennom hendelsen og svarer skriftlig.','Let the person add their own account. Someone uninvolved reviews the incident and replies in writing.','允许当事人补充自己的陈述，由未参与事件的人审查并书面答复。')],
 ['musikkrom','2026-11-11-o-dog','O-Dog',t('Når musikkrommet stenger','When the music room closes','音乐室关闭时'),
 t('Bør fengselet tilby en ny økt når en avtalt time i musikkrommet faller bort på grunn av bemanning?','Should the prison offer a replacement session if staffing shortages cancel booked studio time?','若因人手不足取消已预约的音乐室活动，监狱是否应安排补课？'),
 t('Gi beskjed om neste ledige tid og hvem som har ansvar for å åpne rommet.','Tell participants when the room will be available and who is responsible for opening it.','告知参加者下次开放时间和负责人。')],
 ['svar','2026-11-09-vi-krever-svar','Vi krever svar!',t('Svar når et tilbud stenges','Reasons for closing a programme','说明活动暂停原因'),
 t('Bør fengselet gi alle berørte en skriftlig begrunnelse når en aktivitet stenges for hele avdelingen?','Should the prison explain in writing why an activity is suspended for an entire wing?','一项活动对整个监区暂停时，监狱是否应向受影响者作出书面说明？'),
 t('Oppgi hvem som tok avgjørelsen, hvor lenge den gjelder og når den skal vurderes på nytt.','State who decided, how long the suspension lasts and when it will be reviewed.','注明决定者、暂停期限及复核时间。')]];
const $=id=>document.getElementById(id);
const base='/stem/'+(i?'?lang='+lang:'');
document.documentElement.lang=['nb','en','zh-Hans'][i];
$('back').textContent='← '+t('Forsiden','Home','首页');
$('back').href=['/','/en/','/?lang=zh-Hans'][i];
$('title').textContent=t('Hva bør endres i fengsel?','What should change in prison?','监狱应该有哪些改变？');
$('options').setAttribute('aria-label',t('Velg forslag','Choose a proposal','选择提案'));
$('label').textContent=t('Velg forslag','Choose a proposal','选择提案');
$('why').textContent=t('Slik kan det gjøres','How it could work','具体做法');
$('result').textContent=t('Offentlige resultater','Public results','公开结果');
$('campaign').textContent=t('Del på Facebook','Share on Facebook','分享到 Facebook');
$('copy').textContent=t('Kopier teksten','Copy the text','复制文字');
$('sourceLabel').textContent=t('Inspirert av','Inspired by','灵感来自');
const ids = proposals.map(x=>x[0]);
const rules=[
 [28,t('Loven gir adgang til kroppsvisitasjon for å forebygge uorden eller straffbare handlinger. Direktoratets føringer krever en konkret og/eller individuell vurdering. Konkrete sikkerhetsopplysninger kan ha betydning selv om de ikke peker på én person.','The law allows body searches to prevent disorder or offences. Official guidance requires a concrete and/or individual assessment. Specific security information can matter even if it does not identify one person.','为预防扰乱秩序或犯罪，法律允许搜身。主管部门要求结合具体情况或个人情况评估。即使未指向特定个人，具体安全信息也可能具有参考价值。')],
 [31,t('Besøk er utgangspunktet, men kan begrenses. Barnets beste skal vektlegges. Fristen på sju dager er vårt forslag.','Visits are normally allowed, subject to restrictions. The child’s best interests matter. The seven-day period is our proposal.','原则上允许探视，但可能受到限制。应考虑儿童的最佳利益。七天期限是本提案的建议。')],
 [38,t('Sikkerhetscelle er et tvangsmiddel. Bruk må være strengt nødvendig. Mindre inngripende tiltak må være forsøkt uten å føre frem eller åpenbart utilstrekkelige.','A security cell is a coercive measure. Its use must be strictly necessary. Less intrusive measures must have failed or be clearly inadequate.','安全监室属于强制措施。只有在确有必要，且侵扰更小的措施已失败或明显不足时，才可使用。')],
 [21,t('Fengselet skal legge til rette for fritidsaktiviteter, også kultur. Paragrafen gir ingen bestemt erstatningstime i et musikkrom.','Prisons must facilitate leisure activities, including cultural activities. The section does not specify replacement studio time.','监狱应为文化等休闲活动创造条件。该条款没有规定必须补回音乐室时段。')],
 [7,t('Saksbehandlingsreglene har unntak. Det kan blant annet være adgang til å holde tilbake deler av en begrunnelse. En felles driftsbeslutning er heller ikke alltid et enkeltvedtak.','There are exceptions to procedural rules. Parts of a decision’s reasons may be withheld. An operational decision for a whole wing is not necessarily an individual decision.','程序规则存在例外，部分决定理由可能不予公开。针对整个监区的管理措施也不一定属于个别行政决定。')]];
const choices=[t('For','For','赞成'),t('Mot','Against','反对'),t('Usikker','Unsure','不确定')];
const tr=(key,...words)=>$(key).textContent=t(...words);
tr('today','Dagens regler i korte trekk','Current rules in brief','现行规定概要');
tr('notice','En uavhengig meningsmåling. Én stemme per konto per forslag. Ingen BankID-kontroll. En person kan ha flere kontoer.','Independent poll. One vote per account per proposal. No BankID verification. One person may have several accounts.','独立民意调查。每个账号对每项提案可投一票。未经 BankID 验证，同一人可能有多个账号。');
tr('accountTitle','Logg inn for å stemme','Sign in to vote','登录投票');
tr('format','Bruk et kallenavn med 4–28 bokstaver a–z, tall eller understrek og et eget passord med minst 12 tegn. Vi ber ikke om e-post og kan ikke gjenopprette passordet.','Use a nickname of 4–28 letters a–z, numbers or underscores and a unique password of at least 12 characters. No email is collected. Lost passwords cannot be recovered.','昵称请使用4至28个英文字母、数字或下划线。使用至少12个字符的独立密码。我们不收集邮箱，密码无法找回。');
$('handle').labels[0].textContent=t('Kallenavn','Nickname','昵称');
$('password').labels[0].textContent=t('Passord','Password','密码');
tr('signin','Logg inn','Sign in','登录');tr('signup','Opprett konto','Create account','注册账号');
tr('legend','Din stemme','Your vote','你的投票');tr('logout','Logg ut','Sign out','退出');
tr('withdraw','Trekk stemmen','Withdraw vote','撤回选票');tr('erase','Slett konto','Delete account','删除账号');
tr('consentText','Jeg samtykker uttrykkelig til at valget mitt, som kan røpe politisk oppfatning, lagres knyttet til kontoen og inngår i offentlig statistikk. Jeg kan trekke det tilbake.','I explicitly consent to my choice, which may reveal political views, being stored with my account and included in public statistics. I can withdraw it.','我明确同意将可能反映政治观点的选项与账号关联存储，并计入公开统计。我可以撤回。');
tr('privacyTitle','Personvern og sletting','Privacy and deletion','隐私与删除');
tr('privacy','Frivillig deltakelse. Kontoen brukes til å begrense dobbeltstemming. Vi lagrer kallenavn, en passordhash og en intern konto-ID. Innlogging varer i opptil 12 timer med en nødvendig informasjonskapsel. Stemme og samtykkeversjon knyttes til ID-en. Grunnlaget for avstemningen er uttrykkelig samtykke. Bare tall publiseres, men endringer i små grupper kan røpe valg. Trekk stemmen eller slett konto og stemmer når du vil. Data beholdes til da eller til målingen avsluttes og kontoene avvikles. Vercel og Supabase leverer drift og database i Frankfurt. Tekniske logger kan inneholde IP-adresse. Et avledet kjennetegn brukes til kortvarig forsøkssperre. Kontakt oss for innsyn, retting, sletting eller flytting. Du kan klage til Datatilsynet.','Participation is voluntary. We keep a nickname, password hash and internal ID to limit repeat votes. A necessary session cookie lasts up to 12 hours. Votes and consent version are linked to your ID with explicit consent. Only counts are published. Changes in small groups can reveal choices. Withdraw a vote or delete the account and its votes at any time. Data remains until then or until the poll and accounts are closed. Vercel and Supabase provide hosting and database services in Frankfurt. Technical logs may include IP addresses. A derived identifier briefly limits attempts. Contact us for access, correction, deletion or portability. You may complain to Datatilsynet.','自愿参与。为限制重复投票，保存昵称、密码哈希和内部编号。必要的登录 Cookie 最长有效12小时。经明确同意，选项及同意版本关联至账号。只公布统计数字，小群体内数字变化仍可能透露个人选择。可随时撤票或删除账号及选票。数据保留至撤回、删除或投票和账号服务结束。Vercel 和 Supabase 在法兰克福提供托管和数据库服务。技术日志可能包括 IP 地址，短期使用派生标识限制尝试次数。可联系申请查阅、更正、删除或转移，也可向挪威数据保护局投诉。');
tr('controller','Behandlingsansvarlig · Daniel Stroenen','Controller · Daniel Stroenen','数据控制者 · Daniel Stroenen');
// Stemmeknappene står rett under spørsmålet. Konto spørres det om først når noen trykker.
const consentBox=$('consent').closest('label');
$('question').after(consentBox,$('votes'),$('receipt'),$('msg'),$('login'));
$('votes').setAttribute('role','group');$('votes').setAttribute('aria-label',t('Din stemme','Your vote','你的投票'));
let id,busy=false,signedIn=false,pending=null;
const mark=n=>[...$('votes').children].forEach((b,j)=>b.setAttribute('aria-pressed',String(j===n)));
const signedView=on=>{signedIn=on;consentBox.hidden=!on;$('receipt').hidden=!on;$('voting').hidden=!on};
async function run(action,fields={}){
 if(busy)return;
 busy=true;$('options').disabled=true;$('msg').textContent='';
 document.querySelectorAll('button').forEach(b=>b.disabled=true);
 const proposal=id;
 try{
  const response=await fetch('/stemme-api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,proposal,...fields}),cache:'no-store',redirect:'error'});
  const state=await response.json();
  if(!response.ok||state.error){throw new Error(state.error||'unavailable')}
  if(action==='logout'||action==='erase'){location.reload();return}
  signedView(state.signedIn);$('login').hidden=state.signedIn||pending==null;
  $('password').value='';$('consent').checked=false;
  $('withdraw').hidden=state.choice==null;
  $('receipt').textContent=state.choice==null?t('Velg ett svar.','Choose one answer.','请选择一项。'):t('Registrert','Recorded','已记录')+' · '+choices[state.choice];
  mark(state.signedIn?state.choice:pending);
  $('closed').textContent=state.count+(state.count===1?t(' stemme',' vote',' 票'):t(' stemmer',' votes',' 票'))+(state.totals?'':t(' · Fordeling vises fra fem stemmer.',' · Breakdown shown from five votes.',' · 满五票后公布分布。'));
  $('bars').replaceChildren();
  state.totals?.forEach((n,j)=>{const bar=document.createElement('progress');bar.value=n;bar.max=state.count;bar.setAttribute('aria-label',choices[j]);$('bars').append(choices[j]+' · '+n+' ('+Math.round(n*100/state.count)+'%)',bar)});
  if(action==='withdraw')tr('msg','Stemmen er trukket.','Vote withdrawn.','已撤票。');
  if((action==='login'||action==='signup')&&state.signedIn&&pending!=null){mark(pending);tr('msg','Du er inne. Kryss av samtykket og trykk «'+choices[pending]+'» for å sende stemmen.','You are signed in. Tick the consent box and press “'+choices[pending]+'” to send your vote.','已登录。请勾选同意，再按“'+choices[pending]+'”提交。')}
  if(action==='vote')pending=null;
  if(action==='vote')tr('msg','Stemmen er telt. Du kan endre den her.','Vote counted. You can change it here.','已计票，可在此修改。');
 }catch(e){
  if(e.message==='login'){signedView(false);$('login').hidden=false}
  $('msg').textContent=({account:t('Kontroller innloggingen eller velg et annet kallenavn.','Check your login or choose another nickname.','请核对登录信息或更换昵称。'),limit:t('For mange forsøk. Vent 15 minutter.','Too many attempts. Wait 15 minutes.','尝试过多，请等15分钟。'),login:t('Logg inn igjen.','Sign in again.','请重新登录。')})[e.message]||t('Fikk ikke bekreftet resultatet. Last inn på nytt.','Could not verify the result. Reload to check.','暂时无法确认结果，请刷新。');
 }finally{
  busy=false;$('options').disabled=false;document.querySelectorAll('button').forEach(b=>b.disabled=false);
  if(id!==proposal)run('state');
 }
}
$('auth').onsubmit=e=>{e.preventDefault();run(e.submitter?.value||'login',{handle:$('handle').value.toLowerCase(),password:$('password').value})};
$('logout').onclick=()=>run('logout');$('withdraw').onclick=()=>run('withdraw');
$('erase').onclick=()=>{if(confirm(t('Slette kontoen og alle stemmene dine permanent?','Permanently delete your account and all your votes?','永久删除账号和所有选票？')))run('erase',{confirm:true})};
choices.forEach((label,choice)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>{
 if(!signedIn){pending=choice;mark(choice);$('login').hidden=false;tr('msg','Du valgte «'+label+'». Logg inn eller opprett konto for å sende stemmen.','You chose “'+label+'”. Sign in or create an account to send your vote.','你选择了“'+label+'”。请登录或注册账号后提交。');$('handle').focus();return}
 if(!$('consent').checked){$('consent').focus();tr('msg','Les og bekreft samtykket først.','Read and confirm consent first.','请先阅读并勾选同意。');return}
 run('vote',{choice,consent:true});
};$('votes').append(b)});
for(const [key,,,heading] of proposals)$('options').add(new Option(heading,key));
$('options').onchange=()=>location.hash=$('options').value;
function show(){
 const row=proposals.find(x=>x[0]===location.hash.slice(1))||proposals[0];
 id=row[0];$('options').value=id;document.title=row[3]+' · '+$('title').textContent;
 $('question').textContent=row[4];$('detail').textContent=row[5];
 const [section,body]=rules[ids.indexOf(id)];$('rules').textContent=body;
 $('law').href='https://lovdata.no/lov/2001-05-18-21/§'+section;$('law').textContent='Lovdata § '+section+' ↗';
 $('extra').hidden=section!==28;$('extra').href='https://www.sivilombudet.no/wp-content/uploads/2020/10/Forelopig-foringer-om-undersokelse-av-innsatte-kroppsvisitasjon.pdf';$('extra').textContent=t('Føringer fra KDI','KDI guidance','KDI 指引')+' ↗';
 $('source').parentElement.hidden=!row[1];$('source').href='/dagbok/'+row[1]+'/'+(i===2?'?lang=zh-Hans':'');$('source').textContent=row[2]+' ↗';
 const link='https://thevoicefrominside.dev'+base+'#'+id;
 $('draft').value=row[4]+'\n\n'+row[5]+'\n\n'+t('Til justiskomiteen og partienes justispolitiske talspersoner. Vil dere støtte dette? Begrunn gjerne svaret.','To the justice committee and party spokespeople. Would you support this? Please explain.','请司法委员会和各党司法事务发言人回应。是否支持这项建议？请说明理由。')+'\n'+link+' #StemmenFraInnsiden';
 $('fb').href='https://www.facebook.com/sharer/sharer.php?u='+encodeURIComponent(link);$('fb').textContent=t('Del forslaget på Facebook','Share proposal on Facebook','在 Facebook 分享提案')+' ↗';
 $('copied').textContent='';$('sharing').open=false;
 document.querySelectorAll('nav a').forEach((a,j)=>{a.href=['/stem/','/stem/?lang=en','/stem/?lang=zh-Hans'][j]+'#'+id;if(i===j)a.setAttribute('aria-current','page')});
 pending=null;mark(null);signedView(false);$('login').hidden=true;$('msg').textContent='';$('bars').replaceChildren();$('closed').textContent='…';run('state');
}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('draft').value);$('copied').textContent=t('Kopiert','Copied','已复制')}catch{$('draft').select()}};
addEventListener('hashchange',show);show();
