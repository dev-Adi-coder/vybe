const KEY = import.meta.env.VITE_YOUTUBE_API_KEY
const BASE = 'https://www.googleapis.com/youtube/v3'

// Cache to save quota
const cache = new Map()

export async function searchYouTube(query, maxResults = 20) {
  const cacheKey = `search:${query}:${maxResults}`
  if (cache.has(cacheKey)) return cache.get(cacheKey)

  const url = `${BASE}/search?part=snippet&q=${encodeURIComponent(query)}&type=video&videoCategoryId=10&maxResults=${maxResults}&key=${KEY}`
  const res = await fetch(url)
  const data = await res.json()
  if (data.error) throw new Error(data.error.message)

  const results = (data.items || []).map(item => ({
    videoId: item.id.videoId,
    title: item.snippet.title.replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&quot;/g,'"'),
    artist: item.snippet.channelTitle.replace(' - Topic','').replace('VEVO',''),
    thumbnail: item.snippet.thumbnails?.medium?.url || item.snippet.thumbnails?.default?.url,
    publishedAt: item.snippet.publishedAt,
  }))

  cache.set(cacheKey, results)
  return results
}

export async function getVideoDetails(videoId) {
  const cacheKey = `details:${videoId}`
  if (cache.has(cacheKey)) return cache.get(cacheKey)

  const url = `${BASE}/videos?part=snippet,contentDetails,statistics&id=${videoId}&key=${KEY}`
  const res = await fetch(url)
  const data = await res.json()
  if (!data.items?.[0]) return null

  const item = data.items[0]
  const dur = item.contentDetails.duration
  // Parse ISO 8601 duration
  const match = dur.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
  const secs = (parseInt(match?.[1]||0)*3600) + (parseInt(match?.[2]||0)*60) + parseInt(match?.[3]||0)

  const result = {
    videoId,
    title: item.snippet.title.replace(/&amp;/g,'&').replace(/&#39;/g,"'"),
    artist: item.snippet.channelTitle.replace(' - Topic','').replace('VEVO',''),
    thumbnail: item.snippet.thumbnails?.medium?.url,
    duration_secs: secs,
    viewCount: item.statistics?.viewCount,
  }
  cache.set(cacheKey, result)
  return result
}

export async function getTrending(regionCode = 'IN') {
  const cacheKey = `trending:${regionCode}`
  if (cache.has(cacheKey)) return cache.get(cacheKey)

  const url = `${BASE}/videos?part=snippet,contentDetails&chart=mostPopular&videoCategoryId=10&regionCode=${regionCode}&maxResults=20&key=${KEY}`
  const res = await fetch(url)
  const data = await res.json()
  if (data.error) throw new Error(data.error.message)

  const results = (data.items || []).map(item => ({
    videoId: item.id,
    title: item.snippet.title.replace(/&amp;/g,'&').replace(/&#39;/g,"'"),
    artist: item.snippet.channelTitle.replace(' - Topic','').replace('VEVO',''),
    thumbnail: item.snippet.thumbnails?.medium?.url,
  }))
  cache.set(cacheKey, results)
  return results
}

export function getEmbedUrl(videoId, autoplay = true) {
  return `https://www.youtube.com/embed/${videoId}?autoplay=${autoplay ? 1 : 0}&controls=0&disablekb=1&fs=0&modestbranding=1&rel=0&enablejsapi=1&origin=${window.location.origin}`
}

export function fmt(secs) {
  if (!secs) return '0:00'
  const s = Math.floor(secs)
  const m = Math.floor(s / 60)
  const h = Math.floor(m / 60)
  if (h > 0) return `${h}:${String(m%60).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`
  return `${m}:${String(s % 60).padStart(2, '0')}`
}
