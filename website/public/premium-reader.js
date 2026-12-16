/* Optional editorial reading aid. No network requests or automatic storage. */
(() => {
  'use strict';
  const LEGACY_KEY = 'stemmen:reader-bookmark:v1';
  const KEY = 'stemmen:reader-local:v2';
  const backupFileLimit=3*1024*1024;
  const empty=()=>({format:'sfi-reader-local',version:2,entries:[]});
  const core=()=>window.SFIReaderLocal;
  const readLocal=()=>{const raw=localStorage.getItem(KEY);if(raw)return core().validate(JSON.parse(raw));const data=empty();try{const old=JSON.parse(localStorage.getItem(LEGACY_KEY)||'null');if(old&&core().validPath(old.path)&&Number.isFinite(old.percent)&&old.percent>=0&&old.percent<=100)data.entries.push({path:old.path,percent:old.percent,note:''})}catch{}return data};
  const writeLocal=data=>localStorage.setItem(KEY,JSON.stringify(core().validate(data)));
  const setRecord=(path,change)=>{const data=readLocal(),old=data.entries.find(r=>r.path===path)||{path,percent:null,note:''};const merged=core().merge(data,{format:'sfi-reader-local',version:2,entries:[{...old,...change}]});merged.entries=merged.entries.filter(r=>r.percent!==null||r.note);writeLocal(merged)};
  let state = null;
  let narrationAssets;
  function mountNarration(article, title, locale, entry) {
    if (!title || !article.querySelector('script[type="application/json"][data-reader-audio]')) return;
    if (!narrationAssets) {
      const style = document.createElement('link');
      style.rel = 'stylesheet';
      style.href = '/assets/reader-audio.css';
      const script = document.createElement('script');
      script.src = '/assets/reader-audio.js';
      narrationAssets = new Promise(resolve => {
        script.onload = () => resolve(window.SFIReaderAudio);
        script.onerror = () => { style.remove(); resolve(null); };
      });
      document.head.append(style, script);
    }
    narrationAssets.then(narration => {
      if (narration && state === entry && article.isConnected) {
        entry.cleanupNarration = narration.mount(article, title, locale);
      }
    });
  }
  const copy = {
    zh: { label:'阅读指南',time:'分钟阅读',contents:'目录',save:'保存阅读位置',resume:'继续阅读',clear:'删除书签',saved:'书签已保存在此浏览器中。',removed:'书签已删除。',unavailable:'此浏览器无法使用存储。' },
    no: { label: 'Leseguide', time: 'min lesetid', contents: 'Innhold', save: 'Husk hvor jeg er', resume: 'Gjenoppta lesingen', clear: 'Slett bokmerke', saved: 'Bokmerke lagret i denne nettleseren.', removed: 'Bokmerke slettet.', unavailable: 'Lagring er ikke tilgjengelig i denne nettleseren.' },
    en: { label: 'Reading guide', time: 'min read', contents: 'Contents', save: 'Save my place', resume: 'Resume reading', clear: 'Delete bookmark', saved: 'Bookmark saved in this browser.', removed: 'Bookmark deleted.', unavailable: 'Storage is unavailable in this browser.' }
  };
  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };
  const notesCopy = {
    no: {
      title: 'Private notater og sikkerhetskopi', privacy: 'Notater blir i denne nettleseren når du lagrer dem. De sendes ikke og følger ikke delingslenker. Eksporter en privat kopi før du bytter enhet.',
      field: 'Notat til denne siden', save: 'Lagre notat', saved: 'Notatet er lagret lokalt.',
      remove: 'Slett notat', confirmRemove: 'Slette dette notatet?', removed: 'Notatet er slettet.',
      export: 'Eksporter bokmerker og notater', exported: 'Privat sikkerhetskopi klargjort for nedlasting.',
      parts: 'Kopien går over filgrensen. Last ned alle delene. Ved gjenoppretting importerer du én fil om gangen.',
      part: (i,n)=>`Last ned del ${i} av ${n}`,
      import: 'Importer sikkerhetskopi', imported: 'Sikkerhetskopien er importert lokalt.',
      replace: n => `Erstatte ${n} lokale sideoppføringer med samme lenke? Andre oppføringer beholdes.`,
      draft: 'Du har et ulagret notat på denne siden. Erstatte det med notatet i filen?',
      canceled: 'Importen ble avbrutt.', failed: 'Importen feilet. Bruk en gyldig kopi for offentlige sider, inntil 3 MB.',
      noCatalog: 'Listen over offentlige sider er ikke tilgjengelig. Last siden på nytt og prøv igjen.',
      changed: 'En annen fane endret en berørt oppføring. Åpne filen på nytt for å se gjennom importen.'
    },
    en: {
      title: 'Private notes and backup', privacy: 'Notes stay in this browser when you save them. They are not sent or included in share links. Export a private copy before changing devices.',
      field: 'Note for this page', save: 'Save note', saved: 'Note saved locally.',
      remove: 'Delete note', confirmRemove: 'Delete this note?', removed: 'Note deleted.',
      export: 'Export bookmarks and notes', exported: 'Private backup prepared for download.',
      parts: 'The backup exceeds the file limit. Download every part. To restore it, import one file at a time.',
      part: (i,n)=>`Download part ${i} of ${n}`,
      import: 'Import backup', imported: 'Backup imported locally.',
      replace: n => `Replace ${n} matching local page records? Other records are kept.`,
      draft: 'You have an unsaved note on this page. Replace it with the note in the file?',
      canceled: 'Import canceled.', failed: 'Import failed. Use a valid backup for public pages, up to 3 MB.',
      noCatalog: 'The public page list is unavailable. Reload the page and try again.',
      changed: 'Another tab changed an affected record. Open the file again to review the import.'
    },
    zh: {
      title: '私人笔记与备份', privacy: '保存的笔记仅存放在此浏览器中，不会发送，也不会包含在分享链接里。更换设备前，请先导出私人备份。',
      field: '本页笔记', save: '保存笔记', saved: '笔记已保存在此浏览器中。',
      remove: '删除笔记', confirmRemove: '删除这条笔记？', removed: '笔记已删除。',
      export: '导出书签和笔记', exported: '私人备份已准备好下载。',
      parts: '备份超过单个文件的大小限制。请下载所有分卷。恢复备份时，请逐个导入文件。',
      part: (i,n)=>`下载第 ${i} 份（共 ${n} 份）`,
      import: '导入备份', imported: '备份已导入此浏览器。',
      replace: n => `替换本地与备份中网址相同的 ${n} 条记录？其他记录将保留。`,
      draft: '本页有一条未保存的笔记。要用文件中的笔记替换它吗？',
      canceled: '已取消导入。', failed: '导入失败。请选择不超过 3 MB、仅包含公开页面的有效备份。',
      noCatalog: '无法读取公开页面列表。请重新加载页面后重试。',
      changed: '另一个标签页修改了相关记录。请重新打开文件并核对导入内容。'
    }
  };
  function backupFiles(data){
    const snapshot={...data,entries:[],exportedAt:new Date().toISOString()};
    const emptySize=new Blob([JSON.stringify(snapshot)]).size;
    let entries=[],size=emptySize;
    const files=[];
    const finish=()=>files.push(new Blob([JSON.stringify({...snapshot,entries})],{type:'application/json'}));
    for(const record of data.entries){
      const recordSize=new Blob([JSON.stringify(record)]).size;
      if(entries.length&&size+1+recordSize>backupFileLimit){finish();entries=[];size=emptySize;}
      size+=recordSize+(entries.length?1:0);
      entries.push(record);
    }
    finish();
    return files;
  }
  function downloadBackup(blob,name){
    const url=URL.createObjectURL(blob),link=document.createElement('a');
    link.href=url;link.download=name;link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1500);
  }
  const getBookmark = route => {
    try {
      const item = readLocal().entries.find(r=>r.path===route);
      return item && item.path === route && Number.isFinite(item.percent) && item.percent >= 0 && item.percent <= 100 ? item : null;
    } catch (_) { return null; }
  };
  const articleTop = article => article.getBoundingClientRect().top + window.scrollY;
  const scrollPercent = article => {
    const height = Math.max(1, article.getBoundingClientRect().height);
    return Math.round(Math.min(100, Math.max(0, (window.scrollY - articleTop(article)) / height * 100)));
  };
  function destroy() {
    if (!state) return;
    state.panel.remove();
    state.cleanupReading?.();
    state.cleanupNarration?.();
    state.cleanupNote?.();
    state.restoreAppearance?.();
    state.generatedIds.forEach(node => node.removeAttribute('id'));
    state.focusCleanups.forEach(cleanup => cleanup());
    state = null;
  }
  function init(root = document) {
    destroy();
    if (!root || typeof root.querySelector !== 'function') return;
    if(!core())return;
    const overview=/^\/(?:en\/)?boken\/?$/.test(root.dataset?.premiumRoute||window.__existingPreview?.route||location.pathname);
    const article = root.matches?.('article.page') ? root : root.querySelector('article.page')||(overview?root.querySelector('main > .reading'):null);
    if (!article) return;
    const route = root.dataset?.premiumRoute || root.closest?.('[data-premium-route]')?.dataset.premiumRoute || window.__existingPreview?.route || location.pathname;
    const lang = route ? (route.startsWith('/en/') || route === '/en' ? 'en' : 'no') : ((document.documentElement.lang || '').startsWith('en') ? 'en' : 'no');
    const readerZh=new URLSearchParams(location.search).get('lang')==='zh-Hans';
    const t = copy[readerZh?'zh':lang];
    const wordsForNotes = notesCopy[readerZh?'zh':lang];
    const headings = Array.from(article.querySelectorAll('h2,h3')).filter(h => h.textContent.trim());
    const text = article.innerText || article.textContent || '';
    const words = (text.match(/\S+/g) || []).length;
    if (words < 80 && headings.length < 2) return;
    const panel = element('aside', 'premium-reader');
    panel.setAttribute('aria-label', t.label);
    const top = element('div', 'premium-reader__top');
    const eyebrow = element('span', 'premium-reader__eyebrow', t.label);
    const time = element('span', 'premium-reader__time', `${Math.max(1, Math.ceil(words / 220))} ${t.time}`);
    top.append(eyebrow, time);
    panel.append(top);
    panel.lang=readerZh?'zh-Hans':lang==='no'?'nb':'en';
    const generatedIds = [];
    const focusCleanups = [];
    const chapter = /^\/(?:en\/)?kapittel-(9|10|11)\/?$/.exec(route);
    if (chapter) {
      panel.dataset.readerChapter = chapter[1];
      const words = readerZh
        ? {chapters:'章节', chapter:n=>'第'+n+'章', sources:'来源', context:'查看来源说明'}
        : lang === 'en'
          ? {chapters:'Chapters', chapter:n=>'Chapter '+n, sources:'Sources', context:'Read the source note'}
          : {chapters:'Kapitler', chapter:n=>'Kapittel '+n, sources:'Kilder', context:'Les kildeopplysningene'};
      const listPanel = (type, label) => {
        const box = element('details', 'premium-reader__contents premium-reader__'+type);
        const nav = element('nav', 'premium-reader__nav');
        nav.setAttribute('aria-label', label);
        const list = element('ul', 'premium-reader__list');
        nav.append(list);
        box.append(element('summary','',label), nav);
        panel.append(box);
        return list;
      };
      const addLink = (list, href, name) => {
        const link = element('a','',name);
        link.href = href;
        const item = element('li');
        item.append(link);
        list.append(item);
        return link;
      };
      const chapters = listPanel('chapters', words.chapters);
      for (const number of [9,10,11]) {
        const path = (lang === 'en' ? '/en/' : '/') + 'kapittel-' + number + '/';
        const link = addLink(chapters, path + (readerZh ? '?lang=zh-Hans' : ''), words.chapter(number));
        if (String(number) === chapter[1]) link.setAttribute('aria-current','page');
      }
      const original = article.querySelector('p.source-note a[href^="/kapitler/"][href$=".pdf"]');
      if (original) {
        const sources = listPanel('sources', words.sources);
        const note = original.closest('p.source-note');
        if (!note.id) {
          let id = 'reader-source-'+chapter[1];
          while (document.getElementById(id)) id += '-note';
          note.id = id;
          generatedIds.push(note);
        }
        const context = addLink(sources, '#'+encodeURIComponent(note.id), words.context);
        context.addEventListener('click', () => requestAnimationFrame(() => focusReadingNode(note)));
        addLink(sources, original.getAttribute('href'), original.textContent.trim());
      }
    }
    if (headings.length) {
      const details = element('details', 'premium-reader__contents');
      const summary = element('summary', '', `${t.contents} · ${headings.length}`);
      const nav = element('nav', 'premium-reader__nav');
      nav.setAttribute('aria-label', t.contents);
      const list = element('ol', 'premium-reader__list');
      headings.forEach((heading, index) => {
        if (!heading.id) {
          let id = `premium-reader-${index + 1}`;
          let suffix = 2;
          while (document.getElementById(id)) id = `premium-reader-${index + 1}-${suffix++}`;
          heading.id = id;
          generatedIds.push(heading);
        }
        const item = element('li', heading.tagName === 'H3' ? 'premium-reader__sub' : '');
        const link = element('a', '', heading.textContent.trim());
        link.href = `#${encodeURIComponent(heading.id)}`;
        link.addEventListener('click', () => {
          const hadTabindex = heading.hasAttribute('tabindex');
          const previous = heading.getAttribute('tabindex');
          if (!hadTabindex) heading.setAttribute('tabindex', '-1');
          requestAnimationFrame(() => heading.focus({ preventScroll: true }));
          const restore = () => {
            if (!hadTabindex) heading.removeAttribute('tabindex');
            else heading.setAttribute('tabindex', previous);
            heading.removeEventListener('blur', restore);
          };
          heading.addEventListener('blur', restore, { once: true });
          focusCleanups.push(restore);
        });
        item.append(link);
        list.append(item);
      });
      nav.append(list);
      details.append(summary, nav);
      panel.append(details);
    }
    /* Reader choices affect only this reading surface, never original media. */
    const appearanceKey='sfi-reader-appearance-v1';
    let appearance={theme:'dark',size:Math.min(26,Math.max(16,Math.round(parseFloat(getComputedStyle(article).fontSize)||19)))};
    try{const previous=JSON.parse(sessionStorage.getItem(appearanceKey));if(previous&&['dark','light'].includes(previous.theme)&&Number.isFinite(previous.size)&&previous.size>=16&&previous.size<=26)appearance={theme:previous.theme,size:previous.size}}catch{}
    const originalTheme=article.getAttribute('data-reader-theme'),originalSize=article.style.getPropertyValue('--reader-font-size'),originalPriority=article.style.getPropertyPriority('--reader-font-size');
    const restoreAppearance=()=>{if(originalTheme===null)article.removeAttribute('data-reader-theme');else article.setAttribute('data-reader-theme',originalTheme);if(originalSize)article.style.setProperty('--reader-font-size',originalSize,originalPriority);else article.style.removeProperty('--reader-font-size')};
    const zh=new URLSearchParams(location.search).get('lang')==='zh-Hans';
    const appearanceWords=zh?{label:'阅读外观',dark:'深色',light:'浅色',smaller:'缩小文字',larger:'放大文字'}:lang==='en'?{label:'Reading appearance',dark:'Dark',light:'Light',smaller:'Smaller text',larger:'Larger text'}:{label:'Leseflate',dark:'Mørk',light:'Lys',smaller:'Mindre tekst',larger:'Større tekst'};
    const appearanceControls=element('div','premium-reader__appearance');appearanceControls.setAttribute('role','group');appearanceControls.setAttribute('aria-label',appearanceWords.label);
    const appearanceTitle=element('span','premium-reader__appearance-label',appearanceWords.label);appearanceControls.append(appearanceTitle);
    const readingNodes=Array.from(article.querySelectorAll(article.querySelector('.original-text')?'.original-text p,.original-text h2,.original-text h3,blockquote':':scope > p,:scope > h2,:scope > h3,blockquote')).filter(node=>!panel.contains(node)&&!node.classList.contains('byline'));
    const focusReadingNode=node=>{if(!node)return;const had=node.hasAttribute('tabindex'),previous=node.getAttribute('tabindex');if(!had)node.setAttribute('tabindex','-1');node.focus({preventScroll:true});const restore=()=>{if(!had)node.removeAttribute('tabindex');else node.setAttribute('tabindex',previous);node.removeEventListener('blur',restore)};node.addEventListener('blur',restore,{once:true});focusCleanups.push(restore)};
    const readingAnchor=()=>{const line=120,node=readingNodes.find(node=>node.getBoundingClientRect().bottom>line)||article,box=node.getBoundingClientRect();return{node,top:box.top,height:box.height,fraction:box.top<line?Math.min(1,(line-box.top)/Math.max(1,box.height)):0}};
    const appearanceButtons=[];
    const applyAppearance=persist=>{const anchor=persist?readingAnchor():null;article.dataset.readerTheme=appearance.theme;article.style.setProperty('--reader-font-size',appearance.size+'px');appearanceButtons.forEach(button=>{if(button.dataset.readerThemeChoice)button.setAttribute('aria-pressed',String(button.dataset.readerThemeChoice===appearance.theme));else button.disabled=button.dataset.readerSize==='down'?appearance.size<=16:appearance.size>=26});if(persist){try{sessionStorage.setItem(appearanceKey,JSON.stringify(appearance))}catch{}}if(anchor)requestAnimationFrame(()=>{const box=anchor.node.getBoundingClientRect();window.scrollBy(0,box.top+box.height*anchor.fraction-anchor.top-anchor.height*anchor.fraction)})};
    const choice=(text,label,action)=>{const button=element('button','',text);button.type='button';button.setAttribute('aria-label',label);button.addEventListener('click',()=>{action();applyAppearance(true)});appearanceButtons.push(button);appearanceControls.append(button);return button};
    for(const theme of ['dark','light']){const button=choice(appearanceWords[theme],appearanceWords[theme],()=>{appearance.theme=theme});button.dataset.readerThemeChoice=theme}
    const smaller=choice('A−',appearanceWords.smaller,()=>{appearance.size=Math.max(16,appearance.size-2)});smaller.dataset.readerSize='down';
    const larger=choice('A+',appearanceWords.larger,()=>{appearance.size=Math.min(26,appearance.size+2)});larger.dataset.readerSize='up';
    panel.append(appearanceControls);
    let lastReadingPercent=null;
    const rememberReading=()=>{if(readingNodes.some(node=>{const box=node.getBoundingClientRect();return box.top<=140&&box.bottom>140}))lastReadingPercent=scrollPercent(article)};
    addEventListener('scroll',rememberReading,{passive:true});
    // Existing floating A-/A+ tools share this appearance state instead of
    // maintaining a second independent font size. Their top action stays native.
    const legacyZoom=event=>{const button=event.target.closest?.('.reader-tools button');if(!button)return;const index=Array.from(button.parentElement.children).indexOf(button);if(index!==0&&index!==1)return;event.preventDefault();event.stopImmediatePropagation();(index===0?smaller:larger).click()};
    document.addEventListener('click',legacyZoom,true);
    const cleanupReading=()=>{removeEventListener('scroll',rememberReading);document.removeEventListener('click',legacyZoom,true)};
    applyAppearance(false);
    const actions = element('div', 'premium-reader__actions');
    const save = element('button', '', t.save);
    save.type = 'button';
    const resume = element('button', '', t.resume);
    resume.type = 'button';
    const clear = element('button', 'premium-reader__quiet', t.clear);
    clear.type = 'button';
    const status = element('span', 'premium-reader__status');
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    const update = () => {
      const exists = !!getBookmark(route);
      resume.hidden = !exists;
      clear.hidden = !exists;
    };
    save.addEventListener('click', () => {
      try {
        setRecord(route,{percent:lastReadingPercent??scrollPercent(article)});
        status.textContent = t.saved;
      } catch (_) { status.textContent = t.unavailable; }
      update();
    });
    resume.addEventListener('click', () => {
      const item = getBookmark(route);
      if (!item) return update();
      const top = articleTop(article) + article.getBoundingClientRect().height * item.percent / 100;
      window.scrollTo({ top: Math.min(top, Math.max(0, document.documentElement.scrollHeight - window.innerHeight)), behavior: 'instant' });
      requestAnimationFrame(()=>focusReadingNode(readingNodes.find(node=>node.getBoundingClientRect().bottom>120)||article));
    });
    clear.addEventListener('click', () => {
      if(!confirm(readerZh?'删除此页的书签？':lang==='en'?'Delete the bookmark for this page?':'Slette bokmerket for denne siden?'))return;
      try {
        setRecord(route,{percent:null});
        let old;
        try{old=JSON.parse(localStorage.getItem(LEGACY_KEY)||'null');}catch{/* Malformed legacy data cannot be an active bookmark. */}
        if(old?.path===route)localStorage.removeItem(LEGACY_KEY);
        status.textContent=t.removed;
      }
      catch (_) { status.textContent = t.unavailable; }
      update();
    });
    actions.append(save, resume, clear, status);
    panel.append(actions);
    const local=element('details','premium-reader__local');
    local.translate=false;
    local.classList.add('notranslate');
    local.append(element('summary','',wordsForNotes.title),element('p','',wordsForNotes.privacy));
    const noteLabel=element('label','',wordsForNotes.field),note=element('textarea');
    note.rows=4;
    note.maxLength=20000;
    note.spellcheck=false;
    noteLabel.append(note);
    local.append(noteLabel);
    const noteStatus=element('p','premium-reader__status');
    noteStatus.setAttribute('role','status');
    let loadedNote='';
    try{loadedNote=readLocal().entries.find(row=>row.path===route)?.note||'';note.value=loadedNote;}
    catch{noteStatus.textContent=t.unavailable;}
    const protectDraft=event=>{event.preventDefault();event.returnValue='';};
    const cleanupNote=()=>window.removeEventListener('beforeunload',protectDraft);
    function updateDraftProtection(){
      cleanupNote();
      if(note.value!==loadedNote)window.addEventListener('beforeunload',protectDraft);
    }
    note.addEventListener('input',updateDraftProtection);
    const localActions=element('div','premium-reader__actions');
    const exportParts=element('div','premium-reader__actions');
    exportParts.hidden=true;
    const button=(label,action)=>{
      const control=element('button','',label);
      control.type='button';
      control.addEventListener('click',action);
      localActions.append(control);
    };
    function saveNote(remove){
      try{
        const value=remove?'':note.value;
        const saved=readLocal().entries.find(row=>row.path===route)?.note||'';
        if((remove||(!value&&saved))&&!confirm(wordsForNotes.confirmRemove))return;
        setRecord(route,{note:value});
        note.value=loadedNote=value;
        updateDraftProtection();
        noteStatus.textContent=value?wordsForNotes.saved:wordsForNotes.removed;
      }catch{noteStatus.textContent=t.unavailable;}
    }
    button(wordsForNotes.save,()=>saveNote(false));
    button(wordsForNotes.remove,()=>saveNote(true));
    button(wordsForNotes.export,()=>{
      try{
        const files=backupFiles(readLocal());
        exportParts.replaceChildren();
        exportParts.hidden=files.length===1;
        if(files.length===1){
          downloadBackup(files[0],'stemmen-private-lesedata.json');
          noteStatus.textContent=wordsForNotes.exported;
          return;
        }
        noteStatus.textContent=wordsForNotes.parts;
        files.forEach((blob,i)=>{
          const part=element('button','',wordsForNotes.part(i+1,files.length));
          part.type='button';
          part.onclick=()=>downloadBackup(blob,`stemmen-private-lesedata-${i+1}-${files.length}.json`);
          exportParts.append(part);
        });
      }catch{noteStatus.textContent=t.unavailable;}
    });
    const file=element('input');
    file.type='file';
    file.accept='.json,application/json';
    file.hidden=true;
    button(wordsForNotes.import,()=>file.click());
    file.addEventListener('cancel',()=>{noteStatus.textContent=wordsForNotes.canceled;});
    let importVersion=0;
    file.addEventListener('change',async()=>{
      const version=++importVersion;
      const selected=file.files?.[0];
      if(!selected)return;
      try{
        if(selected.size>backupFileLimit)throw Error('file_size');
        const paths=new Set((window.StemmenSearch||[]).map(row=>row.path));
        if(!paths.size){noteStatus.textContent=wordsForNotes.noCatalog;return;}
        const incoming=core().validate(JSON.parse(await selected.text()),paths);
        if(version!==importVersion||!panel.isConnected)return;
        const current=readLocal();
        const incomingPaths=new Set(incoming.entries.map(row=>row.path));
        const affected=data=>data.entries.filter(row=>incomingPaths.has(row.path));
        const original=affected(current);
        const updateHere=incoming.entries.find(row=>row.path===route);
        const warnings=[];
        if(original.length)warnings.push(wordsForNotes.replace(original.length));
        if(updateHere&&note.value!==loadedNote&&note.value!==updateHere.note)warnings.push(wordsForNotes.draft);
        if(warnings.length&&!confirm(warnings.join('\n\n'))){noteStatus.textContent=wordsForNotes.canceled;return;}
        const latest=readLocal();
        if(JSON.stringify(affected(latest))!==JSON.stringify(original)){noteStatus.textContent=wordsForNotes.changed;return;}
        const merged=core().merge(latest,incoming);
        try{writeLocal(merged);}catch{noteStatus.textContent=t.unavailable;return;}
        if(updateHere){note.value=loadedNote=updateHere.note;updateDraftProtection();}
        update();
        noteStatus.textContent=wordsForNotes.imported;
      }catch{noteStatus.textContent=wordsForNotes.failed;}
      finally{if(version===importVersion)file.value='';}
    });
    local.append(localActions,file,noteStatus,exportParts);
    panel.append(local);
    const overviewTitle=overview?article.querySelector(':scope > h1'):null;
    if(overviewTitle)overviewTitle.insertAdjacentElement('afterend',panel);else article.prepend(panel);
    state = { panel, generatedIds, focusCleanups, restoreAppearance, cleanupReading, cleanupNote };
    const title = article.querySelector('h1') || root.querySelector('main h1, h1');
    mountNarration(article, title, readerZh ? 'zh' : (lang === 'en' ? 'en' : 'nb'), state);
    update();
  }
  window.PremiumReader = { init, destroy };
})();
