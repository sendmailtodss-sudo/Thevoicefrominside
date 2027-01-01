// Server only. Never send the Page token, post text or upstream errors to visitors.
// Graph /me returns the Page ID. Public permalink IDs are different.
const PAGE = '1519218571280575';

// Meta Business Suite identifies the same published posts by their numeric IDs.
const posts = new Map([
  ['122096351223607749', 'pfbid02f3HRJd7j6XEnwN7j6nJ8rQP125pbYSdscdBqbRoKBfWhroDHFMRDNagwPuAvb7gol'],
  ['122096351505607749', 'pfbid0K99oJ3ydWzobbEi5RG1z14ARh8PPxiB37k6nBnzEsmi2rEnaPtMLhz6vuxT4GHF1l'],
  ['122096351559607749', 'pfbid0349wtcaF3mDmzzWuJAC7KmVQDEcBUSv5W5cV9V978VCp4pXLyF77EQtTsX4Kf5ZESl'],
  ['122097782253607749', 'pfbid0ChevyQ4cB7aiyntqYZJuVmdvtJARg6oYdZjxiACj85U6iiw5jXPDbX3H5F9DxWMhl'],
  ['122097782829607749', 'pfbid0k1ASiYn1PY3mBq6kd9iAtq3LG4xK5sXFMAGVHC7enETGeYmbqZnMstXCEzuLVcFQl'],
]);

module.exports = async function facebookReactions(request, response) {
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('X-Robots-Tag', 'noindex');
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    return response.status(405).json({ error: 'method_not_allowed' });
  }
  const token = process.env.FACEBOOK_PAGE_ACCESS_TOKEN;
  if (!token) return response.status(200).json({ status: 'not_configured', likes: {} });

  // Graph v26+ no longer accepts the ids parameter. Isolate failures per card.
  const likes = {};
  await Promise.all([...posts].map(async ([id, key]) => {
    const fullId = PAGE + '_' + id;
    const url = new URL('https://graph.facebook.com/v27.0/' + fullId);
    url.searchParams.set('fields', 'id,reactions.type(LIKE).limit(0).summary(true)');
    try {
      const result = await fetch(url, {
        headers: { Authorization: 'Bearer ' + token },
        redirect: 'error',
        signal: AbortSignal.timeout(6000),
      });
      if (!result.ok) return;
      const post = await result.json();
      const count = post?.reactions?.summary?.total_count;
      if (post?.id === fullId && Number.isSafeInteger(count) && count >= 0) likes[key] = count;
    } catch {
      // Missing data must not be reported as zero.
    }
  }));
  const n = Object.keys(likes).length;
  if (!n) return response.status(502).json({ status: 'upstream_error', likes });
  if (n === posts.size) response.setHeader('Cache-Control', 'public, max-age=30, s-maxage=60');
  return response.status(200).json({ status: 'ok', likes });
};
