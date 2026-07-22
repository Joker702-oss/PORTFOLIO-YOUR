import { SKILL_ICONS, SKILL_DESCS, HOBBY_ICONS, HOBBY_DESCS, PHONE_CODES } from './constants.js'

// ── PHONE ──
// Xalqaro raqamlarni ham qabul qiladi (E.164 bo'yicha maksimal 15 raqam).

// Raqamlarni guruhlash: 9 tagacha — O'zbek uslubi (2-3-2-2),
// undan uzunlari 3 talik guruhlarga bo'linadi.
function groupDigits(digits){
  const parts = []
  if(digits.length <= 9){
    if(digits.length > 0) parts.push(digits.slice(0, 2))
    if(digits.length > 2) parts.push(digits.slice(2, 5))
    if(digits.length > 5) parts.push(digits.slice(5, 7))
    if(digits.length > 7) parts.push(digits.slice(7, 9))
  } else {
    for(let i = 0; i < digits.length; i += 3) parts.push(digits.slice(i, i + 3))
    // Oxirida yolg'iz raqam qolmasin: "... 567 8" → "... 5678"
    if(parts.length > 1 && parts[parts.length-1].length === 1) parts[parts.length-2] += parts.pop()
  }
  return parts.join(' ')
}

// Foydalanuvchi mamlakat kodini maydonga ham yozib yuborsa yoki milliy "0"
// bilan boshlasa — uni olib tashlaymiz, aks holda kod ikki marta chiqadi.
function stripCountryPrefix(digits, dialCode){
  const cc = String(dialCode || '').replace(/\D/g, '')
  // Faqat qolgan qism haqiqiy raqam uzunligida (>=7) bo'lsa kesamiz.
  // Aks holda "99" prefiksli mahalliy raqam ("998123456") noto'g'ri kesilardi.
  if(cc && digits.startsWith(cc) && digits.length - cc.length >= 7) digits = digits.slice(cc.length)
  if(digits.length > 7 && digits.startsWith('0')) digits = digits.slice(1)
  return digits
}

// Kodsiz qism uchun: formatPhone('+998 90 123 45 67', '+998') → '90 123 45 67'
export function formatPhone(value, dialCode){
  const digits = stripCountryPrefix(String(value || '').replace(/\D/g,''), dialCode).slice(0, 15)
  return digits ? groupDigits(digits) : ''
}

// To'liq raqam uchun (kod ichida bo'lsa): '+998901234567' → '+998 90 123 45 67'
export function formatFullPhone(value){
  const raw = String(value || '').trim()
  const digits = raw.replace(/\D/g, '')
  if(!digits) return ''
  if(raw.startsWith('+')){
    const cc = PHONE_CODES.map(c => c.v.slice(1))
      .sort((a, b) => b.length - a.length)          // eng uzun mos kod ustun
      .find(c => digits.startsWith(c) && digits.length - c.length >= 7)
    if(cc){
      // stripCountryPrefix — avvalgi xatolik tufayli ikki marta yozilib qolgan
      // kodni ham tozalaydi ("+998 998 901 234 567" → "+998 90 123 45 67")
      const rest = stripCountryPrefix(digits.slice(cc.length), cc).slice(0, 15)
      return `+${cc} ${groupDigits(rest)}`
    }
  }
  return groupDigits(digits.slice(0, 15))
}

export function validatePhone(phone){
  if(!phone) return true
  const n = String(phone).replace(/\D/g,'').length
  return n >= 7 && n <= 15
}

// ── APPEARANCE ──
export function hexToRgb(hex){
  const r = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return r ? {r:parseInt(r[1],16),g:parseInt(r[2],16),b:parseInt(r[3],16)} : null
}
export function applyAccent(color){
  document.documentElement.style.setProperty('--accent', color)
  const rgb = hexToRgb(color)
  if(rgb) document.documentElement.style.setProperty('--accent-rgb', `${rgb.r},${rgb.g},${rgb.b}`)
}
export function applyFontSize(size){
  const s = ['small','medium','large'].includes(size) ? size : 'medium'
  document.documentElement.setAttribute('data-fs', s)
  const map = {small:'13px', medium:'15px', large:'17px'}
  document.body.style.fontSize = map[s]
}
export function applyTheme(theme){
  const resolved = theme === 'system'
    ? (window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark')
    : (theme || 'dark')
  document.documentElement.setAttribute('data-theme', resolved)
}
export function applyLanguage(lang){
  const RTL = new Set(['ar'])
  document.documentElement.setAttribute('lang', lang || 'uz')
  document.documentElement.setAttribute('dir', RTL.has(lang) ? 'rtl' : 'ltr')
}

// ── GENERATE PORTFOLIO ──
// form: {about,exp,goal,location,status,github,linkedin,telegram,website,
//        skills:[],otherSkills:'',projCount:'8',projDesc:'',hobbies:[],hobbyDetail}
export function generatePortfolioData(form, userName){
  const allSkills = [
    ...form.skills,
    ...form.otherSkills.split(',').map(s=>s.trim()).filter(Boolean),
  ]
  const projCount = parseInt(form.projCount)
  const exp = form.exp.trim() || 'Yangi boshlayotgan'
  const goal = form.goal.trim()
  const statusLabels = {open:'✅ Ish qidiryapman', working:'💼 Ishlayman', student:'🎓 Talaba', freelance:'🚀 Frilanser'}
  const name = userName || 'Developer'
  const expYears = exp.match(/\d+/)?.[0] || '1'
  const description = `${form.about.trim()}${allSkills.length>0?' '+allSkills.slice(0,3).join(', ')+' texnologiyalarida ishlayman.':''}${goal?' Maqsadim: '+goal+'.':''}`
  const stats = [
    {num: projCount+'+', label:"Yaratilgan loyiha"},
    {num: expYears+'+', label:"Yil tajriba"},
    {num: allSkills.length>0?allSkills.length+'+':'∞', label:"Ko'nikma"},
  ]
  const lvls = [30,40,45,55,60,65,70,75,80,85]
  const builtSkills = allSkills.slice(0,6).map((sk,i)=>({
    icon: SKILL_ICONS[sk] || '💡',
    name: sk,
    desc: SKILL_DESCS[sk] || `${sk} texnologiyasida ishlaman`,
    level: lvls[Math.min(i+(projCount>10?3:projCount>5?2:1),9)] || 50,
  }))
  if(!builtSkills.length) builtSkills.push({icon:'💡',name:'Dasturlash',desc:"Yangi texnologiyalar o'rganaman",level:40})

  const projNames = form.projDesc.trim() ? form.projDesc.split(/[,\n]/).map(s=>s.trim()).filter(Boolean) : []
  const defProj = [
    {name:"Login sahifasi",desc:"Animatsiyali login sahifasi",tags:["HTML","CSS","JS"]},
    {name:"Portfolio sayt",desc:"Shaxsiy portfolio veb sahifasi",tags:["HTML","CSS"]},
    {name:"Python skriptlar",desc:"Avtomatlashtiradigan dasturlar",tags:["Python"]},
    {name:"Mini o'yin",desc:"Brauzerda ishlaydigan oddiy o'yin",tags:["JS","HTML"]},
  ]
  const builtProjects = []
  for(let i=0;i<Math.min(4,Math.max(3,projNames.length||4));i++){
    const pN = projNames[i]
    if(pN) builtProjects.push({num:String(i+1).padStart(2,'0'),name:pN,desc:`${pN} — ${exp} davomida yaratilgan`,tags:allSkills.slice(0,2).length?allSkills.slice(0,2):['Code']})
    else if(defProj[i]) builtProjects.push({num:String(i+1).padStart(2,'0'),...defProj[i]})
  }

  const builtHobbies = form.hobbies.slice(0,3).map(h=>({
    icon: HOBBY_ICONS[h] || '🌟',
    name: h,
    desc: HOBBY_DESCS[h] || `${h} — sevimli mashg'ulotim`,
  }))
  if(form.hobbyDetail.trim() && builtHobbies.length<3) builtHobbies.push({icon:'⭐',name:"Qiziqishim",desc:form.hobbyDetail.trim()})
  if(!builtHobbies.length) builtHobbies.push({icon:'💻',name:"Dasturlash",desc:"Dasturlash — hobbim, kasbim va ishtiyoqim!"})

  return {
    description, stats, skills:builtSkills, projects:builtProjects, hobbies:builtHobbies,
    // Xom javoblar — "Tahrirlash"da formani qayta to'ldirish uchun
    _form: {...form, skills:[...form.skills], hobbies:[...form.hobbies]},
    _userName:name, location:form.location.trim(), status:form.status,
    statusLabel: statusLabels[form.status] || '',
    github:form.github.trim(), linkedin:form.linkedin.trim(),
    telegram:form.telegram.trim(), website:form.website.trim(),
  }
}

// ── SOCIAL LINK HELPERS ──
export function normalizeUrl(url){ return url.startsWith('http') ? url : 'https://'+url }
export function telegramUrl(handle){ return 'https://t.me/' + handle.replace('@','') }

// ── PASSWORD STRENGTH ──
export function pwStrength(val){
  let score = 0
  if(val.length>=6) score++
  if(val.length>=10) score++
  if(/[A-Z]/.test(val)) score++
  if(/[0-9]/.test(val)) score++
  if(/[^A-Za-z0-9]/.test(val)) score++
  const levels = [
    {w:'0%',c:'#334155',t:''},{w:'20%',c:'#f87171',t:'Juda zaif'},{w:'40%',c:'#fbbf24',t:'Zaif'},
    {w:'60%',c:'#fbbf24',t:"O'rtacha"},{w:'85%',c:'#34d399',t:'Kuchli'},{w:'100%',c:'#6ee7b7',t:'Juda kuchli'},
  ]
  return levels[Math.min(score,5)]
}
