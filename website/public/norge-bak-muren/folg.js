(()=>{
const h=document.querySelector('header');
const a=document.createElement('a');a.id='home';a.href='/';a.innerHTML='<img alt="" width="44" height="30" src="/assets/front/diamant.png">';h.prepend(a);
const T={nb:['Til forsiden','Følg svarene','Meld deg på nyhetsbrevet for å få nye deler på e-post. Du kan melde deg av når som helst.','Meld meg på','E-postadressen går til Substack.',['Sendt','Svarfrist','Svar','Ikke besvart','Oppfølging','Rettelse'],'Ingen ennå'],
en:['To the front page','Follow the replies','Sign up for the newsletter to get new parts by email. You can unsubscribe at any time.','Sign me up','Your email address goes to Substack.',['Sent','Reply wanted by','Reply','Not answered','Follow-up','Correction'],'None yet'],
zh:['返回首页','关注回复','订阅电子简报，通过电子邮件接收新内容。您可以随时取消订阅。','订阅','您的电子邮件地址将发送给 Substack。',['发送日期','期望回复日期','回复','未回答事项','后续跟进','更正'],'暂无']};
const sentDate={nb:'28. desember 2026',en:'28 December 2026',zh:'2026年12月28日'};
const sec=document.createElement('section');sec.id='follow';
document.getElementById('film').after(sec);
const code=()=>{const l=document.documentElement.lang;return l.startsWith('zh')?'zh':l.startsWith('en')?'en':'nb'};
function draw(){const t=T[code()];a.setAttribute('aria-label',t[0]);
sec.innerHTML='<h2>'+t[1]+'</h2><p>'+t[2]+'</p><a class="join" href="https://dagbokfrainnsiden.substack.com/subscribe" target="_blank" rel="noopener noreferrer">'+t[3]+'</a><p class="fine">'+t[4]+'</p>';
a.href=code()==='en'?'/en/':code()==='zh'?'/?lang=zh-Hans':'/';
document.querySelectorAll('.row .inner').forEach(x=>{const own=x.closest('[lang]');const k=own&&own!==document.documentElement?(own.lang.startsWith('zh')?'zh':own.lang.startsWith('en')?'en':'nb'):code();
let dl=x.querySelector('.log');if(!dl){dl=document.createElement('dl');dl.className='log';x.append(dl)}
dl.innerHTML=T[k][5].map((n,i)=>'<dt>'+n+'</dt><dd>'+(i===0?sentDate[k]:T[k][6])+'</dd>').join('')})}
function vis(){sec.hidden=document.getElementById('film').hidden}
draw();vis();
new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
new MutationObserver(vis).observe(document.getElementById('film'),{attributes:true,attributeFilter:['hidden']});
})();
