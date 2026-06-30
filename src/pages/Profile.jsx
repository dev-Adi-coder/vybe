import { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth.jsx'
import { supabase } from '../lib/supabase.js'
import { getHistory, getMusicTaste } from '../lib/history.js'
import { calculateBlend } from '../lib/blend.js'
import { usePlayer } from '../hooks/usePlayer.jsx'
import { I } from '../components/Icons.jsx'

export function Profile() {
  const { user, profile, signOut, updateProfile } = useAuth()
  const [stats, setStats] = useState({ liked:0, library:0, playlists:0 })
  const [taste, setTaste] = useState([])
  const [editing, setEditing] = useState(false)
  const [displayName, setDisplayName] = useState('')
  const [bio, setBio] = useState('')

  useEffect(() => {
    if (!user) return
    Promise.all([
      supabase.from('likes').select('id', { count:'exact', head:true }).eq('user_id', user.id),
      supabase.from('library').select('id', { count:'exact', head:true }).eq('user_id', user.id),
      supabase.from('playlists').select('id', { count:'exact', head:true }).eq('user_id', user.id),
    ]).then(([l, lib, pl]) => setStats({ liked: l.count||0, library: lib.count||0, playlists: pl.count||0 }))
    setTaste(getMusicTaste(getHistory()))
    setDisplayName(profile?.display_name || '')
    setBio(profile?.bio || '')
  }, [user, profile])

  async function saveProfile() {
    await updateProfile({ display_name: displayName, bio })
    setEditing(false)
  }

  const initials = (profile?.display_name || profile?.username || 'V')[0].toUpperCase()

  return (
    <div className="page-inner">
      {/* Profile header */}
      <div className="profile-header">
        <div className="profile-avatar">{initials}</div>
        {editing ? (
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            <input className="field-input" value={displayName} onChange={e => setDisplayName(e.target.value)} placeholder="Display name" />
            <input className="field-input" value={bio} onChange={e => setBio(e.target.value)} placeholder="Bio" />
            <div style={{ display:'flex', gap:8 }}>
              <button className="btn btn-primary btn-sm" onClick={saveProfile}>Save</button>
              <button className="btn btn-ghost btn-sm" onClick={() => setEditing(false)}>Cancel</button>
            </div>
          </div>
        ) : (
          <>
            <div className="profile-name">{profile?.display_name || profile?.username}</div>
            <div className="profile-handle">@{profile?.username}</div>
            {profile?.bio && <div style={{ fontSize:13, color:'var(--text2)', marginTop:4 }}>{profile.bio}</div>}
            <button className="btn btn-ghost btn-sm" style={{ marginTop:12 }} onClick={() => setEditing(true)}>Edit profile</button>
          </>
        )}
        <div className="profile-stats">
          {[['❤️', stats.liked, 'Liked'], ['🎵', stats.library, 'Saved'], ['🎶', stats.playlists, 'Playlists']].map(([e, v, l]) => (
            <div key={l}>
              <div className="stat-val">{v}</div>
              <div style={{ fontSize:11, color:'var(--text3)', marginTop:1 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Music taste */}
      {taste.length > 0 && (
        <div style={{ background:'rgba(255,255,255,0.03)', border:'1px solid var(--border)', borderRadius:'var(--r)', padding:18, marginBottom:16 }}>
          <div style={{ fontSize:15, fontWeight:700, marginBottom:14 }}>🎭 Your music taste</div>
          {taste.map(({ genre, pct }) => (
            <div key={genre} className="taste-row">
              <div className="taste-head"><span>{genre}</span><span style={{ color:'var(--a1)', fontWeight:600 }}>{pct}%</span></div>
              <div className="taste-track"><div className="taste-fill" style={{ width:`${pct}%` }} /></div>
            </div>
          ))}
        </div>
      )}

      {/* Actions */}
      <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
        <a href="/blend" className="btn btn-ghost" style={{ justifyContent:'center' }}>✨ Create a Blend with friend</a>
        <button className="btn btn-ghost" style={{ justifyContent:'center', color:'#f87171' }} onClick={signOut}>
          <I.Logout /> Sign out
        </button>
      </div>
    </div>
  )
}

export function Blend() {
  const { user } = useAuth()
  const { playSong } = usePlayer()
  const [friendUsername, setFriendUsername] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function createBlend() {
    if (!friendUsername.trim()) return
    setLoading(true); setError(''); setResult(null)
    try {
      // Fetch friend's profile
      const { data: friendProfile } = await supabase.from('profiles').select('id,display_name,username').eq('username', friendUsername.toLowerCase()).single()
      if (!friendProfile) { setError(`@${friendUsername} not found on Vybe`); setLoading(false); return }

      // Fetch friend's history from their likes (as approximation)
      const { data: friendLikes } = await supabase.from('likes').select('*').eq('user_id', friendProfile.id).limit(50)
      const friendHistory = (friendLikes||[]).map(l => ({ videoId:l.video_id, title:l.title, artist:l.artist }))

      const myHistory = getHistory()
      if (!myHistory.length) { setError('Play some songs first to create a blend!'); setLoading(false); return }
      if (!friendHistory.length) { setError(`${friendProfile.display_name} hasn't listened to any songs yet`); setLoading(false); return }

      const blend = calculateBlend(myHistory, friendHistory)
      setResult({ ...blend, friendName: friendProfile.display_name || friendProfile.username })
    } catch(e) { setError('Something went wrong. Try again.') }
    setLoading(false)
  }

  return (
    <div className="page-inner">
      <div style={{ fontSize:22, fontWeight:800, marginBottom:4 }}>✨ Blend</div>
      <div style={{ fontSize:13, color:'var(--text2)', marginBottom:20 }}>Discover how your music taste matches a friend</div>

      <div className="search-bar" style={{ marginBottom:12 }}>
        <I.Profile />
        <input placeholder="Enter friend's username" value={friendUsername} onChange={e => setFriendUsername(e.target.value)} onKeyDown={e => e.key==='Enter' && createBlend()} />
      </div>
      <button className="btn btn-primary" style={{ width:'100%', justifyContent:'center', marginBottom:20 }} onClick={createBlend} disabled={loading}>
        {loading ? 'Analyzing...' : '✨ Create Blend'}
      </button>

      {error && <div className="auth-msg error">{error}</div>}

      {result && (
        <div>
          <div className="blend-card">
            <div className="blend-pct">{result.score}%</div>
            <div className="blend-label">match with {result.friendName}</div>
            <div style={{ fontSize:12, color:'var(--text3)', marginTop:8 }}>
              You: {result.myTopGenre} • Them: {result.friendTopGenre}
            </div>
          </div>

          {result.genreMatch.length > 0 && (
            <div style={{ background:'rgba(255,255,255,0.03)', border:'1px solid var(--border)', borderRadius:'var(--r)', padding:16, marginBottom:16 }}>
              <div style={{ fontWeight:700, marginBottom:12 }}>Genre overlap</div>
              {result.genreMatch.filter(g => g.overlap > 0).map(({ genre, myPct, friendPct, overlap }) => (
                <div key={genre} className="taste-row">
                  <div className="taste-head">
                    <span>{genre}</span>
                    <span style={{ color:'var(--a1)', fontWeight:600 }}>{overlap}% shared</span>
                  </div>
                  <div className="taste-track"><div className="taste-fill" style={{ width:`${overlap}%` }} /></div>
                </div>
              ))}
            </div>
          )}

          {result.commonArtists.length > 0 && (
            <div style={{ background:'rgba(255,255,255,0.03)', border:'1px solid var(--border)', borderRadius:'var(--r)', padding:16, marginBottom:16 }}>
              <div style={{ fontWeight:700, marginBottom:10 }}>Artists you both love</div>
              <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                {result.commonArtists.map(a => <span key={a} className="badge">{a}</span>)}
              </div>
            </div>
          )}

          {result.blendPlaylist.length > 0 && (
            <div>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12 }}>
                <div style={{ fontWeight:700 }}>Blend playlist</div>
                <button className="btn btn-primary btn-sm" onClick={() => playSong(result.blendPlaylist, 0)}><I.Play /> Play</button>
              </div>
              {result.blendPlaylist.slice(0,8).map((song,i) => (
                <div key={song.videoId} className="song-row" onClick={() => playSong(result.blendPlaylist, i)}>
                  <div className="row-thumb">{song.thumbnail ? <img src={song.thumbnail} style={{ width:'100%',height:'100%',objectFit:'cover',borderRadius:8 }} loading="lazy" /> : '🎵'}</div>
                  <div className="row-info">
                    <div className="row-title">{song.title}</div>
                    <div className="row-artist">{song.artist}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
