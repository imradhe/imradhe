import { it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Music } from '../pages/LandingSections';
import music from '../../../data/music.json';

it('keeps a single Spotify player, destroys the old player when another song is selected, and stops on leaving the page', () => {
  const { container, unmount } = render(<MemoryRouter><Music/></MemoryRouter>);
  let previous = screen.getByTitle(`Spotify player: ${music.songs[0].name}`);
  for (const song of music.songs.slice(1)) {
    fireEvent.click(screen.getByRole('button', { name: `Select ${song.name}`, exact: true }));
    const current = screen.getByTitle(`Spotify player: ${song.name}`);
    expect(previous.isConnected).toBe(false);
    expect(current).not.toBe(previous);
    expect(current).toHaveAttribute('src', song.links.Spotify.replace('/track/', '/embed/track/') + '?theme=0');
    expect(container.querySelectorAll('iframe')).toHaveLength(1);
    expect(screen.getAllByRole('button', { pressed: true })).toHaveLength(1);
    expect(screen.getByRole('button', { name: `Select ${song.name}`, exact: true })).toHaveAttribute('aria-pressed', 'true');
    previous = current;
  }
  unmount();
  expect(previous.isConnected).toBe(false);
});
