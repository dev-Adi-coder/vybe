import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, NavLink, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './hooks/useAuth.jsx'
import { PlayerProvider } from './hooks/usePlayer.jsx'
import SplashScreen from './components/SplashScreen.jsx'
import PlayerBar from './components/PlayerBar.jsx'
import Auth from './pages/Auth.jsx'
import Home from './pages/Home.jsx'
import Search from './pages/Search.jsx'
import { Library, Liked, History, Playlists } from './pages/Library.jsx'
import { Profile, Blend } from './pages/Profile.jsx'
import Settings from './pages/Settings.jsx'
import { I } from './components/Icons.jsx'

// Universe background - always rendered
function UniverseBG() {
  return (
    <div className="universe">
      <div className="stars" />
      <div className="u-orb u-orb-1" />
      <div className="u-orb u-orb-2" />
      <div className="u-orb u-orb-3" />
      <div className="smoke-layer" />
    </div>
  )
}

// Bottom nav
function BottomNav() {
  const location = useLocation()
  const path = location.pathname
  const items = [
    { to:'/', icon:<I.Home />, label:'Home', exact:true },
    { to:'/search', icon:<I.Search />, label:'Search' },
    { to:'/library', icon:<I.Library />, label:'Library' },
    { to:'/profile', icon:<I.Profile />, label:'Profile' },
  ]
  return (
    <nav className="bottom-nav">
      {items.map(({ to, icon, label, exact }) => {
        const active = exact ? path === to : path.startsWith(to)
        return (
          <NavLink key={to} to={to} className={`nav-item${active ? ' active' : ''}`}>
            {icon}
            <span>{label}</span>
            <div className="nav-dot" />
          </NavLink>
        )
      })}
    </nav>
  )
}

// Desktop sidebar
function DesktopSidebar() {
  const location = useLocation()
  const path = location.pathname
  const { profile, signOut } = useAuth()
  const initials = (profile?.display_name || profile?.username || 'V')[0].toUpperCase()

  const links = [
    { to:'/', icon:<I.Home />, label:'Home', exact:true },
    { to:'/search', icon:<I.Search />, label:'Search' },
    { to:'/library', icon:<I.Library />, label:'Library' },
    { to:'/liked', icon:<I.Heart />, label:'Liked' },
    { to:'/history', icon:<I.History />, label:'History' },
    { to:'/playlists', icon:<I.Note />, label:'Playlists' },
    { to:'/blend', icon:<I.Blend />, label:'Blend' },
    { to:'/settings', icon:<I.Settings />, label:'Settings' },
  ]

  return (
    <div className="sidebar-desktop">
      <div className="sidebar-desktop-top">
        <span className="sidebar-desktop-logo">Vybe</span>
        <nav className="sidebar-nav">
          {links.map(({ to, icon, label, exact }) => {
            const active = exact ? path === to : path.startsWith(to)
            return (
              <NavLink key={to} to={to} className={`sidebar-link${active ? ' active' : ''}`}>
                {icon} {label}
              </NavLink>
            )
          })}
        </nav>
      </div>
      <div className="sidebar-scroll" />
      <div className="sidebar-footer">
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div className="avatar-btn">{initials}</div>
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{ fontSize:13, fontWeight:600, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{profile?.display_name || profile?.username}</div>
            <div style={{ fontSize:11, color:'var(--text3)' }}>@{profile?.username}</div>
          </div>
          <button style={{ color:'var(--text3)', padding:4 }} onClick={signOut}><I.Logout /></button>
        </div>
      </div>
    </div>
  )
}

// Top bar (mobile)
function TopBar() {
  const { profile } = useAuth()
  const location = useLocation()
  const initials = (profile?.display_name || profile?.username || 'V')[0].toUpperCase()
  const titles = { '/':'', '/search':'Search', '/library':'Library', '/liked':'Liked', '/history':'History', '/playlists':'Playlists', '/profile':'Profile', '/settings':'Settings', '/blend':'Blend' }
  const title = titles[location.pathname] || ''

  return (
    <div className="topbar">
      <span className="topbar-logo">Vybe</span>
      <div className="topbar-actions">
        <NavLink to="/settings" className="topbar-btn"><I.Settings /></NavLink>
        <NavLink to="/profile" className="avatar-btn">{initials}</NavLink>
      </div>
    </div>
  )
}

function AppShell() {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', color:'var(--text3)', gap:10 }}>
      <div style={{ width:18, height:18, border:'2px solid var(--border2)', borderTopColor:'var(--a1)', borderRadius:'50%', animation:'spin .7s linear infinite' }} />
    </div>
  )

  if (!user) return <Auth />

  return (
    <div className="app">
      <DesktopSidebar />
      <div className="app-body">
        <TopBar />
        <div className="page-scroll">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/search" element={<Search />} />
            <Route path="/library" element={<Library />} />
            <Route path="/liked" element={<Liked />} />
            <Route path="/history" element={<History />} />
            <Route path="/playlists" element={<Playlists />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/blend" element={<Blend />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
        <PlayerBar />
        <BottomNav />
      </div>
    </div>
  )
}

export default function App() {
  const [splash, setSplash] = useState(true)

  return (
    <>
      <UniverseBG />
      {splash && <SplashScreen onDone={() => setSplash(false)} />}
      {!splash && (
        <BrowserRouter>
          <AuthProvider>
            <PlayerProvider>
              <AppShell />
            </PlayerProvider>
          </AuthProvider>
        </BrowserRouter>
      )}
    </>
  )
}
