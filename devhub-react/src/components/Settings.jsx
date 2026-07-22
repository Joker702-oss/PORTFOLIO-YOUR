import { useState } from 'react'
import { useApp } from '../AppContext.jsx'
import { getUsers, saveUsers, lsDel } from '../lib/storage.js'
import { applyAccent, applyFontSize, applyTheme, applyLanguage, pwStrength, formatFullPhone, validatePhone } from '../lib/helpers.js'
import { LANGUAGES } from '../lib/i18n.js'

const ACCENTS = [
  {color:'#6ee7b7',label:'Yashil'},{color:'#3b82f6',label:"Ko'k"},{color:'#a78bfa',label:'Binafsha'},
  {color:'#f87171',label:'Qizil'},{color:'#fbbf24',label:'Sariq'},{color:'#34d399',label:'Zangori'},
]
const FEATURES = ['Portfolio yaratish va tahrirlash',"Hamjamiyat bilan ko'rish",'Foydalanuvchi sozlamalari','Admin boshqaruv paneli','Rang sxemasini tanlash','Bildirishnomalar boshqaruvi']

function Toggle({ checked, onChange }){
  return <label className="toggle-wrap"><input type="checkbox" checked={checked} onChange={e=>onChange(e.target.checked)} /><span className="toggle-slider" /></label>
}

export default function Settings(){
  const { currentUser, setCurrentUser, settings, saveSettings, showToast, showConfirm, navigate, t } = useApp()
  const [panel, setPanel] = useState('profil')
  const s = settings

  const users = getUsers()
  const ud = users[currentUser?.email] || {}
  const p = ud.portfolio
  const projCount = (p?.projects||[]).length
  const skillCount = (p?.skills||[]).length
  const joinedAt = ud.joinedAt ? new Date(ud.joinedAt).toLocaleDateString('uz-UZ') : '—'

  // profil form
  const [name, setName] = useState(currentUser?.name||'')
  const [sur, setSur] = useState(currentUser?.sur||'')
  const [phone, setPhone] = useState(ud.phone||'')
  const [profilSaved, setProfilSaved] = useState(false)
  const [apprSaved, setApprSaved] = useState(false)
  const initials = ((name||'?')[0] + (sur||'?')[0]).toUpperCase()

  // parol
  const [pwCur, setPwCur] = useState('')
  const [pwNew, setPwNew] = useState('')
  const [pwConf, setPwConf] = useState('')
  const strength = pwStrength(pwNew)

  const setS = (key,val) => saveSettings({...s, [key]:val})

  const curAccent = s.accent||'#6ee7b7'
  const curFont = s.fontSize||'medium'
  const curLang = s.lang||'uz'
  const curTheme = s.theme||'dark'

  const pickAccent = (color) => { setS('accent',color); applyAccent(color); showToast(t('toast.colorChanged')) }
  const pickTheme = (theme) => {
    setS('theme', theme)
    applyTheme(theme)
    const labels = { dark: '🌙 ' + t('set.appear.dark'), light: '☀️ ' + t('set.appear.light'), system: '💻 ' + t('set.appear.system') }
    showToast(labels[theme] || t('common.saved'))
  }
  const pickLang = (code) => {
    setS('lang', code)
    applyLanguage(code)
    const l = LANGUAGES.find(x => x.code === code)
    showToast(`${l?.flag || '🌐'} ${l?.label || code}`)
  }
  const pickFont = (size) => { setS('fontSize',size); applyFontSize(size); showToast(t('toast.fontChanged')) }
  const toggleOnline = (val) => setS('privOnline', val)

  const saveProfil = () => {
    if(!name.trim()){ showToast(t('toast.nameEmpty'),'error'); return }
    if(!validatePhone(phone)){ showToast(t('reg.errPhone'),'error'); return }
    const cleanPhone = formatFullPhone(phone)
    setPhone(cleanPhone)
    const us = getUsers()
    if(us[currentUser.email]){
      us[currentUser.email].name = name.trim()
      us[currentUser.email].sur = sur.trim()
      us[currentUser.email].phone = cleanPhone
      saveUsers(us)
    }
    const updated = {...currentUser, name:name.trim(), sur:sur.trim(), phone:cleanPhone}
    if(updated.portfolio){
      updated.portfolio = {...updated.portfolio, _userName:name.trim()}
      if(us[currentUser.email]){ us[currentUser.email].portfolio = updated.portfolio; saveUsers(us) }
    }
    setCurrentUser(updated)
    setProfilSaved(true); setTimeout(()=>setProfilSaved(false), 2000)
    showToast(`${name.trim()} — ${t('toast.profileSaved')}`)
  }

  const saveAppearance = () => {
    saveSettings(s)
    setApprSaved(true); setTimeout(()=>setApprSaved(false), 2000)
    showToast(t('toast.apprSaved'))
  }
  const quickSave = () => { saveSettings(s); showToast(t('toast.settingsSaved')) }

  const changePassword = () => {
    if(!pwCur||!pwNew||!pwConf){ showToast(t('pw.errFillAll'),'error'); return }
    const us = getUsers()
    if(us[currentUser.email]?.pass !== pwCur){ showToast(t('pw.errWrongCur'),'error'); return }
    if(pwNew.length<6){ showToast(t('pw.errShort'),'error'); return }
    if(pwNew!==pwConf){ showToast(t('pw.errMatch'),'error'); return }
    us[currentUser.email].pass = pwNew; saveUsers(us)
    setCurrentUser({...currentUser, pass:pwNew})
    setPwCur(''); setPwNew(''); setPwConf('')
    showToast(t('pw.success'))
  }

  const exportData = () => {
    const us = getUsers(); const u = us[currentUser.email]
    if(!u){ showToast(t('toast.exportEmpty'),'error'); return }
    const data = {user:{name:u.name,sur:u.sur,email:currentUser.email,phone:u.phone||'',joinedAt:u.joinedAt}, portfolio:u.portfolio, settings:s, exportedAt:new Date().toISOString()}
    const blob = new Blob([JSON.stringify(data,null,2)], {type:'application/json'})
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href=url; a.download=`devhub-${currentUser.email}-export.json`; a.click()
    URL.revokeObjectURL(url); showToast(t('toast.exported'))
  }

  const clearPortfolio = () => showConfirm({icon:'🗑️',title:t('confirm.clearPortTitle'),msg:t('confirm.clearPortMsg'),okLabel:t('set.danger.clearBtn').replace(/^🗑️\s*/,''),okClass:'red',cb:()=>{
    const us = getUsers(); if(us[currentUser.email]){ us[currentUser.email].portfolio=null; saveUsers(us) }
    setCurrentUser({...currentUser, portfolio:null})
    showToast(t('toast.portCleared'),'warning'); navigate('setup')
  }})

  const deleteAccount = () => showConfirm({icon:'❌',title:t('confirm.delAcctTitle'),msg:`${currentUser.name} — ${t('confirm.delAcctMsg')}`,okLabel:t('common.delete'),okClass:'red',cb:()=>{
    const us = getUsers(); delete us[currentUser.email]; saveUsers(us)
    lsDel('dh_current'); lsDel('dh_settings')
    saveSettings({}); setCurrentUser(null)
    showToast(t('toast.accountDeleted'),'error'); navigate('login')
  }})

  const SItem = ({id, icon, label}) => (
    <button className={`ss-item ${panel===id?'active':''}`} onClick={()=>setPanel(id)}><span className="ss-icon">{icon}</span> {label}</button>
  )

  return (
    <div className="settings-body">
      <div className="settings-header">
        <h2>{t('set.title')}</h2>
        <p>{t('set.subtitle')}</p>
      </div>
      <div className="settings-layout">
        <div className="settings-sidebar">
          <SItem id="profil" icon="👤" label={t('set.tab.profile')} />
          <SItem id="appearance" icon="🎨" label={t('set.tab.appearance')} />
          <SItem id="notifications" icon="🔔" label={t('set.tab.notif')} />
          <SItem id="privacy" icon="🛡️" label={t('set.tab.privacy')} />
          <SItem id="account" icon="🔐" label={t('set.tab.account')} />
          <div className="ss-divider" />
          <SItem id="about" icon="ℹ️" label={t('set.tab.about')} />
        </div>
        <div style={{flex:1, minWidth:0}}>

          {/* PROFIL */}
          <div className={`s-panel ${panel==='profil'?'active':''}`}>
            <div className="stats-grid-s">
              <div className="stat-card-s"><div className="num">{projCount}</div><div className="lbl">Loyiha</div></div>
              <div className="stat-card-s"><div className="num">{skillCount}</div><div className="lbl">Ko'nikma</div></div>
              <div className="stat-card-s"><div className="num" style={{fontSize:16}}>{joinedAt}</div><div className="lbl">A'zo bo'lgan</div></div>
            </div>
            <div className="s-section">
              <div className="s-section-title">{t('set.profile.title')}</div>
              <div className="s-row" style={{paddingTop:0}}>
                <div className="s-row-info"><div className="s-row-label">{t('set.profile.avatar')}</div><div className="s-row-desc">{t('set.profile.avatarDesc')}</div></div>
                <div className="avatar-circle">{initials}</div>
              </div>
              <div className="s-row">
                <div className="s-row-info"><div className="s-row-label">{t('reg.name')}</div></div>
                <input className="s-input" value={name} onChange={e=>setName(e.target.value)} placeholder={t('reg.namePh')} style={{width:160}} />
              </div>
              <div className="s-row">
                <div className="s-row-info"><div className="s-row-label">{t('reg.surname')}</div></div>
                <input className="s-input" value={sur} onChange={e=>setSur(e.target.value)} placeholder={t('reg.surnamePh')} style={{width:160}} />
              </div>
              <div className="s-row">
                <div className="s-row-info"><div className="s-row-label">{t('set.profile.email')}</div><div className="s-row-desc">{t('set.profile.emailDesc')}</div></div>
                <input className="s-input" value={currentUser?.email||''} disabled style={{width:190, opacity:0.5, cursor:'not-allowed'}} />
              </div>
              <div className="s-row">
                <div className="s-row-info"><div className="s-row-label">{t('reg.phone')}</div><div className="s-row-desc">{t('set.profile.phoneDesc')}</div></div>
                <input className="s-input" type="tel" inputMode="tel" maxLength={24}
                       value={phone}
                       onChange={e=>setPhone(e.target.value.replace(/[^\d\s+()-]/g, ''))}
                       onBlur={()=>setPhone(formatFullPhone(phone))}
                       placeholder="+998 90 123 45 67" style={{width:190}} />
              </div>
            </div>
            <div className="s-section">
              <div className="s-section-title">{t('set.storage.title')}</div>
              <div className="s-row" style={{paddingTop:0, border:'none'}}>
                <div className="s-row-info"><div className="s-row-label">{t('set.storage.used')}</div><div className="s-row-desc">{t('set.storage.desc')}</div></div>
                <span style={{fontSize:13, color:'var(--accent)'}}>62%</span>
              </div>
              <div className="storage-bar"><div className="storage-fill" /></div>
              <div style={{display:'flex', justifyContent:'space-between', fontSize:11, color:'var(--muted)', marginTop:6}}><span>6.2 MB / 10 MB</span></div>
            </div>
            <button className={`s-save-btn ${profilSaved?'saved-state':''}`} onClick={saveProfil}>{profilSaved?t('common.saved'):t('set.profile.save')}</button>
          </div>

          {/* KO'RINISH */}
          <div className={`s-panel ${panel==='appearance'?'active':''}`}>
            <div className="s-section">
              <div className="s-section-title">{t('set.appear.theme')}</div>
              <div className="s-row" style={{paddingTop:0}}>
                <div className="s-row-info"><div className="s-row-label">{t('set.appear.mode')}</div><div className="s-row-desc">{t('set.appear.current')}: {curTheme==='light'?t('set.appear.light'):curTheme==='system'?t('set.appear.system'):t('set.appear.dark')}</div></div>
                <div className="theme-picker">
                  <div className={`theme-opt ${curTheme==='dark'?'sel':''}`} title={t('set.appear.dark')} onClick={()=>pickTheme('dark')}>🌙</div>
                  <div className={`theme-opt ${curTheme==='light'?'sel':''}`} title={t('set.appear.light')} onClick={()=>pickTheme('light')}>☀️</div>
                  <div className={`theme-opt ${curTheme==='system'?'sel':''}`} title={t('set.appear.system')} onClick={()=>pickTheme('system')}>💻</div>
                </div>
              </div>
            </div>
            <div className="s-section">
              <div className="s-section-title">{t('set.appear.color')}</div>
              <div className="s-row" style={{paddingTop:0}}>
                <div className="s-row-info"><div className="s-row-label">{t('set.appear.accent')}</div><div className="s-row-desc">{t('set.appear.accentDesc')}</div></div>
                <div className="color-picker">
                  {ACCENTS.map(a => <div key={a.color} className={`color-dot ${curAccent===a.color?'sel':''}`} style={{background:a.color}} title={a.label} onClick={()=>pickAccent(a.color)} />)}
                </div>
              </div>
            </div>
            <div className="s-section">
              <div className="s-section-title">{t('set.appear.text')}</div>
              <div className="s-row" style={{paddingTop:0}}>
                <div className="s-row-info"><div className="s-row-label">{t('set.appear.fontSize')}</div></div>
                <div className="font-preview">
                  <button className={`font-opt ${curFont==='small'?'sel':''}`} onClick={()=>pickFont('small')}>{t('set.appear.small')}</button>
                  <button className={`font-opt ${curFont==='medium'?'sel':''}`} onClick={()=>pickFont('medium')}>{t('set.appear.medium')}</button>
                  <button className={`font-opt ${curFont==='large'?'sel':''}`} onClick={()=>pickFont('large')}>{t('set.appear.large')}</button>
                </div>
              </div>
              <div className="s-row">
                <div className="s-row-info"><div className="s-row-label">{t('set.appear.anim')}</div><div className="s-row-desc">{t('set.appear.animDesc')}</div></div>
                <Toggle checked={s.animations!==false} onChange={v=>setS('animations',v)} />
              </div>
              <div className="s-row">
                <div className="s-row-info"><div className="s-row-label">{t('set.appear.compact')}</div><div className="s-row-desc">{t('set.appear.compactDesc')}</div></div>
                <Toggle checked={!!s.compact} onChange={v=>setS('compact',v)} />
              </div>
            </div>
            <button className={`s-save-btn ${apprSaved?'saved-state':''}`} onClick={saveAppearance}>{apprSaved?t('common.saved'):t('set.appear.save')}</button>
          </div>

          {/* BILDIRISHNOMALAR */}
          <div className={`s-panel ${panel==='notifications'?'active':''}`}>
            <div className="s-section">
              <div className="s-section-title">{t('set.notif.system')}</div>
              <div className="s-row" style={{paddingTop:0}}>
                <div className="s-row-info"><div className="s-row-label">{t('notif.portView')}</div><div className="s-row-desc">{t('notif.portViewDesc')}</div></div>
                <Toggle checked={s.notifPortfolio!==false} onChange={v=>setS('notifPortfolio',v)} />
              </div>
              <div className="s-row">
                <div className="s-row-info"><div className="s-row-label">{t('notif.newMembers')}</div><div className="s-row-desc">{t('notif.newMembersDesc')}</div></div>
                <Toggle checked={s.notifNew!==false} onChange={v=>setS('notifNew',v)} />
              </div>
              <div className="s-row">
                <div className="s-row-info"><div className="s-row-label">{t('notif.system')}</div><div className="s-row-desc">{t('notif.systemDesc')}</div></div>
                <Toggle checked={s.notifSystem!==false} onChange={v=>setS('notifSystem',v)} />
              </div>
            </div>
            <div className="s-section">
              <div className="s-section-title">{t('set.notif.email')}</div>
              <div className="s-row" style={{paddingTop:0}}>
                <div className="s-row-info"><div className="s-row-label">{t('notif.weekly')}</div><div className="s-row-desc">{t('notif.weeklyDesc')}</div></div>
                <Toggle checked={!!s.notifWeekly} onChange={v=>setS('notifWeekly',v)} />
              </div>
              <div className="s-row">
                <div className="s-row-info"><div className="s-row-label">{t('notif.marketing')}</div><div className="s-row-desc">{t('notif.marketingDesc')}</div></div>
                <Toggle checked={!!s.notifMarketing} onChange={v=>setS('notifMarketing',v)} />
              </div>
            </div>
            <button className="s-save-btn" onClick={quickSave}>💾 {t('common.save')}</button>
          </div>

          {/* MAXFIYLIK */}
          <div className={`s-panel ${panel==='privacy'?'active':''}`}>
            <div className="s-section">
              <div className="s-section-title">{t('set.privacy.vis')}</div>
              <div className="s-row" style={{paddingTop:0}}>
                <div className="s-row-info"><div className="s-row-label">{t('priv.public')}</div><div className="s-row-desc">{t('priv.publicDesc')}</div></div>
                <Toggle checked={s.privPublic!==false} onChange={v=>setS('privPublic',v)} />
              </div>
              <div className="s-row">
                <div className="s-row-info"><div className="s-row-label">{t('priv.search')}</div><div className="s-row-desc">{t('priv.searchDesc')}</div></div>
                <Toggle checked={s.privSearch!==false} onChange={v=>setS('privSearch',v)} />
              </div>
              <div className="s-row">
                <div className="s-row-info"><div className="s-row-label">{t('priv.email')}</div><div className="s-row-desc">{t('priv.emailDesc')}</div></div>
                <Toggle checked={s.showEmail===true} onChange={v=>setS('showEmail',v)} />
              </div>
            </div>
            <div className="s-section">
              <div className="s-section-title">{t('set.privacy.act')}</div>
              <div className="s-row" style={{paddingTop:0}}>
                <div className="s-row-info"><div className="s-row-label">{t('priv.online')}</div><div className="s-row-desc">{t('priv.onlineDesc')}</div></div>
                <Toggle checked={s.privOnline!==false} onChange={toggleOnline} />
              </div>
              <div className="s-row">
                <div className="s-row-info"><div className="s-row-label">{t('priv.lastLogin')}</div><div className="s-row-desc">{t('priv.lastLoginDesc')}</div></div>
                <Toggle checked={!!s.showLastLogin} onChange={v=>setS('showLastLogin',v)} />
              </div>
            </div>
            <button className="s-save-btn" onClick={quickSave}>💾 {t('common.save')}</button>
          </div>

          {/* HISOB */}
          <div className={`s-panel ${panel==='account'?'active':''}`}>
            <div className="s-section">
              <div className="s-section-title">{t('set.acct.pw')}</div>
              <div className="s-row" style={{paddingTop:0}}>
                <div className="s-row-info"><div className="s-row-label">{t('set.acct.pwCur')}</div></div>
                <input className="s-input" type="password" value={pwCur} onChange={e=>setPwCur(e.target.value)} placeholder="••••••••" style={{width:170}} />
              </div>
              <div className="s-row">
                <div className="s-row-info"><div className="s-row-label">{t('set.acct.pwNew')}</div></div>
                <div>
                  <input className="s-input" type="password" value={pwNew} onChange={e=>setPwNew(e.target.value)} placeholder="••••••••" style={{width:170}} />
                  <div className="pw-strength"><div className="pw-fill" style={{width:strength.w, background:strength.c}} /></div>
                  <div className="pw-label" style={{color:strength.c||'var(--muted)'}}>{strength.t}</div>
                </div>
              </div>
              <div className="s-row">
                <div className="s-row-info"><div className="s-row-label">{t('set.acct.pwConf')}</div></div>
                <input className="s-input" type="password" value={pwConf} onChange={e=>setPwConf(e.target.value)} placeholder="••••••••" style={{width:170}} />
              </div>
            </div>
            <button className="s-save-btn" style={{marginBottom:16}} onClick={changePassword}>{t('set.acct.pwSave')}</button>
            <div className="s-section">
              <div className="s-section-title">{t('set.lang.title')}</div>
              <div className="s-row" style={{paddingTop:0, alignItems:'flex-start', flexDirection:'column', gap:12}}>
                <div className="s-row-info" style={{width:'100%'}}><div className="s-row-label">{t('set.lang.ui')}</div></div>
                <div className="lang-picker">
                  {LANGUAGES.map(l => (
                    <button key={l.code}
                            className={`lang-opt ${curLang===l.code?'sel':''}`}
                            onClick={()=>pickLang(l.code)}>
                      <span className="lang-flag">{l.flag}</span>
                      <span className="lang-label">{l.label}</span>
                      {curLang===l.code && <span className="lang-check">✓</span>}
                    </button>
                  ))}
                </div>
              </div>
              <div className="s-row">
                <div className="s-row-info"><div className="s-row-label">{t('set.lang.tz')}</div></div>
                <select className="s-select" value={s.tz||'uz'} onChange={e=>setS('tz',e.target.value)}>
                  <option value="uz">UTC+5 (Toshkent)</option>
                  <option value="ru">UTC+3 (Moskva)</option>
                  <option value="gb">UTC+0 (London)</option>
                  <option value="us">UTC-5 (New York)</option>
                </select>
              </div>
            </div>
            <div className="danger-section">
              <div className="danger-title">{t('set.danger.title')}</div>
              <div className="danger-item">
                <div className="danger-item-info">
                  <div className="s-row-label">{t('set.danger.export')}</div>
                  <div className="s-row-desc" style={{color:'var(--muted)'}}>{t('set.danger.exportDesc')}</div>
                </div>
                <button className="d-btn" onClick={exportData}>{t('set.danger.exportBtn')}</button>
              </div>
              <div className="danger-item">
                <div className="danger-item-info">
                  <div className="s-row-label">{t('set.danger.clear')}</div>
                  <div className="s-row-desc" style={{color:'var(--muted)'}}>{t('set.danger.clearDesc')}</div>
                </div>
                <button className="d-btn" onClick={clearPortfolio}>{t('set.danger.clearBtn')}</button>
              </div>
              <div className="danger-item">
                <div className="danger-item-info">
                  <div className="s-row-label">{t('set.danger.del')}</div>
                  <div className="s-row-desc" style={{color:'var(--muted)'}}>{t('set.danger.delDesc')}</div>
                </div>
                <button className="d-btn" onClick={deleteAccount}>{t('set.danger.delBtn')}</button>
              </div>
            </div>
          </div>

          {/* HAQIDA */}
          <div className={`s-panel ${panel==='about'?'active':''}`}>
            <div className="s-section">
              <div className="s-section-title">ℹ️ DevHub haqida</div>
              <div style={{textAlign:'center', padding:'24px 0'}}>
                <div style={{fontSize:48, marginBottom:12}}>⚡</div>
                <div style={{fontFamily:"'Playfair Display',serif", fontSize:24, color:'var(--text)', marginBottom:4}}>Dev<span style={{color:'var(--accent)'}}>Hub</span></div>
                <div style={{fontSize:12, color:'var(--muted)', marginBottom:24}}>Versiya 2.0.0 · © 2026</div>
              </div>
              <div className="s-row" style={{paddingTop:0}}>
                <span className="s-row-label" style={{color:'var(--muted)'}}>{t('set.about.version')}</span>
                <span className="version-pill">v2.0.0</span>
              </div>
              <div className="s-row"><span className="s-row-label" style={{color:'var(--muted)'}}>{t('set.about.author')}</span><span style={{fontSize:13, color:'var(--text)'}}>DevHub Team</span></div>
              <div className="s-row"><span className="s-row-label" style={{color:'var(--muted)'}}>{t('set.about.tech')}</span><span style={{fontSize:13, color:'var(--text)'}}>React + Vite</span></div>
              <div className="s-row"><span className="s-row-label" style={{color:'var(--muted)'}}>{t('set.about.data')}</span><span style={{fontSize:13, color:'var(--text)'}}>LocalStorage</span></div>
            </div>
            <div className="s-section">
              <div className="s-section-title">✨ Imkoniyatlar</div>
              {FEATURES.map((feat,i)=>(
                <div className="s-row" key={i} style={{padding:'8px 0', borderColor:'rgba(255,255,255,0.04)'}}>
                  <span style={{fontSize:13, color:'var(--muted)'}}>✅</span>
                  <span style={{fontSize:13, color:'var(--text)', flex:1, marginLeft:10}}>{feat}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
