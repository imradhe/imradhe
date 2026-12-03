import { useLayoutEffect, useRef, useState } from 'react';

export default function SpotifyPlayer({ song }) {
  const container = useRef(null);
  const [width, setWidth] = useState(280);
  useLayoutEffect(() => {
    const element = container.current;
    setWidth(element.clientWidth || 280);
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => { if (entry.contentRect.width > 0) setWidth(entry.contentRect.width); });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const id = new URL(song.links.Spotify).pathname.split('/').pop();
  const scale = Math.min(1, width / 280);
  // Replacing this sole iframe destroys the previous player and stops its audio.
  return <div ref={container} style={{ width: '100%', height: `${152 * scale}px`, overflow: 'hidden', borderRadius: '12px' }}><iframe key={song.slug} title={`Spotify player: ${song.name}`} src={`https://open.spotify.com/embed/track/${id}?theme=0`} width={Math.max(280, width)} height="152" frameBorder="0" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" className="spotify-player" style={{ width: `${Math.max(280, width)}px`, transform: `scale(${scale})`, transformOrigin: 'top left', borderRadius: '12px', display: 'block' }}/></div>;
}
