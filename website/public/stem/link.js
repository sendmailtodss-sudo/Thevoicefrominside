if (new URLSearchParams(location.search).get('lang') === 'zh-Hans' || document.documentElement.lang.startsWith('zh')) {
  for (const a of document.querySelectorAll('[data-stem]')) {a.textContent='投票';a.href='/stem/?lang=zh-Hans';}
}
