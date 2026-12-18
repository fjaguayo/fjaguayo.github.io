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
    if (root.scrollTop + root.clientHeight >= root.scrollHeight - 4) current = PROJECTS.length - 1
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
    <div className="fixed inset-0 flex px-6 pt-20 pb-6 compact:px-3 compact:pt-16 compact:pb-[calc(var(--safe-bottom)+12px)]">
      {/* la ciudad se queda detrás, oscurecida; un clic fuera del dossier vuelve */}
      <button
        type="button"
        aria-label={t('Cerrar los proyectos', 'Close projects')}
        tabIndex={-1}
        onClick={onExit}
        className="fixed inset-0 cursor-default border-0 bg-ink/60 backdrop-blur-sm"
      />

      <motion.section
        aria-label={t('Proyectos de Javier Aguayo', "Javier Aguayo's projects")}
        initial={{ y: 40, scale: 0.94, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 26 }}
        className="relative m-auto flex h-full max-h-[900px] w-[min(1240px,94vw)] flex-col overflow-hidden rounded-2xl border-4 border-ink bg-cream shadow-[8px_8px_0_var(--color-ink)] compact:w-full compact:shadow-[5px_5px_0_var(--color-ink)]"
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
                {t(`${PROJECTS.length} en total`, `${PROJECTS.length} in total`)}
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
              <p className="m-0 pb-2 text-center text-sm font-semibold text-ink/50">
                {t('Más proyectos en camino.', 'More projects on the way.')}
              </p>
            </div>
          </div>
        </div>
      </motion.section>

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
          <span>{pick(p, 'role')}</span>
          <span aria-hidden="true" className="text-ink/30">
            ·
          </span>
          <span className="text-ink/60">{pick(p, 'period')}</span>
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
    case 'team':
      return (
        <svg {...common}>
          <circle cx="24" cy="15" r="6" fill="var(--color-sun)" />
          <circle cx="11" cy="20" r="4.5" fill="var(--color-sky)" />
          <circle cx="37" cy="20" r="4.5" fill="var(--color-sky)" />
          <path d="M14 40c0-6 4.5-11 10-11s10 5 10 11z" fill="var(--color-sun)" />
          <path d="M3 38c0-5 3.5-9 8-9 1.6 0 3 .4 4.3 1.2M45 38c0-5-3.5-9-8-9-1.6 0-3 .4-4.3 1.2" />
        </svg>
      )
    case 'rescue':
      return (
        <svg {...common}>
          <rect x="8" y="14" width="32" height="16" rx="3" fill="var(--color-sun)" />
          <path d="M24 17v10M19 22h10" stroke="var(--color-berry)" />
          <rect x="5" y="31" width="38" height="10" rx="5" fill="var(--color-cream)" />
          <circle cx="12" cy="36" r="2" />
          <circle cx="24" cy="36" r="2" />
          <circle cx="36" cy="36" r="2" />
          <path d="M32 14V7h6" />
        </svg>
      )
    case 'turtlebot':
      return (
        <svg {...common}>
          <ellipse cx="24" cy="36" rx="17" ry="6" fill="var(--color-mint)" />
          <path d="M10 33V25M38 33V25M16 30V16M32 30V16" />
          <ellipse cx="24" cy="24" rx="14" ry="4.5" fill="var(--color-cream)" />
          <ellipse cx="24" cy="13" rx="10" ry="3.5" fill="var(--color-cream)" />
          <circle cx="24" cy="8" r="2.5" fill="var(--color-berry)" />
        </svg>
      )
    case 'vision':
      return (
        <svg {...common}>
          <path d="M6 14V6h8M34 6h8v8M42 34v8h-8M14 42H6v-8" stroke="var(--color-berry)" />
          <path d="M9 24s6-10 15-10 15 10 15 10-6 10-15 10S9 24 9 24z" fill="var(--color-cream)" />
          <circle cx="24" cy="24" r="5" fill="var(--color-sky)" />
        </svg>
      )
    case 'scara':
      return (
        <svg {...common}>
          <rect x="6" y="36" width="14" height="6" rx="1" fill="var(--color-sky)" />
          <path d="M13 36V22" />
          <path d="M13 18l14-6 12 8" strokeWidth={5} stroke="var(--color-ink)" />
          <circle cx="13" cy="19" r="3.5" fill="var(--color-sun)" />
          <circle cx="27" cy="12" r="3" fill="var(--color-sun)" />
          <path d="M39 20v10" />
          <ellipse cx="39" cy="36" rx="4" ry="5" fill="var(--color-cream)" />
        </svg>
      )
    case 'city':
      return (
        <svg {...common}>
          <path d="M4 42h40" />
          <rect x="7" y="22" width="11" height="20" fill="var(--color-berry)" />
          <rect x="18" y="10" width="13" height="32" fill="var(--color-sun)" />
          <rect x="31" y="18" width="10" height="24" fill="var(--color-mint)" />
          <path d="M22 16h5M22 22h5M22 28h5M11 28h3M11 34h3M34 24h4M34 30h4" strokeWidth={2.5} />
        </svg>
      )
  }
}
