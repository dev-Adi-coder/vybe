import { useState, useRef } from 'react'
import { usePlayer } from '../hooks/usePlayer.jsx'
import { I } from './Icons.jsx'
import { fmt } from '../lib/youtube.js'
import { useAuth } from '../hooks/useAuth.jsx'
import { supabase } from '../lib/supabase.js'

function FullPlayer({ onClose }) {
  const { song, isPlaying, elapsed, duration, volume, shuffle, repeat, showVideo,
    togglePlay, handleNext, handlePrev, seek, changeVolume, setShuffle, setRepeat, setShowVideo } = usePlayer()
  const { user } = useAuth()
  const [liked, setLiked] = useState(false)
  const pct = duration ? (elapsed / duration) * 100 : 0

  async function toggleLike() {
    if (!song || !user) return
    if (liked) {
      await supabase.from('likes').delete().eq('user_id', user.id).eq('video_id', song.videoId)
      setLiked(false)
    } else {
      await supabase.from('likes').upsert({ user_id: user.id, video_id: song.videoId, title: song.title, artist: song.artist, thumbnail: song.thumbnail })
      setLiked(true)
    }
  }

  function handleSeek(e) {
    const rect = e.currentTarget.getBoundingClientRect()
    seek((e.clientX - rect.left) / rect.width)
  }

  function downloadSong() {
    window.open(`https://cobalt.tools/#${song.videoId}`, '_blank')
  }

  if (!song) return null

  return (
    <div className="full-player">
      {/* Blurred BG */}
      <div className="fp-bg" style={{ backgroundImage: `url(${song.thumbnail})` }} />
      <div className="fp-smoke" />
      <div className="fp-content">
        {/* Topbar */}
        <div className="fp-topbar">
          <button className="fp-down" onClick={onClose}><I.ChevronDown /></button>
          <span className="fp-label">Now Playing</span>
          <button className="fp-more" onClick={() => setShowVideo(true)}><I.Video /></button>
        </div>

        {/* Art */}
        <div className="fp-art-area">
          <div className={`fp-art${isPlaying ? ' playing' : ''}`}>
            {song.thumbnail
              ? <img src={song.thumbnail} alt={song.title} />
              : <div className="fp-art-ph">🎵</div>}
          </div>
        </div>

        {/* Meta */}
        <div className="fp-meta">
          <div style={{ flex:1, minWidth:0 }}>
            <div className="fp-title">{song.title}</div>
            <div className="fp-artist">{song.artist}</div>
          </div>
          <button className={`fp-like${liked ? ' liked' : ''}`} onClick={toggleLike}>
            <I.Heart filled={liked} />
          </button>
        </div>

        {/* Seek */}
        <div className="fp-seek-area">
          <div className="fp-track" onClick={handleSeek}>
            <div className="fp-track-fill" style={{ width:`${pct}%` }} />
          </div>
          <div className="fp-times">
            <span>{fmt(elapsed)}</span>
            <span>{fmt(duration)}</span>
          </div>
        </div>

        {/* Controls */}
        <div className="fp-controls">
          <button className={`fp-ctrl${shuffle ? ' on' : ''}`} onClick={() => setShuffle(!shuffle)}><I.Shuffle /></button>
          <button className="fp-ctrl" onClick={handlePrev}><I.Prev /></button>
          <button className="fp-play" onClick={togglePlay}>
            {isPlaying ? <I.Pause /> : <I.Play />}
          </button>
          <button className="fp-ctrl" onClick={handleNext}><I.Next /></button>
          <button className={`fp-ctrl${repeat ? ' on' : ''}`} onClick={() => setRepeat(!repeat)}><I.Repeat /></button>
        </div>

        {/* Extras */}
        <div className="fp-extras">
          <button className="fp-extra" onClick={() => setShowVideo(true)}>
            <I.Video /><span>Video</span>
          </button>
          <button className="fp-extra">
            <div className="eq-anim">
              {isPlaying ? Array.from({length:5}).map((_,i) => <div key={i} className="eq-a" />) : <I.Volume />}
            </div>
            <span>EQ</span>
          </button>
          <button className="fp-extra" onClick={downloadSong}>
            <I.Download /><span>Download</span>
          </button>
          <div className="fp-extra">
            <input type="range" min="0" max="100" value={volume}
              onChange={e => changeVolume(parseInt(e.target.value))}
              style={{ width:60, height:3, accentColor:'var(--a1)', cursor:'pointer' }} />
            <span>Vol</span>
          </div>
        </div>
      </div>
    </div>
  )
}

function VideoPlayer({ onClose }) {
  const { song } = usePlayer()
  if (!song) return null
  return (
    <div className="video-modal">
      <div className="video-topbar">
        <button style={{ color:'white', padding:8 }} onClick={onClose}><I.Close /></button>
        <span style={{ color:'white', fontSize:13, fontWeight:600 }}>{song.title}</span>
        <div style={{ width:36 }} />
      </div>
      <iframe
        className="video-frame"
        src={`https://www.youtube.com/embed/${song.videoId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
        allow="autoplay; fullscreen"
        allowFullScreen
        style={{ flex:1, border:'none', background:'#000' }}
      />
    </div>
  )
}

export default function PlayerBar() {
  const { song, isPlaying, elapsed, duration, togglePlay, handleNext, showFullPlayer, showVideo, setShowFullPlayer, setShowVideo } = usePlayer()

  if (!song) return null

  const pct = duration ? (elapsed / duration) * 100 : 0

  return (
    <>
      <div className="player-bar">
        <div className="mini-seek"><div className="mini-seek-fill" style={{ width:`${pct}%` }} /></div>
        <div className="player-mini" onClick={() => setShowFullPlayer(true)}>
          <div className={`player-mini-thumb${isPlaying ? ' playing' : ''}`}>
            {song.thumbnail ? <img src={song.thumbnail} alt={song.title} /> : '🎵'}
          </div>
          <div className="player-mini-info">
            <div className="player-mini-title">{song.title}</div>
            <div className="player-mini-artist">{song.artist}</div>
          </div>
          <div className="player-mini-controls" onClick={e => e.stopPropagation()}>
            <button className="mini-btn" onClick={e => { e.stopPropagation(); handleNext() }}><I.Prev /></button>
            <button className="mini-btn play-mini" onClick={e => { e.stopPropagation(); togglePlay() }}>
              {isPlaying ? <I.Pause /> : <I.Play />}
            </button>
            <button className="mini-btn" onClick={e => { e.stopPropagation(); handleNext() }}><I.Next /></button>
          </div>
        </div>
      </div>

      {showFullPlayer && <FullPlayer onClose={() => setShowFullPlayer(false)} />}
      {showVideo && <VideoPlayer onClose={() => setShowVideo(false)} />}
    </>
  )
}
