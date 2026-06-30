// Library.jsx
import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { useAuth } from '../hooks/useAuth.jsx'
import { usePlayer } from '../hooks/usePlayer.jsx'
import SongRow from '../components/SongRow.jsx'
import { I } from '../components/Icons.jsx'
import { getHistory, clearHistory } from '../lib/history.js'

export function Library() {
  const { user } = useAuth()
  const { playSong } = usePlayer()
  const [songs, setSongs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('library').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
      .then(({ data }) => { setSongs(data || []); setLoading(false) })
  }, [user])

  async function remove(videoId, e) {
    e.stopPropagation()
    await supabase.from('library').delete().eq('user_id', user.id).eq('video_id', videoId)
    setSongs(p => p.filter(s => s.video_id !== videoId))
  }

  if (loading) return <div className="page-inner"><div className="loading" /></div>

  return (
    <div className="page-inner">
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}>
        <div>
          <div style={{ fontSize:22, fontWeight:800 }}>Library</div>
          <div style={{ fontSize:13, color:'var(--text2)', marginTop:2 }}>{songs.length} saved songs</div>
        </div>
        {songs.length > 0 && <button className="btn btn-primary btn-sm" onClick={() => playSong(songs.map(s => ({ videoId:s.video_id, title:s.title, artist:s.artist, thumbnail:s.thumbnail })), 0)}><I.Play /> Play all</button>}
      </div>
      {songs.length === 0 ? (
        <div className="empty"><div className="empty-emoji">🎵</div><p style={{ fontWeight:600 }}>Library is empty</p><p>Search and save songs here</p></div>
      ) : songs.map((s, i) => {
        const song = { videoId:s.video_id, title:s.title, artist:s.artist, thumbnail:s.thumbnail }
        return (
          <SongRow key={s.id} song={song} songs={songs.map(x => ({ videoId:x.video_id, title:x.title, artist:x.artist, thumbnail:x.thumbnail }))} index={i}
            extra={<button className="row-btn" onClick={e => remove(s.video_id, e)}><I.Close /></button>} />
        )
      })}
    </div>
  )
}

export function Liked() {
  const { user } = useAuth()
  const { playSong } = usePlayer()
  const [songs, setSongs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('likes').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
      .then(({ data }) => { setSongs(data || []); setLoading(false) })
  }, [user])

  async function unlike(videoId, e) {
    e.stopPropagation()
    await supabase.from('likes').delete().eq('user_id', user.id).eq('video_id', videoId)
    setSongs(p => p.filter(s => s.video_id !== videoId))
  }

  if (loading) return <div className="page-inner"><div className="loading" /></div>

  const asSongs = songs.map(s => ({ videoId:s.video_id, title:s.title, artist:s.artist, thumbnail:s.thumbnail }))

  return (
    <div className="page-inner">
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}>
        <div>
          <div style={{ fontSize:22, fontWeight:800 }}>Liked Songs</div>
          <div style={{ fontSize:13, color:'var(--text2)', marginTop:2 }}>{songs.length} songs</div>
        </div>
        {songs.length > 0 && <button className="btn btn-primary btn-sm" onClick={() => playSong(asSongs, 0)}><I.Play /> Play all</button>}
      </div>
      {songs.length === 0 ? (
        <div className="empty"><div className="empty-emoji">❤️</div><p style={{ fontWeight:600 }}>No liked songs yet</p><p>Like songs while playing them</p></div>
      ) : songs.map((s, i) => {
        const song = { videoId:s.video_id, title:s.title, artist:s.artist, thumbnail:s.thumbnail }
        return (
          <SongRow key={s.id} song={song} songs={asSongs} index={i} liked
            onLike={e => unlike(s.video_id, e)} />
        )
      })}
    </div>
  )
}

export function History() {
  const { playSong } = usePlayer()
  const [history, setHistory] = useState([])

  useEffect(() => {
    setHistory(getHistory())
  }, [])

  function clearAll() {
    clearHistory()
    setHistory([])
  }

  function formatTime(iso) {
    const d = new Date(iso)
    const now = new Date()
    const diff = (now - d) / 1000
    if (diff < 60) return 'just now'
    if (diff < 3600) return `${Math.floor(diff/60)}m ago`
    if (diff < 86400) return `${Math.floor(diff/3600)}h ago`
    return d.toLocaleDateString()
  }

  return (
    <div className="page-inner">
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}>
        <div>
          <div style={{ fontSize:22, fontWeight:800 }}>History</div>
          <div style={{ fontSize:13, color:'var(--text2)', marginTop:2 }}>{history.length} songs played</div>
        </div>
        <div style={{ display:'flex', gap:8 }}>
          {history.length > 0 && <button className="btn btn-primary btn-sm" onClick={() => playSong(history, 0)}><I.Play /> Play all</button>}
          {history.length > 0 && <button className="btn btn-ghost btn-sm" onClick={clearAll}>Clear</button>}
        </div>
      </div>
      {history.length === 0 ? (
        <div className="empty"><div className="empty-emoji">🕐</div><p style={{ fontWeight:600 }}>No history yet</p><p>Songs you play will appear here</p></div>
      ) : history.map((song, i) => (
        <div key={song.videoId + song.playedAt} className="history-row">
          <div className="row-thumb" style={{ width:40, height:40, borderRadius:8 }}>
            {song.thumbnail ? <img src={song.thumbnail} style={{ width:'100%', height:'100%', objectFit:'cover', borderRadius:8 }} loading="lazy" /> : '🎵'}
          </div>
          <div style={{ flex:1, minWidth:0, cursor:'pointer' }} onClick={() => playSong(history, i)}>
            <div style={{ fontSize:13, fontWeight:500, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{song.title}</div>
            <div style={{ fontSize:12, color:'var(--text2)', marginTop:1 }}>{song.artist}</div>
          </div>
          <div className="history-time">{formatTime(song.playedAt)}</div>
        </div>
      ))}
    </div>
  )
}

export function Playlists() {
  const { user } = useAuth()
  const { playSong } = usePlayer()
  const [playlists, setPlaylists] = useState([])
  const [active, setActive] = useState(null)
  const [playlistSongs, setPlaylistSongs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.from('playlists').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
      .then(({ data }) => { setPlaylists(data || []); setLoading(false) })
  }, [user])

  async function createPlaylist() {
    const name = prompt('Playlist name:')
    if (!name?.trim()) return
    const { data } = await supabase.from('playlists').insert({ name: name.trim(), user_id: user.id }).select().single()
    if (data) setPlaylists(p => [data, ...p])
  }

  async function openPlaylist(pl) {
    setActive(pl)
    const { data } = await supabase.from('playlist_songs').select('*').eq('playlist_id', pl.id).order('added_at')
    setPlaylistSongs(data || [])
  }

  async function removeFromPlaylist(id, e) {
    e.stopPropagation()
    await supabase.from('playlist_songs').delete().eq('id', id)
    setPlaylistSongs(p => p.filter(s => s.id !== id))
  }

  async function deletePlaylist(id, e) {
    e.stopPropagation()
    if (!confirm('Delete this playlist?')) return
    await supabase.from('playlists').delete().eq('id', id)
    setPlaylists(p => p.filter(pl => pl.id !== id))
    if (active?.id === id) setActive(null)
  }

  if (active) {
    const songs = playlistSongs.map(s => ({ videoId:s.video_id, title:s.title, artist:s.artist, thumbnail:s.thumbnail }))
    return (
      <div className="page-inner">
        <button className="btn btn-ghost btn-sm" style={{ marginBottom:16 }} onClick={() => setActive(null)}>← Back</button>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}>
          <div>
            <div style={{ fontSize:22, fontWeight:800 }}>{active.name}</div>
            <div style={{ fontSize:13, color:'var(--text2)', marginTop:2 }}>{playlistSongs.length} songs</div>
          </div>
          {songs.length > 0 && <button className="btn btn-primary btn-sm" onClick={() => playSong(songs, 0)}><I.Play /> Play</button>}
        </div>
        {songs.length === 0 ? <div className="empty"><div className="empty-emoji">🎵</div><p>Empty playlist</p></div>
          : playlistSongs.map((s, i) => {
            const song = { videoId:s.video_id, title:s.title, artist:s.artist, thumbnail:s.thumbnail }
            return <SongRow key={s.id} song={song} songs={songs} index={i} extra={<button className="row-btn" onClick={e => removeFromPlaylist(s.id, e)}><I.Close /></button>} />
          })}
      </div>
    )
  }

  return (
    <div className="page-inner">
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}>
        <div style={{ fontSize:22, fontWeight:800 }}>Playlists</div>
        <button className="btn btn-primary btn-sm" onClick={createPlaylist}><I.Plus /> New</button>
      </div>
      {loading ? <div className="loading" /> : playlists.length === 0 ? (
        <div className="empty"><div className="empty-emoji">🎶</div><p style={{ fontWeight:600 }}>No playlists yet</p><p>Create your first playlist</p></div>
      ) : playlists.map(pl => (
        <div key={pl.id} className="song-row" onClick={() => openPlaylist(pl)}>
          <div className="row-thumb" style={{ background:'var(--grad2)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:20 }}>🎶</div>
          <div className="row-info">
            <div className="row-title">{pl.name}</div>
            <div className="row-artist">{new Date(pl.created_at).toLocaleDateString()}</div>
          </div>
          <div className="row-right">
            <button className="row-btn" onClick={e => deletePlaylist(pl.id, e)}><I.Close /></button>
          </div>
        </div>
      ))}
    </div>
  )
}
