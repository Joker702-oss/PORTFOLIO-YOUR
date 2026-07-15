import { useEffect, useRef, useState } from 'react'

// ── REVEAL ON SCROLL ── container ichidagi .reveal elementlarni kuzatadi
export function useReveal(deps = []){
  const ref = useRef(null)
  useEffect(() => {
    const root = ref.current
    if(!root) return
    const els = root.querySelectorAll('.reveal')
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if(entry.isIntersecting){ entry.target.classList.add('visible'); observer.unobserve(entry.target) }
      })
    }, {threshold:0.1})
    els.forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, deps) // eslint-disable-line react-hooks/exhaustive-deps
  return ref
}

// ── PROJECT CARD MOUSE TRACKING ──
export function cardMouseMove(e){
  const card = e.currentTarget
  const rect = card.getBoundingClientRect()
  const x = ((e.clientX-rect.left)/rect.width*100).toFixed(1)
  const y = ((e.clientY-rect.top)/rect.height*100).toFixed(1)
  card.style.setProperty('--mx', x+'%')
  card.style.setProperty('--my', y+'%')
}

// ── COUNTER ANIMATION ──
export function useCounter(target){
  const [val, setVal] = useState(target)
  useEffect(() => {
    const isNum = /^\d+/.test(String(target))
    if(!isNum){ setVal(target); return }
    const end = parseInt(target)
    const hasPlus = String(target).includes('+')
    let start = 0
    const step = Math.ceil(end/60)
    setVal('0'+(hasPlus?'+':''))
    const timer = setInterval(() => {
      start = Math.min(start+step, end)
      setVal(start + (hasPlus?'+':''))
      if(start>=end) clearInterval(timer)
    }, 1200/60)
    return () => clearInterval(timer)
  }, [target])
  return val
}

// ── TYPING ANIMATION ──
export function useTyping(text, speed = 70){
  const [shown, setShown] = useState('')
  const [done, setDone] = useState(false)
  useEffect(() => {
    setShown(''); setDone(false)
    let i = 0
    const iv = setInterval(() => {
      i++
      setShown(text.slice(0,i))
      if(i >= text.length){ clearInterval(iv); setTimeout(()=>setDone(true), 1000) }
    }, speed)
    return () => clearInterval(iv)
  }, [text, speed])
  return { shown, done }
}

// ── GLOBAL UI EFFECTS (cursor glow, scroll progress, back to top) ──
export function useGlobalEffects(){
  const [showTop, setShowTop] = useState(false)
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    const glow = document.getElementById('cursor-glow')
    const onMove = e => { if(glow){ glow.style.left = e.clientX+'px'; glow.style.top = e.clientY+'px' } }
    const onScroll = () => {
      const scrolled = window.scrollY
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max>0 ? scrolled/max*100 : 0)
      setShowTop(scrolled > 400)
    }
    document.addEventListener('mousemove', onMove)
    window.addEventListener('scroll', onScroll)
    onScroll()
    return () => { document.removeEventListener('mousemove', onMove); window.removeEventListener('scroll', onScroll) }
  }, [])
  return { showTop, progress }
}
