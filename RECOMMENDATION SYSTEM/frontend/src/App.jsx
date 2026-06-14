import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Recommendations from './pages/Recommendations'
import Browse from './pages/Browse'

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/"                    element={<Home />} />
        <Route path="/recommendations"     element={<Recommendations />} />
        <Route path="/browse"              element={<Browse />} />
      </Routes>
    </>
  )
}
