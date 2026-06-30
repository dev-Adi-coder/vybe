const KEY = 'vybe_history'
const MAX = 200

export function getHistory() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]')
  } catch { return [] }
}

export function addToHistory(song) {
  try {
    const history = getHistory()
    // Remove duplicate if exists
    const filtered = history.filter(h => h.videoId !== song.videoId)
    const entry = { ...song, playedAt: new Date().toISOString() }
    const updated = [entry, ...filtered].slice(0, MAX)
    localStorage.setItem(KEY, JSON.stringify(updated))
  } catch {}
}

export function clearHistory() {
  localStorage.removeItem(KEY)
}

export function getTopArtists(limit = 10) {
  const history = getHistory()
  const counts = {}
  history.forEach(h => {
    counts[h.artist] = (counts[h.artist] || 0) + 1
  })
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([artist, count]) => ({ artist, count }))
}

export function getMusicTaste(history) {
  // Simple taste analysis based on artists and titles
  const genres = {
    'Hip-Hop': ['rap','hip hop','trap','drill','lil','young','21'],
    'Pop': ['pop','taylor','ariana','selena','dua','billie'],
    'Rock': ['rock','metal','band','guitar','punk','indie'],
    'R&B': ['r&b','soul','rnb','usher','weeknd','beyonce'],
    'Electronic': ['edm','dj','remix','electronic','house','techno'],
    'Bollywood': ['hindi','bollywood','arijit','shreya','kumar','punjabi'],
  }
  const scores = {}
  history.forEach(h => {
    const text = `${h.title} ${h.artist}`.toLowerCase()
    Object.entries(genres).forEach(([genre, keywords]) => {
      if (keywords.some(k => text.includes(k))) {
        scores[genre] = (scores[genre] || 0) + 1
      }
    })
  })
  const total = Object.values(scores).reduce((a, b) => a + b, 0) || 1
  return Object.entries(scores)
    .map(([genre, count]) => ({ genre, pct: Math.round((count / total) * 100) }))
    .sort((a, b) => b.pct - a.pct)
}
