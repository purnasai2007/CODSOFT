import { useState, useEffect } from 'react'
import axios from 'axios'
import './MovieModal.css'

const GENRE_COLORS = {
  'Action':'#ef4444','Drama':'#8b5cf6','Comedy':'#f59e0b','Thriller':'#6366f1',
  'Sci-Fi':'#06b6d4','Crime':'#ec4899','Romance':'#f97316','Horror':'#84cc16',
  'Animation':'#14b8a6','Adventure':'#3b82f6','Mystery':'#a855f7',
  'Biography':'#64748b','History':'#78716c','War':'#dc2626','Fantasy':'#d946ef',
  'Family':'#0ea5e9','Music':'#fb923c','Western':'#b45309',
}

export default function MovieModal({ movie, onClose, userId }) {
  const [rating, setRating]         = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [submitted, setSubmitted]   = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [simMovies, setSimMovies]   = useState([])

  const accentColor = GENRE_COLORS[movie.genres?.[0]] || '#7c3aed'
  const posterUrl = `https://picsum.photos/seed/movie${movie.movieId}/300/450`
  const [bannerImgFailed, setBannerImgFailed] = useState(false)

  useEffect(() => {
    // Load similar movies for context
    axios.get(`/api/recommendations/content/${movie.movieId}`, { params: { top_n: 4 } })
      .then(r => setSimMovies(r.data.recommendations || []))
      .catch(() => {})

    // Keyboard close
    const handleKey = e => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [movie.movieId, onClose])

  const handleRate = async () => {
    if (!rating) return
    setSubmitting(true)
    try {
      await axios.post('/api/rate', { userId, movieId: movie.movieId, rating: rating * 1.0 })
      setSubmitted(true)
    } catch {
      // silently ignore
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={`Movie details: ${movie.title}`}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="modal-panel glass">
        {/* Close */}
        <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>

        {/* Header banner */}
        <div className="modal-banner">
          {/* Poster thumbnail */}
          <div className="modal-poster-wrap">
            {!bannerImgFailed ? (
              <img
                src={posterUrl}
                alt={`${movie.title} poster`}
                className="modal-poster-img"
                onError={() => setBannerImgFailed(true)}
              />
            ) : (
              <div className="modal-poster-fallback" style={{ background: `linear-gradient(160deg, ${accentColor}55 0%, #0a0a14cc 100%)` }}>
                🎬
              </div>
            )}
            <div className="modal-poster-tint" style={{ background: `linear-gradient(to top, ${accentColor}bb 0%, transparent 60%)` }} />
          </div>
          <div className="modal-banner-text">
            <h2 className="modal-title">{movie.title}</h2>
            <div className="modal-meta">
              <span className="modal-year">📅 {movie.year}</span>
              <span className="modal-rating">⭐ {movie.avgRating} / 10</span>
            </div>
            <div className="modal-genres">
              {movie.genres?.map(g => (
                <span key={g} className="badge badge-genre" style={{
                  background: `${GENRE_COLORS[g] || '#7c3aed'}22`,
                  color: GENRE_COLORS[g] || '#a78bfa',
                  border: `1px solid ${GENRE_COLORS[g] || '#7c3aed'}33`,
                }}>
                  {g}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="modal-body">
          {/* Match score */}
          {movie.score !== undefined && (
            <div className="modal-score-section">
              <div className="modal-score-label">
                <span>Match Score</span>
                <span className="score-pct" style={{ color: accentColor }}>
                  {(movie.score * 100).toFixed(0)}%
                </span>
              </div>
              <div className="score-bar" style={{ height: 6 }}>
                <div
                  className="score-fill"
                  style={{
                    width: `${(movie.score * 100).toFixed(0)}%`,
                    background: `linear-gradient(90deg, ${accentColor}88, ${accentColor})`,
                  }}
                />
              </div>
            </div>
          )}

          {/* Rate this movie */}
          <div className="modal-rate-section">
            <h3>Rate This Movie</h3>
            {submitted ? (
              <div className="rate-success">
                ✅ Thanks! Your rating will update future recommendations.
              </div>
            ) : (
              <div className="star-picker">
                {Array.from({ length: 5 }, (_, i) => i + 1).map(n => (
                  <button
                    key={n}
                    id={`rate-star-${n}`}
                    className={`rate-star ${n <= (hoverRating || rating) ? 'lit' : ''}`}
                    onMouseEnter={() => setHoverRating(n)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(n)}
                    aria-label={`Rate ${n} out of 5`}
                  >
                    ★
                  </button>
                ))}
                <span className="rate-label">
                  {rating ? `${rating * 2} / 10` : 'Select rating'}
                </span>
                <button
                  className="btn btn-primary"
                  onClick={handleRate}
                  disabled={!rating || submitting}
                  style={{ marginLeft: 'auto' }}
                >
                  {submitting ? 'Saving…' : 'Submit Rating'}
                </button>
              </div>
            )}
          </div>

          {/* Similar movies */}
          {simMovies.length > 0 && (
            <div className="modal-similar">
              <h3>Similar Movies</h3>
              <div className="sim-list">
                {simMovies.map(m => (
                  <div key={m.movieId} className="sim-item glass">
                    <img
                      src={`https://picsum.photos/seed/movie${m.movieId}/60/90`}
                      alt={m.title}
                      className="sim-thumb"
                      onError={e => { e.target.style.display='none' }}
                    />
                    <div className="sim-info">
                      <span className="sim-title">{m.title}</span>
                      <span className="sim-year">{m.year}</span>
                    </div>
                    <span className="sim-score">{(m.score * 100).toFixed(0)}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
