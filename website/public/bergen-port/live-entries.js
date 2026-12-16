// The public Norwegian archive supplies original articles in every interface language.
(() => {
  'use strict';
  const canonicalOrigin = 'https://thevoicefrominside.dev';
  const snapshot = window.gateDiaryEntries || [];
  const memo = new Map();
  let known = new Map(snapshot.map(item=>[item.url,item]));
  window.gateDiaryStatus = 'idle';
  let current;
  async function documentAt(path) {
    const response = await fetch(path, {credentials:'same-origin',signal:AbortSignal.timeout(7000)});
    if (!response.ok || new URL(response.url).origin !== location.origin) throw Error('Reading page unavailable');
    return new DOMParser().parseFromString(await response.text(), 'text/html');
  }
  function itemFrom(row) {
    const link = row.matches('a[href]') ? row : row.querySelector('a[href]');
    if (!link) return null;
    const local = new URL(link.getAttribute('href'),location.origin);
    if (local.origin !== location.origin || !/^\/(dagbok|boken)\/[\w-]+\/$/.test(local.pathname)) return null;
    const number = row.dataset.diaryAuthor;
    const title = row.querySelector('.diary-entry-title')?.textContent.trim();
    if (!title || !number) return null;
    return {title,number,prison:row.dataset.diaryPrison||'',url:canonicalOrigin+local.pathname,date:row.querySelector('time')?.getAttribute('datetime')||'',
      dateKind:row.querySelector('.diary-date-kind')?.textContent.trim()||'',note:row.querySelector('.diary-source-note')?.textContent.trim()||'',
      lang:'',text:'',paragraphs:[],sections:[]};
  }
  async function readEntry(item) {
    const cached = snapshot.find(entry=>entry.url===item.url && entry.number===item.number);
    const path = new URL(item.url).pathname;
    try {
      const doc = await documentAt(path);
      if (doc.querySelector('link[rel=canonical]')?.getAttribute('href') !== item.url) throw Error('Unconfirmed source');
      const alternate = doc.querySelector('link[rel~="alternate"][hreflang="en"]')?.getAttribute('href');
      let enUrl;
      if(alternate){
        const candidate=new URL(alternate,item.url);
        if(candidate.origin===canonicalOrigin && /^\/en\/(dagbok|boken)\/[\w-]+\/$/.test(candidate.pathname))enUrl=candidate.href;
      }
      const article = doc.querySelector('main article.reading,main article.page,main > div.reading,main > div.wide');
      const sourceOnly = {...item,enUrl,paragraphs:[],text:'',sections:[],contentStatus:'source-only'};
      if (!article) return sourceOnly;
      const heading = article.querySelector('h1') || article.querySelector(':scope > h2');
      if (!heading) return sourceOnly;
      const body = article.querySelector(':scope > div[lang]') || article;
      const blocks = [...body.children].filter(node =>
        /^(P|H2)$/.test(node.tagName) && node!==heading &&
        !node.matches('.note,.source-note,.byline,.deck') &&
        (body!==article || heading.compareDocumentPosition(node)&Node.DOCUMENT_POSITION_FOLLOWING) &&
        !(node.children.length===1 && node.firstElementChild.matches('a[href]') && node.textContent.trim()===node.firstElementChild.textContent.trim()) &&
        !node.querySelector('time') && !/^\d{2}\.\d{2}\.\d{4}\s*·|^Kilde:\s/.test(node.textContent.trim()));
      const paragraphs = blocks.map(node=>node.textContent);
      const note = [...article.querySelectorAll(':scope > .note,:scope > .source-note')].find(p=>!p.querySelector('a'));
      return {...item,title:heading.textContent.trim(),lang:body.lang||article.lang||doc.documentElement.lang,
        note:note?.textContent.trim()||item.note||cached?.note,enUrl,
        contentStatus:paragraphs.length?'verified':'source-only',paragraphs,sections:blocks.flatMap((node,i)=>node.tagName==='H2'?[i]:[]),text:paragraphs.join('\n\n')};
    } catch { return {...item,contentStatus:item.paragraphs.length?'cached-error':'unavailable'}; }
  }
  async function load() {
    const archive = await documentAt('/dagbok/');
    const directory = archive.querySelector('[data-diary-directory]');
    if (!directory) throw Error('Unrecognized register');
    const rows = [...directory.querySelectorAll('[data-diary-entry-row]')].map(itemFrom).filter(Boolean);
    const entries = rows.map(row=>{
      const cached = snapshot.find(entry=>entry.url===row.url && entry.number===row.number);
      return cached ? {...row,note:row.note||cached.note,lang:cached.lang,enUrl:cached.enUrl,
        paragraphs:cached.paragraphs,sections:cached.sections,text:cached.text,contentStatus:'cached'} :
        {...row,contentStatus:'unread'};
    });
    known = new Map(entries.map(item=>[item.url,item]));
    window.gateDiaryStatus = entries.length ? 'ready' : 'empty';
    return entries;
  }
  window.loadGateDiary = () => {
    if (!current) {
      window.gateDiaryStatus = 'loading';
      current = load().catch(()=>{
        current = null;
        window.gateDiaryStatus = 'fallback';
        return snapshot;
      });
    }
    return current;
  };
  window.readGateDiaryEntry = item => {
    const record = known.get(item?.url);
    if (!record || record.number!==item.number) return Promise.reject(Error('Unknown register entry'));
    if (!memo.has(record.url)) {
      const result=readEntry(record).then(full=>{
        if(full.contentStatus==='cached-error'||full.contentStatus==='unavailable')memo.delete(record.url);
        return full;
      });
      memo.set(record.url,result);
    }
    return memo.get(record.url);
  };
})();
