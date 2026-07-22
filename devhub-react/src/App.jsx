import { useEffect, useState, useCallback } from 'react'
import { AppContext } from './AppContext.jsx'
import { getUsers, getCurrent, saveCurrent, getSettings, saveSettings as persistSettings, lsDel } from './lib/storage.js'
import { applyAccent, applyFontSize, applyTheme, applyLanguage } from './lib/helpers.js'
import { t as translate } from './lib/i18n.js'
import { useGlobalEffects } from './lib/hooks.js'

import Background from './components/Background.jsx'
import LoginPage from './components/LoginPage.jsx'
import RegisterPage from './components/RegisterPage.jsx'
import SetupPage from './components/SetupPage.jsx'
import Dashboard from './components/Dashboard.jsx'
import AdminPage from './components/AdminPage.jsx'
import Toast from './components/Toast.jsx'
import ConfirmOverlay from './components/ConfirmOverlay.jsx'
import PortfolioOverlay from './components/PortfolioOverlay.jsx'
import AdminUserModal from './components/AdminUserModal.jsx'

// boshlang'ich sahifani aniqlash (eski script.js init bloki)
function resolveInitial(){
  const cu = getCurrent()
  if(!cu?.email) return { page:'login', user:null }
  if(cu.isAdmin) return { page:'admin', user:cu }
  const users = getUsers()
  if(!users[cu.email]){ lsDel('dh_current'); return { page:'login', user:null } }
  if(users[cu.email].blocked){ lsDel('dh_current'); return { page:'login', user:null } }
  if(users[cu.email].portfolio) return { page:'dash', user:{...users[cu.email], email:cu.email} }
  return { page:'setup', user:{...users[cu.email], email:cu.email} }
}

export default function App(){
  const [{page, user:initUser}] = useState(resolveInitial)
  const [page_, setPage] = useState(page)
  const [currentUser, setCurrentUser] = useState(initUser)
  const [settings, setSettingsState] = useState(getSettings)
  const [toast, setToast] = useState({msg:'', type:'success', show:false})
  const [confirm, setConfirm] = useState(null)
  const [portOverlay, setPortOverlay] = useState(null)   // email
  const [adminModal, setAdminModal] = useState(null)      // email
  const [justGenerated, setJustGenerated] = useState(false)

  const { showTop, progress } = useGlobalEffects()

  // sozlamalarni qo'llash (accent + font + theme + lang)
  useEffect(() => {
    if(settings.accent) applyAccent(settings.accent)
    if(settings.fontSize) applyFontSize(settings.fontSize)
    applyTheme(settings.theme || 'dark')
    applyLanguage(settings.lang || 'uz')
  }, [settings.accent, settings.fontSize, settings.theme, settings.lang])

  // 'system' tanlangan bo'lsa OS mavzu o'zgarishini kuzatib borish
  useEffect(() => {
    if(settings.theme !== 'system') return
    const mq = window.matchMedia?.('(prefers-color-scheme: light)')
    if(!mq) return
    const h = () => applyTheme('system')
    mq.addEventListener?.('change', h)
    return () => mq.removeEventListener?.('change', h)
  }, [settings.theme])

  const navigate = useCallback((p) => { setPage(p); try{ window.scrollTo(0,0) }catch(e){} }, [])

  const updateUser = useCallback((u) => { setCurrentUser(u); if(u) saveCurrent(u) }, [])

  const saveSettings = useCallback((s) => { setSettingsState(s); persistSettings(s) }, [])

  const showToast = useCallback((msg, type='success') => {
    setToast({msg, type, show:true})
    setTimeout(() => setToast(t => ({...t, show:false})), 2800)
  }, [])

  const showConfirm = useCallback((cfg) => setConfirm(cfg), [])
  const closeConfirm = useCallback(() => setConfirm(null), [])

  // Overlay ochiq bo'lsa orqadagi sahifa scroll bo'lmasin (ayniqsa telefonda)
  const overlayOpen = !!(confirm || portOverlay || adminModal)
  useEffect(() => {
    if(!overlayOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [overlayOpen])

  // ESC bilan overlaylarni yopish
  useEffect(() => {
    const onKey = e => {
      if(e.key === 'Escape'){ setAdminModal(null); setConfirm(null); setPortOverlay(null) }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const lang = settings.lang || 'uz'
  const t = (key) => translate(key, lang)

  const ctx = {
    page: page_, navigate,
    currentUser, setCurrentUser: updateUser,
    settings, saveSettings,
    showToast, showConfirm, closeConfirm,
    openPortfolio: setPortOverlay,
    openAdminModal: setAdminModal,
    justGenerated, setJustGenerated,
    lang, t,
  }

  
  return (
    <AppContext.Provider value={ctx}>
      <div id="scroll-progress" style={{width: progress+'%'}} />
      <button id="back-to-top" title="Yuqoriga" className={showTop?'visible':''}
              onClick={() => window.scrollTo({top:0, behavior:'smooth'})}>↑</button>
      <div id="cursor-glow" />
      <Background />

      {page_ === 'login' && <LoginPage />}
      {page_ === 'register' && <RegisterPage />}
      {page_ === 'setup' && <SetupPage />}
      {page_ === 'dash' && <Dashboard />}
      {page_ === 'admin' && <AdminPage />}

      <ConfirmOverlay confirm={confirm} />
      <AdminUserModal email={adminModal} onClose={() => setAdminModal(null)} />
      <PortfolioOverlay email={portOverlay} onClose={() => setPortOverlay(null)} />
      <Toast toast={toast} />
    </AppContext.Provider>
  )
}
