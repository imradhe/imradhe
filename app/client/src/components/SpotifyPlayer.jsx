export default function SpotifyPlayer({ song }) {
  const id = new URL(song.links.Spotify).pathname.split('/').pop();
  // Replacing this sole iframe destroys the previous player and stops its audio.
  return <iframe key={song.slug} title={`Spotify player: ${song.name}`} src={`https://open.spotify.com/embed/track/${id}?theme=0`} width="100%" height="152" frameBorder="0" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" className="spotify-player" style={{ borderRadius: '12px', display: 'block' }}/>;
}
