import { Link } from 'react-router-dom';
import music from '../../../data/music.json';

function ArticleDetails({ article, source }) {
  const date = article.date ? new Date(article.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }) : '';
  return <><div className="fw-bold fs-5">{article.title}</div><div className="small text-muted">{[source, date].filter(Boolean).join(' · ')}</div>{article.description && <p className="mb-0 mt-2">{article.description}</p>}</>;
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
  return <section className="mt-5 mb-4" aria-labelledby="music-title">
    <h5 id="music-title" className="fw-bold mb-3">Singer / Songwriter</h5>
    <p>I also make music as <a href={music.artist.url} target="_blank" rel="noopener noreferrer" className="text-dark fw-bold">{music.artist.name}</a> — singing, writing and producing originals and covers.</p>
    <div className="row g-3">{music.songs.map(song => <div key={song.uri} className="col-12 col-sm-6"><a href={song.url} target="_blank" rel="noopener noreferrer" className="text-decoration-none text-dark d-flex align-items-center gap-3 card border-0 shadow-sm p-3 flex-row h-100"><img src={song.cover} alt="" width="48" height="48" className="rounded flex-shrink-0" loading="lazy"/><span className="flex-grow-1"><span className="fw-bold d-block">{song.name}</span><span className="small text-muted">{song.creators.map(creator => creator.name).join(', ')}</span></span><i className="bi bi-spotify" aria-hidden="true"/><span className="visually-hidden">Listen on Spotify</span></a></div>)}</div>
    <div className="mt-3 d-flex flex-wrap gap-2"><a href={music.artist.url} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-outline-dark"><i className="bi bi-spotify me-1"/>Listen on Spotify</a><a href={music.platformsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-outline-dark">All music platforms</a></div>
  </section>;
}
