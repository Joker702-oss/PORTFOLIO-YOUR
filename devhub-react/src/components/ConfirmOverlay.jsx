import { useApp } from '../AppContext.jsx'

export default function ConfirmOverlay({ confirm }){
  const { closeConfirm, t } = useApp()
  const exec = () => { const cb = confirm?.cb; closeConfirm(); if(cb) cb() }
  return (
    <div className={`overlay-wrap ${confirm?'open':''}`} id="confirm-overlay">
      <div className="confirm-box">
        <div className="confirm-icon">{confirm?.icon}</div>
        <div className="confirm-title">{confirm?.title}</div>
        <div className="confirm-msg">{confirm?.msg}</div>
        <div className="confirm-actions">
          <button className="confirm-cancel" onClick={closeConfirm}>{t('common.cancel')}</button>
          <button className={`confirm-ok ${confirm?.okClass||''}`} onClick={exec}>{confirm?.okLabel||t('common.confirm')}</button>
        </div>
      </div>
    </div>
  )
}
