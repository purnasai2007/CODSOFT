import { useState, useEffect } from 'react'
import axios from 'axios'
import MovieCard from '../components/MovieCard'
import MovieModal from '../components/MovieModal'
import './Browse.css'

export default function Browse() {
  const [movies, setMovies]     = useState([])
  const [genres, setGenres]     = useState([])
  const [search, setSearch]     = useState('')
  const [genre, setGenre]       = useState('')
  const [loading, setLoading]   = useState(true)
  const [selected, setSelected] = useState(null)
  const userId = parseInt(localStorage.getItem('cm_user_id') || '1')

  useEffect(() => {
    axios.get('/api/genres').then(r => setGenres(r.data.genres)).catch(() => {})
  }, [])

  useEffect(() => {
    setLoading(true)
    const params = {}
    if (search) params.search = search
    if (genre)  params.genre  = genre
    axios.get('/api/movies', { params })
      .then(r => setMovies(r.data.movies || []))
      .catch(() => setMovies([]))
      .finally(() => setLoading(false))
  }, [search, genre])

  return (
    <main className="browse-page">
      <div className="container">
        <div className="browse-header">
          <h1>Browse <span className="gradient-text">All Movies</span></h1>
          <p>Explore the full catalogue and click any movie for content-based similar picks.</p>
        </div>

        {/* Filters */}
        <div className="filters glass">
          <div className="search-wrap">
            <span className="search-icon">🔍</span>
            <input
              id="movie-search"
              type="text"
              className="search-input"
              placeholder="Search movies…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              aria-label="Search movies"
            />
            {search && (
              <button className="search-clear" onClick={() => setSearch('')} aria-label="Clear search">✕</button>
            )}
          </div>
          <div className="genre-filter">
            <button
              className={`genre-chip ${genre === '' ? 'active' : ''}`}
              onClick={() => setGenre('')}
            >
              All
            </button>
            {genres.map(g => (
              <button
                key={g}
                className={`genre-chip ${genre === g ? 'active' : ''}`}
                onClick={() => setGenre(g === genre ? '' : g)}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        {/* Results count */}
        {!loading && (
          <div className="browse-count">
            {movies.length} movie{movies.length !== 1 ? 's' : ''}
            {genre && <span> in <strong>{genre}</strong></span>}
            {search && <span> matching "<strong>{search}</strong>"</span>}
          </div>
        )}

        {/* Grid */}
        {loading ? (
          <div className="movies-grid">
            {Array.from({ length: 12 }, (_, i) => (
              <div key={i} className="skeleton" style={{ height: 280, borderRadius: 'var(--radius-lg)' }} />
            ))}
          </div>
        ) : movies.length === 0 ? (
          <div className="browse-empty">
            <div>🎬</div>
            <p>No movies found. Try a different search or genre.</p>
          </div>
        ) : (
          <div className="movies-grid">
            {movies.map(m => (
              <MovieCard key={m.movieId} movie={m} onClick={setSelected} />
            ))}
          </div>
        )}
      </div>

      {selected && (
        <MovieModal movie={selected} onClose={() => setSelected(null)} userId={userId} />
      )}
    </main>
  )
}
