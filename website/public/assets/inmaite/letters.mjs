// All document content stays in the tab. Only static application assets are fetched.
const root = new URL('./pdfmake-0.3.16/', import.meta.url);
let engine;
function loadScript(name) {
  return new Promise((resolve, reject) => {
    const el = document.createElement('script');
    el.src = new URL(name, root).href;
    el.onload = resolve;
    el.onerror = () => { el.remove(); reject(new Error('PDF library unavailable')); };
    document.head.append(el);
  });
}
function loadEngine() {
  if (!engine) engine = (async () => {
    if (!window.pdfMake) await loadScript('pdfmake.min.js');
    await loadScript('vfs_fonts.js');
    return window.pdfMake;
  })().catch(error => { engine = undefined; throw error; });
  return engine;
}
export async function saveLetters(pages, basename) {
  const english = document.documentElement.lang === 'en';
  const pdf = await loadEngine();
  const content = pages.flatMap((page, i) => [
    {text:page.title, fontSize:18, bold:true, margin:[0,0,0,16], ...(i ? {pageBreak:'before'} : {})},
    ...page.paragraphs.filter(text => text && text.trim()).map(text => ({text, margin:[0,0,0,11]}))
  ]);
  await pdf.createPdf({
    pageSize:'A4', pageMargins:[52,54,52,54],
    info:{title:pages[0].title}, defaultStyle:{fontSize:11, lineHeight:1.28},
    content, footer:(n,total) => ({text:(english?'Page ':'Side ') + n + ' / ' + total, alignment:'right', margin:[0,12,52,0], fontSize:8})
  }).download(basename + '.pdf');
}
export function pdfButton(label, pages, filename) {
  const en = document.documentElement.lang === 'en';
  const wrapper = document.createElement('div');
  const button = document.createElement('button');
  button.type = 'button'; button.textContent = label;
  const status = document.createElement('span');
  status.setAttribute('role','status');
  button.addEventListener('click', async () => {
    button.disabled = true; status.textContent = en ? ' Preparing PDF…' : ' Lager PDF …';
    try {
      const documents = pages();
      if (!documents.length) throw new Error('Nothing to export');
      await saveLetters(documents, filename);
      status.textContent = en ? ' PDF is ready.' : ' PDF-en er klar.';
    } catch {
      status.textContent = en ? ' Could not create the file. Use Print and choose Save as PDF.' : ' Kunne ikke lage filen. Velg Skriv ut og deretter Lagre som PDF.';
    } finally { button.disabled = false; }
  });
  wrapper.append(button, status);return wrapper;
}
