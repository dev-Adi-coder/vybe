import { getMusicTaste } from './history.js'

export function calculateBlend(myHistory, friendHistory) {
  if (!myHistory.length || !friendHistory.length) return null

  const myTaste = getMusicTaste(myHistory)
  const friendTaste = getMusicTaste(friendHistory)

  // Find common genres
  const myMap = Object.fromEntries(myTaste.map(t => [t.genre, t.pct]))
  const friendMap = Object.fromEntries(friendTaste.map(t => [t.genre, t.pct]))

  const allGenres = [...new Set([...Object.keys(myMap), ...Object.keys(friendMap)])]

  let matchScore = 0
  const genreMatch = allGenres.map(genre => {
    const myPct = myMap[genre] || 0
    const friendPct = friendMap[genre] || 0
    const overlap = Math.min(myPct, friendPct)
    matchScore += overlap
    return { genre, myPct, friendPct, overlap }
  }).sort((a, b) => b.overlap - a.overlap)

  // Find common artists
  const myArtists = new Set(myHistory.map(h => h.artist.toLowerCase()))
  const friendArtists = new Set(friendHistory.map(h => h.artist.toLowerCase()))
  const commonArtists = [...myArtists].filter(a => friendArtists.has(a))

  // Find common songs
  const myVideoIds = new Set(myHistory.map(h => h.videoId))
  const friendVideoIds = new Set(friendHistory.map(h => h.videoId))
  const commonSongs = friendHistory.filter(h => myVideoIds.has(h.videoId))

  // Blend score (0-100)
  const artistBonus = Math.min(commonArtists.length * 5, 30)
  const songBonus = Math.min(commonSongs.length * 3, 20)
  const blendScore = Math.min(Math.round(matchScore * 0.5 + artistBonus + songBonus), 100)

  // Create blend playlist - mix both histories, prioritize common
  const blendSongs = [
    ...commonSongs.slice(0, 5),
    ...myHistory.filter(h => !friendVideoIds.has(h.videoId)).slice(0, 7),
    ...friendHistory.filter(h => !myVideoIds.has(h.videoId)).slice(0, 7),
  ].slice(0, 20)

  // Remove duplicates
  const seen = new Set()
  const uniqueBlend = blendSongs.filter(s => {
    if (seen.has(s.videoId)) return false
    seen.add(s.videoId)
    return true
  })

  return {
    score: blendScore,
    genreMatch: genreMatch.slice(0, 5),
    commonArtists: commonArtists.slice(0, 5),
    commonSongs: commonSongs.slice(0, 3),
    blendPlaylist: uniqueBlend,
    myTopGenre: myTaste[0]?.genre || 'Mixed',
    friendTopGenre: friendTaste[0]?.genre || 'Mixed',
  }
}
