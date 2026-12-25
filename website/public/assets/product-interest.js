/* Browser-local product interest. This module has no network or checkout calls. */
(() => {
  'use strict';
  const host = document.querySelector('[data-product-interest]');
  if (!host) return;
  const language = new URLSearchParams(location.search).get('lang') === 'zh-Hans' ? 2 : location.pathname.startsWith('/en/') ? 1 : 0;
  const t = (no, en, zh) => [no, en, zh][language];
  const key = 'sfi:product-interest:v1';
  const products = {
    shirt: t('T-skjorte', 'T-shirt', 'T恤'),
    wallpaper: t('Veggtapet', 'Wallpaper', '墙纸'),
    stencil: t('Malingssjablong', 'Painting stencil', '绘画模板')
  };
  const make = (tag, text = '') => {
    const element = document.createElement(tag);
    element.textContent = text;
    return element;
  };
  const title = make('h2', t('Produktinteresse', 'Product interest', '产品意向'));
  const note = make('p', t(
    'Lagre interesse og varslingsvalg i denne nettleseren. Det er uforpliktende og uten betaling. Denne kladden kan endres eller trekkes tilbake her.',
    'Save your interest and notification choices in this browser. There is no commitment or payment. You can edit or withdraw this draft here.',
    '在此浏览器中保存产品意向和通知选项。无需承诺或付款。您可以在此修改或撤回草稿。'
  ));
  const form = make('form');
  const actions = make('div');
  actions.className = 'contact-draft-actions';
  const save = make('button', t('Lagre lokal interesse', 'Save local interest', '保存本地意向'));
  save.type = 'submit';
  const withdraw = make('button', t('Trekk tilbake interesse', 'Withdraw interest', '撤回意向'));
  withdraw.type = 'button';
  withdraw.hidden = true;
  const status = make('p');
  status.setAttribute('role', 'status');
  const checkbox = (name, label) => {
    const input = make('input');
    input.type = 'checkbox';
    input.name = name;
    const field = make('label');
    field.className = 'contact-draft-remember';
    field.append(input, document.createTextNode(' ' + label));
    form.append(field);
    return input;
  };
  const choiceLabel = make('label', t('Velg produkt', 'Choose a product', '选择产品'));
  const choice = make('select');
  choice.name = 'interestProduct';
  choice.required = true;
  const placeholder = make('option', t('Velg et produkt', 'Choose a product', '请选择产品'));
  placeholder.value = '';
  choice.append(placeholder);
  for (const [value, label] of Object.entries(products)) {
    const option = make('option', label);
    option.value = value;
    choice.append(option);
  }
  choiceLabel.append(choice);
  form.append(choiceLabel);
  const productNotice = checkbox('productNotice', t('Jeg vil bli varslet om produktet jeg valgte.', 'I would like an update about the product I chose.', '我希望收到所选产品的通知。'));
  const widerUpdates = checkbox('widerUpdates', t('Jeg vil også ha bredere prosjektoppdateringer · valgfritt.', 'I would also like wider project updates · optional.', '我也希望收到项目的其他更新（可选）。'));
  const contactLabel = make('label', t('E-post til de valgte oppdateringene', 'Email for your selected updates', '用于所选通知的电子邮件'));
  const contact = make('input');
  contact.type = 'email';
  contact.name = 'interestEmail';
  contact.autocomplete = 'email';
  contact.maxLength = 254;
  contactLabel.hidden = true;
  contactLabel.append(contact);
  actions.append(save, withdraw);
  form.append(contactLabel, actions, status);
  host.append(title, note, form, make('p', t(
    'E-post og valg lagres på denne enheten. Varslingsvalg er utkast. Nettstedet sender ingen varsler fra dette skjemaet.',
    'Your email and choices are saved on this device. Notification choices are drafts. This form sends no updates.',
    '电子邮件和选项保存在此设备上。通知选项仅为草稿，此表单不会发送通知。'
  )));

  function updateEmail() {
    contact.required = productNotice.checked || widerUpdates.checked;
    contactLabel.hidden = !contact.required;
    if (!contact.required) contact.value = '';
  }

  function unavailable() {
    status.textContent = t('Nettleserlagring er utilgjengelig.', 'Browser storage is unavailable.', '浏览器存储不可用。');
  }

  try {
    const stored = JSON.parse(localStorage.getItem(key) || 'null');
    if (stored && Object.hasOwn(products, stored.product)) {
      choice.value = stored.product;
      productNotice.checked = stored.productNotice === true;
      widerUpdates.checked = stored.widerUpdates === true;
      if (typeof stored.email === 'string') contact.value = stored.email.slice(0, 254);
      withdraw.hidden = false;
    }
  } catch {
    unavailable();
  }
  updateEmail();
  choice.addEventListener('change', () => { productNotice.checked = false; updateEmail(); });
  productNotice.addEventListener('change', updateEmail);
  widerUpdates.addEventListener('change', updateEmail);
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!Object.hasOwn(products, choice.value) || !form.reportValidity()) return;
    try {
      localStorage.setItem(key, JSON.stringify({product: choice.value, productNotice: productNotice.checked, widerUpdates: widerUpdates.checked, email: contact.required ? contact.value.trim() : ''}));
      withdraw.hidden = false;
      status.textContent = t('Interesse er lagret i denne nettleseren.', 'Your interest is saved in this browser.', '产品意向已保存在此浏览器中。');
    } catch {
      unavailable();
    }
  });
  withdraw.addEventListener('click', () => {
    if (!confirm(t('Trekke tilbake den lokale interessen og slette e-post og valg?', 'Withdraw this local interest and delete your email and choices?', '撤回本地意向并删除电子邮件和选项？'))) return;
    try {
      localStorage.removeItem(key);
      form.reset();
      updateEmail();
      withdraw.hidden = true;
      status.textContent = t('Interessen er trukket tilbake på denne enheten.', 'Your interest was withdrawn on this device.', '此设备上的产品意向已撤回。');
    } catch {
      unavailable();
    }
  });
})();
