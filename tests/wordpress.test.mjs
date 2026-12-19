// Run against the disposable local Playground created with wordpress.json.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const base = new URL(`http://127.0.0.1:${Number(process.env.WP_TEST_PORT || 19634)}/`);
async function request(path, options) {
  const url = new URL(path, base);
  assert.equal(url.origin, base.origin);
  return fetch(url, { redirect: 'error', signal: AbortSignal.timeout(10000), ...options });
}

async function html(path, status = 200) {
  const response = await request(path);
  assert.equal(response.status, status, path);
  const text = await response.text();
  assert.doesNotMatch(text, /Fatal error|Warning:|Deprecated:|PrivateMarker|privatecover\.png/);
  return text;
}

function cardUrl(home, name) {
  return home.match(new RegExp(`<h2 class="post-card-title"><a href="([^"]+)">[^<]*${name}</a>`))[1];
}

test('Protected content stays out of the post cards and public metadata', async () => {
  const home = await html('/');
  const locked = await html(cardUrl(home, 'LockedTest'));
  assert.match(locked, /name="post_password"/);
  assert.doesNotMatch(locked, /data-xinaide-like|分钟|property="og:image"/);
  assert.match(locked, /"likeNonce":""/);
  const visible = await html(cardUrl(home, 'VisibleTest'));
  assert.match(visible, /property="og:description" content="MarkerBody/);
  assert.match(visible, /data-xinaide-like/);
  assert.match(await html('/sample-page/'), /page-article/);
  await html('/missing-fixture-page/', 404);
});

test('Title search preserves WordPress visibility filters', async () => {
  for (const [term, count] of [['LockedTest', 0], ['MarkerBody', 0], ['VisibleTest', 1]]) {
    assert.match(await html(`/?s=${term}`), new RegExp(`class="archive-count">${count} `));
  }
});

test('Likes use the displayed post, a scoped nonce and a duplicate cookie', async () => {
  const home = await html('/');
  const visible = await html(cardUrl(home, 'VisibleTest'));
  const nonce = visible.match(/"likeNonce":"([^"]+)"/)[1];
  const id = visible.match(/data-post-id="(\d+)"/)[1];
  const old = Number(visible.match(/data-like-count>(\d+)/)[1]);
  const path = '/wp-admin/admin-ajax.php';
  const action = 'xinaide_cloud_like';
  const like = (postId, cookie = '') => request(path, {
    method: 'POST', headers: { cookie }, body: new URLSearchParams({ action, nonce, post_id: postId })
  });
  assert.equal((await request(`${path}?action=${action}`)).status, 405);
  assert.equal((await like(`-${id}`)).status, 403);
  assert.equal((await like(String(Number(id) + 1))).status, 403);
  const response = await like(id);
  const result = await response.json();
  assert.equal(result.success, true);
  assert.equal(result.data.count, old + 1);
  const cookie = response.headers.getSetCookie().find(x => x.startsWith(`xinaide_liked_${id}=`));
  assert.match(cookie, /HttpOnly/i);
  assert.match(cookie, /SameSite=Lax/i);
  const duplicate = await (await like(id, cookie.split(';')[0])).json();
  assert.equal(duplicate.success, false);
  assert.equal(duplicate.data.count, old + 1);
});
