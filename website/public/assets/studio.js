
const q=s=>document.querySelector(s),audio=q('audio'),slider=q('input'),play=q('.play'),tracks=[['The Beach','the-beach',313],['R.I.C.O','rico',238],['Time Travel Beats','time-travel-beats',229]];
const langButtons=[...document.querySelectorAll('.lang button')];
let index=0,lang=0;
const t=(...choices)=>choices[lang],clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const rows=tracks.map(([name,slug,duration],i)=>{
 const row=document.createElement('li');row.innerHTML='<button><small></small><strong>'+name+'</strong><time>'+clock(duration)+'</time></button>';
 q('ol').append(row);row.firstChild.onclick=()=>i===index?toggle():select(i,true);return row.firstChild
});
function draw(){
 const active=!audio.paused;
 rows.forEach((row,i)=>{row.firstChild.textContent=index===i&&active?'Ⅱ':index===i?'▶':'0'+(i+1);row.setAttribute('aria-current',String(i===index));row.setAttribute('aria-label',(index===i&&active?t('Pause','Pause','暂停'):t('Spill','Play','播放'))+' '+tracks[i][0])});
 play.innerHTML='<svg viewBox="0 0 24 24"><path d="'+(active?'M5 3H10V21H5ZM14 3H19V21H14Z':'M6 2L22 12L6 22Z')+'"/></svg>';
 play.setAttribute('aria-label',rows[index].getAttribute('aria-label'));
 q('.line span').textContent=tracks[index][0];update()
}
function update(){slider.max=audio.duration||tracks[index][2];slider.value=audio.currentTime;
 slider.setAttribute('aria-valuetext',clock(audio.currentTime)+' / '+clock(Number(slider.max)));
 q('#time').textContent=clock(audio.currentTime)+' / '+clock(tracks[index][2])}
function select(i,run){index=i;audio.src='/audio/thenorway/'+tracks[i][1]+'.mp3';
 q('[role=status]').textContent='';draw();if(run)toggle()}
function toggle(){if(audio.paused)audio.play().catch(error=>{
 if(error.name!=='AbortError')q('[role=status]').textContent=t('Kunne ikke starte låten.','Could not play track.','无法播放。');
});else audio.pause()}
play.onclick=toggle;slider.oninput=()=>audio.currentTime=Number(slider.value);audio.ontimeupdate=update;
audio.onloadedmetadata=update;
audio.onplay=audio.onpause=draw;audio.onended=()=>{if(index<2)select(index+1,true);else draw()};
function volume(){
 q('#vol').value=audio.volume;
 q('#mute').textContent=audio.muted?t('Slå på lyd','Unmute','取消静音'):t('Demp','Mute','静音');
 q('#mute').setAttribute('aria-pressed',String(audio.muted));
}
q('#mute').onclick=()=>{audio.muted=!audio.muted};
q('#vol').oninput=e=>{audio.volume=Number(e.target.value);audio.muted=false};
audio.onvolumechange=volume;
audio.onerror=()=>q('[role=status]').textContent=t('Lydfilen er utilgjengelig.','Audio unavailable.','音频暂时无法播放。');
function setLang(i){
 lang=i;
 volume();
 q('#vol').setAttribute('aria-label',t('Volum','Volume','音量'));
 document.title='TheNorWay · '+t('Musikk','Music','音乐');
 try{localStorage.setItem('tvfi-lang',['nb','en','zh'][i])}catch{}
 history.replaceState(null,'',['/musikk/','/en/music/','/musikk/?lang=zh-Hans'][i]);
 document.documentElement.lang=['nb','en','zh-Hans'][i];langButtons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
 q('#back').innerHTML=t('Galleriet','Gallery','画廊')+'<i>/</i>'+t('Musikk','Music','音乐');
 q('figcaption').textContent=t('Illustrasjon','Illustration','示意图')+' · '+'ElevenLabs';
 q('.eyebrow').textContent=t('Musikk fra innsiden','Music from inside','高墙内的音乐');slider.setAttribute('aria-label',t('Spol i låten','Seek','调整播放进度'));
 q('#submit').textContent=t('Send inn musikk','Submit music','提交音乐')+' ↗';
 q('#support').textContent=t('Støtt galleriet','Support the gallery','支持画廊')+' ↗';const base='/'+['kunstfellesskap/','en/creative-community/','kunstfellesskap/?lang=zh-Hans'][i];
 q('#back').href=base;
 q('#submit').href=base+'#delta';
 q('#support').href=base+'#samarbeid';draw()}
langButtons.forEach((b,i)=>b.onclick=()=>setLang(i));select(0,false);setLang(location.search.includes('lang=zh-Hans')?2:location.pathname.startsWith('/en/')?1:0)
