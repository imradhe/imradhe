import { Link } from 'react-router-dom';
import { useState } from 'react';
import music from '../../../data/music.json';
import { PlatformLinks } from './Music';
import SpotifyPlayer from '../components/SpotifyPlayer';

function ArticleDetails({ article, source }) {
  const date = article.date ? new Date(article.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '';
  return <>{article.image && <img src={article.image} alt="" className="img-fluid rounded mb-3" style={{ width: '100%', maxHeight: '240px', objectFit: 'cover' }} loading="lazy"/>}<div className="fw-bold fs-5">{article.title}</div><div className="small text-muted">{[source, date].filter(Boolean).join(' · ')}</div>{article.description && <p className="mb-0 mt-2">{article.description}</p>}</>;
}

export function LatestArticles({ article, externalArticles = [], externalUrl }) {
  if (!article && !externalArticles.length) return null;
  const cardClass = 'text-decoration-none text-dark d-block card border-0 shadow-sm p-3 mb-3';
  return <section className="mt-5 mb-4" aria-labelledby="latest-articles-title">
    <h5 id="latest-articles-title" className="fw-bold mb-3">Latest Articles from Radhe</h5>
    {article && <Link to={`/blog/${article.slug}`} className={cardClass}><ArticleDetails article={article}/></Link>}
    {externalArticles.map(item => <a key={item.url} href={item.url} target="_blank" rel="noopener noreferrer" className={cardClass}><ArticleDetails article={item} source={item.source}/></a>)}
    <div className="mt-2 d-flex flex-wrap gap-3"><Link to="/blog" className="text-decoration-none small">All articles →</Link>{externalUrl && <a href={externalUrl} target="_blank" rel="noopener noreferrer" className="text-decoration-none small">More on Ping! →</a>}</div>
  </section>;
}

export function Music() {
  const [selected, setSelected] = useState(music.songs[0]);
  return <section className="music-section mt-5 mb-4" aria-labelledby="music-title">
    <h5 id="music-title" className="fw-bold mb-3">Singer / Songwriter</h5>
    <p>I also make music as <a href={music.artist.url} target="_blank" rel="noopener noreferrer" className="text-dark fw-bold">{music.artist.name}</a>, singing, writing and producing originals and covers.</p>
    <PlatformLinks links={music.artist.links} label="Being Human" className="mb-3"/>
    <div className="music-playlist card border-0 shadow-sm p-3">
      <SpotifyPlayer song={selected}/>
      <p className="small text-muted mt-3 mb-0">Choose a song below, then press play in the Spotify player.</p>
      <div className="mt-2" aria-label="Songs">{music.songs.map((song, index) => <div key={song.slug} className={`music-song py-3 ${index < music.songs.length - 1 ? 'border-bottom' : ''}`}>
        <div className="d-flex align-items-center gap-2 mb-2">
          <button type="button" className={`btn d-flex align-items-center gap-2 p-1 flex-grow-1 text-start ${selected.slug === song.slug ? 'bg-light' : ''}`} style={{ minWidth: 0 }} aria-label={`Select ${song.name}`} aria-pressed={selected.slug === song.slug} onClick={() => setSelected(song)}>
            <img src={song.cover} alt="" width="40" height="40" className="rounded flex-shrink-0" loading="lazy"/><span className="fw-bold flex-grow-1">{song.name}</span><i className="bi bi-play-circle flex-shrink-0" aria-hidden="true"/>
          </button>
          <Link to={`/lyrics/${song.slug}`} className="btn btn-sm btn-dark d-inline-flex align-items-center gap-1 flex-shrink-0" aria-label={`${song.name} lyrics`}><i className="bi bi-file-text" aria-hidden="true"/>Lyrics</Link>
        </div>
        <PlatformLinks links={song.links} label={song.name}/>
      </div>)}</div>
    </div>
  </section>;
}
