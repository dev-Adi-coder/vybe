import { usePlayer } from '../hooks/usePlayer.jsx'
import { I } from './Icons.jsx'
import { fmt } from '../lib/youtube.js'

export default function SongRow({ song, songs, index, onClick, onLike, liked, extra }) {
  const { song: current, isPlaying, playSong } = usePlayer()
  const active = current?.videoId === song.videoId

  function handle() {
    if (onClick) onClick()
    else playSong(songs || [song], index ?? 0)
  }

  return (
    <div className={`song-row${active ? ' playing' : ''}`} onClick={handle}>
      <div className="row-thumb">
        {song.thumbnail ? <img src={song.thumbnail} alt={song.title} loading="lazy" /> : '🎵'}
      </div>
      <div className="row-info">
        <div className="row-title">{song.title}</div>
        <div className="row-artist">{song.artist}</div>
      </div>
      <div className="row-right" onClick={e => e.stopPropagation()}>
        {extra}
        {onLike && (
          <button className={`row-btn${liked ? ' liked' : ''}`} onClick={onLike}>
            <I.Heart filled={liked} />
          </button>
        )}
        {song.duration_secs && <span className="row-dur">{fmt(song.duration_secs)}</span>}
      </div>
    </div>
  )
}
