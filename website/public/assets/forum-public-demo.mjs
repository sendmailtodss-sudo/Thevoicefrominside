import { createForumDemo, exampleActors } from './forum-public-demo-model.mjs';

const root = document.querySelector('#forum-demo');
const lang = new URLSearchParams(location.search).get('lang') === 'zh-Hans'
  ? 'zh' : location.pathname.startsWith('/en/') ? 'en' : 'no';

// The Norwegian and English conversations come from the existing synthetic forum preview.
const examples = {
  no: {
    aftercare: [
      'Hvordan fant dere et nytt kreativt miljø?',
      'Jeg vil gjerne prøve en tegnegruppe når jeg kommer hjem. Har noen et eksempel på et forsiktig første steg?',
      'I dette oppdiktede eksemplet spurte jeg biblioteket om et åpent verksted. Jeg kunne se meg rundt før jeg bestemte meg.',
      'Små steg den første tiden hjemme',
      'Planen min for den første uken har plass til hvile og avtaler. Hvilke små rutiner hjalp dere?',
      'En kort tur og en skriftlig plan hjalp den oppdiktede personen i dette eksemplet. Behovene vil være ulike.',
    ],
    families: [
      'Hvordan snakker vi om savnet?',
      'Hvordan gir vi plass til savnet uten at alle samtaler handler om fengsel?',
      'I denne oppdiktede samtalen satte vi av tid til å snakke, og beholdt også en vanlig aktivitet sammen.',
      'Å finne støtte i hverdagen',
      'Jeg leter etter et sted å snakke om mine egne erfaringer som pårørende.',
      'Dette eksemplet foreslår å spørre en uavhengig støtteorganisasjon hva de tilbyr, uten å dele private saksopplysninger her.',
    ],
  },
  en: {
    aftercare: [
      'How did you find a new creative community?',
      'I would like to try a drawing group when I get home. Does anyone have an example of a gentle first step?',
      'In this fictional example, I asked a local library about an open workshop. I could look around before deciding to join.',
      'Small steps in the first days home',
      'My first-week plan has room for rest as well as appointments. What small routines helped you?',
      'A short walk and a written plan helped the fictional person in this example. Everyone’s needs will be different.',
    ],
    families: [
      'How do we talk about missing someone?',
      'How can we make room for missing someone without every conversation becoming about prison?',
      'In this fictional conversation, we set aside time to talk and also kept one ordinary activity together.',
      'Finding support in daily life',
      'I am looking for somewhere to talk about my own experience as a relative.',
      'This example suggests asking an independent support organisation what it offers, without sharing private case details here.',
    ],
  },
  zh: {
    aftercare: [
      '如何找到新的创作伙伴？', '回家后我想试试绘画小组。有人能举例说说可以怎样开始吗？',
      '在这个虚构示例中，我向图书馆询问了开放式工作坊，可以先去看看再决定是否参加。',
      '刚回家的几天可以做些什么？', '我给第一周安排了休息和预约。有哪些简单习惯对你有帮助？',
      '散步和写下计划对示例中的虚构人物有帮助。每个人的需要都不同。',
    ],
    families: [
      '如何谈论思念？', '如何表达对彼此的思念，又不让每次谈话都围绕监狱？',
      '在这个虚构对话中，我们留出谈话时间，也一起做了一件平常的事。',
      '在日常生活中寻找支持', '我想找个地方谈谈自己作为家属的感受。',
      '这个示例建议向独立的支持机构了解可提供的帮助，无需在此分享个人案件信息。',
    ],
  },
}[lang];

const copy = {
  no: {
    aftercare: 'Innsattforum · prøve', families: 'Pårørendeforum · prøve', member: 'deltaker', moderator: 'moderator',
    private: 'Privat kladd', pending: 'Til vurdering', published: 'Oppdiktet samtale', rejected: 'Avvist i prøven',
    newDraft: 'Lag en eksempelkladd', send: 'Send til vurdering i prøven', approve: 'Godkjenn i prøven', reject: 'Avvis i prøven',
    reply: 'Legg til et eksempelsvar', follow: 'Prøv å følge tråden', report: 'Prøv å rapportere', appeal: 'Prøv å klage',
    followed: 'Du følger denne eksempeltråden.', reported: 'Eksempelrapport levert til prøvemoderatoren.',
    approvedNote: 'Eksempel: Kladden er vurdert og kan vises i dette rommet.',
    rejectedNote: 'Eksempel: Moderator ber om at kladden holder seg til temaet.',
    reportNote: 'Eksempel: Be moderator se gjennom denne tråden.',
    appealNote: 'Eksempel: Jeg ber om en ny vurdering.',
    appealPending: 'Eksempelklage til vurdering', sampleReports: 'Eksempelrapporter',
    reset: 'Prøven er nullstilt.', error: 'Prøvehandlingen kunne ikke gjennomføres.',
  },
  en: {
    aftercare: 'Custody and aftercare forum · demo', families: 'Family forum · demo', member: 'participant', moderator: 'moderator',
    private: 'Private draft', pending: 'Awaiting review', published: 'Fictional conversation', rejected: 'Rejected in the demo',
    newDraft: 'Create a sample draft', send: 'Submit for demo review', approve: 'Approve in demo', reject: 'Reject in demo',
    reply: 'Add a sample reply', follow: 'Try following the thread', report: 'Try reporting the thread', appeal: 'Try appealing',
    followed: 'You are following this sample thread.', reported: 'Sample report sent to the demo moderator.',
    approvedNote: 'Example: The draft was reviewed and may appear in this room.',
    rejectedNote: 'Example: The moderator asks for a draft that stays on topic.',
    reportNote: 'Example: Please review this thread.',
    appealNote: 'Example: I am requesting another review.',
    appealPending: 'Sample appeal awaiting review', sampleReports: 'Sample reports',
    reset: 'The demo has been reset.', error: 'This demo action could not be completed.',
  },
  zh: {
    aftercare: '在押与获释人员论坛 · 演示', families: '家属论坛 · 演示', member: '参与者', moderator: '审核员',
    private: '私人草稿', pending: '待审核', published: '虚构对话', rejected: '演示中被退回',
    newDraft: '创建示例草稿', send: '在演示中提交审核', approve: '在演示中通过', reject: '在演示中退回',
    reply: '添加示例回复', follow: '试着关注帖子', report: '试着举报帖子', appeal: '试着申诉',
    followed: '你已关注这个示例帖子。', reported: '示例举报已交给演示审核员。',
    approvedNote: '示例：此草稿已审核，可以在这个空间显示。', rejectedNote: '示例：审核员要求草稿紧扣主题。',
    reportNote: '示例：请查看此帖子。', appealNote: '示例：我希望重新审核。',
    appealPending: '示例申诉待审核', sampleReports: '示例举报',
    reset: '演示已重置。', error: '无法完成这项演示操作。',
  },
}[lang];

const roleGroups = {
  aftercare: ['aftercare-member', 'aftercare-peer', 'aftercare-moderator'],
  families: ['family-member', 'family-peer', 'family-moderator'],
};
const states = { draft: copy.private, pending: copy.pending, published: copy.published, rejected: copy.rejected };
root.lang = { no: 'nb', en: 'en', zh: 'zh-Hans' }[lang];

const roomChoices = root.querySelector('[data-demo-room-options]');
const roomButtons = [...roomChoices.querySelectorAll('[data-demo-room]')];
const panel = root.querySelector('[data-demo-panel]');
const heading = root.querySelector('[data-demo-heading]');
const role = root.querySelector('[data-demo-actor]');
const feedback = root.querySelector('[data-demo-message]');
const threads = root.querySelector('[data-demo-threads]');
let room;
let model = seeded();

function seeded() {
  const store = createForumDemo();
  for (const [id, [first, peer, moderator]] of Object.entries(roleGroups)) {
    const [subject, text, response] = examples[id];
    const post = store.draft(first, id, text, subject);
    store.submit(first, id, post);
    store.review(moderator, id, post, 'published', copy.approvedNote);
    store.reply(peer, id, post, response);
  }
  return store;
}

function alias(value) {
  if (lang === 'no') return value;
  if (lang === 'zh') return value.replace('Eksempel', '示例').replace('Moderator', '审核员');
  return value.replace('Eksempel', 'Example');
}

function element(tag, text, className) {
  const output = document.createElement(tag);
  output.textContent = text;
  if (className) output.className = className;
  return output;
}

function action(parent, text, update, id) {
  const control = element('button', text);
  control.type = 'button';
  control.addEventListener('click', () => {
    try {
      const created = update();
      render(id ?? created);
      feedback.textContent = text + (lang === 'zh' ? '。' : '.');
    } catch {
      feedback.textContent = copy.error;
    }
  });
  parent.append(control);
}

function openRoom(id) {
  room = id;
  const actors = roleGroups[id].map(person => exampleActors.find(item => item.id === person));
  role.replaceChildren(...actors.map(person => new Option(alias(person.alias) + ' · ' + copy[person.role], person.id)));
  heading.textContent = copy[id];
  panel.hidden = false;
  for (const button of roomButtons) button.setAttribute('aria-pressed', String(button.dataset.demoRoom === id));
  feedback.textContent = '';
  render();
  heading.focus();
}

function render(focusId) {
  const context = [role.value, room];
  const view = model.readRoom(...context);
  const sample = examples[room];
  threads.replaceChildren();
  if (!view.moderator && !view.posts.some(post => post.mine && post.title === sample[3])) {
    const draftActions = element('div', '', 'forum-demo-actions');
    action(draftActions, copy.newDraft, () => model.draft(...context, sample[4], sample[3]));
    threads.append(draftActions);
  }
  for (const post of view.posts) {
    const card = element('article', '', 'forum-demo-thread');
    const title = element('h5', post.title);
    title.id = 'forum-demo-post-' + post.id;
    title.tabIndex = -1;
    card.setAttribute('aria-labelledby', title.id);
    card.append(title, element('p', states[post.status] + ' · ' + alias(post.alias), 'forum-demo-meta'), element('p', post.text));
    const controls = element('div', '', 'forum-demo-actions');
    const forPost = [role.value, room, post.id];
    if (post.status === 'draft' && post.mine) action(controls, copy.send, () => model.submit(...forPost), post.id);
    if (post.status === 'pending' && view.moderator) {
      action(controls, copy.approve, () => model.review(...forPost, 'published', copy.approvedNote), post.id);
      action(controls, copy.reject, () => model.review(...forPost, 'rejected', copy.rejectedNote), post.id);
    }
    if (post.status === 'published') {
      const threadReply = post.title === sample[0] ? sample[2] : sample[5];
      const alreadyReplied = post.replies.some(reply => reply.alias === view.alias);
      if (!alreadyReplied) action(controls, copy.reply, () => model.reply(...forPost, threadReply), post.id);
      if (!post.followed) action(controls, copy.follow, () => model.follow(...forPost), post.id);
      if (!post.reported && !view.moderator) action(controls, copy.report, () => model.report(...forPost, copy.reportNote), post.id);
      for (const reply of post.replies) {
        const line = element('blockquote', '', 'forum-demo-reply');
        line.append(element('strong', alias(reply.alias)), element('p', reply.text));
        card.append(line);
      }
      if (post.followed) card.append(element('p', copy.followed, 'forum-demo-meta'));
      if (post.reported) card.append(element('p', copy.reported, 'forum-demo-meta'));
      if (post.reports.length) {
        const list = element('ul', '', 'forum-demo-reports');
        list.setAttribute('aria-label', copy.sampleReports);
        for (const report of post.reports) list.append(element('li', report));
        card.append(list);
      }
    }
    if (post.status === 'rejected') {
      card.append(element('p', post.review));
      if (post.mine && !post.appeal) action(controls, copy.appeal, () => model.appeal(...forPost, copy.appealNote), post.id);
      if (post.appeal) card.append(element('p', copy.appealPending + ' · ' + post.appeal.reason, 'forum-demo-meta'));
    }
    if (controls.childElementCount) card.append(controls);
    threads.append(card);
  }
  if (focusId) document.getElementById('forum-demo-post-' + focusId)?.focus();
}

for (const choice of roomButtons) choice.addEventListener('click', () => openRoom(choice.dataset.demoRoom));
role.addEventListener('change', () => { feedback.textContent = ''; render(); });
root.querySelector('[data-demo-reset]').addEventListener('click', () => {
  model = seeded();
  openRoom(room);
  feedback.textContent = copy.reset;
});
roomChoices.hidden = false;
