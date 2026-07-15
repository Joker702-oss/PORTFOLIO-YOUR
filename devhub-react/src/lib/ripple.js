// ── RIPPLE EFFECT ── tugma onClick'iga qo'shiladi
export function ripple(e){
  const btn = e.currentTarget
  const rect = btn.getBoundingClientRect()
  const size = Math.max(rect.width, rect.height)
  const x = e.clientX - rect.left - size/2
  const y = e.clientY - rect.top - size/2
  const span = document.createElement('span')
  span.className = 'ripple'
  span.style.cssText = `width:${size}px;height:${size}px;left:${x}px;top:${y}px`
  btn.appendChild(span)
  setTimeout(() => span.remove(), 700)
}
