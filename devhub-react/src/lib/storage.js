// ── STORAGE ── (localStorage bilan, fallback xotira)
const MEM = {}
export function lsGet(k){ try{ return localStorage.getItem(k) }catch(e){ return MEM[k] || null } }
export function lsSet(k,v){ try{ localStorage.setItem(k,v) }catch(e){ MEM[k]=v } }
export function lsDel(k){ try{ localStorage.removeItem(k) }catch(e){ delete MEM[k] } }

export const getUsers = () => JSON.parse(lsGet('dh_users') || '{}')
export const saveUsers = u => lsSet('dh_users', JSON.stringify(u))
export const getCurrent = () => JSON.parse(lsGet('dh_current') || 'null')
export const saveCurrent = u => lsSet('dh_current', JSON.stringify(u))
export const getSettings = () => JSON.parse(lsGet('dh_settings') || '{}')
export const saveSettings = s => lsSet('dh_settings', JSON.stringify(s))
