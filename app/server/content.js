import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';
import { readFile } from 'node:fs/promises';
import { root } from './config.js';
import { Parser } from 'htmlparser2';

export const validSlug = value => typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
export function cleanHtml(value) {
  return sanitizeHtml(value, {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img', 'figure', 'figcaption', 'h1', 'h2'],
    allowedAttributes: { a: ['href', 'title'], img: ['src', 'alt', 'width', 'height'], '*': ['lang'] },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'], allowProtocolRelative: false
  });
}
export const markdown = body => cleanHtml(marked.parse(body));
export function previewImageUrl(value) {
  if (typeof value !== 'string' || !value || /\s/.test(value)) return '';
  if (/^\/(?![\\/])/.test(value)) return value;
  try { const url = new URL(value); return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password ? url.href : ''; } catch { return ''; }
}
export function postJson(post, includeBody = true) {
  const p = post.toObject ? post.toObject() : post;
  const { body, ...meta } = p;
  const html = markdown(body);
  let image = previewImageUrl(p.image);
  if (!image) new Parser({ onopentag: (name, attrs) => { if (!image && name === 'img' && attrs.src) image = previewImageUrl(attrs.src); } }).end(html);
  return { ...meta, image, read_minutes: Math.max(1, Math.ceil(body.trim().split(/\s+/u).length / 200)), ...(includeBody ? { body, html } : {}) };
}
export const portfolio = JSON.parse(await readFile(`${root}/data/portfolio.json`, 'utf8'));
export const legacyRoutes = JSON.parse(await readFile(`${root}/data/legacy-routes.json`, 'utf8'));
export const staticPages = ['/', '/education', '/skills', '/projects', '/experience', '/interests', '/blog', '/login', '/register', '/logout', '/ar', '/AR', '/ar/test', '/ar/video', '/ar/chotabheem', '/ar/ironman', '/ar/spiderman', '/ar/tomnjerry', '/ar/hulk', '/test', '/call', '/wav2vec', '/balloon', '/chess', '/streak', '/streak/new', '/dhwani', '/deepseek-or-deepfake', '/admin', '/admin/stories', '/admin/stories/new', '/admin/scenes', '/admin/scenes/new', ];
