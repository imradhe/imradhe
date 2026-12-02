import { Link } from 'react-router-dom';
import music from '../../../data/music.json';
import { PlatformLinks } from './Music';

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
  return <section className="mt-5 mb-4" aria-labelledby="music-title">
    <h5 id="music-title" className="fw-bold mb-3">Singer / Songwriter</h5>
    <p>I also make music as <a href={music.artist.url} target="_blank" rel="noopener noreferrer" className="text-dark fw-bold">{music.artist.name}</a>, singing, writing and producing originals and covers.</p>
    <PlatformLinks links={music.artist.links} label="Being Human" className="mb-3"/>
    <div className="row g-3">{music.songs.map(song => <div key={song.slug} className="col-12 col-sm-6"><div className="card border-0 shadow-sm p-3 h-100"><div className="d-flex align-items-center gap-3 mb-3"><a href={song.url} target="_blank" rel="noopener noreferrer" aria-label={`Listen to ${song.name}`}><img src={song.cover} alt="" width="48" height="48" className="rounded flex-shrink-0" loading="lazy"/></a><div><span className="fw-bold d-block">{song.name}</span><Link to={`/lyrics/${song.slug}`} className="small text-decoration-none" aria-label={`${song.name} lyrics`}>Lyrics</Link></div></div><PlatformLinks links={song.links} label={song.name}/></div></div>)}</div>
  </section>;
}
