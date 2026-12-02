import { readFile } from 'node:fs/promises';

export const music = JSON.parse(await readFile(new URL('../data/music.json', import.meta.url), 'utf8'));
const songs = new Map(await Promise.all(music.songs.map(async song => [song.slug, {
  ...song, lyrics: await readFile(new URL(`../content/lyrics/${song.slug}.txt`, import.meta.url), 'utf8')
}])));

export const songLyrics = slug => songs.get(slug);
export function lyricsPath(path) {
  const key = path.replace(/\/+$/, '').toLowerCase();
  const alias = key === '/lyrics/sneham' ? '/lyrics/manadekadasneham' : key;
  return music.songs.some(song => `/lyrics/${song.slug}` === alias) ? alias : null;
}
