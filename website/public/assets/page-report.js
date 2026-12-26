(() => {
  'use strict';
  const params = new URLSearchParams(location.search);
  const locale = params.get('lang') === 'zh-Hans' ? 2 : location.pathname.startsWith('/en/') ? 1 : 0;
  const t = (...words) => words[locale];
  const origin = 'https://thevoicefrominside.dev';
  const recipient = 'kontakt@thevoicefrominside.dev';
  const el = (tag, text) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    return node;
  };
  const title = t('Meld en feil', 'Report an error', '报告问题');
  const main = document.querySelector('main');
  document.documentElement.lang = ['nb','en','zh-Hans'][locale];
  document.title = title + ' · Stemmen fra innsiden';
  main.replaceChildren(el('h1', title));
  const form = el('form');
  const field = (id, label, control, required = false) => {
    const wrapper = el('label', label);
    control.id = id;
    control.required = required;
    wrapper.htmlFor = id;
    wrapper.append(control);
    form.append(wrapper);
    return control;
  };
  const tr = path => path + (locale === 2 ? '?lang=zh-Hans' : '');
  const back = el('a');
  const validPath = path => window.sfiReportablePath?.(path);
  const source = params.get('page');
  const hasSource = validPath(source);
  back.href = tr(hasSource ? source : locale === 1 ? '/en/' : '/');
  back.textContent = hasSource ? t('Tilbake til siden', 'Back to the page', '返回原页面') : t('Til forsiden', 'Home', '返回首页');
  main.prepend(back);
  main.append(el('p', t('Beskriv det du prøvde å gjøre. Du får lese gjennom rapporten før du åpner den i din egen e-postapp.',
    'Describe what you were trying to do. You can review the report before opening it in your own email app.',
    '请说明您当时尝试进行的操作。打开自己的邮件应用之前，您可以先核对报告。')), form);
  const page = field('report-page', t('Offentlig side', 'Public page', '公开页面'), el('input'), true);
  page.type = 'url';
  if (hasSource) page.value = origin + tr(source);
  const kind = field('report-kind', t('Hva gjelder det?', 'What is the issue?', '问题类别'), el('select'), true);
  for (const label of [
    t('Velg type', 'Choose a type', '选择类别'), t('Fakta eller kilde', 'Fact or source', '事实或来源'),
    t('Lenke eller navigasjon', 'Link or navigation', '链接或导航'), t('Tilgjengelighet', 'Accessibility', '无障碍访问'),
    t('Lyd, bilde eller video', 'Audio, image or video', '音频、图片或视频'), t('Annet', 'Other', '其他')
  ]) {
    const option = el('option', label);
    if (!kind.options.length) option.value = '';
    kind.append(option);
  }
  const what = field('report-action', t('Hva gjorde du, og hva skjedde?', 'What did you do, and what happened?', '您进行了什么操作，结果如何？'), el('textarea'), true);
  const expected = field('report-expected', t('Hva forventet du?', 'What did you expect?', '您预期得到什么结果？'), el('textarea'), true);
  for (const area of [what, expected]) { area.rows = 3; area.maxLength = 700; }
  const reply = field('report-contact', t('Alternativ svaradresse (valgfritt)', 'Alternative reply address (optional)', '其他回复邮箱（选填）'), el('input'));
  reply.type = 'email'; reply.maxLength = 240;
  const file = field('report-image', t('Se gjennom et skjermbilde (valgfritt)', 'Review a screenshot (optional)', '查看截图（可选）'), el('input'));
  file.type = 'file';
  file.accept = 'image/png,image/jpeg,image/webp';
  const preview = el('img');
  preview.alt = t('Ditt valgte skjermbilde', 'Your selected screenshot', '您选择的截图');
  preview.hidden = true;
  const remove = el('button', t('Fjern skjermbildet', 'Remove screenshot', '移除截图'));
  remove.type = 'button'; remove.hidden = true;
  const previewNote = el('p', t('Skjul navn og private opplysninger. Bildet vises bare hos deg. Du kan legge det ved selv i e-postappen.',
    'Hide names and private details. The image stays on your device. You can attach it yourself in your email app.',
    '请遮盖姓名和隐私信息。图片仅在您的设备上显示。您可以自行在邮件应用中添加附件。'));
  let objectUrl = null;
  function releaseImage() {
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = null;
    preview.removeAttribute('src');
    preview.hidden = remove.hidden = true;
  }
  file.addEventListener('change', () => {
    releaseImage();
    file.setCustomValidity('');
    const image = file.files[0];
    if (!image) return;
    if (!['image/png','image/jpeg','image/webp'].includes(image.type) || image.size > 8 * 1024 * 1024) {
      file.value = '';
      file.setCustomValidity(t('Velg PNG, JPEG eller WebP under 8 MB.', 'Choose a PNG, JPEG or WebP under 8 MB.', '请选择小于 8 MB 的 PNG、JPEG 或 WebP 文件。'));
      file.reportValidity();
      file.setCustomValidity('');
      return;
    }
    objectUrl = URL.createObjectURL(image);
    preview.src = objectUrl;
    preview.hidden = remove.hidden = false;
  });
  remove.addEventListener('click', () => { file.value = ''; releaseImage(); file.focus(); });
  const prepare = el('button', t('Se gjennom e-postutkastet', 'Review email draft', '核对邮件草稿'));
  prepare.type = 'submit';
  form.append(previewNote, preview, remove, prepare);
  const review = el('section');
  review.id = 'review'; review.hidden = true; review.tabIndex = -1;
  const body = el('pre');
  const email = el('a', t('Åpne i e-postappen', 'Open in email app', '在邮件应用中打开'));
  review.append(el('h2', t('E-postutkast', 'Email draft', '邮件草稿')), el('p', t('Til ', 'To ', '收件人：') + recipient), body, email);
  const receipt = el('p', t('Du sender selv fra e-postappen. Redaksjonen kan se avsenderadressen når du sender. Be om svar hvis du ønsker en mottaksbekreftelse.',
    'You send the report from your email app. The editors can see your sending address. Ask for a reply if you would like confirmation of receipt.',
    '请自行在邮件应用中发送。编辑部收到邮件后可看到您的发件地址。如需确认收件，请在邮件中要求回复。'));
  const status = el('p');
  status.setAttribute('role', 'status');
  main.append(review, receipt, status);
  form.addEventListener('input', () => { page.setCustomValidity(''); review.hidden = true; email.removeAttribute('href'); status.textContent = ''; });
  form.addEventListener('submit', event => {
    event.preventDefault();
    for (const area of [what, expected]) {
      area.value = area.value.trim();
    }
    let url;
    try { url = new URL(page.value); } catch {}
    if (!url || url.origin !== origin || !validPath(url.pathname) || url.username || url.password || url.hash
      || [...url.searchParams].some(([key,value]) => key !== 'lang' || value !== 'zh-Hans')
      || url.searchParams.getAll('lang').length > 1) {
      page.setCustomValidity(t('Bruk en offentlig side på thevoicefrominside.dev uten private lenkeparametere.',
        'Enter a public page on thevoicefrominside.dev without private link parameters.', '请输入本站公开页面链接，勿含私人参数。'));
      page.reportValidity();
      return;
    }
    if (!form.reportValidity()) return;
    const content = [url.href, kind.value, '', what.value.trim(), '', expected.labels[0].firstChild.textContent, expected.value.trim()];
    if (reply.value.trim()) content.push('', reply.labels[0].firstChild.textContent, reply.value.trim());
    body.textContent = content.join('\n');
    email.href = 'mailto:' + recipient + '?subject=' + encodeURIComponent(title + ' · ' + kind.value) + '&body=' + encodeURIComponent(body.textContent);
    review.hidden = false;
    review.focus();
    status.textContent = t('Utkastet er klart til gjennomlesing. Mottak er ubekreftet.', 'Draft ready to review. Receipt is unconfirmed.', '草稿已准备好核对。尚未确认收件。');
  });
  email.addEventListener('click', () => {
    status.textContent = t('Utkastet er klargjort for e-postappen. Et svar fra redaksjonen bekrefter mottak.',
      'Draft prepared for your email app. A reply from the editors confirms receipt.', '草稿已为邮件应用准备好。编辑部回复后即可确认收件。');
  });
  const changes = el('section');
  const changeTitle = el('h2', t('Rettelser', 'Corrections', '更正记录'));
  const line = el('p');
  const date = el('time', t('28. november 2026', '28 November 2026', '2026 年 11 月 28 日'));
  date.dateTime = '2026-11-28';
  const example = el('a', t('Se feillenken nederst i dagboken', 'See the report link at the foot of the diary', '查看日记页底部的问题报告链接'));
  example.href = tr(locale === 1 ? '/en/dagbok/' : '/dagbok/');
  line.append(date, document.createTextNode(t(' · En feilrapport åpnet fra en side tar nå med adressen til den siden.', ' · Reports opened from a page now include that page’s address.', ' · 从页面打开的问题报告现会带上该页地址。')));
  changes.append(changeTitle, line, example);
  main.append(changes);
})();
