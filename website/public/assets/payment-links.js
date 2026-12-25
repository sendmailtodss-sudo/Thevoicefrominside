(() => {
  const labels = {
    project: ['Støtt prosjektet', 'Support the project', '支持项目'],
    gallery: ['Støtt galleriet', 'Support the gallery', '支持画廊'],
    shop: ['Gå til nettbutikken', 'Visit the shop', '前往网店']
  };
  async function showLinks() {
    const result = await fetch('/api/payments/config', {cache:'no-store'});
    if (!result.ok) return;
    const config = await result.json();
    for (const slot of document.querySelectorAll('[data-payment]')) {
      const purpose = slot.dataset.payment;
      const item = config[purpose];
      if (!item || !['live','test'].includes(item.mode)) continue;
      const url = new URL(item.url);
      if (url.protocol !== 'https:' || url.username || url.password || url.port) continue;
      if (purpose === 'shop' ? !/^[a-z0-9-]+\.myshopify\.com$/.test(url.hostname) : url.hostname !== 'buy.stripe.com') continue;
      const a = document.createElement('a');
      a.className = 'offer btn';
      a.href = url.href;
      a.rel = 'noreferrer';
      a.translate = false;
      function label() {
        const lang = document.documentElement.lang;
        const i = lang.startsWith('zh') || new URLSearchParams(location.search).get('lang') === 'zh-Hans' ? 2 : lang === 'en' ? 1 : 0;
        a.textContent = (item.mode === 'test' ? ['Test · ', 'Test · ', '测试 · '][i] : '') + labels[purpose][i];
      }
      label();
      new MutationObserver(label).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
      slot.replaceChildren(a);
      slot.hidden = false;
    }
  }
  showLinks().catch(() => {}); // Keep the existing closed state if configuration is unavailable.
})();
