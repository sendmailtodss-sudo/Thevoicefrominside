// Daniel 28.12: forumet er under utvikling og presenteres profesjonelt. Ingen innlegg samles inn.
(()=>{const T={
nb:{merke:'Under utvikling',h:'Et sted å snakke, også når nærmeste dør er langt unna.',i:'Bor du i utkanten, er nylig løslatt eller sitter hjemme og venter på en du er glad i, er det ikke alltid noen å gå til. Forumet skal være et rolig sted der du kan si det høyt og få svar fra mennesker som kjenner det igjen.',
 k:'Det forumet skal kunne være',l:[['Noen som forstår','Spør dem som har sittet inne, ventet utenfor eller stått i det samme.'],['Uavhengig av hvor du bor','En telefon er nok, enten du bor i en by eller langt ut på landet.'],['Uten navnet ditt','Du skal kunne delta med kallenavn og dele så lite eller så mye du vil.'],['Noe å skape sammen','Vis en tekst, et bilde eller en låt, og få svar fra andre som lager noe.']],
 m:'Trygt før det åpner',p:'Forumet åpner ikke før det finnes moderering, klare samtaleregler, vern av personopplysninger og en enkel måte å melde fra på. I dag samles ingen innlegg inn.',
 h2:'Trenger du noen å snakke med nå?',h2p:'Mental Helse Hjelpetelefonen: 116 123. Kirkens SOS: 22 40 00 40. Er det fare for liv, ring 113.',a:'Les samtalereglene',u:'/samtaleregler/'},
en:{merke:'Under development',h:'A place to talk, even when the nearest door is far away.',i:'If you live far out, have just been released or sit at home waiting for someone you love, there is not always anyone to turn to. The forum is meant to be a calm place where you can say it out loud and get an answer from people who recognise it.',
 k:'What the forum is meant to be',l:[['Someone who understands','Ask people who have been inside, waited outside or been through the same.'],['Wherever you live','A phone is enough, whether you live in a city or far out in the countryside.'],['Without your name','You should be able to take part under a nickname and share as little or as much as you like.'],['Something to make together','Show a text, a picture or a song, and hear from others who make things.']],
 m:'Safe before it opens',p:'The forum will not open until there is moderation, clear discussion rules, protection of personal data and a simple way to report problems. No posts are collected today.',
 h2:'Need to talk to someone now?',h2p:'Mental Helse helpline: 116 123. Kirkens SOS crisis line: 22 40 00 40. If a life is in danger, call 113. These are Norwegian numbers.',a:'Read the discussion rules',u:'/en/discussion-rules/'},
zh:{merke:'开发中',h:'一个可以说话的地方，即使最近的那扇门离你很远。',i:'如果你住在偏远地区、刚刚获释，或在家中等待你爱的人，并不总有可以倾诉的对象。论坛将是一个平静的地方，你可以把话说出来，并得到能感同身受的人的回应。',
 k:'论坛将能成为什么',l:[['懂你的人','向曾经服刑、在外等待或有过同样经历的人提问。'],['无论你住在哪里','一部手机就够了，无论你住在城市还是偏远乡村。'],['无需真实姓名','你可以用昵称参与，分享多少由你决定。'],['一起创作','展示一段文字、一幅画或一首歌，听听其他创作者的回应。']],
 m:'安全就绪后才开放',p:'在具备内容管理、清晰的讨论规则、个人信息保护和简便的举报方式之前，论坛不会开放。目前不收集任何帖子。',
 h2:'现在就需要找人谈谈？',h2p:'挪威心理健康热线：116 123。Kirkens SOS 危机热线：22 40 00 40。如有生命危险，请拨打 113。以上均为挪威号码。',a:'阅读讨论规则',u:'/samtaleregler/?lang=zh-Hans'}};
const box=document.querySelector('#forum');if(!box)return;
const e=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x)n.textContent=x;return n};
const lang=()=>{const q=new URL(location.href).searchParams.get('lang')||document.documentElement.lang;return q.startsWith('zh')?'zh':q.startsWith('en')||location.pathname.startsWith('/en/')&&!q.startsWith('zh')?'en':'nb'};
let last;const draw=()=>{const l=lang();if(l===last)return;last=l;const t=T[l];
 const hero=e('div','fo-hero');hero.append(e('span','fo-merke',t.merke),e('h1','',t.h),e('p','fo-ingress',t.i));
 const k=e('section','fo-kort');k.append(e('h2','',t.k));const g=e('div','fo-rutenett');for(const [a,b] of t.l){const d=e('div','fo-rute');d.append(e('strong','',a),e('span','',b));g.append(d)}k.append(g);
 const m=e('section','fo-kort');const a=e('a','fo-knapp',t.a);a.href=t.u;m.append(e('h2','',t.m),e('p','',t.p),a);
 const h=e('section','fo-kort fo-hjelp');h.append(e('h2','',t.h2),e('p','',t.h2p));
 box.replaceChildren(hero,k,m,h)};
draw();new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
