import { useReveal, useCounter, useTyping, cardMouseMove } from '../lib/hooks.js'
import { normalizeUrl, telegramUrl } from '../lib/helpers.js'
import { useApp } from '../AppContext.jsx'

function StatNum({ num, animate }){
  const val = useCounter(num)
  return <div className="stat-num">{animate ? val : num}</div>
}

function TypingName({ name, animate }){
  const { shown, done } = useTyping(name+'!', 70)
  if(!animate) return <span>{name}!</span>
  return <span>{shown}{!done && <span className="typing-cursor" />}</span>
}

function Socials({ p }){
  if(!(p.github||p.linkedin||p.telegram||p.website)) return null
  return (
    <div className="hero-socials">
      {p.github && <a href={normalizeUrl(p.github)} target="_blank" rel="noreferrer" className="social-link">🐙 GitHub</a>}
      {p.linkedin && <a href={normalizeUrl(p.linkedin)} target="_blank" rel="noreferrer" className="social-link">💼 LinkedIn</a>}
      {p.telegram && <a href={telegramUrl(p.telegram)} target="_blank" rel="noreferrer" className="social-link">✈️ Telegram</a>}
      {p.website && <a href={p.website} target="_blank" rel="noreferrer" className="social-link">🌐 Sayt</a>}
    </div>
  )
}

// animate=true → dashboard (counter/typing/reveal). false → overlay ko'rinish
export default function PortfolioView({ portfolio: p, name, animate=false, footer, heroPadTop=false }){
  const { t } = useApp()
  const ref = useReveal([p])
  const rcls = animate ? 'reveal' : ''
  return (
    <div ref={ref}>
      <div className="hero fade-in fi1" style={heroPadTop?{paddingTop:40}:undefined}>
        <div className="hero-tag">{t('dash.tag')}</div>
        <div className="hero-name">{t('dash.greeting')}<br/><span><TypingName name={name} animate={animate} /></span></div>
        <div className="hero-badges">
          {p.statusLabel && <span className="hero-badge status-badge">{p.statusLabel}</span>}
          {p.location && <span className="hero-badge loc-badge">📍 {p.location}</span>}
        </div>
        <p className="hero-desc">{p.description}</p>
        <Socials p={p} />
        <div className="hero-stats">
          {(p.stats||[]).map((s,i)=>(
            <div className={`stat-item ${rcls}`} key={i}>
              <StatNum num={s.num} animate={animate} />
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="section fade-in fi2">
        <div className="section-title">{t('dash.skills')}</div>
        <div className="skills-grid">
          {(p.skills||[]).map((s,i)=>(
            <div className={`skill-card ${rcls}`} key={i}>
              <div className="s-icon">{s.icon}</div>
              <div className="s-name">{s.name}</div>
              <div className="s-desc">{s.desc}</div>
              <div className="s-bar"><div className="s-fill" style={{width:s.level+'%'}} /></div>
            </div>
          ))}
        </div>
      </div>

      <div className="section fade-in fi3">
        <div className="section-title">{t('dash.projects')}</div>
        <div className="projects-grid">
          {(p.projects||[]).map((pr,i)=>(
            <div className={`proj-card ${rcls}`} key={i} onMouseMove={cardMouseMove}>
              <div className="p-num">{pr.num}</div>
              <div className="p-name">{pr.name}</div>
              <div className="p-desc">{pr.desc}</div>
              <div className="p-tags">{(pr.tags||[]).map((t,j)=><span className="ptag" key={j}>{t}</span>)}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="section fade-in fi4">
        <div className="section-title">{t('dash.hobbies')}</div>
        <div className="hobbies-grid">
          {(p.hobbies||[]).map((h,i)=>(
            <div className={`hobby-card ${rcls}`} key={i}>
              <div className="h-icon">{h.icon}</div>
              <div className="h-name">{h.name}</div>
              <div className="h-desc">{h.desc}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="dash-footer">{footer}</div>
    </div>
  )
}
