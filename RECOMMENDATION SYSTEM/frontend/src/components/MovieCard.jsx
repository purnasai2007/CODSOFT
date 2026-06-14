import { useState } from 'react'
import './MovieCard.css'

// Genre → color mapping for visual variety
const GENRE_COLORS = {
  'Action':      '#ef4444',
  'Drama':       '#8b5cf6',
  'Comedy':      '#f59e0b',
  'Thriller':    '#6366f1',
  'Sci-Fi':      '#06b6d4',
  'Crime':       '#ec4899',
  'Romance':     '#f97316',
  'Horror':      '#84cc16',
  'Animation':   '#14b8a6',
  'Adventure':   '#3b82f6',
  'Mystery':     '#a855f7',
  'Biography':   '#64748b',
  'History':     '#78716c',
  'War':         '#dc2626',
  'Fantasy':     '#d946ef',
  'Family':      '#0ea5e9',
  'Music':       '#fb923c',
  'Western':     '#b45309',
}

const METHOD_LABELS = {
  'collaborative': { label: 'Collaborative', cls: 'badge-collab' },
  'content-based': { label: 'Content Based', cls: 'badge-content' },
  'hybrid':        { label: 'Hybrid',         cls: 'badge-hybrid' },
}

function Stars({ rating }) {
  const full = Math.round(rating / 2)
  return (
    <span className="stars" aria-label={`Rating: ${rating} out of 10`}>
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} className={`star ${i < full ? 'filled' : ''}`}>★</span>
      ))}
    </span>
  )
}

export default function MovieCard({ movie, onClick }) {
  const { title, genres, year, avgRating, score, method } = movie
  const primaryGenre = genres?.[0] || 'Drama'
  const accentColor  = GENRE_COLORS[primaryGenre] || '#7c3aed'
  const methodInfo   = method ? METHOD_LABELS[method] : null
  const [imgFailed, setImgFailed] = useState(false)

  // Unique deterministic poster per movie using picsum (seed = movieId)
  const posterUrl = `https://picsum.photos/seed/movie${movie.movieId}/300/450`

  return (
    <article
      className="movie-card glass fade-up"
      onClick={() => onClick?.(movie)}
      style={{ '--accent': accentColor }}
      role="button"
      tabIndex={0}
      aria-label={`${title} (${year}), rated ${avgRating}`}
      onKeyDown={e => e.key === 'Enter' && onClick?.(movie)}
    >
      {/* Poster */}
      <div className="card-poster">
        {!imgFailed ? (
          <img
            src={posterUrl}
            alt={`${title} poster`}
            className="poster-img"
            loading="lazy"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="poster-bg" style={{ background: `linear-gradient(160deg, ${accentColor}55 0%, #0a0a14cc 100%)` }}>
            <span className="poster-icon">🎬</span>
          </div>
        )}
        {/* Genre colour tint overlay */}
        <div className="poster-tint" style={{ background: `linear-gradient(to top, ${accentColor}cc 0%, transparent 55%)` }} />
        <div className="poster-year">{year}</div>
      </div>

      {/* Content */}
      <div className="card-body">
        <h3 className="card-title">{title}</h3>

        {/* Genres */}
        <div className="card-genres">
          {genres?.slice(0, 3).map(g => (
            <span key={g} className="badge badge-genre" style={{
              background: `${GENRE_COLORS[g] || '#7c3aed'}22`,
              color: GENRE_COLORS[g] || '#a78bfa',
              border: `1px solid ${GENRE_COLORS[g] || '#7c3aed'}33`,
            }}>
              {g}
            </span>
          ))}
        </div>

        {/* Rating row */}
        <div className="card-rating">
          <Stars rating={avgRating} />
          <span className="rating-num">{avgRating}</span>
        </div>

        {/* Match score bar (shown only for recommendations) */}
        {score !== undefined && (
          <div className="card-score">
            <div className="score-bar">
              <div
                className="score-fill"
                style={{ width: `${(score * 100).toFixed(0)}%`, background: `linear-gradient(90deg, ${accentColor}88, ${accentColor})` }}
              />
            </div>
            <span className="score-label">{(score * 100).toFixed(0)}% match</span>
          </div>
        )}

        {/* Method badge */}
        {methodInfo && (
          <span className={`badge badge-method ${methodInfo.cls}`} style={{ marginTop: 8 }}>
            {methodInfo.label}
          </span>
        )}
      </div>
    </article>
  )
}
