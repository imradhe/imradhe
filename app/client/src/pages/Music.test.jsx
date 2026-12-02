import { it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import Lyrics from './Music';
import { useResource } from '../hooks';
vi.mock('../hooks', () => ({ useResource: vi.fn() }));
vi.mock('../original/useOriginalPage', () => ({ default: vi.fn() }));

it('keeps original lyric line breaks, escapes text, and retains writing credits', () => {
  useResource.mockReturnValue({ data: { name: 'Imagine (English)', url: 'https://li.sten.to/Imagine', writers: 'Jon Becker', lyrics: 'First line\nSecond line\n\n<script>text only</script>', links: { Spotify: 'https://open.spotify.com/track/7AsPa5jtcIoLEYzlO8dmY5' } } });
  const { container } = render(<MemoryRouter initialEntries={['/lyrics/imagine-english']}><Routes><Route path="/lyrics/:slug" element={<Lyrics/>}/></Routes></MemoryRouter>);
  expect(useResource).toHaveBeenCalledWith('/music/imagine-english');
  expect(container.querySelector('.lyrics-copy').textContent).toBe('First line\nSecond line\n\n<script>text only</script>');
  expect(container.querySelector('.lyrics-copy script')).toBeNull();
  expect(screen.getByText('Writer(s): Jon Becker')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
});
