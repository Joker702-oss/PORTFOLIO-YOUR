import { useState, useEffect, useRef } from 'react'
import { useApp } from '../AppContext.jsx'
import { getUsers, saveUsers } from '../lib/storage.js'
import { ADMIN_EMAIL, PHONE_CODES } from '../lib/constants.js'
import { formatPhone, validatePhone } from '../lib/helpers.js'
import { ripple } from '../lib/ripple.js'

export default function RegisterPage(){
  const { navigate, setCurrentUser, t } = useApp()
  const [f, setF] = useState({name:'', sur:'', email:'', phoneCode:'+998', phone:'', pass:''})
  const [err, setErr] = useState('')
  const [phoneErr, setPhoneErr] = useState('')
  const [loading, setLoading] = useState(false)
  const busy = useRef(false)   // qo'sh yuborishni to'sadi (Enter + click bir vaqtda)
  const set = (k,v) => setF(p => ({...p, [k]:v}))

  const showErr = (m) => { setErr(m); setTimeout(()=>setErr(''), 3500) }
  const showPhoneErr = (m) => { setPhoneErr(m); setTimeout(()=>setPhoneErr(''), 3500) }

  const doRegister = (e) => {
    if(busy.current) return
    if(e) ripple(e)
    const name = f.name.trim(), sur = f.sur.trim()
    const email = f.email.trim().toLowerCase()
    const phoneNum = f.phone.trim(), pass = f.pass
    if(!name || !email || !pass){ showErr(t('reg.errRequired')); return }
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ showErr(t('reg.errEmail')); return }
    if(phoneNum && !validatePhone(phoneNum)){ showPhoneErr(t('reg.errPhone')); return }
    if(pass.length < 6){ showErr(t('reg.errPass')); return }
    if(email === ADMIN_EMAIL){ showErr(t('reg.errTaken')); return }
    const users = getUsers()
    if(users[email]){ showErr(t('reg.errExists')); return }
    busy.current = true
    setLoading(true)
    setTimeout(() => {
      busy.current = false
      setLoading(false)
      const phone = phoneNum ? (f.phoneCode+' '+formatPhone(phoneNum, f.phoneCode)) : ''
      users[email] = {name, sur, pass, phone, portfolio:null, blocked:false, joinedAt:new Date().toISOString(), lastLogin:null}
      saveUsers(users)
      setCurrentUser({name, sur, email, phone, portfolio:null})
      navigate('setup')
    }, 800)
  }

  useEffect(() => {
    const onKey = e => { if(e.key === 'Enter') doRegister() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [f, loading])

  return (
    <div className="page active">
      <div className="center">
        <div className="card">
          <div className="brand">
            <div className="brand-icon">⚡</div>
            <div className="brand-name">Dev<span>Hub</span></div>
          </div>
          <h2>{t('reg.title')}</h2>
          <p className="sub">{t('reg.subtitle')}</p>
          <div className="two-col">
            <div className="field"><label className="lbl">{t('reg.name')}</label>
              <input type="text" placeholder={t('reg.namePh')} value={f.name} onChange={e=>set('name',e.target.value)} /></div>
            <div className="field"><label className="lbl">{t('reg.surname')}</label>
              <input type="text" placeholder={t('reg.surnamePh')} value={f.sur} onChange={e=>set('sur',e.target.value)} /></div>
          </div>
          <div className="field">
            <label className="lbl">{t('login.emailLbl')}</label>
            <input type="email" placeholder={t('login.emailPh')} value={f.email} onChange={e=>set('email',e.target.value)} />
          </div>
          <div className="field">
            <label className="lbl">{t('reg.phone')}</label>
            <div className="phone-wrap">
              <select className="phone-code" value={f.phoneCode} onChange={e=>set('phoneCode',e.target.value)}>
                {PHONE_CODES.map(c => <option key={c.v} value={c.v}>{c.l}</option>)}
              </select>
              <input type="tel" className="phone-num" placeholder="90 123 45 67" maxLength={20}
                     inputMode="tel" autoComplete="tel-national"
                     value={f.phone}
                     onChange={e => set('phone', e.target.value.replace(/[^\d\s+()-]/g, ''))}
                     onBlur={() => set('phone', formatPhone(f.phone, f.phoneCode))} />
            </div>
            <div className="phone-hint">{t('reg.phoneHint')}</div>
            <div className={`err ${phoneErr?'show':''}`}>{phoneErr}</div>
          </div>
          <div className="field">
            <label className="lbl">{t('login.passLbl')}</label>
            <input type="password" placeholder={t('reg.passPh')} value={f.pass} onChange={e=>set('pass',e.target.value)} />
            <div className={`err ${err?'show':''}`}>{err}</div>
          </div>
          <button className={`btn ${loading?'loading':''}`} disabled={loading} onClick={doRegister}>
            <span className="btn-t">{t('reg.submit')}</span>
            <span className="spin"><span className="ring" /></span>
          </button>
          <div className="link-row">{t('reg.have')} <a onClick={()=>navigate('login')}>{t('reg.enter')}</a></div>
        </div>
      </div>
    </div>
  )
}
