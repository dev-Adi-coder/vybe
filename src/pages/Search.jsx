import { useState, useRef } from 'react'
import { searchYouTube } from '../lib/youtube.js'
import { usePlayer } from '../hooks/usePlayer.jsx'
import { useAuth } from '../hooks/useAuth.jsx'
import { supabase } from '../lib/supabase.js'
import SongRow from '../components/SongRow.jsx'
import { I } from '../components/Icons.jsx'

const FILTERS = ['All','Music','Live','Playlist','Album']
const QUICK = ['Arijit Singh','Weekend Vibes','Top Hits 2024','Lofi Study','Punjabi Hits','Workout Music','Sad Songs','Party Anthems']

export default function Search() {
  const { playSong } = usePlayer()
  const { user } = useAuth()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [likedIds, setLikedIds] = useState(new Set())
  const [filter, setFilter] = useState('All')
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const debounceRef = useRef(null)

  async function doSearch(q) {
    if (!q.trim()) { setResults([]); setSearched(false); return }
    setLoading(true); setSearched(true)
    try {
      const data = await searchYouTube(`${q} ${filter !== 'All' ? filter.toLowerCase() : ''}`, 24)
      setResults(data)
      // fetch likes
      if (user) {
        const { data: likes } = await supabase.from('likes').select('video_id').eq('user_id', user.id)
        setLikedIds(new Set((likes||[]).map(l => l.video_id)))
      }
    } catch(e) { console.error(e) }
    setLoading(false)
  }

  function handleInput(e) {
    const val = e.target.value
    setQuery(val)
    clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => doSearch(val), 500)
  }

  function handleKey(e) {
    if (e.key === 'Enter') { clearTimeout(debounceRef.current); doSearch(query) }
  }

  async function toggleLike(song, e) {
    e.stopPropagation()
    if (!user) return
    if (likedIds.has(song.videoId)) {
      await supabase.from('likes').delete().eq('user_id', user.id).eq('video_id', song.videoId)
      setLikedIds(prev => { const s = new Set(prev); s.delete(song.videoId); return s })
    } else {
      await supabase.from('likes').upsert({ user_id: user.id, video_id: song.videoId, title: song.title, artist: song.artist, thumbnail: song.thumbnail })
      setLikedIds(prev => new Set([...prev, song.videoId]))
    }
  }

  async function saveToLibrary(song, e) {
    e.stopPropagation()
    if (!user) return
    await supabase.from('library').upsert({ user_id: user.id, video_id: song.videoId, title: song.title, artist: song.artist, thumbnail: song.thumbnail })
    alert('Saved to library!')
  }

  return (
    <div className="page-inner">
      <div style={{ fontSize:22, fontWeight:800, marginBottom:14 }}>Search</div>

      {/* Search bar */}
      <div className="search-bar">
        <I.Search />
        <input
          placeholder="Songs, artists, albums..."
          value={query}
          onChange={handleInput}
          onKeyDown={handleKey}
          autoFocus
        />
        {query && <button onClick={() => { setQuery(''); setResults([]); setSearched(false) }} style={{ color:'var(--text3)' }}><I.Close /></button>}
      </div>

      {/* Filters */}
      <div className="filter-row">
        {FILTERS.map(f => (
          <button key={f} className={`filter-chip${filter===f?' active':''}`} onClick={() => { setFilter(f); doSearch(query) }}>{f}</button>
        ))}
      </div>

      {/* Quick searches */}
      {!searched && (
        <div>
          <div style={{ fontSize:13, fontWeight:700, color:'var(--text3)', marginBottom:10 }}>QUICK SEARCH</div>
          <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
            {QUICK.map(q => (
              <button key={q} className="filter-chip" onClick={() => { setQuery(q); doSearch(q) }}>{q}</button>
            ))}
          </div>
        </div>
      )}

      {loading && <div className="loading" />}

      {searched && !loading && results.length === 0 && (
        <div className="empty">
          <div className="empty-emoji">🔍</div>
          <p style={{ fontWeight:600 }}>No results for "{query}"</p>
          <p>Try different keywords</p>
        </div>
      )}

      {results.length > 0 && (
        <div>
          <div style={{ fontSize:12, color:'var(--text3)', marginBottom:12 }}>{results.length} results for "{query}"</div>
          {results.map((song, i) => (
            <SongRow
              key={song.videoId}
              song={song}
              songs={results}
              index={i}
              liked={likedIds.has(song.videoId)}
              onLike={e => toggleLike(song, e)}
              extra={
                <button className="row-btn" onClick={e => saveToLibrary(song, e)} title="Save to library">
                  <I.Plus />
                </button>
              }
            />
          ))}
        </div>
      )}
    </div>
  )
}
