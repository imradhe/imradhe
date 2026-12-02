import test from 'node:test';
import assert from 'node:assert/strict';
import { createPingFeed, parsePingPosts } from '../ping.js';

const post = (changes = {}) => ({ author: 179, status: 'publish', date_gmt: '2026-10-13T17:54:00', link: 'https://pingiiit.org/2026/10/example/', title: { rendered: 'It&#8217;s <em>Radhe</em> &amp; writing' }, excerpt: { rendered: '<p>Hello &amp; welcome.</p><script>unsafe()</script>' }, ...changes });

test('Ping articles decode text, exclude other authors and drafts, reject unsafe URLs, and sort newest first', () => {
  const rows = parsePingPosts([
    post(), post({ author: 100 }), post({ status: 'draft' }), post({ link: 'https://other.example/post' }),
    post({ link: 'javascript:alert(1)' }), post({ date_gmt: 'invalid' }),
    post({ date_gmt: '2026-11-01T00:00:00', link: 'https://pingiiit.org/2026/11/new/' })
  ]);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].date, '2026-11-01T00:00:00.000Z');
  assert.equal(rows[1].title, 'It’s Radhe & writing');
  assert.equal(rows[1].description, 'Hello & welcome.');
  assert.throws(() => parsePingPosts({ message: 'blocked' }));
});

test('feed shares concurrent requests, caches, refreshes, and keeps last good articles during upstream failures', async () => {
  let time = 1, calls = 0, fail = false;
  const fallback = [{ title: 'Saved snapshot' }];
  const feed = createPingFeed({ fallback, now: () => time, ttl: 1000, fetchImpl: async url => {
    calls++;
    assert.equal(new URL(url).searchParams.get('author'), '179');
    if (fail) throw new Error('offline');
    return { ok: true, json: async () => [post()] };
  } });
  const [first, concurrent] = await Promise.all([feed(), feed()]);
  assert.strictEqual(first, concurrent);
  assert.equal(calls, 1);
  assert.equal(first[0].title, 'It’s Radhe & writing');
  await feed(); assert.equal(calls, 1);
  time += 1001; fail = true;
  assert.strictEqual(await feed(), first);
  assert.equal(calls, 2);
  await feed(); assert.equal(calls, 2, 'failures have a retry cooldown');
  time += 1001; fail = false;
  await feed(); assert.equal(calls, 3);
});

test('featured images use a medium preview and reject active URLs', () => {
  const media = { source_url: 'https://pingiiit.org/full.png', media_details: { sizes: { medium_large: { source_url: 'https://pingiiit.org/preview.png' } } } };
  assert.equal(parsePingPosts([post({ _embedded: { 'wp:featuredmedia': [media] } })])[0].image, 'https://pingiiit.org/preview.png');
  assert.equal(parsePingPosts([post({ _embedded: { 'wp:featuredmedia': [{ source_url: 'javascript:alert(1)' }] } })])[0].image, undefined);
});

test('a first-fetch failure or empty feed preserves the bundled snapshot', async () => {
  const fallback = [{ title: 'Verified article' }];
  const offline = createPingFeed({ fallback, fetchImpl: async () => ({ ok: false }) });
  assert.strictEqual(await offline(), fallback);
  const empty = createPingFeed({ fallback, fetchImpl: async () => ({ ok: true, json: async () => [] }) });
  assert.strictEqual(await empty(), fallback);
});
