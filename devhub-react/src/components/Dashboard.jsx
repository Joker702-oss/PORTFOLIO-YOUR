import { useState, useEffect } from 'react'
import { useApp } from '../AppContext.jsx'
import { lsDel } from '../lib/storage.js'
import PortfolioView from './PortfolioView.jsx'
import Community from './Community.jsx'
import Settings from './Settings.jsx'

function GenerateLoader({ onDone }){
  const { t } = useApp()
  const [step, setStep] = useState(0)
  const steps = [
    t('dash.loader.1'),
    t('dash.loader.2'),
    t('dash.loader.3'),
    t('dash.loader.4'),
  ]
  useEffect(() => {
    let s = 0
    const iv = setInterval(() => {
      s++
      if(s > steps.length){ clearInterval(iv); onDone() }
      else setStep(s)
    }, 500)
    return () => clearInterval(iv)
  }, []) // eslint-disable-line
  return (
    <div className="loading-screen">
      <div className="loader-ring" />
      <div className="loader-steps">
        {steps.map((t,i)=>(
          <div key={i} className={`loader-step ${i<step?'visible':''} ${i<step-1?'done':''}`}>{t}</div>
        ))}
      </div>
    </div>
  )
}

function MyPortfolio(){
  const { currentUser, justGenerated, setJustGenerated, t } = useApp()
  const [loading, setLoading] = useState(justGenerated)
  const p = currentUser?.portfolio
  if(!p) return null
  const name = p._userName || currentUser?.name || 'Developer'
  if(loading) return <div id="dash-content"><GenerateLoader onDone={()=>{ setLoading(false); setJustGenerated(false) }} /></div>
  return (
    <div id="dash-content">
      <PortfolioView portfolio={p} name={name} animate footer={`${name} ${t('dash.footer')}`} />
    </div>
  )
}

export default function Dashboard(){
  const { navigate, setCurrentUser, settings, t } = useApp()
  const [tab, setTab] = useState('my')
  const online = settings.privOnline !== false

  const logout = () => { lsDel('dh_current'); setCurrentUser(null); navigate('login') }

  return (
    <div className="page active">
      <nav className="nav">
        <div className="nav-logo">Dev<span>Hub</span></div>
        <div className="nav-links">
          <button className={`nav-link ${tab==='my'?'active':''}`} onClick={()=>setTab('my')}>{t('nav.myPortfolio')}</button>
          <button className={`nav-link ${tab==='community'?'active':''}`} onClick={()=>setTab('community')}>{t('nav.community')}</button>
          <button className={`nav-link ${tab==='settings'?'active':''}`} onClick={()=>setTab('settings')}>{t('nav.settings')}</button>
        </div>
        <div className="nav-right">
          <span className="nav-badge">{online?t('nav.online'):t('nav.offline')}</span>
          <button className="btn-sm btn-edit" onClick={()=>navigate('setup')}>{t('nav.edit')}</button>
          <button className="btn-sm btn-logout" onClick={logout}>{t('nav.logout')}</button>
        </div>
      </nav>
      {tab==='my' && <MyPortfolio />}
      {tab==='community' && <Community />}
      {tab==='settings' && <Settings />}
    </div>
  )
}
