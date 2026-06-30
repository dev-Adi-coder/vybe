import { useState, useEffect, useRef, createContext, useContext, useCallback } from 'react'
import { addToHistory } from '../lib/history.js'

const PlayerContext = createContext(null)

export function PlayerProvider({ children }) {
  const [queue, setQueue] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(80)
  const [shuffle, setShuffle] = useState(false)
  const [repeat, setRepeat] = useState(false)
  const [showFullPlayer, setShowFullPlayer] = useState(false)
  const [showVideo, setShowVideo] = useState(false)
  const [playerReady, setPlayerReady] = useState(false)
  const [quality, setQuality] = useState('default') // default, small, medium, large, hd720
  const playerRef = useRef(null)
  const intervalRef = useRef(null)
  const iframeRef = useRef(null)

  const song = queue[currentIndex] || null

  // Load YouTube IFrame API
  useEffect(() => {
    if (window.YT) { initPlayer(); return }
    const tag = document.createElement('script')
    tag.src = 'https://www.youtube.com/iframe_api'
    document.head.appendChild(tag)
    window.onYouTubeIframeAPIReady = initPlayer
    return () => { window.onYouTubeIframeAPIReady = null }
  }, [])

  function initPlayer() {
    if (playerRef.current) return
    playerRef.current = new window.YT.Player('yt-player', {
      height: '1',
      width: '1',
      videoId: '',
      playerVars: {
        autoplay: 0,
        controls: 0,
        disablekb: 1,
        fs: 0,
        modestbranding: 1,
        rel: 0,
        playsinline: 1,
      },
      events: {
        onReady: (e) => {
          setPlayerReady(true)
          e.target.setVolume(80)
        },
        onStateChange: (e) => {
          const YT = window.YT.PlayerState
          if (e.data === YT.PLAYING) {
            setIsPlaying(true)
            setDuration(playerRef.current.getDuration())
            startInterval()
          } else if (e.data === YT.PAUSED) {
            setIsPlaying(false)
            stopInterval()
          } else if (e.data === YT.ENDED) {
            stopInterval()
            handleNext()
          } else if (e.data === YT.BUFFERING) {
            // keep showing playing state
          }
        },
        onError: () => { handleNext() }
      }
    })
  }

  function startInterval() {
    stopInterval()
    intervalRef.current = setInterval(() => {
      if (playerRef.current?.getCurrentTime) {
        setElapsed(playerRef.current.getCurrentTime())
      }
    }, 500)
  }

  function stopInterval() {
    if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null }
  }

  function playSong(songs, index = 0) {
    setQueue(songs)
    setCurrentIndex(index)
    setElapsed(0)
    setDuration(0)
    const s = songs[index]
    if (!s) return
    if (playerRef.current?.loadVideoById) {
      playerRef.current.loadVideoById(s.videoId)
      if (quality !== 'default') playerRef.current.setPlaybackQuality(quality)
      setIsPlaying(true)
      addToHistory(s)
    }
  }

  function handleNext() {
    if (!queue.length) return
    if (repeat) {
      playerRef.current?.seekTo(0)
      playerRef.current?.playVideo()
      return
    }
    const next = shuffle
      ? Math.floor(Math.random() * queue.length)
      : (currentIndex + 1) % queue.length
    setCurrentIndex(next)
    const s = queue[next]
    if (s && playerRef.current?.loadVideoById) {
      playerRef.current.loadVideoById(s.videoId)
      addToHistory(s)
      setElapsed(0)
    }
  }

  function handlePrev() {
    if (elapsed > 3) { playerRef.current?.seekTo(0); return }
    if (!queue.length) return
    const prev = (currentIndex - 1 + queue.length) % queue.length
    setCurrentIndex(prev)
    const s = queue[prev]
    if (s && playerRef.current?.loadVideoById) {
      playerRef.current.loadVideoById(s.videoId)
      addToHistory(s)
      setElapsed(0)
    }
  }

  function togglePlay() {
    if (!playerRef.current) return
    if (isPlaying) playerRef.current.pauseVideo()
    else playerRef.current.playVideo()
  }

  function seek(pct) {
    if (!playerRef.current || !duration) return
    const t = pct * duration
    playerRef.current.seekTo(t)
    setElapsed(t)
  }

  function changeVolume(val) {
    setVolume(val)
    playerRef.current?.setVolume(val)
  }

  function changeQuality(q) {
    setQuality(q)
    playerRef.current?.setPlaybackQuality(q)
  }

  // Update volume when song changes
  useEffect(() => {
    if (playerReady) playerRef.current?.setVolume(volume)
  }, [playerReady])

  return (
    <PlayerContext.Provider value={{
      song, queue, currentIndex, isPlaying, elapsed, duration,
      volume, shuffle, repeat, showFullPlayer, showVideo, quality,
      setShowFullPlayer, setShowVideo,
      setShuffle, setRepeat,
      playSong, handleNext, handlePrev, togglePlay, seek,
      changeVolume, changeQuality,
    }}>
      {/* Hidden YouTube player div - always mounted */}
      <div style={{ position: 'fixed', bottom: -10, left: -10, width: 1, height: 1, opacity: 0, pointerEvents: 'none', zIndex: -1 }}>
        <div id="yt-player" />
      </div>
      {children}
    </PlayerContext.Provider>
  )
}

export const usePlayer = () => useContext(PlayerContext)
