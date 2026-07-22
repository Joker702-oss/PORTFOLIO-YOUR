// ── STORAGE ── (localStorage bilan, fallback xotira)
const MEM = {}
export function lsGet(k){ try{ return localStorage.getItem(k) }catch(e){ return MEM[k] || null } }
export function lsSet(k,v){ try{ localStorage.setItem(k,v) }catch(e){ MEM[k]=v } }
export function lsDel(k){ try{ localStorage.removeItem(k) }catch(e){ delete MEM[k] } }

// Buzilgan JSON butun ilovani "oq ekran" qilib qo'ymasligi uchun —
// parse xato bersa kalitni tozalab, fallback qiymat qaytaramiz.
function lsJson(key, fallback){
  const raw = lsGet(key)
  if(raw == null) return fallback
  try{
    const parsed = JSON.parse(raw)
    return parsed == null ? fallback : parsed
  }catch(e){
    console.warn(`[storage] "${key}" buzilgan JSON — tozalandi`, e)
    lsDel(key)
    return fallback
  }
}

export const getUsers = () => lsJson('dh_users', {})
export const saveUsers = u => lsSet('dh_users', JSON.stringify(u))
export const getCurrent = () => lsJson('dh_current', null)
export const saveCurrent = u => lsSet('dh_current', JSON.stringify(u))
export const getSettings = () => lsJson('dh_settings', {})
export const saveSettings = s => lsSet('dh_settings', JSON.stringify(s))
