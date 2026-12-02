import { Link, useParams } from 'react-router-dom';
import { useResource } from '../hooks';
import useOriginalPage from '../original/useOriginalPage';
import NotFound from './NotFound';
import music from '../../../data/music.json';
import css from '../original/styles/lyrics.css?raw';
import PlatformIcon from '../components/PlatformIcon';
import SpotifyPlayer from '../components/SpotifyPlayer';

export function PlatformLinks({ links, label, className = '' }) {
  return <div className={`d-flex flex-wrap gap-2 ${className}`} aria-label={label}>{Object.entries(links).map(([name, url]) => <a key={name} href={url} target="_blank" rel="noopener noreferrer" className="platform-button btn btn-sm btn-outline-dark d-inline-flex align-items-center gap-2" aria-label={`${label}: ${name}`}><PlatformIcon name={name}/><span>{name}</span></a>)}</div>;
}

export default function Lyrics() {
  const { slug } = useParams();
  const resource = useResource(`/music/${encodeURIComponent(slug)}`);
  const song = resource.data;
  useOriginalPage({ css, bodyClass: 'lyrics-page d-flex text-center text-white bg-dark', styles: ['/assets/bootstrap/css/bootstrap.min.css', 'https://fonts.googleapis.com/css2?family=Quicksand:wght@700&display=swap'], title: song ? `${song.name} Lyrics by Being Human` : 'Lyrics | Being Human' });
  if (resource.error?.status === 404) return <NotFound/>;
  return <div className="cover-container d-flex w-100 h-100 p-3 mx-auto flex-column">
    <header className="mb-auto"><div><h3 className="float-md-start mb-0">Lyrics</h3><nav className="nav nav-masthead justify-content-center float-md-end"><span className="nav-link active" aria-current="page">{song?.name || 'Lyrics'}</span><Link className="nav-link" to="/">Home</Link><Link className="nav-link" to="/#contact">Contact</Link></nav></div></header>
    <main className="px-3 h-100">{song && <><div className="lyrics-song-heading"><h1><a href={song.url} target="_blank" rel="noopener noreferrer">{song.name}</a></h1><h3 className="artist"><a href={music.artist.url} target="_blank" rel="noopener noreferrer">Being Human</a></h3></div><SpotifyPlayer song={song}/><div className="embed p-3"><h3 className="text-dark">Listen on your favourite platform</h3><PlatformLinks links={song.links} label={song.name} className="platform-links justify-content-center text-dark"/></div><p className="lead lyrics lyrics-copy" lang={slug === 'imagine-english' ? 'en' : 'te-Latn'}>{song.lyrics.trim()}</p><span className="credits">Writer(s): {song.writers}</span><div className="listen"><PlatformLinks links={song.links} label={`Listen to ${song.name}`} className="platform-links justify-content-center"/></div></>}{resource.error && <p role="alert">{resource.error.message}</p>}</main>
    <footer className="mt-auto text-white-50"><p>Lyrics by {song?.writers === 'Jon Becker' ? 'Jon Becker' : <Link to="/" className="text-white">Radhe Shyam Salopanthula</Link>}.</p></footer>
  </div>;
}
