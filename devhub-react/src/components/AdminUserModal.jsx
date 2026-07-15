import { getUsers } from '../lib/storage.js'
import { normalizeUrl, telegramUrl } from '../lib/helpers.js'
import { useApp } from '../AppContext.jsx'

export default function AdminUserModal({ email, onClose }){
  const { t, lang } = useApp()
  const localeMap = { uz:'uz-UZ', en:'en-GB', ru:'ru-RU', es:'es-ES', ar:'ar-SA' }
  const loc = localeMap[lang] || 'uz-UZ'
  const users = getUsers()
  const u = email ? users[email] : null
  const open = !!(u && u.portfolio)
  const onOutside = e => { if(e.target.id === 'modal-overlay') onClose() }

  if(!open) return <div className="overlay-wrap" id="modal-overlay" onClick={onOutside}><div className="modal-box" /></div>

  const p = u.portfolio
  const joined = u.joinedAt ? new Date(u.joinedAt).toLocaleString(loc) : '—'
  const lastLogin = u.lastLogin ? new Date(u.lastLogin).toLocaleString(loc) : '—'
  const hasSocial = p.github||p.linkedin||p.telegram||p.website

  return (
    <div className="overlay-wrap open" id="modal-overlay" onClick={onOutside}>
      <div className="modal-box">
        <h3>{u.name} {u.sur||''}</h3>
        <div className="modal-sub">📧 {email} · {u.phone?`📱 ${u.phone} · `:''} {u.blocked?t('modal.status.blocked'):t('modal.status.active')}</div>

        <div className="modal-section">
          <div className="modal-section-title">{t('modal.account')}</div>
          <div className="modal-row"><span className="modal-key">{t('modal.regDate')}</span><span className="modal-val">{joined}</span></div>
          <div className="modal-row"><span className="modal-key">{t('modal.lastLogin')}</span><span className="modal-val">{lastLogin}</span></div>
          {u.phone && <div className="modal-row"><span className="modal-key">{t('modal.phone')}</span><span className="modal-val">{u.phone}</span></div>}
        </div>

        {hasSocial && (
          <div className="modal-section">
            <div className="modal-section-title">{t('modal.socials')}</div>
            <div style={{display:'flex', flexWrap:'wrap', gap:6, marginTop:4}}>
              {p.github && <a href={normalizeUrl(p.github)} target="_blank" rel="noreferrer" style={{fontSize:11, padding:'3px 10px', borderRadius:6, background:'rgba(110,231,183,0.08)', color:'#6ee7b7', border:'1px solid rgba(110,231,183,0.2)', textDecoration:'none'}}>🐙 GitHub</a>}
              {p.linkedin && <a href={normalizeUrl(p.linkedin)} target="_blank" rel="noreferrer" style={{fontSize:11, padding:'3px 10px', borderRadius:6, background:'rgba(59,130,246,0.08)', color:'#93c5fd', border:'1px solid rgba(59,130,246,0.2)', textDecoration:'none'}}>💼 LinkedIn</a>}
              {p.telegram && <a href={telegramUrl(p.telegram)} target="_blank" rel="noreferrer" style={{fontSize:11, padding:'3px 10px', borderRadius:6, background:'rgba(255,255,255,0.06)', color:'#94a3b8', border:'1px solid rgba(255,255,255,0.1)', textDecoration:'none'}}>✈️ Telegram</a>}
              {p.website && <a href={p.website} target="_blank" rel="noreferrer" style={{fontSize:11, padding:'3px 10px', borderRadius:6, background:'rgba(167,139,250,0.08)', color:'#c4b5fd', border:'1px solid rgba(167,139,250,0.2)', textDecoration:'none'}}>🌐 Sayt</a>}
            </div>
          </div>
        )}

        {p.location && <div className="modal-row"><span className="modal-key">{t('modal.location')}</span><span className="modal-val">{p.location}</span></div>}

        <div className="modal-section">
          <div className="modal-section-title">{t('modal.desc')}</div>
          <div style={{fontSize:13, color:'var(--muted)', lineHeight:1.6}}>{p.description||'—'}</div>
        </div>
        <div className="modal-section">
          <div className="modal-section-title">{t('dash.skills')}</div>
          <div className="modal-skills-wrap">{(p.skills||[]).length ? (p.skills||[]).map((s,i)=><span className="skill-pill" key={i}>{s.icon} {s.name}</span>) : '—'}</div>
        </div>
        <div className="modal-section">
          <div className="modal-section-title">{t('dash.projects')}</div>
          {(p.projects||[]).length ? (p.projects||[]).map((pr,i)=>(
            <div className="modal-row" key={i}><span className="modal-key">{pr.num}</span><span className="modal-val">{pr.name}</span></div>
          )) : <div style={{color:'var(--muted)', fontSize:13}}>—</div>}
        </div>
        <div className="modal-section">
          <div className="modal-section-title">{t('dash.hobbies')}</div>
          <div className="modal-skills-wrap">{(p.hobbies||[]).length ? (p.hobbies||[]).map((h,i)=><span className="skill-pill" key={i}>{h.icon} {h.name}</span>) : '—'}</div>
        </div>
        <button className="modal-close" onClick={onClose}>{t('modal.close')}</button>
      </div>
    </div>
  )
}
