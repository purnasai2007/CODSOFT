import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import './Home.css'

const FEATURES = [
  { icon: '🤝', title: 'Collaborative Filtering',  desc: 'Finds patterns across users with similar tastes and recommends what they loved.' },
  { icon: '🧬', title: 'Content-Based Filtering',  desc: 'Analyzes movie genres and features to find films similar to ones you enjoy.' },
  { icon: '⚡', title: 'Hybrid AI Engine',          desc: 'Blends both methods for the most accurate, personalised recommendations.' },
]

// Fixed single user
const USER_ID = 1
localStorage.setItem('cm_user_id', USER_ID)

export default function Home() {
  const navigate = useNavigate()
  const [genres, setGenres] = useState([])

  useEffect(() => {
    axios.get('/api/genres').then(r => setGenres(r.data.genres)).catch(() => {})
  }, [])

  return (
    <main className="home-page">
      {/* ── Hero ── */}
      <section className="hero container">
        <div className="hero-eyebrow">
          <span className="eyebrow-pill">✦ Powered by SVD &amp; TF-IDF ML</span>
        </div>
        <h1 className="hero-title">
          Discover Movies<br />
          <span className="gradient-text">Tailored For You</span>
        </h1>
        <p className="hero-sub">
          CineMatch uses real machine-learning algorithms — Collaborative Filtering,
          Content-Based Filtering, and a Hybrid engine — to surface movies you'll
          actually love.
        </p>

        {/* Genre pills */}
        {genres.length > 0 && (
          <div className="hero-genres">
            {genres.map(g => (
              <span key={g} className="genre-pill">{g}</span>
            ))}
          </div>
        )}

        {/* Single CTA button */}
        <button
          id="get-recommendations-btn"
          className="btn btn-primary hero-cta"
          onClick={() => navigate('/recommendations')}
        >
          🎬 Get My Recommendations
        </button>
      </section>

      {/* ── Feature Cards ── */}
      <section className="features-section container">
        <div className="features-grid">
          {FEATURES.map(f => (
            <div key={f.title} className="feature-card glass fade-up">
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Stats Banner ── */}
      <section className="stats-section container">
        <div className="stats-grid glass">
          {[
            { num: '60+', label: 'Movies'        },
            { num: '3',   label: 'ML Algorithms' },
            { num: '18',  label: 'Genres'        },
            { num: '∞',   label: 'Discoveries'   },
          ].map(s => (
            <div key={s.label} className="stat-item">
              <span className="stat-num gradient-text">{s.num}</span>
              <span className="stat-label">{s.label}</span>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
