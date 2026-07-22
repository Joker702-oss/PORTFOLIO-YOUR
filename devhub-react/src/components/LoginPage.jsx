import { useState, useEffect, useRef } from 'react'
import { useApp } from '../AppContext.jsx'
import { getUsers, saveUsers, getSettings } from '../lib/storage.js'
import { ADMIN_EMAIL, ADMIN_PASS } from '../lib/constants.js'
import { applyAccent, applyFontSize } from '../lib/helpers.js'
import { ripple } from '../lib/ripple.js'

export default function LoginPage(){
  const { navigate, setCurrentUser, saveSettings, t } = useApp()
  const [email, setEmail] = useState('')
  const [pass, setPass] = useState('')
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)
  const busy = useRef(false)   // Enter bosilishi bilan click bir vaqtda kelsa ham qo'sh yuborishni to'sadi

  const showErr = (m) => { setErr(m); setTimeout(()=>setErr(''), 3500) }

  const doLogin = (e) => {
    if(busy.current) return
    if(e) ripple(e)
    const em = email.trim().toLowerCase()
    if(!em || !pass){ showErr(t('login.errEmpty')); return }
    busy.current = true
    setLoading(true)
    setTimeout(() => {
      busy.current = false
      setLoading(false)
      if(em === ADMIN_EMAIL && pass === ADMIN_PASS){
        setCurrentUser({name:'Admin', email:ADMIN_EMAIL, isAdmin:true})
        navigate('admin'); return
      }
      const users = getUsers()
      if(users[em] && users[em].pass === pass){
        if(users[em].blocked){ showErr(t('login.errBlocked')); return }
        users[em].lastLogin = new Date().toISOString(); saveUsers(users)
        setCurrentUser({...users[em], email:em})
        const s = getSettings()
        saveSettings(s)
        if(s.accent) applyAccent(s.accent)
        if(s.fontSize) applyFontSize(s.fontSize)
        navigate(users[em].portfolio ? 'dash' : 'setup')
      } else showErr(t('login.errWrong'))
    }, 800)
  }

  // Enter tugmasi
  useEffect(() => {
    const onKey = e => { if(e.key === 'Enter') doLogin() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [email, pass, loading])

  return (
    <div className="page active">
      <div className="center">
        <div className="card">
          <div className="brand">
            <div className="brand-icon">⚡</div>
            <div className="brand-name">Dev<span>Hub</span></div>
          </div>
          <h2>{t('login.welcome')}</h2>
          <p className="sub">{t('login.subtitle')}</p>
          <div className="field">
            <label className="lbl">{t('login.emailLbl')}</label>
            <input type="email" placeholder={t('login.emailPh')} autoComplete="email"
                   value={email} onChange={e=>setEmail(e.target.value)} />
          </div>
          <div className="field">
            <label className="lbl">{t('login.passLbl')}</label>
            <input type="password" placeholder="••••••••"
                   value={pass} onChange={e=>setPass(e.target.value)} />
            <div className={`err ${err?'show':''}`}>{err}</div>
          </div>
          <button className={`btn ${loading?'loading':''}`} disabled={loading} onClick={doLogin}>
            <span className="btn-t">{t('login.enter')}</span>
            <span className="spin"><span className="ring" /></span>
          </button>
          <div className="link-row">{t('login.noAcct')} <a onClick={()=>navigate('register')}>{t('login.register')}</a></div>
        </div>
      </div>
    </div>
  )
}
