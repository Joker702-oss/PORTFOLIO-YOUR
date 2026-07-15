import { getUsers } from '../lib/storage.js'
import PortfolioView from './PortfolioView.jsx'
import { useApp } from '../AppContext.jsx'

export default function PortfolioOverlay({ email, onClose }){
  const { t } = useApp()
  const users = getUsers()
  const u = email ? users[email] : null
  const open = !!(u && u.portfolio)
  return (
    <div className={`port-overlay ${open?'open':''}`}>
      <div className="port-inner">
        <div className="port-close-bar">
          <span>{u ? `👁 ${u.name} ${u.sur||''} — ${t('port.viewing')}` : `👁 ${t('port.viewing')}`}</span>
          <button className="port-close-btn" onClick={onClose}>{t('port.close')}</button>
        </div>
        {open && (
          <PortfolioView
            portfolio={u.portfolio}
            name={u.name}
            heroPadTop
            footer={`${u.name} ${u.sur||''} · DevHub © 2026`}
          />
        )}
      </div>
    </div>
  )
}
