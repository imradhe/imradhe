import { readFile } from 'node:fs/promises';
import sanitizeHtml from 'sanitize-html';
import { Parser } from 'htmlparser2';

export const pingAuthorUrl = 'https://pingiiit.org/author/radhe/';
// Verified from Ping!'s public /wp-json/wp/v2/users?slug=radhe author record.
const authorId = 179;
const feedUrl = `https://pingiiit.org/wp-json/wp/v2/posts?author=${authorId}&per_page=3&orderby=date&order=desc&_embed=wp:featuredmedia&_fields=author,date_gmt,link,title,excerpt,status,_links,_embedded`;
const snapshot = JSON.parse(await readFile(new URL('../data/ping-articles.json', import.meta.url), 'utf8'));

function plainText(html) {
  let text = '';
  new Parser({ ontext: value => { text += value; } }, { decodeEntities: true }).end(sanitizeHtml(typeof html === 'string' ? html : '', { allowedTags: [], allowedAttributes: {} }));
  return text.replace(/\s+/g, ' ').trim();
}

export function parsePingPosts(posts) {
  if (!Array.isArray(posts)) throw new Error('Invalid Ping! feed');
  return posts.flatMap(post => {
    if (post.author !== authorId || post.status !== 'publish') return [];
    let url;
    try { url = new URL(post.link); } catch { return []; }
    if (url.origin !== 'https://pingiiit.org' || url.username || url.password) return [];
    const date = new Date(`${post.date_gmt}Z`);
    const title = plainText(post.title?.rendered);
    if (!title || !Number.isFinite(date.getTime())) return [];
    const words = plainText(post.excerpt?.rendered).split(' ');
    const media = post._embedded?.['wp:featuredmedia']?.[0];
    const candidate = media?.media_details?.sizes?.medium_large?.source_url || media?.source_url;
    let image;
    try { const parsed = new URL(candidate); if (parsed.protocol === 'https:' && !parsed.username && !parsed.password) image = parsed.href; } catch { /* No public featured image. */ }
    return [{ title, date: date.toISOString(), description: words.slice(0, 24).join(' ') + (words.length > 24 ? '…' : ''), url: url.href, source: 'Ping! IIIT Hyderabad', ...(image ? { image } : {}) }];
  }).sort((a, b) => b.date.localeCompare(a.date)).filter((article, index, all) => all.findIndex(other => other.url === article.url) === index).slice(0, 3);
}

export function createPingFeed({ fetchImpl = fetch, now = Date.now, ttl = 30 * 60 * 1000, fallback = snapshot } = {}) {
  let articles = fallback, expires = 0, pending;
  return async function latestPingArticles() {
    if (now() < expires) return articles;
    if (!pending) pending = (async () => {
      try {
        const response = await fetchImpl(feedUrl, { signal: AbortSignal.timeout(4000), redirect: 'error', headers: { Accept: 'application/json' } });
        if (!response.ok) throw new Error('Ping! unavailable');
        const fresh = parsePingPosts(await response.json());
        // Keep the last known articles if the author feed is temporarily empty.
        if (fresh.length) articles = fresh;
        expires = now() + ttl;
      } catch {
        expires = now() + Math.min(ttl, 60 * 1000);
      } finally { pending = null; }
      return articles;
    })();
    return pending;
  };
}

export const latestPingArticles = createPingFeed();
