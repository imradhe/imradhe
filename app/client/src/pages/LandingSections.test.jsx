import { it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LatestArticles, Music } from './LandingSections';
import music from '../../../data/music.json';

it('keeps the highlighted local article alongside Ping writing, with correct local and external navigation', () => {
  render(<MemoryRouter><LatestArticles article={{ slug: 'local-post', title: 'My local post' }} externalArticles={[{ title: 'My Ping article', source: 'Ping!', date: '2026-10-13T17:54:00Z', image: 'https://pingiiit.org/preview.png', url: 'https://pingiiit.org/2026/10/article/' }]} externalUrl="https://pingiiit.org/author/radhe/"/></MemoryRouter>);
  expect(screen.getByRole('link', { name: /My local post/ })).toHaveAttribute('href', '/blog/local-post');
  const external = screen.getByRole('link', { name: /My Ping article/ });
  expect(external).toHaveAttribute('href', 'https://pingiiit.org/2026/10/article/');
  expect(external).toHaveAttribute('target', '_blank');
  expect(external.querySelector('img')).toHaveAttribute('src', 'https://pingiiit.org/preview.png');
  expect(screen.getByText('Ping! · 13 Oct 2026')).toBeInTheDocument();
});

it('shows Ping writing when there is no local article, and links every verified song to its release', () => {
  render(<MemoryRouter><LatestArticles externalArticles={[{ title: 'External only', url: 'https://pingiiit.org/article/' }]}/><Music/></MemoryRouter>);
  expect(screen.getByText('External only')).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Singer / Songwriter' })).toBeInTheDocument();
  for (const song of music.songs) {
    expect(screen.getByRole('link', { name: `Listen to ${song.name}`, exact: true })).toHaveAttribute('href', song.url);
    expect(screen.getByRole('link', { name: `${song.name} lyrics`, exact: true })).toHaveAttribute('href', `/lyrics/${song.slug}`);
    for (const [platform, url] of Object.entries(song.links)) expect(screen.getByRole('link', { name: `${song.name}: ${platform}`, exact: true })).toHaveAttribute('href', url);
  }
  for (const removed of ['Boom!!!', "Let's Party", 'Emai Poyave', 'Only for You', 'Zara Zara EDM - Remastered']) expect(screen.queryByText(removed)).not.toBeInTheDocument();
});
