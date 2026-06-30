# Vybe 🎵
A free, mobile-first music streaming app — React + Supabase + YouTube API, hosted free on GitHub Pages.

## Stack
| Layer | Service | Free tier |
|---|---|---|
| Frontend | React + Vite | Free |
| Music search & playback | YouTube Data API v3 + IFrame Player | 10,000 units/day free |
| Database + Auth | Supabase | 500 MB + 50k users |
| Hosting | GitHub Pages | Free forever |

## Features
- 🔐 Username + email auth
- 🎬 Splash screen with animated logo intro
- 🌌 Moody smoky/universe themed UI, fully mobile-responsive
- 🔍 Live YouTube search with filters & quick search chips
- ▶️ Full player — play/pause, seek, shuffle, repeat, volume
- 📺 Video mode — watch the music video fullscreen
- 🎚 10-band equalizer with presets (Bass, Pop, Rock, Jazz, Lo-fi)
- 📶 Quality settings (360p–720p) to save mobile data
- 🔁 Background play — keeps playing while you browse
- 🕐 Listening history saved to your device
- ❤️ Like songs + 📚 Save to library + 🎶 Create playlists
- ✨ Blend — compare your music taste % with a friend by username
- ⬇️ Download option via Cobalt
- ⚙️ Full settings — privacy, playback, about

## Setup

### 1. Install
```bash
npm install
```

### 2. Supabase
1. Create free project at supabase.com
2. SQL Editor → New query → paste `supabase-schema.sql` → Run
3. Settings → Data API → copy Project URL + anon key

### 3. YouTube API
1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create new project
3. Enable **YouTube Data API v3** (APIs & Services → Library)
4. Credentials → Create credentials → API Key
5. Copy the key

### 4. Environment
Create `.env` in project root:
```
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
VITE_YOUTUBE_API_KEY=AIza...
```

### 5. Run locally
```bash
npm run dev
```

## Deploy to GitHub Pages

1. Create public GitHub repo named `vybe`
2. Push code:
```bash
git init && git add . && git commit -m "init"
git remote add origin https://github.com/YOUR/vybe.git
git push -u origin main
```
3. Repo → Settings → Secrets → Actions → add all 3 secrets
4. Repo → Settings → Pages → Source: **GitHub Actions**
5. Update `vite.config.js` base to `/vybe/` (your repo name)
6. Live at `https://YOUR.github.io/vybe/`

## YouTube API quota notes
Free tier = 10,000 units/day. Search = 100 units/call, so you get ~100 searches/day.
The app caches results in-memory per session to avoid duplicate calls.

## Project structure
```
src/
  components/   SplashScreen, PlayerBar, SongCard, SongRow, Icons
  hooks/        useAuth, usePlayer (YouTube IFrame controller)
  lib/          supabase.js, youtube.js, history.js, blend.js
  pages/        Auth, Home, Search, Library/Liked/History/Playlists, Profile/Blend, Settings
```
