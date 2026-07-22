import { useState } from 'react'
import { useApp } from '../AppContext.jsx'
import { getUsers, saveUsers } from '../lib/storage.js'
import { SKILL_OPTIONS, HOBBY_OPTIONS } from '../lib/constants.js'
import { generatePortfolioData } from '../lib/helpers.js'
import { ripple } from '../lib/ripple.js'

function TagGroup({ options, selected, onToggle }){
  return (
    <div className="tags-wrap">
      {options.map(o => (
        <button key={o} type="button"
                className={`tag-btn ${selected.includes(o)?'sel':''}`}
                onClick={()=>onToggle(o)}>{o}</button>
      ))}
    </div>
  )
}

const EMPTY_FORM = {
  about:'', exp:'', goal:'', location:'', status:'open',
  github:'', linkedin:'', telegram:'', website:'',
  skills:[], otherSkills:'', projCount:'8', projDesc:'',
  hobbies:[], hobbyDetail:'',
}

export default function SetupPage(){
  const { currentUser, setCurrentUser, navigate, setJustGenerated, showToast, t } = useApp()
  // "Tahrirlash" bosilganda avvalgi javoblar tiklanadi (portfolio bilan birga saqlanadi)
  const [f, setF] = useState(() => ({ ...EMPTY_FORM, ...(currentUser?.portfolio?._form || {}) }))
  const set = (k,v) => setF(p => ({...p, [k]:v}))
  const toggle = (key,val) => setF(p => ({...p, [key]: p[key].includes(val) ? p[key].filter(x=>x!==val) : [...p[key], val]}))

  const generate = (e) => {
    if(e) ripple(e)
    if(!f.about.trim()){ showToast(t('setup.errAbout'),'error'); return }
    const portfolio = generatePortfolioData(f, currentUser?.name)
    const users = getUsers()
    if(currentUser?.email && users[currentUser.email]){
      users[currentUser.email].portfolio = portfolio; saveUsers(users)
    }
    setCurrentUser({...currentUser, portfolio})
    setJustGenerated(true)
    navigate('dash')
  }

  return (
    <div className="page active">
      <div className="setup-outer">
        <div className="setup-wrap">
          <div className="setup-header">
            <div className="ai-badge">{t('setup.badge')}</div>
            <h2>{t('setup.title')}</h2>
            <p>{t('setup.subtitle')}</p>
          </div>

          <div className="setup-card">
            <h3>{t('setup.sec.personal')}</h3>
            <div className="q-grid">
              <div className="q-item"><label>{t('setup.about')}</label>
                <textarea placeholder={t('setup.aboutPh')} value={f.about} onChange={e=>set('about',e.target.value)} /></div>
              <div className="q-item"><label>{t('setup.exp')}</label>
                <input type="text" placeholder={t('setup.expPh')} value={f.exp} onChange={e=>set('exp',e.target.value)} /></div>
              <div className="q-item"><label>{t('setup.goal')}</label>
                <input type="text" placeholder={t('setup.goalPh')} value={f.goal} onChange={e=>set('goal',e.target.value)} /></div>
              <div className="q-item"><label>{t('setup.location')}</label>
                <input type="text" placeholder={t('setup.locationPh')} value={f.location} onChange={e=>set('location',e.target.value)} /></div>
              <div className="q-item">
                <label>{t('setup.status')}</label>
                <select value={f.status} onChange={e=>set('status',e.target.value)}>
                  <option value="open">{t('setup.status.open')}</option>
                  <option value="working">{t('setup.status.working')}</option>
                  <option value="student">{t('setup.status.student')}</option>
                  <option value="freelance">{t('setup.status.freelance')}</option>
                </select>
              </div>
            </div>
          </div>

          <div className="setup-card">
            <h3>{t('setup.sec.social')}</h3>
            <div className="q-grid">
              <div className="q-item"><label>🐙 GitHub</label>
                <input type="text" placeholder="github.com/username" value={f.github} onChange={e=>set('github',e.target.value)} /></div>
              <div className="q-item"><label>💼 LinkedIn</label>
                <input type="text" placeholder="linkedin.com/in/username" value={f.linkedin} onChange={e=>set('linkedin',e.target.value)} /></div>
              <div className="q-item"><label>✈️ Telegram</label>
                <input type="text" placeholder="@username" value={f.telegram} onChange={e=>set('telegram',e.target.value)} /></div>
              <div className="q-item"><label>{t('setup.socialSite')}</label>
                <input type="text" placeholder="https://mysite.uz" value={f.website} onChange={e=>set('website',e.target.value)} /></div>
            </div>
          </div>

          <div className="setup-card">
            <h3>{t('setup.sec.skills')}</h3>
            <div className="q-item">
              <label>{t('setup.skillsQ')}</label>
              <TagGroup options={SKILL_OPTIONS} selected={f.skills} onToggle={v=>toggle('skills',v)} />
            </div>
            <div className="q-item" style={{marginTop:12}}>
              <label>{t('setup.otherSkills')}</label>
              <input type="text" placeholder="Figma, Docker, Linux..." value={f.otherSkills} onChange={e=>set('otherSkills',e.target.value)} />
            </div>
          </div>

          <div className="setup-card">
            <h3>{t('setup.sec.projects')}</h3>
            <div className="q-grid">
              <div className="q-item">
                <label>{t('setup.projCount')}</label>
                <select value={f.projCount} onChange={e=>set('projCount',e.target.value)}>
                  <option value="2">0-2</option>
                  <option value="4">3-5</option>
                  <option value="8">6-10</option>
                  <option value="15">11-20</option>
                  <option value="25">20+</option>
                </select>
              </div>
              <div className="q-item"><label>{t('setup.projNames')}</label>
                <textarea placeholder="Login page, Telegram bot, To-do app..." value={f.projDesc} onChange={e=>set('projDesc',e.target.value)} /></div>
            </div>
          </div>

          <div className="setup-card">
            <h3>{t('setup.sec.hobbies')}</h3>
            <div className="q-item">
              <label>{t('setup.hobbyQ')}</label>
              <TagGroup options={HOBBY_OPTIONS} selected={f.hobbies} onToggle={v=>toggle('hobbies',v)} />
            </div>
            <div className="q-item" style={{marginTop:12}}>
              <label>{t('setup.hobbyDetail')}</label>
              <input type="text" placeholder="..." value={f.hobbyDetail} onChange={e=>set('hobbyDetail',e.target.value)} />
            </div>
          </div>

          <button className="generate-btn" onClick={generate}>{t('setup.generate')}</button>
        </div>
      </div>
    </div>
  )
}
