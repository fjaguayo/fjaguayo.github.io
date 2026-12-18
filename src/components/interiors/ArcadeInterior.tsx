import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ARCADE_HIT, DND_URL, LABELS, LABELS_EN, PLACEMENTS, STAGE, arcadeUrl, type ArcadeObjectId, type ArcadePlacement } from '../../data/arcade'
import ExitButton from './ExitButton'
import { useLang } from '../../lib/i18n'
import { useFonts } from '../../lib/useFonts'

const NEON = "'Tilt Neon', system-ui, sans-serif"

const MusicMenu = lazy(() => import('../arcade/MusicMenu'))
const GamesMenu = lazy(() => import('../arcade/GamesMenu'))

// Editor de colocación: en desarrollo con ?arcade-edit, o en un build de vista previa
// hecho con VITE_ARCADE_EDITOR=1 (ahí está siempre activo). En la web publicada no existe.
const PREVIEW_EDITOR = import.meta.env.VITE_ARCADE_EDITOR === '1'
const ArcadeEditor = import.meta.env.DEV || PREVIEW_EDITOR ? lazy(() => import('../arcade/ArcadeEditor')) : null
const editing = !!ArcadeEditor && (PREVIEW_EDITOR || new URLSearchParams(window.location.search).has('arcade-edit'))

interface Props {
  onExit: () => void
}

type Menu = 'music' | 'games'

const ratio = STAGE.width / STAGE.height

/** Alto de una pieza en % del alto del escenario. */
export const heightPct = (p: ArcadePlacement) => {
  const size = p.id === 'sala' ? ARCADE_HIT.sala : ARCADE_HIT[p.id]
  return p.width * (size.height / size.width) * ratio
}

// en el editor, lo colocado se guarda en este navegador para no perderlo al recargar
// la clave cambia cuando cambian las posiciones de partida, para no recuperar un borrador viejo
const DRAFT_KEY = `fjah-arcade-colocacion-${JSON.stringify(PLACEMENTS).length}-${PLACEMENTS.map((p) => p.x + p.y).join('-')}`
function loadDraft(): ArcadePlacement[] | null {
  try {
    const raw = localStorage.getItem(DRAFT_KEY)
    const list = raw ? (JSON.parse(raw) as ArcadePlacement[]) : null
    return list && list.length === PLACEMENTS.length ? list : null
  } catch {
    return null
  }
}
function saveDraft(list: ArcadePlacement[]) {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(list))
  } catch {
    /* sin almacenamiento: no pasa nada */
  }
}

/** El Salón Recreativo: una sala con neones y tres objetos que se pueden tocar. */
export default function ArcadeInterior({ onExit }: Props) {
  useFonts('Tilt+Neon')
  const [placements, setPlacements] = useState(() => (editing ? loadDraft() : null) ?? PLACEMENTS)
  useEffect(() => {
    if (editing) saveDraft(placements)
  }, [placements])
  const [menu, setMenu] = useState<Menu | null>(null)
  const { t } = useLang()
  const [toast, setToast] = useState(false)
  const scroller = useRef<HTMLDivElement>(null)
  const opener = useRef<HTMLElement | null>(null)

  // en el móvil en vertical la sala se ve más grande y se recorre deslizando: se empieza por el centro
  useLayoutEffect(() => {
    const el = scroller.current
    if (!el) return
    el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2
  }, [])

  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(false), 2600)
    return () => window.clearTimeout(t)
  }, [toast])

  const open = (id: ArcadeObjectId, el: HTMLElement) => {
    opener.current = el
    if (id === 'vinilo') setMenu('music')
    else if (id === 'recreativa') setMenu('games')
    else setToast(true) // la mesa sin enlace todavía
  }

  const closeMenu = useCallback(() => setMenu(null), [])
  const room = placements.find((p) => p.id === 'sala')!

  return (
    <>
      <div
        inert={!!menu}
        className="fixed inset-0 flex flex-col items-center justify-center overflow-hidden px-4 pt-[calc(var(--safe-top)+14px)] pb-4 compact:px-2 compact:pt-16 compact:pb-[calc(var(--safe-bottom)+8px)]"
        style={{ background: 'radial-gradient(ellipse 80% 70% at 50% 45%, #241743 0%, #120b22 60%, #07040f 100%)' }}
      >
        {/* reflejos de neón en la pared y líneas de pantalla CRT muy suaves */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse 40% 30% at 15% 20%, rgba(255,60,200,.16), transparent 70%), radial-gradient(ellipse 40% 35% at 88% 70%, rgba(40,200,255,.13), transparent 70%)' }} />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] opacity-[.18] mix-blend-overlay" style={{ backgroundImage: 'repeating-linear-gradient(180deg, rgba(0,0,0,.9) 0 1px, transparent 1px 3px)' }} />

        <NeonSign />

        <motion.section
          aria-label={t('Salón recreativo: música, juegos y DnD', 'Arcade: music, games and DnD')}
          initial={{ y: 40, scale: 0.94, opacity: 0 }}
          animate={{ y: 0, scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 320, damping: 26 }}
          className="relative mt-3 compact:w-full!"
          style={{ width: `min(1500px, 96vw, calc((100dvh - 150px) * ${ratio}))` }}
        >

          <div className="relative">
            <div ref={scroller} className="no-scrollbar compact:overflow-auto compact:overscroll-contain short:max-h-[calc(100dvh-122px)]">
              <div
                className="relative [container-type:inline-size] [--ph:min(calc(100dvh-140px),620px)] max-sm:h-[var(--ph)] max-sm:w-[calc(var(--ph)*var(--ratio))]"
                style={{
                  aspectRatio: `${STAGE.width} / ${STAGE.height}`,
                  ['--ratio' as string]: ratio,
                  // los bordes de la sala se funden con la oscuridad del local
                  WebkitMaskImage: 'radial-gradient(ellipse 72% 70% at 50% 50%, #000 62%, transparent 100%)',
                  maskImage: 'radial-gradient(ellipse 72% 70% at 50% 50%, #000 62%, transparent 100%)',
                }}
              >
                <img
                  src={arcadeUrl('sala')}
                  alt=""
                  draggable={false}
                  className="pointer-events-none absolute max-w-none"
                  style={{
                    left: `${room.x - room.width / 2}%`,
                    top: `${room.y - heightPct(room)}%`,
                    width: `${room.width}%`,
                  }}
                />
                {placements
                  .filter((p): p is ArcadePlacement & { id: ArcadeObjectId } => p.id !== 'sala')
                  .map((p) => (
                    <ObjectSprite key={p.id} p={p} onOpen={(el) => open(p.id, el)} />
                  ))}
                {editing && ArcadeEditor && (
                  <Suspense fallback={null}>
                    <ArcadeEditor placements={placements} onChange={setPlacements} />
                  </Suspense>
                )}
              </div>
            </div>

            <AnimatePresence>
              {toast && (
                <motion.p
                  role="status"
                  className="absolute bottom-4 left-1/2 z-[20000] m-0 rounded-md border-2 border-[#ff5ec8] bg-[#0d0818]/90 px-4 py-2 text-center text-lg leading-none tracking-wide text-[#ffd9f3] shadow-[0_0_14px_rgba(255,94,200,.6),inset_0_0_10px_rgba(255,94,200,.3)]"
                  style={{ fontFamily: NEON }}
                  initial={{ opacity: 0, y: 12, x: '-50%' }}
                  animate={{ opacity: 1, y: 0, x: '-50%' }}
                  exit={{ opacity: 0, y: 6, x: '-50%' }}
                >
                  {t('Mi página de DnD llegará pronto', 'My DnD page is coming soon')}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </motion.section>

        <ExitButton onExit={onExit} />
      </div>

      <AnimatePresence onExitComplete={() => opener.current?.focus({ preventScroll: true })}>
        {menu && (
          <Suspense key={menu} fallback={<div className="fixed inset-0 z-[60] bg-[#02040c]" />}>
            {menu === 'music' ? <MusicMenu onClose={closeMenu} /> : <GamesMenu onClose={closeMenu} />}
          </Suspense>
        )}
      </AnimatePresence>
    </>
  )
}

/** Letrero de neón del local: rosa, con un parpadeo de vez en cuando, y la pista debajo en azul. */
function NeonSign() {
  const { t } = useLang()
  return (
    <header className="relative z-[2] text-center" style={{ fontFamily: NEON }}>
      <motion.h2
        className="m-0 text-5xl leading-none tracking-[0.08em] text-[#ffe3f6] uppercase compact:text-3xl"
        style={{ textShadow: '0 0 4px #fff, 0 0 12px #ff5ec8, 0 0 26px #ff2fb6, 0 0 48px #ff2fb6' }}
        animate={{ opacity: [1, 1, 0.55, 1, 0.8, 1, 1] }}
        transition={{ duration: 5, times: [0, 0.82, 0.84, 0.86, 0.88, 0.9, 1], repeat: Infinity }}
      >
        {t('Salón recreativo', 'Arcade')}
      </motion.h2>
      <p className="m-0 mt-2 text-base tracking-[0.2em] text-[#bff6ff] uppercase compact:text-xs" style={{ textShadow: '0 0 8px rgba(94,231,255,.8)' }}>
        <span className="compact:hidden">{t('Pulsa en algo para usarlo', 'Click something to use it')}</span>
        <span className="hidden compact:inline">{t('Toca algo para usarlo', 'Tap something to use it')}</span>
      </p>
    </header>
  )
}

function ObjectSprite({ p, onOpen }: { p: ArcadePlacement & { id: ArcadeObjectId }; onOpen: (el: HTMLElement) => void }) {
  const hit = ARCADE_HIT[p.id]
  const { en, t } = useLang()
  const label = (en ? LABELS_EN : LABELS)[p.id]
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const active = hovered || focused
  const hitPath = hit.polygons.map((poly) => `M${poly.map(([x, y]) => `${x},${y}`).join('L')}Z`).join('')
  const link = p.id === 'mesa' && DND_URL

  const style = {
    left: `${p.x}%`,
    top: `${p.y}%`,
    width: `${p.width}%`,
    aspectRatio: `${hit.width} / ${hit.height}`,
    transform: 'translate(-50%, -100%)',
    zIndex: Math.round(p.y * 10) + (active ? 10000 : 0),
  }
  const className = 'pointer-events-none absolute block cursor-pointer border-0 bg-transparent p-0 outline-none'
  const handlers = {
    onFocus: (e: React.FocusEvent<HTMLElement>) => setFocused(e.currentTarget.matches(':focus-visible')),
    onBlur: () => setFocused(false),
  }

  const inner = (
    <>
      <motion.div
        className="absolute inset-0"
        style={{ transformOrigin: '50% 100%' }}
        animate={active ? { scale: 1.06, y: -5 } : { scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 380, damping: 22, mass: 0.7 }}
      >
        <div className="absolute inset-0" style={{ transform: p.flip ? 'scaleX(-1)' : undefined }}>
          <img src={arcadeUrl(p.id)} alt="" draggable={false} className="absolute inset-0 h-full w-full" />
          <img
            src={arcadeUrl(`${p.id}_hover`)}
            alt=""
            draggable={false}
            className="absolute inset-0 h-full w-full transition-opacity duration-100"
            style={{ opacity: active ? 1 : 0 }}
          />
          {/* solo el dibujo responde al ratón */}
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
            <path
              d={hitPath}
              fill="transparent"
              style={{ pointerEvents: 'auto' }}
              onPointerEnter={() => setHovered(true)}
              onPointerLeave={() => setHovered(false)}
            />
          </svg>
        </div>
      </motion.div>

      <AnimatePresence>
        {active && (
          <motion.span
            className="absolute bottom-[2%] left-1/2 whitespace-nowrap rounded-md border-2 border-[#5ee7ff] bg-[#0b0716]/85 px-[0.8em] pt-[0.3em] pb-[0.35em] leading-none tracking-wide text-[#e6fbff] uppercase shadow-[0_0_16px_rgba(94,231,255,.55),inset_0_0_10px_rgba(94,231,255,.25)] [text-shadow:0_0_8px_rgba(94,231,255,.9)]"
            style={{ x: '-50%', fontSize: 'clamp(14px, 1.45cqw, 23px)', fontFamily: NEON }}
            initial={{ opacity: 0, y: 6, scale: 0.7 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.85, transition: { duration: 0.1 } }}
            transition={{ type: 'spring', stiffness: 520, damping: 24 }}
          >
            {label}
          </motion.span>
        )}
      </AnimatePresence>
    </>
  )

  return link ? (
    <a
      href={DND_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label} ${t('(se abre en otra pestaña)', '(opens in a new tab)')}`}
      className={className}
      style={style}
      {...handlers}
    >
      {inner}
    </a>
  ) : (
    <button type="button" aria-label={label} className={className} style={style} onClick={(e) => onOpen(e.currentTarget)} {...handlers}>
      {inner}
    </button>
  )
}
