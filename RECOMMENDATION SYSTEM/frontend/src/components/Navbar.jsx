import { Link, useLocation } from 'react-router-dom'
import './Navbar.css'

const NAV_LINKS = [
  { to: '/',               label: 'Home'            },
  { to: '/recommendations', label: 'For You'         },
  { to: '/browse',          label: 'Browse Movies'   },
]

export default function Navbar() {
  const { pathname } = useLocation()

  return (
    <header className="navbar" role="banner">
      <div className="navbar-inner container">
        {/* Logo */}
        <Link to="/" className="navbar-logo" aria-label="CineMatch Home">
          <span className="logo-icon">🎬</span>
          <span className="logo-text">
            Cine<span className="logo-accent">Match</span>
          </span>
        </Link>

        {/* Nav links */}
        <nav className="navbar-links" aria-label="Main navigation">
          {NAV_LINKS.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className={`nav-link ${pathname === to ? 'active' : ''}`}
            >
              {label}
            </Link>
          ))}
        </nav>

        {/* CTA */}
        <div className="navbar-cta">
          <span className="nav-badge">AI Powered</span>
        </div>
      </div>
    </header>
  )
}
