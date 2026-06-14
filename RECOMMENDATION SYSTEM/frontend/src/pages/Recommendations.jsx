import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import MovieCard from '../components/MovieCard'
import MovieModal from '../components/MovieModal'
import './Recommendations.css'

const TABS = [
  { id: 'hybrid',        label: '⚡ Hybrid',        desc: 'Best of both worlds'              },
  { id: 'collaborative', label: '🤝 Collaborative', desc: 'Based on similar users'           },
  { id: 'content',       label: '🧬 Content-Based', desc: 'Based on movie features'         },
]

const USER_NAMES = {
  1:'Alex', 2:'Sam', 3:'Jordan', 4:'Taylor', 5:'Morgan',
  6:'Casey', 7:'Riley', 8:'Quinn', 9:'Avery', 10:'Reese',
}

function SkeletonCard() {
  return (
    <div className="skeleton" style={{ height: 300, borderRadius: 'var(--radius-lg)' }} />
  )
}

export default function Recommendations() {
  const navigate = useNavigate()
  const [userId, setUserId]     = useState(() => parseInt(localStorage.getItem('cm_user_id') || '1'))
  const [tab, setTab]           = useState('hybrid')
  const [recs, setRecs]         = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState(null)
  const [selected, setSelected] = useState(null)  // for modal

  const fetchRecs = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      let url
      if (tab === 'hybrid')        url = `/api/recommendations/hybrid/${userId}`
      else if (tab === 'collaborative') url = `/api/recommendations/collaborative/${userId}`
      else                         url = null  // content tab needs a movie — show collab as default

      if (!url) {
        // For content tab without a selected movie, fall back to collaborative
        url = `/api/recommendations/collaborative/${userId}`
      }
      const res = await axios.get(url, { params: { top_n: 12 } })
      setRecs(res.data.recommendations || [])
    } catch (e) {
      setError('Could not connect to the recommendation engine. Make sure the backend is running.')
    } finally {
      setLoading(false)
    }
  }, [userId, tab])

  useEffect(() => { fetchRecs() }, [fetchRecs])

  const handleUserChange = (uid) => {
    setUserId(uid)
    localStorage.setItem('cm_user_id', uid)
  }

  const handleCardClick = async (movie) => {
    if (tab === 'content') {
      // Fetch content-based recs for this specific movie
      try {
        setLoading(true)
        const res = await axios.get(`/api/recommendations/content/${movie.movieId}`, { params: { top_n: 12 } })
        setRecs(res.data.recommendations || [])
        setSelected({ ...movie, mode: 'content' })
      } catch {
        setSelected(movie)
      } finally {
        setLoading(false)
      }
    } else {
      setSelected(movie)
    }
  }

  return (
    <main className="recs-page">
      <div className="container">

        {/* ── Header ── */}
        <div className="recs-header">
          <div className="recs-header-text">
            <h1>For <span className="gradient-text">{USER_NAMES[userId] || `User ${userId}`}</span></h1>
            <p>Personalized picks powered by real ML algorithms</p>
          </div>

          {/* User switcher */}
          <div className="user-switcher">
            <span className="switcher-label">Viewing as:</span>
            <select
              id="user-selector"
              className="user-select"
              value={userId}
              onChange={e => handleUserChange(Number(e.target.value))}
            >
              {Object.entries(USER_NAMES).map(([id, name]) => (
                <option key={id} value={id}>{name} (User {id})</option>
              ))}
            </select>
          </div>
        </div>

        {/* ── Tabs ── */}
        <div className="tabs-bar" role="tablist" aria-label="Recommendation methods">
          {TABS.map(t => (
            <button
              key={t.id}
              id={`tab-${t.id}`}
              role="tab"
              aria-selected={tab === t.id}
              className={`tab-btn ${tab === t.id ? 'active' : ''}`}
              onClick={() => { setTab(t.id); setSelected(null) }}
            >
              <span className="tab-label">{t.label}</span>
              <span className="tab-desc">{t.desc}</span>
            </button>
          ))}
        </div>

        {/* Content hint for content tab */}
        {tab === 'content' && !selected && (
          <div className="content-hint glass">
            <span className="hint-icon">👆</span>
            <div>
              <strong>Click any movie card below</strong> to see similar movies based on its genres and features.
            </div>
          </div>
        )}
        {tab === 'content' && selected?.mode === 'content' && (
          <div className="content-hint content-hint-active glass">
            <span className="hint-icon">🧬</span>
            <div>
              Showing movies similar to <strong>{selected.title}</strong>
              <button className="hint-clear btn btn-secondary" onClick={() => { setSelected(null); fetchRecs() }}>
                ✕ Clear
              </button>
            </div>
          </div>
        )}

        {/* ── Results ── */}
        {error ? (
          <div className="error-state glass">
            <div className="error-icon">⚠️</div>
            <h3>Backend not reachable</h3>
            <p>{error}</p>
            <code className="error-cmd">cd backend &amp;&amp; uvicorn main:app --reload</code>
            <button className="btn btn-primary" onClick={fetchRecs}>Retry</button>
          </div>
        ) : loading ? (
          <div className="movies-grid">
            {Array.from({ length: 12 }, (_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : recs.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🎬</div>
            <p>No recommendations found for this selection.</p>
          </div>
        ) : (
          <div className="movies-grid">
            {recs.map(movie => (
              <MovieCard
                key={movie.movieId}
                movie={movie}
                onClick={handleCardClick}
              />
            ))}
          </div>
        )}

        {/* ── Back to home ── */}
        <div className="recs-footer">
          <button className="btn btn-secondary" onClick={() => navigate('/')}>
            ← Change Profile
          </button>
          <span className="recs-count">
            {!loading && recs.length > 0 && `${recs.length} recommendations`}
          </span>
        </div>
      </div>

      {/* Movie detail modal */}
      {selected && tab !== 'content' && (
        <MovieModal movie={selected} onClose={() => setSelected(null)} userId={userId} />
      )}
    </main>
  )
}
