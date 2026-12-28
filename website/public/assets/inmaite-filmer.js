// De to filmene som bare lå på den gamle InmAIte-siden.
(()=>{const door=document.querySelector('.doors');if(!door)return;
 const T={nb:['Se filmene','Klage på et vedtak','Soningshjelp'],en:['Watch the films','Appeal a decision','Custody support'],zh:['观看影片','对决定提出申诉','服刑支援']};
 const d=document.createElement('details');d.className='filmer';
 const s=document.createElement('summary'),g=document.createElement('div');d.append(s,g);door.after(d);
 const css=document.createElement('style');css.textContent='.filmer{width:min(100% - 24px,860px);margin:18px auto;text-align:center}.filmer summary{display:inline-block;cursor:pointer;min-height:44px;line-height:44px;padding:0 22px;border-radius:999px;background:#202326;color:#ecebe6;font-weight:600}.filmer div{display:flex;flex-wrap:wrap;gap:14px;margin-top:14px}.filmer figure{flex:1 1 300px;margin:0;color:#14110c;font-weight:600}.filmer video{width:100%;border-radius:12px;background:#000}';
 document.head.append(css);
 let now;
 const draw=()=>{const a=document.documentElement.lang,l=a.startsWith('en')?'en':a.startsWith('zh')?'zh':'nb';if(l===now)return;now=l;s.textContent=T[l][0];
  g.replaceChildren(...['appeal','custody'].map((n,i)=>{const f=document.createElement('figure'),v=document.createElement('video'),t=document.createElement('track'),c=document.createElement('figcaption');
   v.controls=true;v.preload='none';v.playsInline=true;v.src='/assets/inmaite/'+n+'-'+l+'.mp4';t.kind='captions';t.src='/assets/inmaite/'+n+'-'+l+'.vtt';t.srclang=l;t.label=l;v.append(t);c.textContent=T[l][i+1];f.append(v,c);return f}))};
 draw();new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
