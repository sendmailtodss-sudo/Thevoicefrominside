// Local model for the public forum demonstration; no production services or storage.
export const rooms = Object.freeze([
  Object.freeze({ id: 'aftercare', label: 'Innsattforum' }),
  Object.freeze({ id: 'families', label: 'Pårørendeforum' }),
]);

export const exampleActors = Object.freeze([
  Object.freeze({ id: 'aftercare-member', room: 'aftercare', alias: 'Eksempel A', role: 'member' }),
  Object.freeze({ id: 'aftercare-peer', room: 'aftercare', alias: 'Eksempel B', role: 'member' }),
  Object.freeze({ id: 'aftercare-moderator', room: 'aftercare', alias: 'Moderator A', role: 'moderator' }),
  Object.freeze({ id: 'family-member', room: 'families', alias: 'Eksempel C', role: 'member' }),
  Object.freeze({ id: 'family-peer', room: 'families', alias: 'Eksempel D', role: 'member' }),
  Object.freeze({ id: 'family-moderator', room: 'families', alias: 'Moderator B', role: 'moderator' }),
]);

function requiredText(value) {
  const text = typeof value === 'string' ? value.trim() : '';
  if (!text) throw new Error('Text is required.');
  return text;
}

export function createForumDemo() {
  const postsByRoom = new Map(rooms.map(room => [room.id, new Map()]));
  let nextId = 1;

  function access(actorId, roomId) {
    const actor = exampleActors.find(example => example.id === actorId);
    if (actor?.room !== roomId || !postsByRoom.has(roomId)) throw new Error('Room access denied.');
    return { actor, posts: postsByRoom.get(roomId) };
  }

  function findPost(posts, id, status) {
    const post = posts.get(id);
    if (!post || post.status !== status) throw new Error('Post unavailable.');
    return post;
  }

  function moderateAccess(actorId, roomId) {
    const context = access(actorId, roomId);
    if (context.actor.role !== 'moderator') throw new Error('Moderator access required.');
    return context.posts;
  }

  function readRoom(actorId, roomId) {
    const { actor, posts } = access(actorId, roomId);
    const moderator = actor.role === 'moderator';
    const visible = [];
    for (const post of posts.values()) {
      const mine = post.owner === actor.id;
      if (!(mine || post.status === 'published' || (moderator && post.status !== 'draft'))) continue;
      visible.push({
        id: post.id,
        alias: post.alias,
        text: post.text,
        title: post.title,
        status: post.status,
        mine,
        replies: post.replies.map(reply => ({ ...reply })),
        followed: post.followers.has(actor.id),
        reported: post.reports.has(actor.id),
        review: mine || moderator ? post.review : null,
        appeal: (mine || moderator) && post.appeal ? { ...post.appeal } : null,
        reports: moderator ? Array.from(post.reports.values()) : [],
      });
    }
    return { alias: actor.alias, moderator, posts: visible };
  }

  function draft(actorId, roomId, text, subject) {
    const { actor, posts } = access(actorId, roomId);
    const content = requiredText(text);
    const title = requiredText(subject);
    const id = String(nextId++);
    posts.set(id, {
      id, owner: actor.id, alias: actor.alias, text: content, title, status: 'draft',
      review: null, appeal: null, replies: [], followers: new Set(), reports: new Map(),
    });
    return id;
  }

  function submit(actorId, roomId, id) {
    const { actor, posts } = access(actorId, roomId);
    const post = findPost(posts, id, 'draft');
    if (post.owner !== actor.id) throw new Error('Draft ownership required.');
    post.status = 'pending';
  }

  function review(actorId, roomId, id, decision, reason) {
    const posts = moderateAccess(actorId, roomId);
    const post = findPost(posts, id, 'pending');
    if (!['published', 'rejected'].includes(decision)) throw new Error('Unknown review decision.');
    post.review = requiredText(reason);
    post.status = decision;
  }

  function reply(actorId, roomId, id, text) {
    const { actor, posts } = access(actorId, roomId);
    findPost(posts, id, 'published').replies.push({ alias: actor.alias, text: requiredText(text) });
  }

  function follow(actorId, roomId, id) {
    const { actor, posts } = access(actorId, roomId);
    findPost(posts, id, 'published').followers.add(actor.id);
  }

  function report(actorId, roomId, id, reason) {
    const { actor, posts } = access(actorId, roomId);
    findPost(posts, id, 'published').reports.set(actor.id, requiredText(reason));
  }

  function appeal(actorId, roomId, id, reason) {
    const { actor, posts } = access(actorId, roomId);
    const post = findPost(posts, id, 'rejected');
    if (post.owner !== actor.id || post.appeal) throw new Error('Appeal unavailable.');
    post.appeal = { status: 'pending', reason: requiredText(reason) };
  }

  return { readRoom, draft, submit, review, reply, follow, report, appeal };
}
