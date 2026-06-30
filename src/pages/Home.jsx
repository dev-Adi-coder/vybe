import { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth.jsx'
import { usePlayer } from '../hooks/usePlayer.jsx'
import { getTrending, searchYouTube } from '../lib/youtube.js'
import { getHistory } from '../lib/history.js'
import SongCard from '../components/SongCard.jsx'
import SongRow from '../components/SongRow.jsx'
import { I } from '../components/Icons.jsx'

const GENRES = [
  { name:'Trending', emoji:'🔥', q:'trending music 2024' },
  { name:'Bollywood', emoji:'🎬', q:'bollywood hits 2024' },
  { name:'Hip-Hop', emoji:'🎤', q:'hip hop rap 2024' },
  { name:'Pop', emoji:'💫', q:'pop hits 2024' },
  { name:'Rock', emoji:'🎸', q:'rock music hits' },
  { name:'Lo-fi', emoji:'🌙', q:'lofi hip hop chill beats' },
  { name:'R&B', emoji:'✨', q:'rnb soul 2024' },
  { name:'Electronic', emoji:'⚡', q:'edm electronic 2024' },
  { name:'Punjabi', emoji:'🥁', q:'punjabi songs 2024' },
  { name:'Classical', emoji:'🎻', q:'classical music relaxing' },
]

const COLORS = [
  ['rgba(167,139,250,0.15)','rgba(167,139,250,0.08)','rgba(167,139,250,0.3)'],
  ['rgba(236,72,153,0.15)','rgba(236,72,153,0.08)','rgba(236,72,153,0.3)'],
  ['rgba(249,115,22,0.15)','rgba(249,115,22,0.08)','rgba(249,115,22,0.3)'],
  ['rgba(56,189,248,0.15)','rgba(56,189,248,0.08)','rgba(56,189,248,0.3)'],
  ['rgba(52,211,153,0.15)','rgba(52,211,153,0.08)','rgba(52,211,153,0.3)'],
]

export default function Home() {
  const { profile } = useAuth()
  const { playSong } = usePlayer()
  const [trending, setTrending] = useState([])
  const [genreSongs, setGenreSongs] = useState([])
  const [activeGenre, setActiveGenre] = useState(0)
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [genreLoading, setGenreLoading] = useState(false)

  useEffect(() => {
    setHistory(getHistory().slice(0, 6))
    getTrending('IN').then(data => { setTrending(data); setLoading(false) }).catch(() => setLoading(false))
  }, [])

  async function loadGenre(idx) {
    setActiveGenre(idx)
    setGenreLoading(true)
    const data = await searchYouTube(GENRES[idx].q, 10)
    setGenreSongs(data)
    setGenreLoading(false)
  }

  const greeting = () => {
    const h = new Date().getHours()
    if (h < 12) return '☀️ Good morning'
    if (h < 17) return '🌤 Good afternoon'
    return '🌙 Good evening'
  }

  const name = profile?.display_name || profile?.username || 'friend'

  return (
    <div className="page-inner">
      {/* Hero */}
      <div className="hero">
        <div className="hero-greeting">{greeting()}</div>
        <div className="hero-title">Hey {name}!</div>
        <div className="hero-sub">What are we playing today?</div>
        {trending.length > 0 && (
          <button className="btn btn-primary btn-sm" style={{ marginTop:14 }} onClick={() => playSong(trending, 0)}>
            <I.Play /> Play trending
          </button>
        )}
      </div>

      {/* Recent history */}
      {history.length > 0 && (
        <div className="section">
          <div className="section-head">
            <span className="section-title">Recently played</span>
            <a href="/history" className="section-link">See all</a>
          </div>
          <div className="h-scroll">
            {history.map((song, i) => (
              <div key={song.videoId + i} className="h-card" onClick={() => playSong(history, i)}>
                <div className="h-card-img">
                  {song.thumbnail ? <img src={song.thumbnail} alt={song.title} loading="lazy" /> : '🎵'}
                </div>
                <div className="h-card-title">{song.title}</div>
                <div className="h-card-sub">{song.artist}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Genre chips */}
      <div className="section">
        <div className="section-title" style={{ marginBottom:12 }}>Browse by mood</div>
        <div className="genres-row">
          {GENRES.map((g, i) => {
            const c = COLORS[i % COLORS.length]
            return (
              <button
                key={g.name}
                className={`genre-chip${activeGenre === i ? ' active' : ''}`}
                style={{
                  background: activeGenre === i ? c[0] : 'rgba(255,255,255,0.03)',
                  borderColor: activeGenre === i ? c[2] : 'var(--border)',
                  color: activeGenre === i ? 'var(--text)' : 'var(--text2)',
                }}
                onClick={() => loadGenre(i)}
              >
                {g.emoji} {g.name}
              </button>
            )
          })}
        </div>

        {genreLoading && <div className="loading" />}
        {!genreLoading && genreSongs.length > 0 && (
          <div className="songs-grid">
            {genreSongs.map((song, i) => (
              <SongCard key={song.videoId} song={song} songs={genreSongs} index={i} />
            ))}
          </div>
        )}
      </div>

      {/* Trending */}
      <div className="section">
        <div className="section-head">
          <span className="section-title">🔥 Trending now</span>
        </div>
        {loading ? <div className="loading" /> : (
          <div className="h-scroll">
            {trending.map((song, i) => (
              <div key={song.videoId} className="h-card" onClick={() => playSong(trending, i)}>
                <div className="h-card-img">
                  {song.thumbnail ? <img src={song.thumbnail} loading="lazy" /> : '🎵'}
                </div>
                <div className="h-card-title">{song.title}</div>
                <div className="h-card-sub">{song.artist}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
