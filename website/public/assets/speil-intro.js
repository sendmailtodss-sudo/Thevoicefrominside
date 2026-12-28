// Daniel 28.12: Rettsspeil er under utvikling, men skal presenteres profesjonelt. Ingen funn eller tall er påstått.
(()=>{const T={
nb:{merke:'Under utvikling',h:'Ett vedtak er én sak. Tusen vedtak kan vise et system.',i:'Står du alene med et avslag, ser det ut som det bare gjelder deg. Legger vi mange sladdede vedtak side om side, kan vi se det ingen ser hver for seg.',
 k:'Det Rettsspeil skal kunne vise',l:[['Samme ord, ulike mennesker','Er begrunnelsen skrevet for deg, eller er den kopiert?'],['Det som mangler','Står fristen, klageretten og vurderingen av ditt tilfelle i vedtaket?'],['Forskjellsbehandling','Får like saker ulikt svar, fra sted til sted eller fra år til år?'],['Tid','Hvor lenge går det før svaret kommer, og hvem venter lengst?']],
 m:'Makten ligger i å stå sammen',p:'Du kan be om innsyn i din egen sak. Når mange gjør det, og velger å dele en sladdet utgave, blir enkeltsaker til dokumentasjon som kan legges foran tilsyn, politikere og presse.',
 s:[['1','Be om innsyn i din egen sak.'],['2','Sladd navn, numre og alt som kan kjenne igjen deg eller andre.'],['3','Sammenlign, og still spørsmålene sammen.']],
 n:'I dag samles ingen vedtak inn. Du kan undersøke din egen tekst her, og eksempelet er oppdiktet. Et mønster gir grunn til å spørre, men beviser ikke i seg selv at noe er feil.',a:'Få hjelp til å be om innsyn'},
en:{merke:'Under development',h:'One decision is one case. A thousand decisions can reveal a system.',i:'Alone with a refusal, it looks as if it only concerns you. Put many redacted decisions side by side, and we can see what no one sees one at a time.',
 k:'What Legal Mirror is meant to show',l:[['Same words, different people','Was the reasoning written for you, or copied?'],['What is missing','Does the decision state the deadline, the right to appeal and an assessment of your case?'],['Unequal treatment','Do similar cases get different answers, from place to place or year to year?'],['Time','How long does an answer take, and who waits longest?']],
 m:'The power is in standing together',p:'You can request access to your own case. When many do, and choose to share a redacted copy, single cases become documentation that can be put before supervisory bodies, politicians and the press.',
 s:[['1','Request access to your own case.'],['2','Remove names, numbers and anything that could identify you or others.'],['3','Compare, and ask the questions together.']],
 n:'No decisions are collected today. You can check your own text here, and the example is fictional. A pattern raises questions but does not by itself prove that anything is wrong.',a:'Get help requesting access'},
zh:{merke:'开发中',h:'一份决定是一个个案。一千份决定可能显现出一套系统。',i:'独自面对一份拒绝决定时，看起来只与你有关。把许多经过遮盖处理的决定并排放在一起，就能看到单独看时看不到的东西。',
 k:'“法律之镜”将能呈现什么',l:[['同样的措辞，不同的人','理由是为你写的，还是照抄的？'],['缺少了什么','决定里是否写明期限、申诉权以及对你个案的评估？'],['区别对待','类似的案件是否因地点或年份不同而得到不同答复？'],['时间','要多久才能得到答复，谁等得最久？']],
 m:'力量在于团结',p:'你可以申请查阅自己的案卷。当许多人这样做，并选择分享经过遮盖的副本时，个案就能成为可以呈交监督机构、政界和媒体的记录。',
 s:[['1','申请查阅你自己的案卷。'],['2','删去姓名、号码以及任何可能识别你或他人的信息。'],['3','进行比较，一起提出问题。']],
 n:'目前不收集任何决定。你可以在这里检查自己的文本，示例为虚构内容。规律值得追问，但本身并不能证明存在错误。',a:'获取申请查阅的帮助'}};
const main=document.querySelector('main');if(!main)return;document.body.classList.add('sfi-speil');
const e=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x)n.textContent=x;return n};
const box=e('div','sp-intro');main.before(box);
const draw=()=>{const v=document.querySelector('#language')?.value,l=v==='2'?'zh':v==='1'?'en':v==='0'?'nb':(document.documentElement.lang.startsWith('en')?'en':document.documentElement.lang.startsWith('zh')?'zh':'nb'),t=T[l];
 const hero=e('div','sp-hero');hero.append(e('span','sp-merke',t.merke),e('h2','',t.h),e('p','sp-ingress',t.i));
 const kan=e('div','sp-kort');kan.append(e('h3','',t.k));const g=e('div','sp-rutenett');for(const [a,b] of t.l){const d=e('div','sp-rute');d.append(e('strong','',a),e('span','',b));g.append(d)}kan.append(g);
 const m=e('div','sp-kort sp-makt');m.append(e('h3','',t.m),e('p','',t.p));const ol=e('ol','sp-steg');for(const [nr,x] of t.s){const li=e('li');li.append(e('b','',nr),e('span','',x));ol.append(li)}
 const a=e('a','sp-knapp',t.a);a.href=l==='en'?'/en/custody-support/':'/soningshjelp/'+(l==='zh'?'?lang=zh-Hans':'');m.append(ol,a,e('p','sp-note',t.n));
 box.replaceChildren(hero,kan,m)};
draw();document.querySelector('#language')?.addEventListener('change',draw);setTimeout(draw,600);
new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
