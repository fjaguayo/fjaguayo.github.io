import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { PROJECTS, type Project } from '../../data/proyectos'
import ExitButton from './ExitButton'
import { useLang } from '../../lib/i18n'

interface Props {
  onExit: () => void
}

const num = (i: number) => String(i + 1).padStart(2, '0')

/**
 * El Taller: los proyectos propios de Javier. Una pestaña por proyecto y, al elegir una,
 * su ficha (qué es, qué hace, tecnologías y enlace al código) junto a una ilustración de cómo funciona.
 * Los datos están en src/data/proyectos.ts.
 */
export default function TallerInterior({ onExit }: Props) {
  const { t } = useLang()
  const [active, setActive] = useState(0)
  const tabsRef = useRef<(HTMLButtonElement | null)[]>([])
  const project = PROJECTS[active]

  // flechas izquierda/derecha entre pestañas, como pide el patrón de tabs accesibles
  const onTabKey = (e: KeyboardEvent, i: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const next = (i + (e.key === 'ArrowRight' ? 1 : -1) + PROJECTS.length) % PROJECTS.length
    setActive(next)
    tabsRef.current[next]?.focus()
  }

  return (
    <div className="fixed inset-0 overflow-y-auto overscroll-contain bg-[#0c0d12] font-sans text-white antialiased">
      {/* fondo: rejilla de puntos y un brillo suave del color del proyecto */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
        <motion.div
          className="absolute -top-[30vh] right-[-10vw] h-[80vh] w-[70vw] rounded-full blur-[120px]"
          animate={{ backgroundColor: project.accent }}
          initial={false}
          transition={{ duration: 0.6 }}
          style={{ opacity: 0.16 }}
        />
      </div>

      <div className="relative mx-auto max-w-[1180px] px-10 pt-24 pb-14 compact:px-5 compact:pt-20 compact:pb-[calc(var(--safe-bottom)+24px)]">
        <motion.header initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: 'easeOut' }}>
          <p className="m-0 font-mono text-xs tracking-[0.18em] text-white/45 uppercase">{t('El Taller · Proyectos propios', 'The Workshop · Side projects')}</p>
          <h2 className="m-0 mt-3 text-[44px] leading-[1.05] font-semibold tracking-[-0.025em] compact:text-[32px]">
            {t('Lo que construyo por mi cuenta', 'What I build on my own')}
          </h2>
          <p className="m-0 mt-3 max-w-[560px] text-[17px] leading-relaxed text-white/55 compact:text-[15px]">
            {t(
              'Herramientas que hago fuera del trabajo, con el código abierto en GitHub.',
              'Tools I make outside of work, with the code open on GitHub.',
            )}
          </p>
        </motion.header>

        <div role="tablist" aria-label={t('Proyectos', 'Projects')} className="mt-8 grid grid-cols-2 gap-3 compact:mt-7 compact:gap-2">
          {PROJECTS.map((p, i) => {
            const on = i === active
            return (
              <button
                key={p.id}
                ref={(el) => {
                  tabsRef.current[i] = el
                }}
                role="tab"
                id={`tab-${p.id}`}
                aria-selected={on}
                aria-controls="taller-panel"
                tabIndex={on ? 0 : -1}
                onClick={() => setActive(i)}
                onKeyDown={(e) => onTabKey(e, i)}
                className={`group relative cursor-pointer overflow-hidden rounded-xl border px-5 py-4 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-white/70 compact:px-3.5 compact:py-3 ${
                  on ? 'border-white/20 bg-white/[0.07]' : 'border-white/[0.08] bg-white/[0.02] hover:border-white/15 hover:bg-white/[0.04]'
                }`}
              >
                {on && <motion.span layoutId="taller-tab-bar" className="absolute inset-x-0 top-0 h-[2px]" style={{ background: p.accent }} />}
                <span className="flex items-baseline gap-3">
                  <span className="font-mono text-xs text-white/35">{num(i)}</span>
                  <span className={`text-lg font-semibold tracking-tight compact:text-base ${on ? 'text-white' : 'text-white/70'}`}>{p.name}</span>
                </span>
                <span className="mt-1 block pl-[calc(1ch*2+12px)] text-sm text-white/45 compact:pl-0 compact:text-xs">
                  <ShortLabel project={p} />
                </span>
              </button>
            )
          })}
        </div>

        <div id="taller-panel" role="tabpanel" aria-labelledby={`tab-${project.id}`} className="mt-10 compact:mt-8">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="grid grid-cols-[minmax(0,5fr)_minmax(0,6fr)] items-start gap-14 max-lg:grid-cols-1 max-lg:gap-10"
            >
              <ProjectDetail project={project} />
              <figure className="m-0">
                {project.visual === 'nisguard' ? <NisguardVisual accent={project.accent} /> : <ContrasteVisual accent={project.accent} />}
                <figcaption className="mt-3 text-right font-mono text-[11px] tracking-wide text-white/30">
                  {t('Ilustración de cómo funciona', 'Illustration of how it works')}
                </figcaption>
              </figure>
            </motion.div>
          </AnimatePresence>
        </div>

        <p className="m-0 mt-16 border-t border-white/[0.08] pt-6 text-sm text-white/40 compact:mt-10">
          {t('Más proyectos en camino. Todo mi código está en ', 'More projects on the way. All my code is at ')}
          <a href="https://github.com/fjaguayo" target="_blank" rel="noopener noreferrer" className="text-white/70 underline decoration-white/25 underline-offset-4 hover:text-white">
            github.com/fjaguayo
          </a>
          .
        </p>
      </div>

      <ExitButton onExit={onExit} />
    </div>
  )
}

function ShortLabel({ project }: { project: Project }) {
  const { pick } = useLang()
  return <>{pick(project, 'short')}</>
}

function ProjectDetail({ project: p }: { project: Project }) {
  const { t, pick } = useLang()
  const meta = [p.year, p.language, `${t('Licencia', 'License')} ${p.license}`]
  return (
    <div>
      <h3 className="m-0 text-4xl font-semibold tracking-[-0.02em] compact:text-3xl">{p.name}</h3>
      <p className="m-0 mt-3 text-lg leading-snug text-white/75 compact:text-base">{pick(p, 'tagline')}</p>

      <ul aria-label={t('Datos del proyecto', 'Project details')} className="m-0 mt-5 flex list-none flex-wrap gap-2 p-0">
        {meta.map((m) => (
          <li key={m} className="rounded-full border border-white/12 px-3 py-1 font-mono text-xs text-white/60">
            {m}
          </li>
        ))}
      </ul>

      <p className="m-0 mt-6 text-[15px] leading-[1.7] text-white/60">{pick(p, 'summary')}</p>

      <ul className="m-0 mt-6 flex list-none flex-col gap-3 p-0">
        {pick(p, 'features').map((f) => (
          <li key={f} className="flex gap-3 text-[15px] leading-snug text-white/80">
            <svg viewBox="0 0 20 20" className="mt-0.5 h-5 w-5 shrink-0" fill="none" stroke={p.accent} strokeWidth={2} aria-hidden="true">
              <circle cx="10" cy="10" r="8.25" strokeOpacity={0.35} />
              <path d="M6.5 10.2l2.3 2.3 4.7-4.9" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>{f}</span>
          </li>
        ))}
      </ul>

      <ul aria-label={t('Tecnologías', 'Tech stack')} className="m-0 mt-7 flex list-none flex-wrap gap-1.5 p-0">
        {pick(p, 'stack').map((s) => (
          <li key={s} className="rounded-md bg-white/[0.06] px-2 py-1 text-xs font-medium text-white/65">
            {s}
          </li>
        ))}
      </ul>

      <a
        href={p.github}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${t('Ver el código de', 'See the code for')} ${p.name} ${t('en GitHub (se abre en otra pestaña)', 'on GitHub (opens in a new tab)')}`}
        className="mt-8 inline-flex items-center gap-2.5 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-[#0c0d12] no-underline transition-[transform,background-color] outline-none hover:-translate-y-px hover:bg-white/90 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c0d12]"
      >
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden="true">
          <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
        </svg>
        {t('Ver el código en GitHub', 'View the code on GitHub')}
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
          <path d="M5 11l6-6M6 5h5v5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </a>
    </div>
  )
}

/** Marco de ventana común a las dos ilustraciones. */
function Frame({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <div aria-hidden="true" className="overflow-hidden rounded-xl border border-white/10 bg-[#14151c] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)]">
      <div className="flex items-center gap-3 border-b border-white/[0.07] bg-white/[0.02] px-4 py-2.5">
        <span className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
        </span>
        <span className="min-w-0 flex-1 truncate font-mono text-[11px] text-white/40">{title}</span>
      </div>
      {children}
    </div>
  )
}

/** NISGUARD: un informe por normativa y una corrección propuesta sobre el código. */
function NisguardVisual({ accent }: { accent: string }) {
  const { t } = useLang()
  const rows: { name: string; scope: string; state: 'ok' | 'warn' }[] = [
    { name: 'NIS2', scope: t('Art. 21 y 23', 'Art. 21 & 23'), state: 'warn' },
    { name: t('RGPD', 'GDPR'), scope: t('Datos personales', 'Personal data'), state: 'ok' },
    { name: t('Ley de IA', 'AI Act'), scope: t('Sistemas de IA', 'AI systems'), state: 'ok' },
    { name: 'DORA', scope: t('Resiliencia', 'Resilience'), state: 'ok' },
  ]
  return (
    <Frame title={t('nisguard · informe del repositorio', 'nisguard · repository report')}>
      <div className="p-5">
        <ul className="m-0 flex list-none flex-col gap-0 p-0">
          {rows.map((r) => (
            <li key={r.name} className="flex items-center gap-4 border-b border-white/[0.06] py-2.5 last:border-0">
              <span className="w-20 text-sm font-semibold text-white/85">{r.name}</span>
              <span className="flex-1 font-mono text-xs text-white/40">{r.scope}</span>
              <span
                className={`rounded-full px-2 py-0.5 font-mono text-[11px] ${r.state === 'ok' ? 'bg-white/[0.06] text-white/55' : 'text-[#0c0d12]'}`}
                style={r.state === 'warn' ? { background: '#ffd23f' } : undefined}
              >
                {r.state === 'ok' ? t('revisado', 'checked') : t('1 aviso', '1 finding')}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-5 overflow-hidden rounded-lg border border-white/[0.08] bg-[#0f1016]">
          <div className="flex items-center justify-between border-b border-white/[0.06] px-3 py-2 font-mono text-[11px] text-white/40">
            <span>app/config.py</span>
            <span style={{ color: accent }}>{t('cambio propuesto', 'proposed fix')}</span>
          </div>
          <pre className="m-0 overflow-hidden px-0 py-2 font-mono text-[12.5px] leading-6">
            <code>
              <span className="block px-3 text-white/35">{'  import os'}</span>
              <span className="block bg-[#ee4266]/10 px-3 text-[#ff8fa6]">{'- DB_PASSWORD = "admin123"'}</span>
              <span className="block bg-[#3bceac]/10 px-3 text-[#7fe3c9]">{'+ DB_PASSWORD = os.environ["DB_PASSWORD"]'}</span>
            </code>
          </pre>
          <p className="m-0 border-t border-white/[0.06] px-3 py-2.5 text-xs leading-relaxed text-white/50">
            <span className="font-semibold text-white/75">{t('Credencial en el código.', 'Hard-coded credential.')}</span>{' '}
            {t('Muévela a una variable de entorno o a un gestor de secretos.', 'Move it to an environment variable or a secrets manager.')}
          </p>
        </div>
      </div>
    </Frame>
  )
}

/** Contraste: una noticia con frases marcadas y el panel de la extensión encima. */
function ContrasteVisual({ accent }: { accent: string }) {
  const { t } = useLang()
  const score = 68
  const r = 26
  const c = 2 * Math.PI * r
  const line = (w: string, mark = false) => (
    <span className={`block h-2 rounded-full ${mark ? 'bg-[#ffd23f]/70' : 'bg-white/[0.09]'}`} style={{ width: w }} />
  )
  return (
    <Frame title="periodico.example/noticia">
      <div className="relative h-[330px] overflow-hidden p-6 compact:h-[340px] compact:p-4">
        {/* la noticia */}
        <div className="w-[62%] compact:w-full">
          <span className="block h-3.5 w-[90%] rounded-full bg-white/25" />
          <span className="mt-2 block h-3.5 w-[65%] rounded-full bg-white/25" />
          <div className="mt-6 flex flex-col gap-2.5">
            {line('100%')}
            {line('94%')}
            {line('88%', true)}
            {line('97%')}
            {line('60%')}
          </div>
          <div className="mt-5 flex flex-col gap-2.5">
            {line('92%')}
            {line('100%')}
            {line('76%', true)}
            {line('85%')}
          </div>
        </div>

        {/* el panel de la extensión */}
        <div className="absolute top-4 right-4 w-[230px] rounded-xl border border-white/12 bg-[#1b1c25] p-4 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.8)] compact:top-auto compact:bottom-4 compact:w-[210px]">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full" style={{ background: accent }} />
            <span className="text-xs font-semibold tracking-wide text-white/80">Contraste</span>
          </div>
          <div className="mt-4 flex items-center gap-4">
            <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90">
              <circle cx="32" cy="32" r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="6" />
              <circle cx="32" cy="32" r={r} fill="none" stroke={accent} strokeWidth="6" strokeLinecap="round" strokeDasharray={`${(c * score) / 100} ${c}`} />
            </svg>
            <div>
              <p className="m-0 text-2xl leading-none font-semibold">{score}</p>
              <p className="m-0 mt-1 text-[11px] leading-tight text-white/45">{t('índice de fiabilidad', 'reliability score')}</p>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between rounded-md bg-[#ffd23f]/10 px-2.5 py-1.5 text-[11px] text-[#ffe07a]">
            <span>{t('Frases a revisar', 'Sentences to check')}</span>
            <span className="font-mono">2</span>
          </div>
          <p className="m-0 mt-3 text-[11px] text-white/40">{t('Fuentes para contrastar', 'Sources to compare')}</p>
          <div className="mt-2 flex flex-col gap-1.5">
            {['78%', '64%', '70%'].map((w) => (
              <span key={w} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-white/30" />
                <span className="block h-1.5 rounded-full bg-white/15" style={{ width: w }} />
              </span>
            ))}
          </div>
        </div>
      </div>
    </Frame>
  )
}
