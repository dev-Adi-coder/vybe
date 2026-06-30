import { useEffect, useState } from 'react'

const msgs = ['Feel the vybe...', 'Loading your universe...', 'Tuning the cosmos...', 'Almost there...']

export default function SplashScreen({ onDone }) {
  const [msg, setMsg] = useState(msgs[0])
  const [exiting, setExiting] = useState(false)

  useEffect(() => {
    let i = 0
    const t1 = setInterval(() => { i = (i+1) % msgs.length; setMsg(msgs[i]) }, 600)
    const t2 = setTimeout(() => {
      setExiting(true)
      setTimeout(onDone, 450)
    }, 2400)
    return () => { clearInterval(t1); clearTimeout(t2) }
  }, [])

  return (
    <div className={`splash${exiting ? ' exit' : ''}`}>
      <div className="splash-orbs">
        <div className="splash-orb splash-orb-1" />
        <div className="splash-orb splash-orb-2" />
        <div className="splash-orb splash-orb-3" />
        <div className="splash-smoke-1" />
        <div className="splash-smoke-2" />
      </div>
      <div className="splash-icon">V</div>
      <div className="splash-name">Vybe</div>
      <div className="splash-tag">Your Universe of Music</div>
      <div className="splash-bars">
        {Array.from({length:8}).map((_,i) => <div key={i} className="splash-bar" />)}
      </div>
      <div className="splash-msg">{msg}</div>
    </div>
  )
}
