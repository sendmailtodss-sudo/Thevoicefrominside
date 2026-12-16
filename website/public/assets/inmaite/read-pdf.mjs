// Extract selectable text from the local File. Content, scripts and links are never rendered.
import {getDocument, GlobalWorkerOptions} from './pdfjs-6.5.438/pdf.min.mjs';
GlobalWorkerOptions.workerSrc = new URL('./pdfjs-6.5.438/pdf.worker.min.mjs', import.meta.url).href;

export async function readDecisionPdf(file, limit, current) {
  const task = getDocument({
    data: new Uint8Array(await file.arrayBuffer()),
    standardFontDataUrl: new URL('./pdfjs-6.5.438/standard_fonts/', import.meta.url).href,
    isEvalSupported: false,
    disableFontFace: true,
    useSystemFonts: false,
    useWorkerFetch: false,
    useWasm: false
  });
  try {
    const pdf = await task.promise;
    if (pdf.numPages > 100) throw new Error('too-long');
    const pages = [];
    let characters = 0;
    let empty = 0;
    for (let i = 1; i <= pdf.numPages; i++) {
      if (!current()) return null;
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const text = content.items.map(item => item.str ? item.str + (item.hasEOL ? '\n' : ' ') : '').join('').trim();
      if (!text) empty++;
      characters += text.length + 2;
      if (characters > limit) throw new Error('too-long');
      pages.push(text);
      page.cleanup();
    }
    if (empty === pages.length) throw new Error('image-only');
    return {text: pages.join('\n\n'), partial: empty > 0};
  } finally {
    await task.destroy();
  }
}
