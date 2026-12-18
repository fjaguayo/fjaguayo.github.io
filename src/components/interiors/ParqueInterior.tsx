import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { MAP, PETS, PET_HIT, PLACEMENTS, parqueUrl, type Placement, type PetKind } from '../../data/mascotas'
import ExitButton from './ExitButton'
import { useLang } from '../../lib/i18n'
import { useFonts } from '../../lib/useFonts'

interface Props {
  onExit: () => void
}

const ratio = MAP.width / MAP.height

// Tipografía de jardín botánico: una serif con carácter para los rótulos y las fichas.
const SERIF = "'Fraunces', Georgia, 'Times New Roman', serif"
const FOREST = '#1f3a2b'
const PAPER = '#f4ecd8'
const BRASS = '#c9a55a'

// Grano de papel y de madera (SVG en línea, sin peticiones).
const grain = (opacity: number, freq = 0.85) =>
  `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.2 0 0 0 0 0.15 0 0 0 0 0.05 0 0 0 ${opacity} 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`

const KINDS = Object.keys(PETS) as PetKind[]
const number = (kind: PetKind) => String(KINDS.indexOf(kind) + 1).padStart(2, '0')

/**
 * El Parque: un invernadero con los terrarios de Javier en una vitrina de madera
 * y, al lado, el cuaderno de campo con todas las mascotas. Al pulsar una, se abre su ficha.
 */
export default function ParqueInterior({ onExit }: Props) {
  useFonts('Fraunces:ital,opsz,wght@0,9..144,400..800;1,9..144,400..600')
  const [open, setOpen] = useState<PetKind | null>(null)
  // la mascota resaltada: se comparte entre los terrarios y el cuaderno
  const [hover, setHover] = useState<PetKind | null>(null)
  const { t } = useLang()
  const scroller = useRef<HTMLDivElement>(null)

  // en el móvil en vertical los terrarios se ven más grandes y se recorren deslizando: se empieza por el centro
  useLayoutEffect(() => {
    const el = scroller.current
    if (!el) return
    el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2
  }, [])

  // Escape cierra primero la ficha (ExitButton escucha en window; aquí paramos antes en captura)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopImmediatePropagation()
        setOpen(null)
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [open])

  return (
    <div className="fixed inset-0 overflow-y-auto overscroll-contain text-[#f4ecd8]" style={{ fontFamily: SERIF }}>
      <Greenhouse />

      <div className="relative mx-auto flex min-h-full w-full max-w-[1500px] flex-col px-6 pt-[calc(var(--safe-top)+18px)] pb-6 compact:px-3 compact:pt-[calc(var(--safe-top)+70px)]">
        <GardenSign />

        <section
          aria-label={t('Mis mascotas', 'My pets')}
          className="mt-5 flex flex-1 items-center justify-center gap-7 max-lg:flex-col compact:mt-4 compact:gap-4"
        >
          {/* vitrina de madera con los terrarios */}
          <motion.div
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 220, damping: 24, delay: 0.05 }}
            className="relative shrink-0 rounded-[10px] p-3.5 shadow-[0_0_0_2px_#140c06,0_24px_50px_rgba(0,0,0,.55)] max-lg:w-full! compact:p-2"
            style={{
              width: `min(1080px, 100%, calc((100dvh - 190px) * ${ratio}))`,
              backgroundColor: '#5a3a22',
              backgroundImage: `${grain(0.55, 0.04)}, linear-gradient(135deg, #7a5233 0%, #4e3119 50%, #6b4529 100%)`,
            }}
          >
            <div className="relative overflow-hidden rounded-[4px] shadow-[inset_0_0_0_2px_#140c06,inset_0_8px_24px_rgba(0,0,0,.55)]">
              <div ref={scroller} className="no-scrollbar max-sm:overflow-x-auto max-sm:overscroll-contain">
                <div
                  className="relative [container-type:inline-size] [--ph:min(calc(100dvh-240px),560px)] max-sm:h-[var(--ph)] max-sm:w-[calc(var(--ph)*var(--ratio))]"
                  style={{ aspectRatio: `${MAP.width} / ${MAP.height}`, ['--ratio' as string]: ratio }}
                >
                  <img src={parqueUrl('terrarios')} alt="" draggable={false} className="absolute inset-0 h-full w-full" />
                  {PLACEMENTS.map((p, i) => (
                    <PetSprite key={i} p={p} active={hover === p.id} onHover={setHover} onOpen={() => setOpen(p.id)} />
                  ))}
                </div>
              </div>
              {/* sombra cálida de la luz del invernadero sobre el cristal */}
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_30%_0%,rgba(255,236,180,.12),transparent_60%)]" />
            </div>
            {/* placa de latón */}
            <div
              aria-hidden="true"
              className="absolute -bottom-3.5 left-1/2 -translate-x-1/2 rounded-sm px-5 py-1 text-[11px] font-semibold tracking-[0.28em] whitespace-nowrap text-[#2a1d0c] uppercase shadow-[0_2px_0_#140c06,0_4px_10px_rgba(0,0,0,.4)]"
              style={{ background: `linear-gradient(180deg, #e7cb85, ${BRASS} 55%, #9c7a35)` }}
            >
              {t('Terrarios de casa', 'Home terrariums')}
            </div>
          </motion.div>

          <FieldNotebook hover={hover} onHover={setHover} onOpen={setOpen} />
        </section>
      </div>

      <AnimatePresence>{open && <PetCard key={open} kind={open} onClose={() => setOpen(null)} />}</AnimatePresence>

      <ExitButton onExit={onExit} />
    </div>
  )
}

/** Fondo de invernadero: verde profundo, luz que entra filtrada y bruma. Solo luz y textura, nada de dibujos. */
function Greenhouse() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0">
      <div
        className="absolute inset-0"
        style={{
          backgroundColor: '#14261c',
          backgroundImage: `radial-gradient(ellipse 70% 55% at 50% -5%, rgba(255,240,190,.22), transparent 70%),
            radial-gradient(ellipse 40% 40% at 8% 30%, rgba(120,170,110,.18), transparent 70%),
            radial-gradient(ellipse 40% 45% at 95% 60%, rgba(90,150,100,.16), transparent 70%),
            linear-gradient(180deg, #24432f 0%, #172c20 55%, #0d1912 100%)`,
        }}
      />
      {/* destellos desenfocados, como luz entre hojas */}
      {[
        [12, 18, 160, 0.1],
        [26, 8, 90, 0.08],
        [78, 14, 200, 0.07],
        [90, 36, 110, 0.06],
        [6, 70, 180, 0.05],
        [64, 4, 120, 0.08],
      ].map(([x, y, s, o], i) => (
        <span
          key={i}
          className="absolute rounded-full blur-2xl"
          style={{ left: `${x}%`, top: `${y}%`, width: s, height: s, background: `rgba(255,244,200,${o})` }}
        />
      ))}
      <div className="absolute inset-0" style={{ backgroundImage: grain(0.25, 0.9), mixBlendMode: 'overlay' }} />
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 50%, transparent 50%, rgba(0,0,0,.55) 100%)' }} />
    </div>
  )
}

/** Rótulo esmaltado de jardín botánico. */
function GardenSign() {
  const { t } = useLang()
  return (
    <motion.header
      initial={{ y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 240, damping: 22 }}
      className="mx-auto rounded-[3px] p-[5px] shadow-[0_12px_28px_rgba(0,0,0,.5)]"
      style={{ background: FOREST }}
    >
      <div className="border border-[#e9dcbc]/70 px-10 py-2.5 text-center outline outline-1 outline-offset-[3px] outline-[#e9dcbc]/40 compact:px-6">
        <p className="m-0 text-[11px] font-semibold tracking-[0.42em] text-[#e9dcbc]/80 uppercase">{t('Invernadero de FJAH City', 'FJAH City Greenhouse')}</p>
        <h2 className="m-0 text-5xl leading-[1.05] font-medium text-[#f4ecd8] italic [font-variation-settings:'opsz'_144] compact:text-4xl">
          {t('El Parque', 'The Park')}
        </h2>
      </div>
    </motion.header>
  )
}

/** Cuaderno de campo: la lista de mascotas, en papel, con número de registro. */
function FieldNotebook({ hover, onHover, onOpen }: { hover: PetKind | null; onHover: (k: PetKind | null) => void; onOpen: (k: PetKind) => void }) {
  const { t, pick } = useLang()
  return (
    <motion.aside
      initial={{ x: 24, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 220, damping: 24, delay: 0.15 }}
      className="relative w-[330px] shrink-0 rounded-[3px] py-5 pr-5 pl-9 text-[#2b2214] shadow-[0_20px_44px_rgba(0,0,0,.5)] max-lg:w-full max-lg:max-w-[1080px] compact:py-4 compact:pr-3 compact:pl-7"
      style={{
        backgroundColor: PAPER,
        backgroundImage: `${grain(0.18)}, linear-gradient(180deg, rgba(255,255,255,.25), transparent 30%)`,
      }}
    >
      {/* margen rojo del cuaderno */}
      <span aria-hidden="true" className="absolute top-0 bottom-0 left-6 w-px bg-[#b5483d]/50 compact:left-5" />
      <p className="m-0 text-[11px] font-semibold tracking-[0.3em] text-[#5b4a2c] uppercase">{t('Cuaderno de campo', 'Field notebook')}</p>
      <h3 className="m-0 mt-0.5 text-[28px] leading-tight font-semibold italic">{t('Mis mascotas', 'My pets')}</h3>

      <ol className="m-0 mt-3 list-none p-0">
        {KINDS.map((k) => {
          const pet = PETS[k]
          const on = hover === k
          return (
            <li key={k}>
              <button
                type="button"
                onClick={() => onOpen(k)}
                onPointerEnter={() => onHover(k)}
                onPointerLeave={() => onHover(null)}
                onFocus={() => onHover(k)}
                onBlur={() => onHover(null)}
                className="group flex w-full cursor-pointer items-baseline gap-3 border-0 border-b border-dashed border-[#2b2214]/20 bg-transparent px-1 py-2 text-left text-[#2b2214] outline-none focus-visible:bg-[#2b2214]/8"
                style={{ fontFamily: SERIF }}
              >
                <span className={`w-6 shrink-0 text-xs font-semibold tabular-nums transition-colors ${on ? 'text-[#b5483d]' : 'text-[#2b2214]/45'}`}>{number(k)}</span>
                <span className="min-w-0 flex-1">
                  <span className={`block text-lg leading-tight font-semibold transition-transform ${on ? 'translate-x-1' : ''}`}>{pick(pet, 'name')}</span>
                  <span className="block text-sm text-[#2b2214]/65 italic">{pick(pet, 'species')}</span>
                </span>
                <svg viewBox="0 0 24 24" className={`h-4 w-4 shrink-0 self-center transition-opacity ${on ? 'opacity-80' : 'opacity-0'}`} fill="none" stroke="currentColor" strokeWidth={2}>
                  <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </li>
          )
        })}
      </ol>
      <p className="m-0 mt-3 text-[13px] text-[#2b2214]/60 italic">{t('Pasa el ratón por un nombre para encontrarlo en su terrario.', 'Hover a name to spot it in its terrarium.')}</p>
    </motion.aside>
  )
}

function PetSprite({ p, active, onHover, onOpen }: { p: Placement; active: boolean; onHover: (k: PetKind | null) => void; onOpen: () => void }) {
  const hit = PET_HIT[p.id]
  const { pick } = useLang()
  const pet = PETS[p.id]
  const name = pick(pet, 'name')
  const [focused, setFocused] = useState(false)
  const lit = active || focused
  const hitPath = hit.polygons.map((poly) => `M${poly.map(([x, y]) => `${x},${y}`).join('L')}Z`).join('')
  const rot = p.rotate ?? 0

  return (
    <button
      type="button"
      aria-label={`${name}, ${pick(pet, 'species')}`}
      onClick={onOpen}
      onFocus={(e) => setFocused(e.currentTarget.matches(':focus-visible'))}
      onBlur={() => setFocused(false)}
      className="pointer-events-none absolute block cursor-pointer border-0 bg-transparent p-0 outline-none"
      style={{
        left: `${p.x}%`,
        top: `${p.y}%`,
        width: `${p.width}%`,
        aspectRatio: `${hit.width} / ${hit.height}`,
        transform: 'translate(-50%, -100%)',
        zIndex: Math.round(p.y * 10) + (lit ? 10000 : 0),
      }}
    >
      <motion.div
        className="absolute inset-0"
        style={{ transformOrigin: '50% 100%' }}
        animate={lit ? { scale: 1.1, y: -4 } : { scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 380, damping: 22, mass: 0.7 }}
      >
        <div
          className="absolute inset-0"
          style={{ transformOrigin: '50% 100%', transform: `rotate(${rot}deg) scaleX(${p.flip ? -1 : 1})` }}
        >
          <img src={parqueUrl(p.id)} alt="" draggable={false} className="absolute inset-0 h-full w-full" />
          <img
            src={parqueUrl(`${p.id}_hover`)}
            alt=""
            draggable={false}
            className="absolute inset-0 h-full w-full transition-opacity duration-100"
            style={{ opacity: lit ? 1 : 0 }}
          />
          {/* solo el dibujo responde al ratón */}
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
            <path
              d={hitPath}
              fill="transparent"
              style={{ pointerEvents: 'auto' }}
              onPointerEnter={() => onHover(p.id)}
              onPointerLeave={() => onHover(null)}
            />
          </svg>
        </div>
      </motion.div>

      {/* etiqueta de especie, como las de un jardín botánico */}
      <AnimatePresence>
        {lit && (
          <motion.span
            className="absolute top-full left-1/2 flex flex-col items-center rounded-[2px] px-[0.8em] pt-[0.3em] pb-[0.35em] leading-none whitespace-nowrap text-[#f4ecd8] shadow-[0_6px_14px_rgba(0,0,0,.45)]"
            style={{ x: '-50%', fontFamily: SERIF, fontSize: 'clamp(13px, 1.35cqw, 22px)', background: FOREST, outline: '1px solid rgba(233,220,188,.6)', outlineOffset: '-4px' }}
            initial={{ opacity: 0, y: -4, scale: 0.85 }}
            animate={{ opacity: 1, y: 8, scale: 1 }}
            exit={{ opacity: 0, y: 2, scale: 0.9, transition: { duration: 0.1 } }}
            transition={{ type: 'spring', stiffness: 520, damping: 26 }}
          >
            <span className="font-semibold italic">{name}</span>
            <span className="mt-[0.2em] text-[0.55em] tracking-[0.2em] uppercase opacity-80">{pick(pet, 'species')}</span>
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  )
}

/** Ficha de la mascota: una página arrancada del cuaderno de campo, con su número de registro. */
function PetCard({ kind, onClose }: { kind: PetKind; onClose: () => void }) {
  const { t, pick } = useLang()
  const pet = PETS[kind]
  const name = pick(pet, 'name')
  return (
    <motion.div
      className="fixed inset-0 z-[20000] flex items-center justify-center bg-[#0b140e]/70 p-4 backdrop-blur-[3px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-label={t(`Ficha de ${name}`, `About ${name}`)}
        onClick={(e) => e.stopPropagation()}
        initial={{ y: 30, rotate: -3, opacity: 0 }}
        animate={{ y: 0, rotate: -1, opacity: 1 }}
        exit={{ y: 20, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 26 }}
        className="relative grid w-[min(640px,100%)] grid-cols-[220px_1fr] gap-6 rounded-[3px] p-7 text-[#2b2214] shadow-[0_30px_60px_rgba(0,0,0,.55)] max-sm:grid-cols-1 max-sm:gap-4 max-sm:p-5"
        style={{ fontFamily: SERIF, backgroundColor: PAPER, backgroundImage: grain(0.2) }}
      >
        {/* cinta adhesiva que sujeta la ficha */}
        <span aria-hidden="true" className="absolute -top-3 left-1/2 h-7 w-28 -translate-x-1/2 rotate-2 bg-[#e8dcb5]/80 shadow-[0_1px_3px_rgba(0,0,0,.2)]" />

        <div className="relative flex aspect-square items-center justify-center rounded-full border border-[#2b2214]/25 bg-[radial-gradient(circle_at_50%_40%,#fbf6e9,#e6dabd)] shadow-[inset_0_2px_10px_rgba(0,0,0,.12)] max-sm:mx-auto max-sm:w-40">
          <img src={parqueUrl(kind)} alt="" className="max-h-[70%] max-w-[70%] drop-shadow-[0_6px_8px_rgba(0,0,0,.25)]" />
        </div>

        <div className="min-w-0">
          <div className="flex items-baseline justify-between gap-3 border-b border-[#2b2214]/25 pr-10 pb-2">
            <span className="text-[11px] font-semibold tracking-[0.3em] text-[#5b4a2c] uppercase">{t('Registro', 'Record')}</span>
            <span className="text-2xl font-semibold text-[#b5483d] tabular-nums">Nº {number(kind)}</span>
          </div>
          <h3 className="m-0 mt-3 text-[40px] leading-none font-semibold italic [font-variation-settings:'opsz'_144] max-sm:text-3xl">{name}</h3>
          <p className="m-0 mt-1.5 text-base text-[#2b2214]/70 italic">{pick(pet, 'species')}</p>
          <p className="m-0 mt-4 text-[17px] leading-relaxed">{pick(pet, 'info')}</p>
        </div>

        <button
          type="button"
          onClick={onClose}
          autoFocus
          aria-label={t('Cerrar la ficha', 'Close')}
          className="absolute top-3 right-3 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#2b2214]/30 bg-transparent text-[#2b2214] outline-none hover:bg-[#2b2214]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-[#b5483d]"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </motion.div>
    </motion.div>
  )
}
