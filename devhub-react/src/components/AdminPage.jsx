import { useState } from 'react'
import { useApp } from '../AppContext.jsx'
import { getUsers, saveUsers, lsDel } from '../lib/storage.js'

export default function AdminPage(){
  const { navigate, setCurrentUser, showToast, showConfirm, openAdminModal, t, lang } = useApp()
  const localeMap = { uz:'uz-UZ', en:'en-GB', ru:'ru-RU', es:'es-ES', ar:'ar-SA' }
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [v, setV] = useState(0)           // refresh hisoblagich
  const refresh = () => setV(x=>x+1)

  const list = Object.entries(getUsers())
  const total = list.length
  const withPort = list.filter(([,u])=>u.portfolio).length
  const blockedCount = list.filter(([,u])=>u.blocked).length

  const q = query.toLowerCase()
  const filtered = list.filter(([email,u])=>{
    if(filter==='blocked' && !u.blocked) return false
    if(!q) return true
    const skills = (u.portfolio?.skills||[]).map(s=>(s.name||'').toLowerCase()).join(' ')
    return ((u.name||'')+' '+(u.sur||'')).toLowerCase().includes(q) || email.toLowerCase().includes(q) || skills.includes(q)
  })

  const logout = () => { lsDel('dh_current'); setCurrentUser(null); navigate('login') }

  const blockUser = (email,u) => showConfirm({icon:'🚫',title:t('confirm.blockTitle'),msg:`${u.name} ${u.sur||''} (${email}) ${t('confirm.blockMsg')}`,okLabel:t('confirm.blockOk'),okClass:'yellow',cb:()=>{
    const us=getUsers(); us[email].blocked=true; saveUsers(us); showToast(`${u.name} — ${t('admin.status.blocked')}`,'warning'); refresh()
  }})
  const unblockUser = (email,u) => showConfirm({icon:'✅',title:t('confirm.unblockTitle'),msg:`${u.name} ${u.sur||''} ${t('confirm.unblockMsg')}`,okLabel:t('confirm.unblockOk'),okClass:'green',cb:()=>{
    const us=getUsers(); us[email].blocked=false; saveUsers(us); showToast(`${u.name} — ${t('admin.status.active')}`); refresh()
  }})
  const deleteUser = (email,u) => showConfirm({icon:'🗑️',title:t('confirm.delTitle'),msg:`${u.name} ${u.sur||''} ${t('confirm.delMsg')}`,okLabel:t('confirm.delOk'),okClass:'red',cb:()=>{
    const us=getUsers(); delete us[email]; saveUsers(us); showToast(`${u.name} — ${t('toast.accountDeleted')}`,'error'); refresh()
  }})

  return (
    <div className="page active">
      <nav className="admin-nav">
        <div className="admin-logo"><div className="admin-logo-icon">🛡️</div>Dev<span>Hub</span> — Admin</div>
        <div className="nav-right">
          <span className="admin-badge">{t('admin.badge')}</span>
          <button className="btn-sm btn-logout" onClick={logout}>{t('nav.logout')}</button>
        </div>
      </nav>
      <div className="admin-body">
        <div className="admin-header">
          <h2>{t('admin.title')}</h2>
          <p>{t('admin.subtitle')}</p>
        </div>
        <div className="admin-stats">
          <div className="astat total"><div className="astat-icon">👥</div><div className="astat-num">{total}</div><div className="astat-label">{t('admin.total')}</div></div>
          <div className="astat hasport"><div className="astat-icon">📋</div><div className="astat-num">{withPort}</div><div className="astat-label">{t('admin.hasPort')}</div></div>
          <div className="astat blocked"><div className="astat-icon">🚫</div><div className="astat-num">{blockedCount}</div><div className="astat-label">{t('admin.blocked')}</div></div>
        </div>
        <div className="users-section-title">{t('admin.usersTitle')}</div>
        <div className="admin-toolbar">
          <input className="search-bar" placeholder={t('admin.searchPh')} value={query} onChange={e=>setQuery(e.target.value)} />
          <button className={`filter-btn all ${filter==='all'?'active':''}`} onClick={()=>setFilter('all')}>{t('admin.filter.all')}</button>
          <button className={`filter-btn blocked-f ${filter==='blocked'?'active':''}`} onClick={()=>setFilter('blocked')}>{t('admin.filter.blocked')}</button>
        </div>
        <div className="users-table-wrap">
          {filtered.length===0 ? (
            <div className="empty-users">
              <div style={{fontSize:36, marginBottom:12, opacity:0.4}}>{query?'🔍':filter==='blocked'?'🚫':'👤'}</div>
              {query
                ? t('admin.empty.q')
                : filter==='blocked'
                  ? t('admin.empty.blocked')
                  : t('admin.empty.none')}
            </div>
          ) : (
            <table className="users-table">
              <thead>
                <tr><th>{t('admin.col.user')}</th><th>{t('admin.col.pass')}</th><th>{t('admin.col.phone')}</th><th>{t('admin.col.port')}</th><th>{t('admin.col.skills')}</th><th>{t('admin.col.status')}</th><th>{t('admin.col.actions')}</th></tr>
              </thead>
              <tbody>
                {filtered.map(([email,u])=>{
                  const initials = ((u.name||'?')[0]+(u.sur||'?')[0]).toUpperCase()
                  const hasPort = !!u.portfolio, isBlocked = !!u.blocked
                  const skillList = (u.portfolio?.skills||[]).map(s=>s.name)
                  const joined = u.joinedAt ? new Date(u.joinedAt).toLocaleDateString(localeMap[lang]||'uz-UZ') : '—'
                  return (
                    <tr key={email} className={isBlocked?'blocked-row':''}>
                      <td><div className="u-cell"><div className={`u-avatar ${isBlocked?'blocked-av':''}`}>{initials}</div>
                        <div><div className="u-name">{u.name} {u.sur||''}</div><div className="u-email">{email}</div>
                          {u.phone && <div className="u-phone">📱 {u.phone}</div>}
                          <div className="u-joined">📅 {joined}</div></div></div></td>
                      <td><span className="pass-chip"><span>🔑</span>{u.pass||'—'}</span></td>
                      <td>{u.phone ? <span style={{fontSize:12, color:'var(--muted)'}}>📱 {u.phone}</span> : <span className="dash-mute">—</span>}</td>
                      <td>{hasPort ? <span className="badge badge-yes">✅ {t('common.yes')}</span> : <span className="badge badge-no">— {t('common.no')}</span>}</td>
                      <td>{skillList.length ? (
                        <div className="skills-preview">
                          {skillList.slice(0,3).map((sk,i)=><span className="skill-pill" key={i}>{sk}</span>)}
                          {skillList.length>3 && <span className="skill-more">+{skillList.length-3}</span>}
                        </div>
                      ) : <span className="dash-mute">—</span>}</td>
                      <td>{isBlocked ? <span className="badge badge-blocked">{t('admin.status.blocked')}</span> : <span className="badge badge-yes">{t('admin.status.active')}</span>}</td>
                      <td><div className="action-btns">
                        {hasPort && <button className="view-btn" onClick={()=>openAdminModal(email)}>{t('admin.act.view')}</button>}
                        {isBlocked
                          ? <button className="unblock-btn" onClick={()=>unblockUser(email,u)}>{t('admin.act.unblock')}</button>
                          : <button className="block-btn" onClick={()=>blockUser(email,u)}>{t('admin.act.block')}</button>}
                        <button className="del-btn" onClick={()=>deleteUser(email,u)}>{t('admin.act.del')}</button>
                      </div></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
