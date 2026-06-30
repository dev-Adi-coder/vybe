import { useState } from 'react'
import { usePlayer } from '../hooks/usePlayer.jsx'
import { I } from '../components/Icons.jsx'

const EQ_BANDS = ['60Hz','170Hz','310Hz','600Hz','1kHz','3kHz','6kHz','12kHz']
const PRESETS = {
  Flat: [0,0,0,0,0,0,0,0],
  Bass: [8,6,4,2,0,-1,-2,-2],
  Pop:  [-1,2,4,4,2,0,1,2],
  Rock: [4,3,2,1,0,1,2,3],
  Jazz: [2,1,0,2,3,3,2,1],
  'Lo-fi':[-2,-1,2,3,2,1,0,-1],
}
const QUALITIES = [
  { key:'small', label:'Low (360p)', sub:'Saves data' },
  { key:'medium', label:'Medium (480p)', sub:'Balanced' },
  { key:'default', label:'Auto', sub:'Best for connection' },
  { key:'hd720', label:'High (720p)', sub:'Best quality' },
]

export default function Settings() {
  const { quality, changeQuality } = usePlayer()
  const [eq, setEq] = useState(PRESETS.Flat)
  const [activePreset, setActivePreset] = useState('Flat')
  const [toggles, setToggles] = useState({ bgPlay:true, normalize:false, crossfade:false, autoplay:true, privateMode:false })
  const [saved, setSaved] = useState(false)

  function applyPreset(name) {
    setActivePreset(name)
    setEq(PRESETS[name])
  }

  function toggle(k) { setToggles(p => ({...p, [k]: !p[k]})) }

  function save() { setSaved(true); setTimeout(() => setSaved(false), 2000) }

  return (
    <div className="page-inner">
      <div style={{ fontSize:22, fontWeight:800, marginBottom:20 }}>Settings</div>

      {saved && <div className="status-msg success" style={{ marginBottom:16 }}>✓ Settings saved!</div>}

      {/* Equalizer */}
      <div className="settings-section">
        <div className="settings-label">🎛 Equalizer</div>
        <div className="settings-card" style={{ padding:16 }}>
          {/* Presets */}
          <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginBottom:14 }}>
            {Object.keys(PRESETS).map(p => (
              <button key={p} className={`filter-chip${activePreset===p?' active':''}`} onClick={() => applyPreset(p)} style={{ padding:'5px 12px', fontSize:11 }}>{p}</button>
            ))}
          </div>
          {/* Sliders */}
          <div className="eq-wrap">
            {EQ_BANDS.map((band, i) => (
              <div key={band} className="eq-col">
                <div className="eq-val">{eq[i]>0?`+${eq[i]}`:eq[i]}</div>
                <input type="range" className="eq-sl" min="-12" max="12" step="1" value={eq[i]}
                  onChange={e => { const n=[...eq]; n[i]=parseInt(e.target.value); setEq(n); setActivePreset('Custom') }} />
                <div className="eq-lbl">{band}</div>
              </div>
            ))}
          </div>
          {/* Visual preview */}
          <div className="eq-preview">
            {eq.map((v, i) => (
              <div key={i} className="eq-prev-bar" style={{ height: Math.max(4, ((v+12)/24)*36) }} />
            ))}
          </div>
        </div>
      </div>

      {/* Quality */}
      <div className="settings-section">
        <div className="settings-label">📺 Streaming quality</div>
        <div className="settings-card">
          {QUALITIES.map(q => (
            <div key={q.key} className="settings-row" onClick={() => changeQuality(q.key)}>
              <div className="sr-left">
                <div className="sr-label">{q.label}</div>
                <div className="sr-sub">{q.sub}</div>
              </div>
              <div style={{ width:20, height:20, borderRadius:'50%', border:'2px solid var(--border2)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                {quality===q.key && <div style={{ width:10, height:10, borderRadius:'50%', background:'var(--a1)' }} />}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Playback */}
      <div className="settings-section">
        <div className="settings-label">▶️ Playback</div>
        <div className="settings-card">
          {[
            { k:'bgPlay', label:'Background play', sub:'Music continues when you switch apps' },
            { k:'autoplay', label:'Autoplay', sub:'Continue playing similar songs' },
            { k:'crossfade', label:'Crossfade', sub:'Smooth transition between songs' },
            { k:'normalize', label:'Volume normalize', sub:'Keep volume consistent' },
          ].map(({ k, label, sub }) => (
            <div key={k} className="settings-row" onClick={() => toggle(k)}>
              <div className="sr-left">
                <div className="sr-label">{label}</div>
                <div className="sr-sub">{sub}</div>
              </div>
              <div className={`toggle${toggles[k]?' on':''}`} onClick={e => { e.stopPropagation(); toggle(k) }} />
            </div>
          ))}
        </div>
      </div>

      {/* Privacy */}
      <div className="settings-section">
        <div className="settings-label">🔒 Privacy</div>
        <div className="settings-card">
          <div className="settings-row" onClick={() => toggle('privateMode')}>
            <div className="sr-left">
              <div className="sr-label">Private listening</div>
              <div className="sr-sub">Don't save history or show activity</div>
            </div>
            <div className={`toggle${toggles.privateMode?' on':''}`} />
          </div>
          <div className="settings-row" onClick={() => { if(confirm('Clear all history?')) import('../lib/history.js').then(({clearHistory})=>clearHistory()) }}>
            <div className="sr-left">
              <div className="sr-label" style={{ color:'#f87171' }}>Clear listening history</div>
              <div className="sr-sub">Remove all played songs from history</div>
            </div>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="var(--text3)"><path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z"/></svg>
          </div>
        </div>
      </div>

      {/* About */}
      <div className="settings-section">
        <div className="settings-label">ℹ️ About</div>
        <div className="settings-card">
          {[['App','Vybe'],['Version','1.0.0'],['Stack','React + Supabase + YouTube API'],['Built for','Music lovers 🎵']].map(([k,v]) => (
            <div key={k} className="settings-row" style={{ cursor:'default' }}>
              <div className="sr-label">{k}</div>
              <div style={{ fontSize:13, color:'var(--text2)' }}>{v}</div>
            </div>
          ))}
        </div>
      </div>

      <button className="btn btn-primary" style={{ width:'100%', justifyContent:'center' }} onClick={save}>Save settings</button>
    </div>
  )
}
