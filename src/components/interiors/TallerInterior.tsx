import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { PROJECTS, type Project } from '../../data/proyectos'
import ExitButton from './ExitButton'
import { useLang } from '../../lib/i18n'
import { useMediaQuery } from '../../lib/useMediaQuery'

interface Props {
  onExit: () => void
}

const num = (i: number) => String(i + 1).padStart(2, '0')

// Tipografías del taller: letra de plantilla para los rótulos y máquina de escribir para las fichas.
// Solo se piden al entrar en el edificio.
const FONTS_HREF = 'https://fonts.googleapis.com/css2?family=Saira+Stencil+One&family=Barlow:wght@400;500;600;700&family=Barlow+Semi+Condensed:wght@500;600;700&family=IBM+Plex+Mono:wght@500&display=swap'
const STENCIL = "'Saira Stencil One', 'Luckiest Guy', system-ui, sans-serif"
const MONO = "'IBM Plex Mono', ui-monospace, monospace"
const SANS = "'Barlow', system-ui, sans-serif"
const COND = "'Barlow Semi Condensed', 'Barlow', system-ui, sans-serif"

const INK = '#1b1b2f'
const PAPER = '#f3ead6'
const BLUEPRINT = '#1d4f7c'

// Pared de ladrillo: dos hileras desplazadas, con un poco de variación de color entre piezas.
const BRICKS = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='60'>
    <rect width='120' height='60' fill='#3b1912'/>
    <rect x='2' y='2' width='56' height='26' rx='2' fill='#8c3a27'/>
    <rect x='62' y='2' width='56' height='26' rx='2' fill='#7f3322'/>
    <rect x='-28' y='32' width='56' height='26' rx='2' fill='#7a3121'/>
    <rect x='32' y='32' width='56' height='26' rx='2' fill='#93412c'/>
    <rect x='92' y='32' width='56' height='26' rx='2' fill='#7a3121'/>
  </svg>`,
)}")`

/**
 * El Taller: donde Javier construye sus proyectos propios.
 * Pared de ladrillo, engranajes en marcha, un armario de cajones (uno por proyecto)
 * y, sobre el banco, la orden de trabajo del proyecto elegido junto a su plano.
 * Los datos están en src/data/proyectos.ts.
 */
export default function TallerInterior({ onExit }: Props) {
  const { t } = useLang()
  const [active, setActive] = useState(0)
  const drawersRef = useRef<(HTMLButtonElement | null)[]>([])
  const project = PROJECTS[active]

  useEffect(() => {
    if (document.querySelector(`link[href="${FONTS_HREF}"]`)) return
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = FONTS_HREF
    document.head.appendChild(link)
  }, [])

  // flechas entre cajones, como pide el patrón de tabs accesibles
  const onKey = (e: KeyboardEvent, i: number) => {
    const keys = ['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft']
    if (!keys.includes(e.key)) return
    e.preventDefault()
    const dir = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1
    const next = (i + dir + PROJECTS.length) % PROJECTS.length
    setActive(next)
    drawersRef.current[next]?.focus()
  }

  return (
    <div className="fixed inset-0 overflow-y-auto overscroll-contain text-ink" style={{ backgroundColor: '#5e2618', backgroundImage: BRICKS }}>
      {/* luz de taller: centro iluminado, bordes en penumbra */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{ background: 'radial-gradient(ellipse 70% 60% at 50% 35%, rgba(255,190,120,0.10), transparent 60%), radial-gradient(ellipse at center, transparent 35%, rgba(18,6,3,0.78) 100%)' }}
      />
      <Gears />

      <div className="relative mx-auto max-w-[1220px] px-8 pt-6 pb-14 compact:px-3 compact:pt-20 compact:pb-[calc(var(--safe-bottom)+24px)]">
        <Sign />

        <div className="mt-8 grid grid-cols-[280px_minmax(0,1fr)] items-start gap-7 max-lg:grid-cols-1 compact:mt-6 compact:gap-5">
          {/* armario de cajones: uno por proyecto */}
          <motion.div
            initial={{ x: -30, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24, delay: 0.15 }}
            className="rounded-xl border-4 border-ink bg-[linear-gradient(180deg,#3a3f47,#2a2e35)] p-3 shadow-[6px_6px_0_rgba(0,0,0,0.45)]"
          >
            <p className="m-0 mb-2.5 px-1 text-center text-[13px] font-semibold tracking-[0.25em] text-[#c9ced3]/75 uppercase" style={{ fontFamily: COND }}>
              {t('Proyectos', 'Projects')}
            </p>
            <div role="tablist" aria-label={t('Proyectos del taller', 'Workshop projects')} aria-orientation="vertical" className="flex flex-col gap-2.5 max-lg:grid max-lg:grid-cols-2 compact:gap-2">
              {PROJECTS.map((p, i) => (
                <Drawer
                  key={p.id}
                  project={p}
                  index={i}
                  on={i === active}
                  ref={(el) => {
                    drawersRef.current[i] = el
                  }}
                  onSelect={() => setActive(i)}
                  onKeyDown={(e) => onKey(e, i)}
                />
              ))}
              <div aria-hidden="true" className="flex h-[62px] items-center gap-3 rounded-md border-[3px] border-ink/70 max-lg:hidden bg-[#30353c] px-3 opacity-70 compact:h-auto compact:py-2">
                <span className="h-2 w-8 rounded-full border-2 border-ink bg-[#8d949b] compact:hidden" />
                <span className="flex-1 rounded-sm border-2 border-dashed border-[#c8963e]/60 px-2 py-1 text-center text-xs tracking-wider text-[#e8dcc0]/70" style={{ fontFamily: STENCIL }}>
                  {t('Próximo', 'Next up')}
                </span>
              </div>
            </div>
          </motion.div>

          {/* el banco de trabajo */}
          <div id="taller-panel" role="tabpanel" aria-labelledby={`cajon-${project.id}`} className="min-w-0">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={project.id}
                initial={{ y: 18, opacity: 0, rotate: -0.6 }}
                animate={{ y: 0, opacity: 1, rotate: 0 }}
                exit={{ y: -10, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 28 }}
                className="grid grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] items-start gap-6 max-xl:grid-cols-1"
              >
                <WorkOrder project={project} index={active} />
                <Blueprint project={project} />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      <ExitButton onExit={onExit} />
    </div>
  )
}

/** Rótulo de chapa colgado de dos cadenas. */
function Sign() {
  const { t } = useLang()
  return (
    <motion.div
      className="mx-auto flex w-fit origin-top flex-col items-center"
      initial={{ rotate: -4, y: -30, opacity: 0 }}
      animate={{ rotate: 0, y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 120, damping: 7 }}
    >
      <div aria-hidden="true" className="flex w-[78%] justify-between compact:hidden">
        <Chain />
        <Chain />
      </div>
      <div className="relative rounded-lg border-4 border-ink bg-[linear-gradient(180deg,#d9dde1,#9aa1a8)] px-12 pt-3 pb-3.5 text-center shadow-[5px_5px_0_rgba(0,0,0,0.45)] compact:px-8">
        <Rivets />
        <h2 className="m-0 text-[46px] leading-none tracking-[0.06em] text-[#23262c] compact:text-[34px]" style={{ fontFamily: STENCIL }}>
          {t('El Taller', 'The Workshop')}
        </h2>
        <p className="m-0 mt-1.5 text-sm font-semibold tracking-[0.25em] text-[#23262c]/80 uppercase" style={{ fontFamily: COND }}>
          {t('Donde se fabrican mis proyectos', 'Where my projects get built')}
        </p>
      </div>
    </motion.div>
  )
}

function Chain() {
  return (
    <svg width="14" height="54" viewBox="0 0 14 54">
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x="3" y={i * 11 - 2} width="8" height="13" rx="4" fill="none" stroke="#9aa1a8" strokeWidth="2.5" />
      ))}
    </svg>
  )
}

function Rivets({ color = '#6e757c' }: { color?: string }) {
  return (
    <>
      {['top-1.5 left-1.5', 'top-1.5 right-1.5', 'bottom-1.5 left-1.5', 'bottom-1.5 right-1.5'].map((pos) => (
        <span
          key={pos}
          aria-hidden="true"
          className={`absolute ${pos} h-2.5 w-2.5 rounded-full border-2 border-ink`}
          style={{ background: `radial-gradient(circle at 35% 35%, #f2f4f5, ${color})` }}
        />
      ))}
    </>
  )
}

interface DrawerProps {
  project: Project
  index: number
  on: boolean
  ref: (el: HTMLButtonElement | null) => void
  onSelect: () => void
  onKeyDown: (e: KeyboardEvent) => void
}

/** Un cajón del armario: tirador y portaetiquetas de latón con el nombre. El activo sale hacia fuera. */
function Drawer({ project: p, index, on, ref, onSelect, onKeyDown }: DrawerProps) {
  // el cajón abierto sale hacia fuera solo con el armario en vertical
  const vertical = useMediaQuery('(min-width: 1024px)')
  return (
    <motion.button
      ref={ref}
      role="tab"
      id={`cajon-${p.id}`}
      aria-selected={on}
      aria-controls="taller-panel"
      tabIndex={on ? 0 : -1}
      onClick={onSelect}
      onKeyDown={onKeyDown}
      animate={{ x: on && vertical ? 10 : 0 }}
      whileHover={on || !vertical ? undefined : { x: 4 }}
      transition={{ type: 'spring', stiffness: 400, damping: 26 }}
      className={`relative flex h-[62px] w-full cursor-pointer items-center gap-3 rounded-md border-[3px] border-ink px-3 text-left outline-none focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-sun compact:h-auto compact:flex-col compact:gap-1.5 compact:py-2 ${
        on ? 'bg-[linear-gradient(180deg,#5c636c,#454b53)] shadow-[4px_4px_0_rgba(0,0,0,0.5)]' : 'bg-[linear-gradient(180deg,#474d55,#393e45)]'
      }`}
    >
      {/* tirador */}
      <span aria-hidden="true" className="h-2 w-8 shrink-0 rounded-full border-2 border-ink bg-[linear-gradient(180deg,#e6e9ec,#8d949b)] compact:hidden" />
      {/* portaetiquetas */}
      <span className="relative flex min-w-0 flex-1 items-center gap-2 rounded-sm border-2 border-[#7a5a22] bg-[linear-gradient(180deg,#e2b764,#b8862f)] p-[3px] compact:w-full">
        <span className={`flex min-w-0 flex-1 items-baseline gap-2 rounded-[2px] px-2 py-1 ${on ? 'bg-[#fff8e6]' : 'bg-[#efe4c8]'}`}>
          <span className="text-[11px] text-ink/50" style={{ fontFamily: MONO }}>
            {num(index)}
          </span>
          <span className="truncate text-[17px] leading-none tracking-wide text-ink" style={{ fontFamily: STENCIL }}>
            {p.name}
          </span>
        </span>
      </span>
      {/* piloto encendido en el cajón abierto */}
      <span
        aria-hidden="true"
        className="h-2.5 w-2.5 shrink-0 rounded-full border-2 border-ink transition-colors compact:absolute compact:top-1.5 compact:right-1.5"
        style={{ background: on ? p.accent : '#2a2e35', boxShadow: on ? `0 0 8px ${p.accent}` : 'none' }}
      />
    </motion.button>
  )
}

/** La orden de trabajo: la ficha del proyecto, en papel y a máquina. */
function WorkOrder({ project: p, index }: { project: Project; index: number }) {
  const { t, pick } = useLang()
  const fields: [string, string][] = [
    [t('Proyecto', 'Project'), p.name],
    [t('Año', 'Year'), p.year],
    [t('Lenguaje', 'Language'), p.language],
    [t('Licencia', 'License'), p.license],
  ]
  return (
    <article
      className="relative rounded-sm border-[3px] border-ink px-7 pt-6 pb-7 shadow-[6px_6px_0_rgba(0,0,0,0.45)] compact:px-4 compact:pt-5"
      style={{
        background: PAPER,
        fontFamily: SANS,
      }}
    >
      {/* chincheta */}
      <span aria-hidden="true" className="absolute -top-2.5 left-1/2 h-5 w-5 -translate-x-1/2 rounded-full border-[3px] border-ink" style={{ background: `radial-gradient(circle at 35% 35%, #ff8aa1, #ee4266)` }} />

      <header className="flex items-start justify-between gap-4 border-b-2 border-dashed border-ink/40 pb-3">
        <div>
          <p className="m-0 text-[13px] font-semibold tracking-[0.2em] text-ink/60 uppercase" style={{ fontFamily: COND }}>{t('Orden de trabajo', 'Work order')}</p>
          <p className="m-0 mt-0.5 text-[15px] font-semibold text-ink/75" style={{ fontFamily: MONO }}>Nº {num(index)}</p>
        </div>
        <span
          aria-hidden="true"
          className="mt-1 rotate-[-8deg] rounded-sm border-[3px] border-[#c23a3a]/80 px-2 py-0.5 text-sm tracking-wider text-[#c23a3a]/85"
          style={{ fontFamily: STENCIL }}
        >
          {t('Código abierto', 'Open source')}
        </span>
      </header>

      <h3 className="m-0 mt-4 text-[38px] leading-none tracking-wide text-ink compact:text-3xl" style={{ fontFamily: STENCIL }}>
        {p.name}
      </h3>
      <p className="m-0 mt-2.5 text-lg leading-snug font-semibold text-ink">{pick(p, 'tagline')}</p>

      <dl className="m-0 mt-5 grid grid-cols-2 gap-x-6 gap-y-2 text-[15px] compact:grid-cols-1">
        {fields.map(([k, v]) => (
          <div key={k} className="flex items-baseline gap-2 border-b border-ink/15 pb-1">
            <dt className="text-[13px] font-semibold tracking-wider text-ink/55 uppercase" style={{ fontFamily: COND, lineHeight: '22px' }}>{k}</dt>
            <dd className="m-0 font-semibold text-ink">{v}</dd>
          </div>
        ))}
      </dl>

      <p className="m-0 mt-5 text-base leading-[1.65] font-medium text-ink">{pick(p, 'summary')}</p>

      <p className="m-0 mt-6 text-[13px] font-semibold tracking-[0.2em] text-ink/60 uppercase" style={{ fontFamily: COND }}>{t('Qué hace', 'What it does')}</p>
      <ul className="m-0 mt-2 flex list-none flex-col gap-2 p-0">
        {pick(p, 'features').map((f) => (
          <li key={f} className="flex gap-2.5 text-[15.5px] leading-snug font-medium text-ink">
            <svg viewBox="0 0 18 18" className="mt-px h-[18px] w-[18px] shrink-0" fill="none" aria-hidden="true">
              <rect x="1.5" y="1.5" width="15" height="15" rx="1" stroke={INK} strokeWidth="2" />
              <path d="M4.5 9.5l3 3 6.5-8" stroke="#c23a3a" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>{f}</span>
          </li>
        ))}
      </ul>

      <p className="m-0 mt-6 text-[13px] font-semibold tracking-[0.2em] text-ink/60 uppercase" style={{ fontFamily: COND }}>{t('Material', 'Materials')}</p>
      <ul aria-label={t('Tecnologías', 'Tech stack')} className="m-0 mt-2 flex list-none flex-wrap gap-1.5 p-0">
        {pick(p, 'stack').map((s) => (
          <li key={s} className="rounded-sm border-2 border-ink/70 bg-white/60 px-2 py-0.5 text-[13px] font-semibold text-ink">
            {s}
          </li>
        ))}
      </ul>

      <a
        href={p.github}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${t('Ver el código de', 'See the code for')} ${p.name} ${t('en GitHub (se abre en otra pestaña)', 'on GitHub (opens in a new tab)')}`}
        className="group mt-7 inline-flex items-stretch overflow-hidden rounded-md border-[3px] border-ink text-ink no-underline shadow-[4px_4px_0_var(--color-ink)] transition-transform outline-none hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-[2px_2px_0_var(--color-ink)] focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-sky"
      >
        {/* franja de seguridad */}
        <span aria-hidden="true" className="w-4 border-r-[3px] border-ink bg-[repeating-linear-gradient(135deg,#1b1b2f_0_6px,#ffd23f_6px_12px)]" />
        <span className="flex items-center gap-2 bg-sun px-4 py-2.5 text-base tracking-wider" style={{ fontFamily: STENCIL }}>
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
            <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
          </svg>
          {t('Ver el código', 'View the code')}
        </span>
      </a>
    </article>
  )
}

/** El plano: un esquema de cómo funciona el proyecto, en líneas blancas sobre azul. */
function Blueprint({ project: p }: { project: Project }) {
  const { t } = useLang()
  return (
    <figure
      className="relative m-0 rounded-sm border-[3px] border-ink p-4 shadow-[6px_6px_0_rgba(0,0,0,0.45)] xl:mt-10 xl:rotate-[1.2deg]"
      style={{
        backgroundColor: BLUEPRINT,
        backgroundImage:
          'linear-gradient(rgba(255,255,255,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.16) 1px, transparent 1px), linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)',
        backgroundSize: '80px 80px, 80px 80px, 16px 16px, 16px 16px',
      }}
    >
      {/* cinta adhesiva */}
      <span aria-hidden="true" className="absolute -top-3 left-6 h-6 w-20 -rotate-6 bg-[#e9dcb8]/85 shadow-sm" />
      <span aria-hidden="true" className="absolute -top-3 right-6 h-6 w-20 rotate-6 bg-[#e9dcb8]/85 shadow-sm" />

      <div className="rounded-sm border-2 border-white/60 p-3">
        {p.visual === 'nisguard' ? <NisguardPlan /> : <ContrastePlan />}
        {/* cajetín del plano */}
        <figcaption className="mt-3 ml-auto grid w-fit grid-cols-[auto_auto] border-2 border-white/60 text-xs font-semibold tracking-wide text-white/85 uppercase" style={{ fontFamily: COND }}>
          <span className="border-r-2 border-b-2 border-white/60 px-2 py-1">{t('Plano', 'Drawing')}</span>
          <span className="border-b-2 border-white/60 px-2 py-1 font-semibold text-white">{p.name}</span>
          <span className="border-r-2 border-white/60 px-2 py-1">{t('Escala', 'Scale')}</span>
          <span className="px-2 py-1">{t('Esquema de funcionamiento', 'How it works')}</span>
        </figcaption>
      </div>
    </figure>
  )
}

// --- esquemas en el plano (viewBox 400×300, trazo blanco) ---

const W = 'rgba(255,255,255,0.92)'

function Box({ x, y, w, h, label, sub, dashed }: { x: number; y: number; w: number; h: number; label: string; sub?: string; dashed?: boolean }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill="rgba(255,255,255,0.05)" stroke={W} strokeWidth="2" strokeDasharray={dashed ? '6 4' : undefined} />
      <text x={x + w / 2} y={y + h / 2 + (sub ? -2 : 4)} textAnchor="middle" fill={W} fontSize="15" fontFamily={COND} fontWeight="700">
        {label}
      </text>
      {sub && (
        <text x={x + w / 2} y={y + h / 2 + 14} textAnchor="middle" fill="rgba(255,255,255,0.75)" fontSize="12" fontFamily={COND} fontWeight="500">
          {sub}
        </text>
      )}
    </g>
  )
}

function Arrow({ d }: { d: string }) {
  return <path d={d} fill="none" stroke={W} strokeWidth="2" markerEnd="url(#flecha)" />
}

function Defs() {
  return (
    <defs>
      <marker id="flecha" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0 0L10 5L0 10z" fill={W} />
      </marker>
    </defs>
  )
}

/** Cota de dibujo técnico para dar el aire de plano. */
function Dimension({ x1, x2, y, label }: { x1: number; x2: number; y: number; label: string }) {
  return (
    <g stroke="rgba(255,255,255,0.45)" strokeWidth="1">
      <path d={`M${x1} ${y - 5}v10M${x2} ${y - 5}v10M${x1} ${y}H${x2}`} />
      <text x={(x1 + x2) / 2} y={y - 4} textAnchor="middle" fill="rgba(255,255,255,0.7)" stroke="none" fontSize="11" fontFamily={COND} fontWeight="600">
        {label}
      </text>
    </g>
  )
}

function NisguardPlan() {
  const { t } = useLang()
  const norms = ['NIS2', t('RGPD', 'GDPR'), t('LEY DE IA', 'AI ACT'), 'DORA']
  return (
    <svg viewBox="0 0 400 300" className="block h-auto w-full" role="img" aria-label={t('Esquema: el repositorio pasa por el escáner, que lo revisa contra NIS2, RGPD, Ley de IA y DORA y devuelve un informe con cambios propuestos.', 'Diagram: the repository goes through the scanner, which checks it against NIS2, GDPR, AI Act and DORA and returns a report with proposed fixes.')}>
      <Defs />
      <Dimension x1={20} x2={120} y={22} label={t('ENTRADA', 'INPUT')} />
      <Box x={20} y={40} w={100} h={56} label={t('REPOSITORIO', 'REPOSITORY')} sub={t('tu código', 'your code')} />
      <Arrow d="M120 68H160" />
      <Box x={162} y={34} w={120} h={68} label="NISGUARD" sub={t('escáner + skill', 'scanner + skill')} />
      {/* engranaje dentro del escáner */}
      <g transform="translate(268 48)" opacity="0.7">
        <path d={gearPath(8, 9, 6.5)} fill="none" stroke={W} strokeWidth="1.5" />
        <circle r="2.5" fill="none" stroke={W} strokeWidth="1.5" />
      </g>
      {norms.map((n, i) => {
        const y = 140 + i * 34
        return (
          <g key={n}>
            <path d={`M222 102V${y + 12}H250`} fill="none" stroke={W} strokeWidth="1.5" strokeDasharray="4 3" />
            <rect x={250} y={y} width={92} height={24} fill="rgba(255,255,255,0.05)" stroke={W} strokeWidth="1.5" />
            <text x={296} y={y + 17} textAnchor="middle" fill={W} fontSize="13.5" fontFamily={COND} fontWeight="700">
              {n}
            </text>
            <path d={`M348 ${y + 12}l5 5 9-11`} fill="none" stroke="#7fe3c9" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )
      })}
      <Arrow d="M162 230H70V102" />
      <text x={116} y={246} textAnchor="middle" fill="rgba(255,255,255,0.85)" fontSize="12.5" fontFamily={COND} fontWeight="600">
        {t('informe + cambios', 'report + fixes')}
      </text>
      <Dimension x1={250} x2={342} y={128} label={t('NORMATIVA', 'REGULATION')} />
    </svg>
  )
}

function ContrastePlan() {
  const { t } = useLang()
  const outs = [t('ÍNDICE DE FIABILIDAD', 'RELIABILITY SCORE'), t('FRASES A REVISAR', 'SENTENCES TO CHECK'), t('FUENTES', 'SOURCES')]
  return (
    <svg viewBox="0 0 400 300" className="block h-auto w-full" role="img" aria-label={t('Esquema: la noticia pasa por la extensión Contraste, que devuelve un índice de fiabilidad, las frases a revisar y fuentes para contrastar.', 'Diagram: the news story goes through the Contraste extension, which returns a reliability score, sentences to check and sources to compare.')}>
      <Defs />
      <Dimension x1={20} x2={130} y={22} label={t('ENTRADA', 'INPUT')} />
      {/* la noticia */}
      <rect x={20} y={36} width={110} height={150} fill="rgba(255,255,255,0.05)" stroke={W} strokeWidth="2" />
      <text x={75} y={57} textAnchor="middle" fill={W} fontSize="13.5" fontFamily={COND} fontWeight="700">
        {t('NOTICIA', 'NEWS STORY')}
      </text>
      {[72, 84, 96, 108, 120, 132, 144, 156, 168].map((y, i) => (
        <path key={y} d={`M32 ${y}H${[118, 110, 116, 98, 118, 112, 104, 118, 90][i]}`} stroke={i === 2 || i === 6 ? '#ffd23f' : 'rgba(255,255,255,0.45)'} strokeWidth={i === 2 || i === 6 ? 4 : 2} strokeLinecap="round" />
      ))}
      <Arrow d="M130 110H168" />
      <Box x={170} y={80} w={100} h={60} label="CONTRASTE" sub={t('extensión', 'extension')} />
      {outs.map((o, i) => {
        const y = 60 + i * 50
        return (
          <g key={o}>
            <Arrow d={`M270 110C285 110 285 ${y + 14} 292 ${y + 14}`} />
            <rect x={294} y={y} width={100} height={28} fill="rgba(255,255,255,0.05)" stroke={W} strokeWidth="1.5" />
            <text x={344} y={y + 18.5} textAnchor="middle" fill={W} fontSize="11" fontFamily={COND} fontWeight="700">
              {o}
            </text>
          </g>
        )
      })}
      <Dimension x1={298} x2={390} y={44} label={t('SALIDA', 'OUTPUT')} />
      <text x={20} y={214} fill="rgba(255,255,255,0.8)" fontSize="12.5" fontFamily={COND} fontWeight="500">
        {t('— frases marcadas en el propio texto', '— sentences flagged right in the text')}
      </text>
      <path d="M32 222H60" stroke="#ffd23f" strokeWidth="4" strokeLinecap="round" />
      <text x={20} y={252} fill="rgba(255,255,255,0.7)" fontSize="12" fontFamily={COND} fontWeight="500">
        {t('Gratis · dominio público (CC0)', 'Free · public domain (CC0)')}
      </text>
    </svg>
  )
}

// --- engranajes ---

/** Contorno de un engranaje centrado en 0,0: `teeth` dientes entre los radios `inner` y `outer`. */
function gearPath(teeth: number, outer: number, inner: number) {
  const step = (Math.PI * 2) / teeth
  const pts: string[] = []
  for (let i = 0; i < teeth; i++) {
    const a = i * step
    const at = (f: number, r: number) => {
      const ang = a + f * step
      return `${(Math.cos(ang) * r).toFixed(2)} ${(Math.sin(ang) * r).toFixed(2)}`
    }
    pts.push(at(0, inner), at(0.12, outer), at(0.42, outer), at(0.54, inner))
  }
  return `M${pts.join('L')}Z`
}

/** Un engranaje de chapa con contorno negro, girando a la velocidad que le toque según sus dientes. */
function Gear({ teeth, r, x, y, dir, color = 'steel', className = '' }: { teeth: number; r: number; x: string; y: string; dir: 1 | -1; color?: 'steel' | 'brass'; className?: string }) {
  const inner = r - Math.max(10, r * 0.14)
  const fill = color === 'brass' ? 'url(#taller-laton)' : 'url(#taller-acero)'
  const holes = r > 60 ? 6 : 0
  return (
    <motion.svg
      viewBox={`${-r - 4} ${-r - 4} ${2 * r + 8} ${2 * r + 8}`}
      width={2 * r + 8}
      height={2 * r + 8}
      className={`absolute ${className}`}
      style={{ left: x, top: y, translateX: '-50%', translateY: '-50%' }}
      animate={{ rotate: dir * 360 }}
      transition={{ duration: teeth * 2.2, repeat: Infinity, ease: 'linear' }}
    >
      <path d={gearPath(teeth, r, inner)} fill={fill} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <circle r={inner - r * 0.12} fill="none" stroke="rgba(27,27,47,0.35)" strokeWidth="3" />
      {Array.from({ length: holes }, (_, i) => {
        const a = (i / holes) * Math.PI * 2
        const d = (inner - r * 0.12) * 0.58
        return <circle key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d} r={r * 0.11} fill="#3b1912" stroke={INK} strokeWidth="3" />
      })}
      <circle r={r * 0.18} fill="#3a3f47" stroke={INK} strokeWidth="4" />
      <circle r={r * 0.06} fill="#c9ced3" />
    </motion.svg>
  )
}

/**
 * Engranajes de la pared, en dos grupos que engranan entre sí: cada pareja gira en sentidos
 * opuestos y a velocidades inversas a su número de dientes.
 */
function Gears() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden opacity-90 compact:opacity-40">
      <svg width="0" height="0" className="absolute">
        <defs>
          <linearGradient id="taller-acero" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#c9ced3" />
            <stop offset="1" stopColor="#6e757c" />
          </linearGradient>
          <linearGradient id="taller-laton" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#e8c16a" />
            <stop offset="1" stopColor="#9a6b22" />
          </linearGradient>
        </defs>
      </svg>
      {/* abajo a la izquierda */}
      <Gear teeth={18} r={150} x="-2%" y="96%" dir={1} />
      <Gear teeth={10} r={78} x="calc(-2% + 192px)" y="calc(96% - 100px)" dir={-1} color="brass" />
      {/* arriba a la derecha */}
      <Gear teeth={14} r={120} x="101%" y="24%" dir={-1} color="brass" />
      <Gear teeth={8} r={62} x="calc(101% - 158px)" y="calc(24% + 58px)" dir={1} />
      {/* abajo a la derecha, pequeño */}
      <Gear teeth={9} r={56} x="97%" y="92%" dir={1} />
    </div>
  )
}
