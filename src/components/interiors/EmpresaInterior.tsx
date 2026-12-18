import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { PROJECTS, type Project, type ProjectIcon, type ProjectLink } from '../../data/proyectos'
import ExitButton from './ExitButton'
import { useLang } from '../../lib/i18n'

interface Props {
  onExit: () => void
}

const num = (i: number) => String(i + 1).padStart(2, '0')

/**
 * La Empresa abre un dossier con los proyectos de Javier: un índice a la izquierda y una
 * sección por proyecto a la derecha. El índice marca el proyecto que se está leyendo y
 * lleva a cualquiera de ellos con un clic. Los datos están en src/data/proyectos.ts.
 */
export default function EmpresaInterior({ onExit }: Props) {
  const { t, pick } = useLang()
  const reduce = useReducedMotion()
  const scrollRef = useRef<HTMLDivElement>(null)
  const sectionsRef = useRef<(HTMLElement | null)[]>([])
  const chipsRef = useRef<(HTMLButtonElement | null)[]>([])
  const [active, setActive] = useState(0)

  // el proyecto activo es el último cuya cabecera ya ha pasado por arriba; al llegar al final, el último
  const updateActive = useCallback(() => {
    const root = scrollRef.current
    if (!root) return
    const top = root.getBoundingClientRect().top
    let current = 0
    sectionsRef.current.forEach((el, i) => {
      if (el && el.getBoundingClientRect().top - top <= 140) current = i
    })
    if (root.scrollTop + root.clientHeight >= root.scrollHeight - 4) current = PROJECTS.length
    setActive(current)
  }, [])

  useEffect(() => {
    updateActive()
    window.addEventListener('resize', updateActive)
    return () => window.removeEventListener('resize', updateActive)
  }, [updateActive])

  // en el móvil el índice es una fila de pastillas: la activa se mantiene a la vista
  useEffect(() => {
    chipsRef.current[active]?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' })
  }, [active, reduce])

  const goTo = (i: number) => {
    const root = scrollRef.current
    const el = sectionsRef.current[i]
    if (!root || !el) return
    const offset = el.getBoundingClientRect().top - root.getBoundingClientRect().top + root.scrollTop - 24
    root.scrollTo({ top: offset, behavior: reduce ? 'auto' : 'smooth' })
    el.querySelector<HTMLElement>('h3')?.focus({ preventScroll: true })
  }

  return (
    <div className="fixed inset-0 flex flex-col items-center overflow-hidden bg-[#f6dfb0] px-6 pt-20 compact:bg-ink compact:px-3 compact:pt-16 compact:pb-[calc(var(--safe-bottom)+12px)]">
      <OfficeRoom />

      {/* la pantalla grande de la sala de reuniones */}
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 26 }}
        className="relative z-10 flex min-h-0 w-[min(1180px,80vw)] flex-1 flex-col items-center compact:w-full"
      >
      <div className="relative flex min-h-0 w-full max-h-[860px] flex-1 rounded-[26px] border-4 border-ink bg-ink p-3 shadow-[10px_10px_0_rgba(27,27,47,0.3)] compact:rounded-2xl compact:border-0 compact:p-0 compact:shadow-none">
      {/* led de encendido */}
      <span aria-hidden="true" className="absolute -bottom-[3px] left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-mint shadow-[0_0_6px_var(--color-mint)] compact:hidden" />
      <motion.section
        aria-label={t('Proyectos de Javier Aguayo', "Javier Aguayo's projects")}
        initial={{ opacity: 0, filter: 'brightness(2.2)' }}
        animate={{ opacity: [0, 1, 0.8, 1], filter: 'brightness(1)' }}
        transition={{ duration: 0.6, delay: 0.15, times: [0, 0.4, 0.6, 1], ease: 'easeOut' }}
        className="relative flex min-h-0 w-full flex-1 flex-col overflow-hidden rounded-[14px] bg-cream compact:rounded-2xl compact:border-4 compact:border-ink"
      >
        <header className="flex shrink-0 items-center gap-3 border-b-4 border-ink bg-ink px-5 py-3 text-cream compact:px-4 compact:py-2.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border-[3px] border-cream bg-sky compact:h-8 compact:w-8">
            <svg viewBox="0 0 24 24" className="h-6 w-6 compact:h-5 compact:w-5" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinejoin="round">
              <rect x="3" y="7" width="18" height="13" rx="2" />
              <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18" />
            </svg>
          </span>
          <div className="min-w-0">
            <p className="m-0 text-xs font-bold tracking-[0.2em] text-cream/60 uppercase">{t('La Empresa', 'The Company')}</p>
            <h2 className="m-0 font-display text-2xl uppercase leading-none tracking-wide compact:text-xl">
              {t('Proyectos', 'Projects')}
              <span className="ml-3 align-middle font-sans text-sm font-bold tracking-normal text-cream/50 normal-case">
                {t(`${PROJECTS.length} y subiendo`, `${PROJECTS.length} and counting`)}
              </span>
            </h2>
          </div>
        </header>

        {/* índice en pastillas, solo en pantallas pequeñas */}
        <nav aria-label={t('Índice de proyectos', 'Project index')} className="hidden shrink-0 border-b-4 border-ink bg-white compact:block">
          <ol className="no-scrollbar m-0 flex list-none gap-2 overflow-x-auto px-3 py-2.5">
            {PROJECTS.map((p, i) => (
              <li key={p.id} className="shrink-0">
                <button
                  ref={(el) => {
                    chipsRef.current[i] = el
                  }}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-current={active === i ? 'true' : undefined}
                  className={`cursor-pointer rounded-full border-[3px] border-ink px-3 py-1 text-sm font-bold whitespace-nowrap text-ink transition-colors outline-none focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-sky ${
                    active === i ? 'bg-sun' : 'bg-cream'
                  }`}
                >
                  {num(i)} · {pick(p, 'name')}
                </button>
              </li>
            ))}
            <li className="shrink-0">
              <button
                ref={(el) => {
                  chipsRef.current[PROJECTS.length] = el
                }}
                type="button"
                onClick={() => goTo(PROJECTS.length)}
                aria-current={active === PROJECTS.length ? 'true' : undefined}
                className={`cursor-pointer rounded-full border-[3px] border-dashed border-ink px-3 py-1 text-sm font-bold whitespace-nowrap text-ink outline-none focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-sky ${
                  active === PROJECTS.length ? 'bg-sun' : 'bg-cream'
                }`}
              >
                {t('Próximos', 'Coming next')}
              </button>
            </li>
          </ol>
        </nav>

        <div className="flex min-h-0 flex-1">
          {/* índice lateral en el ordenador */}
          <nav aria-label={t('Índice de proyectos', 'Project index')} className="w-72 shrink-0 overflow-y-auto border-r-4 border-ink bg-white/60 p-4 compact:hidden lg:w-80">
            <ol className="m-0 flex list-none flex-col gap-2 p-0">
              {PROJECTS.map((p, i) => {
                const on = active === i
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => goTo(i)}
                      aria-current={on ? 'true' : undefined}
                      className={`group flex w-full cursor-pointer items-center gap-3 rounded-xl border-[3px] px-3 py-2 text-left text-ink transition-[background-color,border-color,box-shadow,transform] outline-none focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-sky ${
                        on
                          ? 'border-ink bg-cream shadow-[3px_3px_0_var(--color-ink)]'
                          : 'border-transparent bg-transparent hover:border-ink/30 hover:bg-cream/70'
                      }`}
                    >
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-[3px] border-ink font-display text-base leading-none"
                        style={{ background: p.color }}
                      >
                        {num(i)}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[15px] font-bold leading-tight">{pick(p, 'name')}</span>
                        <span className="block truncate text-xs font-semibold text-ink/55">{pick(p, 'period')}</span>
                      </span>
                    </button>
                  </li>
                )
              })}
              <li>
                <button
                  type="button"
                  onClick={() => goTo(PROJECTS.length)}
                  aria-current={active === PROJECTS.length ? 'true' : undefined}
                  className={`flex w-full cursor-pointer items-center gap-3 rounded-xl border-[3px] border-dashed px-3 py-2 text-left text-ink transition-colors outline-none focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-sky ${
                    active === PROJECTS.length ? 'border-ink bg-cream' : 'border-ink/30 bg-transparent hover:bg-cream/70'
                  }`}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-[3px] border-dashed border-ink bg-white font-display text-xl leading-none">+</span>
                  <span className="min-w-0">
                    <span className="block text-[15px] font-bold leading-tight">{t('Próximos proyectos', 'Coming next')}</span>
                    <span className="block text-xs font-semibold text-ink/55">{t('En el horno', 'In the oven')}</span>
                  </span>
                </button>
              </li>
            </ol>
          </nav>

          <div ref={scrollRef} onScroll={updateActive} className="min-w-0 flex-1 overflow-y-auto overscroll-contain px-8 py-7 compact:px-3 compact:py-4 lg:px-10">
            <div className="mx-auto flex max-w-[860px] flex-col gap-9 compact:gap-6">
              {PROJECTS.map((p, i) => (
                <ProjectSection
                  key={p.id}
                  project={p}
                  index={i}
                  ref={(el) => {
                    sectionsRef.current[i] = el
                  }}
                />
              ))}
              <ComingSoonCard
                index={PROJECTS.length}
                ref={(el) => {
                  sectionsRef.current[PROJECTS.length] = el
                }}
              />
            </div>
          </div>
        </div>
      </motion.section>
      </div>
      {/* pie de la pantalla */}
      <div aria-hidden="true" className="h-7 w-24 shrink-0 border-x-4 border-ink bg-[#3a3a55] compact:hidden" />
      <div aria-hidden="true" className="h-3 w-56 shrink-0 rounded-t-lg border-4 border-b-0 border-ink bg-[#3a3a55] compact:hidden" />
      </motion.div>
      {/* la mesa de reuniones */}
      <div aria-hidden="true" className="relative z-10 h-16 w-full shrink-0 compact:hidden" />

      <ExitButton onExit={onExit} />
    </div>
  )
}

function ProjectSection({ project: p, index, ref }: { project: Project; index: number; ref: (el: HTMLElement | null) => void }) {
  const { t, pick } = useLang()
  const highlights = pick(p, 'highlights') ?? []
  const stack = pick(p, 'stack')
  const rich = highlights.length > 0 || !!p.stats?.length

  return (
    <motion.article
      ref={ref}
      aria-labelledby={`proyecto-${p.id}`}
      initial={{ y: 24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 26, delay: Math.min(index, 3) * 0.07 + 0.1 }}
      className="scroll-mt-6 overflow-hidden rounded-2xl border-4 border-ink bg-white shadow-[6px_6px_0_var(--color-ink)] compact:shadow-[4px_4px_0_var(--color-ink)]"
    >
      {/* cabecera con el color del proyecto */}
      <header className="flex items-center gap-4 border-b-4 border-ink px-6 py-5 compact:gap-3 compact:px-4 compact:py-4" style={{ background: p.color }}>
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border-4 border-ink bg-cream shadow-[3px_3px_0_var(--color-ink)] compact:h-12 compact:w-12">
          <Icon name={p.icon} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="m-0 font-display text-sm leading-none tracking-wider text-ink/70">
            {t('Proyecto', 'Project')} {num(index)}
          </p>
          <h3
            id={`proyecto-${p.id}`}
            tabIndex={-1}
            className="m-0 mt-1 font-display text-3xl uppercase leading-[1.05] tracking-wide text-ink outline-none compact:text-2xl"
          >
            {pick(p, 'name')}
          </h3>
          <p className="m-0 mt-1.5 text-[15px] font-semibold leading-snug text-ink/80 compact:text-sm">{pick(p, 'tagline')}</p>
        </div>
      </header>

      <div className="flex flex-col gap-5 px-6 py-5 compact:gap-4 compact:px-4 compact:py-4">
        {/* papel, fechas y estado */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm font-bold text-ink">
          {p.role && <span>{pick(p, 'role')}</span>}
          {p.role && p.period && (
            <span aria-hidden="true" className="text-ink/30">
              ·
            </span>
          )}
          {p.period && <span className="text-ink/60">{pick(p, 'period')}</span>}
          <span className="rounded-full border-[3px] border-ink bg-cream px-2.5 py-0.5 text-xs uppercase tracking-wide">{pick(p, 'status')}</span>
        </div>

        <div className={rich ? 'grid grid-cols-[minmax(0,1fr)_auto] gap-6 max-lg:grid-cols-1 compact:gap-4' : ''}>
          <div className="flex flex-col gap-4">
            <p className="m-0 text-base leading-relaxed text-ink/90 compact:text-[15px]">{pick(p, 'summary')}</p>
            {highlights.length > 0 && (
              <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
                {highlights.map((h) => (
                  <li key={h} className="flex gap-3 text-[15px] leading-snug text-ink/85 compact:text-sm">
                    <span aria-hidden="true" className="mt-1.5 h-3 w-3 shrink-0 rotate-45 border-2 border-ink" style={{ background: p.color }} />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {p.stats && p.stats.length > 0 && (
            <dl className="m-0 grid w-56 auto-rows-min grid-cols-1 gap-3 self-start max-lg:w-full max-lg:grid-cols-3 max-sm:grid-cols-2">
              {p.stats.map((s) => (
                <div key={s.label} className="rounded-xl border-[3px] border-ink bg-cream px-4 py-3 shadow-[3px_3px_0_var(--color-ink)]">
                  <dt className="sr-only">{pick(s, 'label')}</dt>
                  <dd className="m-0 font-display text-2xl leading-none text-ink">{s.value}</dd>
                  <dd className="m-0 mt-1 text-xs font-bold leading-tight text-ink/60">{pick(s, 'label')}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <ul aria-label={t('Tecnologías', 'Tech stack')} className="m-0 flex list-none flex-wrap gap-2 p-0">
            {stack.map((s) => (
              <li key={s} className="rounded-lg border-2 border-ink/80 bg-cream px-2.5 py-1 text-xs font-bold text-ink">
                {s}
              </li>
            ))}
          </ul>
          {p.links.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {p.links.map((l) => (
                <LinkButton key={l.url} link={l} project={pick(p, 'name')} />
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.article>
  )
}

function ComingSoonCard({ index, ref }: { index: number; ref: (el: HTMLElement | null) => void }) {
  const { t } = useLang()
  return (
    <motion.article
      ref={ref}
      aria-labelledby="proyecto-proximos"
      initial={{ y: 24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 26, delay: Math.min(index, 3) * 0.07 + 0.1 }}
      className="flex items-center gap-5 rounded-2xl border-4 border-dashed border-ink/50 bg-[repeating-linear-gradient(135deg,transparent_0_18px,rgba(255,210,63,0.18)_18px_36px)] px-6 py-7 compact:gap-3 compact:px-4 compact:py-5"
    >
      <span aria-hidden="true" className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border-4 border-dashed border-ink bg-white font-display text-4xl leading-none text-ink/70 compact:h-12 compact:w-12 compact:text-3xl">
        +
      </span>
      <div className="min-w-0">
        <h3 id="proyecto-proximos" tabIndex={-1} className="m-0 font-display text-2xl uppercase leading-none tracking-wide text-ink/80 outline-none compact:text-xl">
          {t('Próximos proyectos', 'Coming next')}
        </h3>
        <p className="m-0 mt-2 text-[15px] font-semibold leading-snug text-ink/60 compact:text-sm">
          {t('Hay más en el horno. Esta sala se irá llenando.', "There's more in the oven. This room will keep filling up.")}
        </p>
      </div>
    </motion.article>
  )
}

function LinkButton({ link, project }: { link: ProjectLink; project: string }) {
  const { t, pick } = useLang()
  const label = pick(link, 'label')
  return (
    <a
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label}: ${project} ${t('(se abre en otra pestaña)', '(opens in a new tab)')}`}
      className={`flex items-center gap-2 rounded-xl border-[3px] border-ink px-4 py-2 font-display text-base uppercase leading-none tracking-wide no-underline shadow-[3px_3px_0_var(--color-ink)] transition-transform outline-none hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0_var(--color-ink)] focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-sky ${
        link.kind === 'github' ? 'bg-ink text-cream' : 'bg-sun text-ink'
      }`}
    >
      {link.kind === 'github' ? (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
          <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={3} aria-hidden="true">
          <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
      {label}
    </a>
  )
}

/** Iconos de trazo grueso, a juego con el contorno negro de los dibujos. */
function Icon({ name }: { name: ProjectIcon }) {
  const common = {
    viewBox: '0 0 48 48',
    className: 'h-10 w-10 compact:h-8 compact:w-8',
    fill: 'none',
    stroke: 'var(--color-ink)',
    strokeWidth: 3.5,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }
  switch (name) {
    case 'chart':
      return (
        <svg {...common}>
          <path d="M6 42h36" />
          <rect x="9" y="26" width="7" height="12" fill="var(--color-berry)" />
          <rect x="20.5" y="18" width="7" height="20" fill="var(--color-sun)" />
          <rect x="32" y="10" width="7" height="28" fill="var(--color-mint)" />
          <path d="M8 18l10-7 8 4 14-9" />
        </svg>
      )
    case 'shield':
      return (
        <svg {...common}>
          <path d="M24 4l16 6v12c0 10-7 18-16 22C15 40 8 32 8 22V10z" fill="var(--color-sky)" />
          <path d="M16 24l6 6 11-12" strokeWidth={4.5} />
        </svg>
      )
    case 'news':
      return (
        <svg {...common}>
          <rect x="5" y="8" width="28" height="32" rx="2" fill="var(--color-cream)" />
          <path d="M10 15h18M10 21h18M10 27h11" strokeWidth={3} />
          <circle cx="32" cy="30" r="8" fill="var(--color-mint)" />
          <path d="M38 36l6 6" strokeWidth={4.5} />
        </svg>
      )
  }
}

/**
 * La sala de reuniones de La Empresa, dibujada con formas planas y contorno grueso:
 * pared con zócalo, dos ventanales con la ciudad, la mesa delante y algún detalle encima.
 * Solo decora: en el móvil desaparece y queda la pantalla sola.
 */
function OfficeRoom() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 compact:hidden">
      {/* zócalo de madera */}
      <div className="absolute inset-x-0 bottom-0 h-[34%] border-t-4 border-ink bg-[#e2b872]">
        <div className="absolute inset-x-0 top-0 h-3 border-b-4 border-ink bg-[#f0cd8a]" />
        <div className="absolute inset-0 top-3 bg-[repeating-linear-gradient(90deg,transparent_0_118px,rgba(27,27,47,0.18)_118px_122px)]" />
      </div>

      <Window side="left" />
      <Window side="right" />

      {/* lámparas colgantes */}
      {['30%', '70%'].map((x) => (
        <div key={x} className="absolute top-0 flex -translate-x-1/2 flex-col items-center" style={{ left: x }}>
          <div className="h-10 w-1 bg-ink" />
          <div className="h-8 w-20 rounded-t-full border-4 border-ink bg-berry" />
          <div className="h-3 w-10 rounded-b-full bg-sun/90 shadow-[0_8px_30px_12px_rgba(255,210,63,0.35)]" />
        </div>
      ))}

      {/* la mesa */}
      <div className="absolute inset-x-[-2%] bottom-0 z-20 h-[78px]">
        <div className="absolute inset-x-0 top-0 h-5 rounded-t-[18px] border-4 border-ink bg-[#a8683f]" />
        <div className="absolute inset-x-0 top-4 bottom-0 border-x-4 border-t-4 border-ink bg-[#7d4a2c]" />
        {/* taza */}
        <div className="absolute bottom-[56px] left-[9%] h-12 w-10 rounded-b-xl border-4 border-ink bg-cream">
          <div className="absolute top-2 -right-4 h-6 w-4 rounded-r-full border-4 border-l-0 border-ink" />
          <div className="absolute inset-x-1 top-1 h-2 rounded-full bg-[#6b3f22]" />
        </div>
        {/* planta */}
        <div className="absolute bottom-[56px] left-[3%] flex flex-col items-center">
          <div className="relative h-16 w-16">
            <div className="absolute bottom-0 left-1 h-12 w-6 -rotate-[25deg] rounded-[50%] border-4 border-ink bg-mint" />
            <div className="absolute bottom-1 left-5 h-16 w-6 rounded-[50%] border-4 border-ink bg-mint" />
            <div className="absolute right-1 bottom-0 h-12 w-6 rotate-[25deg] rounded-[50%] border-4 border-ink bg-mint" />
          </div>
          <div className="-mt-1 h-10 w-14 rounded-b-xl border-4 border-ink bg-berry" />
        </div>
        {/* carpetas */}
        <div className="absolute right-[5%] bottom-[56px] flex flex-col items-end">
          <div className="h-4 w-28 -rotate-3 rounded border-4 border-ink bg-sky" />
          <div className="h-4 w-32 rotate-2 rounded border-4 border-ink bg-sun" />
          <div className="h-4 w-28 rounded border-4 border-ink bg-berry" />
        </div>
      </div>
    </div>
  )
}

function Window({ side }: { side: 'left' | 'right' }) {
  return (
    <div
      className={`absolute top-[15%] h-[46%] w-[26%] overflow-hidden rounded-t-[22px] border-[6px] border-ink bg-[#9ad8f2] ${side === 'left' ? 'left-[2%]' : 'right-[2%]'}`}
    >
      {/* la ciudad al fondo */}
      <svg viewBox="0 0 200 120" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full">
        <circle cx={side === 'left' ? 40 : 160} cy="30" r="14" fill="#ffd23f" />
        <path
          d="M0 120V78h18V60h16v18h10V48h22v30h12V66h18v-22h20v34h12V58h16v20h14V70h18v50z"
          fill="#4d9de0"
          stroke="#1b1b2f"
          strokeWidth="3"
          transform={side === 'right' ? 'translate(200 0) scale(-1 1)' : undefined}
        />
        <path d="M0 120V96h200v24z" fill="#3bceac" stroke="#1b1b2f" strokeWidth="3" />
      </svg>
      {/* marco en cruz */}
      <div className="absolute inset-y-0 left-1/2 w-[6px] -translate-x-1/2 bg-ink" />
      <div className="absolute inset-x-0 top-[45%] h-[6px] bg-ink" />
      {/* persiana medio bajada */}
      <div className="absolute inset-x-0 top-0 h-[22%] border-b-[6px] border-ink bg-[repeating-linear-gradient(180deg,#fff6e3_0_9px,#e8d9bb_9px_12px)]" />
    </div>
  )
}
