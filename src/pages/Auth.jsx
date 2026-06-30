import { useState } from 'react'
import { useAuth } from '../hooks/useAuth.jsx'

export default function Auth() {
  const { signIn, signUp } = useAuth()
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ email:'', password:'', username:'' })
  const [msg, setMsg] = useState(null)
  const [loading, setLoading] = useState(false)

  const set = k => e => setForm(p => ({...p, [k]: e.target.value}))

  async function submit(e) {
    e.preventDefault()
    setMsg(null); setLoading(true)
    if (mode === 'signup') {
      if (!form.username.trim()) { setMsg({type:'error',text:'Username is required'}); setLoading(false); return }
      if (form.username.length < 3) { setMsg({type:'error',text:'Username must be at least 3 characters'}); setLoading(false); return }
      const { error } = await signUp(form.email, form.password, form.username)
      if (error) setMsg({type:'error', text:error.message})
      else setMsg({type:'success', text:'Account created! Check your email to confirm, then sign in.'})
    } else {
      const { error } = await signIn(form.email, form.password)
      if (error) setMsg({type:'error', text:error.message})
    }
    setLoading(false)
  }

  return (
    <div className="auth-page">
      {/* BG orbs */}
      <div style={{ position:'absolute', inset:0, overflow:'hidden', pointerEvents:'none' }}>
        <div style={{ position:'absolute', width:400, height:400, borderRadius:'50%', background:'radial-gradient(circle,rgba(167,139,250,0.2),transparent 70%)', top:-100, left:-100, filter:'blur(80px)', animation:'orb1 8s ease-in-out infinite' }} />
        <div style={{ position:'absolute', width:350, height:350, borderRadius:'50%', background:'radial-gradient(circle,rgba(236,72,153,0.15),transparent 70%)', bottom:-80, right:-80, filter:'blur(80px)', animation:'orb2 10s ease-in-out infinite' }} />
      </div>

      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-icon">V</div>
          <span className="auth-logo-text">Vybe</span>
        </div>
        <p className="auth-sub">
          {mode === 'login' ? 'Welcome back 👋' : 'Join the universe 🌌'}
        </p>

        <form onSubmit={submit}>
          {mode === 'signup' && (
            <div className="field">
              <label className="field-label">Username</label>
              <input className="field-input" placeholder="your_username" value={form.username} onChange={set('username')} required minLength={3} maxLength={30} pattern="[a-zA-Z0-9_]+" title="Letters, numbers and underscores only" />
            </div>
          )}
          <div className="field">
            <label className="field-label">Email</label>
            <input className="field-input" type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} required />
          </div>
          <div className="field">
            <label className="field-label">Password</label>
            <input className="field-input" type="password" placeholder="••••••••" value={form.password} onChange={set('password')} required minLength={6} />
          </div>

          {msg && <div className={`auth-msg ${msg.type}`}>{msg.text}</div>}

          <button className="auth-btn" type="submit" disabled={loading}>
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <div className="auth-switch">
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button onClick={() => { setMode(mode==='login'?'signup':'login'); setMsg(null) }}>
            {mode === 'login' ? 'Sign up free' : 'Sign in'}
          </button>
        </div>
      </div>
    </div>
  )
}
