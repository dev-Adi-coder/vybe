import { usePlayer } from '../hooks/usePlayer.jsx'
import { I } from './Icons.jsx'

export default function SongCard({ song, songs, index, onClick }) {
  const { song: current, isPlaying, playSong } = usePlayer()
  const active = current?.videoId === song.videoId

  function handle() {
    if (onClick) onClick()
    else playSong(songs || [song], index ?? 0)
  }

  return (
    <div className={`song-card${active ? ' playing' : ''}`} onClick={handle}>
      <div className="card-cover">
        {song.thumbnail
          ? <img src={song.thumbnail} alt={song.title} loading="lazy" />
          : <div className="card-ph">🎵</div>}
        <div className="card-overlay">
          <div className="card-play-icon">
            {active && isPlaying ? <I.Pause /> : <I.Play />}
          </div>
        </div>
      </div>
      <div className="card-title">{song.title}</div>
      <div className="card-artist">{song.artist}</div>
    </div>
  )
}
