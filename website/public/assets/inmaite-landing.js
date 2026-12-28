// Den gamle forsiden til InmAIte sender til rommet med de tre dørene.
// Klagehjelpen (#complaint, #step-case osv.) blir liggende her. Angre: fjern script-taggen.
(()=>{const q=new URLSearchParams(location.search);
 if(location.hash||[...q.keys()].some(k=>k!=='lang'))return;
 const l=location.pathname.startsWith('/en/')?'en':{en:'en',zh:'zh-Hans','zh-Hans':'zh-Hans'}[q.get('lang')];
 location.replace('/rom/inmaite/'+(l?'?lang='+l:''));
})();
