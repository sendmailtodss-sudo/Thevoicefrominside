import { startLanguage, language } from './sprak.mjs';

startLanguage(() => {
  const locale = language();
  for (const link of document.querySelectorAll('.bar.top a[href^="/rom/"],.bar.top a.home,.cta a[href*="#door"]')) {
    const target = new URL(link.href);
    if (target.pathname === '/' || target.pathname === '/en/') {
      target.pathname = locale === 'en' ? '/en/' : '/';
    }
    if (locale === 'zh') target.searchParams.set('lang','zh-Hans');
    else if (locale === 'en' && target.pathname.startsWith('/rom/')) target.searchParams.set('lang','en');
    else target.searchParams.delete('lang');
    link.href = target.href;
  }
});
