import { useState } from 'react'
import { useApp } from '../AppContext.jsx'
import { getUsers } from '../lib/storage.js'
import { SKILL_ICONS } from '../lib/constants.js'
import { useReveal } from '../lib/hooks.js'

function CommCard({ email, u, onOpen, t, lang }){
  const p = u.portfolio
  const initials = ((u.name||'?')[0] + (u.sur||'?')[0]).toUpperCase()
  const skillList = (p.skills||[]).map(s=>s.name)
  const projCount = (p.projects||[]).length
  const localeMap = { uz:'uz-UZ', en:'en-GB', ru:'ru-RU', es:'es-ES', ar:'ar-SA' }
  const joined = u.joinedAt ? new Date(u.joinedAt).toLocaleDateString(localeMap[lang]||'uz-UZ') : '—'
  return (
    <div className="comm-card reveal" onClick={()=>onOpen(email)}>
      <div className="cc-top">
        <div className="cc-avatar">{initials}</div>
        <div><div className="cc-name">{u.name} {u.sur||''}</div><div className="cc-meta">📅 {joined}</div></div>
      </div>
      <div className="cc-desc">{p.description||'—'}</div>
      <div className="cc-skills">
        {skillList.slice(0,4).map((s,i)=><span className="cc-skill" key={i}>{SKILL_ICONS[s]||'💡'} {s}</span>)}
        {skillList.length>4 && <span className="cc-skill-more">+{skillList.length-4}</span>}
      </div>
      <div className="cc-footer">
        <div className="cc-stats">
          <div className="cc-stat">🚀 <span>{projCount}</span> {t('comm.card.projects')}</div>
          <div className="cc-stat">💻 <span>{skillList.length}</span> {t('comm.card.skills')}</div>
        </div>
        <button className="cc-view-btn" onClick={e=>{e.stopPropagation(); onOpen(email)}}>{t('comm.card.view')}</button>
      </div>
    </div>
  )
}

export default function Community(){
  const { currentUser, openPortfolio, t, lang } = useApp()
  const [q, setQ] = useState('')
  const [skillFilter, setSkillFilter] = useState(null)

  const users = getUsers()
  const list = Object.entries(users).filter(([email,u]) => u.portfolio && !u.blocked && email !== currentUser?.email)
  const allSkillNames = new Set()
  list.forEach(([,u]) => (u.portfolio?.skills||[]).forEach(s=>{ if(s?.name) allSkillNames.add(s.name) }))
  const topSkills = [...allSkillNames].slice(0,8)

  const ql = q.toLowerCase()
  const filtered = list.filter(([,u]) => {
    const p = u.portfolio
    const skillNames = (p.skills||[]).map(s=>(s.name||'').toLowerCase()).join(' ')
    const projNames = (p.projects||[]).map(pr=>(pr.name||'').toLowerCase()).join(' ')
    const desc = (p.description||'').toLowerCase()
    const matchQ = !ql || ((u.name||'')+' '+(u.sur||'')).toLowerCase().includes(ql) || skillNames.includes(ql) || desc.includes(ql) || projNames.includes(ql)
    const matchSkill = !skillFilter || skillNames.includes(skillFilter.toLowerCase())
    return matchQ && matchSkill
  })

  const ref = useReveal([filtered.length, q, skillFilter])
  const toggleSkill = (sk) => setSkillFilter(prev => prev===sk ? null : sk)

  return (
    <div ref={ref}>
      <div className="community-body">
        <div className="community-header"><h2>{t('comm.title')}</h2><p>{t('comm.subtitle')}</p></div>
        <div className="community-toolbar">
          <input className="comm-search" placeholder={t('comm.searchPh')} value={q} onChange={e=>setQ(e.target.value)} />
        </div>
        {topSkills.length>0 && (
          <div className="skill-filter">
            {topSkills.map(sk => (
              <button key={sk} className={`sf-btn ${skillFilter===sk?'on':''}`} onClick={()=>toggleSkill(sk)}>{SKILL_ICONS[sk]||'💡'} {sk}</button>
            ))}
          </div>
        )}
        <div className="comm-count">{t('comm.count')} <span>{filtered.length}</span> {t('comm.found')}</div>
        {filtered.length===0 ? (
          <div className="comm-empty">
            <div className="comm-empty-icon">{q||skillFilter?'🔍':'👥'}</div>
            <h3>{q||skillFilter?t('comm.empty.q'):t('comm.empty.none')}</h3>
            <p style={{fontSize:13, color:'var(--muted)', marginTop:8}}>{q||skillFilter?t('comm.empty.q.msg'):t('comm.empty.none.msg')}</p>
          </div>
        ) : (
          <div className="comm-grid">
            {filtered.map(([email,u]) => <CommCard key={email} email={email} u={u} onOpen={openPortfolio} t={t} lang={lang} />)}
          </div>
        )}
      </div>
    </div>
  )
}
