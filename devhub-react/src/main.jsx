import React from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'
import './theme-modern.css'
import './theme-premium.css'
import './theme-luxury.css'
import './theme-luxury-light.css'
import './theme-fontsize.css'
import './theme-mobile.css'
import App from './App.jsx'
import { applyTheme, applyAccent, applyFontSize, applyLanguage } from './lib/helpers.js'
import { getSettings } from './lib/storage.js'

// Birinchi paint dan oldin — flash oldini olish
try {
  const s = getSettings()
  applyTheme(s.theme || 'dark')
  applyLanguage(s.lang || 'uz')
  applyFontSize(s.fontSize || 'medium')
  if (s.accent) applyAccent(s.accent)
} catch (e) {
  applyTheme('dark'); applyLanguage('uz'); applyFontSize('medium')
}

createRoot(document.getElementById('root')).render(<App />)
