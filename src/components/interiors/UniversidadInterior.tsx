import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { SLIDES, slideUrl } from '../../data/universidad'
import ExitButton from './ExitButton'
import { useLang } from '../../lib/i18n'
import { useFonts } from '../../lib/useFonts'

// Galería de la facultad: serif clásica, terciopelo granate, marco dorado y placas de latón.
const SERIF = "'Cormorant Garamond', Georgia, serif"
const GILT = 'linear-gradient(135deg,#8a6420 0%,#e8c977 22%,#a77b2a 45%,#f3d98f 62%,#94691f 85%,#d6b264 100%)'
const BRASS = 'linear-gradient(180deg,#f1d99a 0%,#c9a55a 45%,#a07c36 55%,#d9bb72 100%)'
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X']
const grain = (opacity: number, freq: number) =>
  `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 ${opacity} 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`

interface Props {
  onExit: () => void
}

/** Universidad: carrusel lineal con las etapas de formación, una imagen tras otra. */
export default function UniversidadInterior({ onExit }: Props) {
  useFonts('Cormorant+Garamond:ital,wght@0,500;0,600;1,500')
  const { t, pick } = useLang()
  const [[index, dir], setState] = useState<[number, 1 | -1]>([0, 1])
  const last = SLIDES.length - 1
  const go = (to: number) => {
    if (to < 0 || to > last || to === index) return
    setState([to, to > index ? 1 : -1])
  }

  // flechas del teclado para pasar de foto
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(index + 1)
      if (e.key === 'ArrowLeft') go(index - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  // en el móvil también se pasa de foto deslizando el dedo
  const touch = useRef<{ x: number; y: number } | null>(null)
  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0]
    touch.current = { x: t.clientX, y: t.clientY }
  }
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touch.current
    touch.current = null
    if (!start) return
    const t = e.changedTouches[0]
    const dx = t.clientX - start.x
    const dy = t.clientY - start.y
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) go(index + (dx < 0 ? 1 : -1))
  }

  const slide = SLIDES[index]
  const caption = pick(slide, 'caption')
  const note = pick(slide, 'note')

  return (
    <div className="fixed inset-0 overflow-y-auto overscroll-contain" style={{ fontFamily: SERIF }}>
      <Hall />

      <div className="relative mx-auto flex min-h-full w-full flex-col items-center px-6 pt-[calc(var(--safe-top)+18px)] pb-5 compact:px-2 compact:pt-[calc(var(--safe-top)+70px)]">
        {/* dintel grabado */}
        <motion.header
          initial={{ y: -14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 240, damping: 22 }}
          className="text-center text-[#efe2c4]"
        >
          <p className="m-0 text-xs tracking-[0.5em] text-[#c9a55a] uppercase">{t('Galería de la facultad', 'Faculty gallery')}</p>
          <h2 className="m-0 mt-1 text-5xl leading-none font-semibold tracking-[0.06em] [text-shadow:0_2px_0_rgba(0,0,0,.5)] compact:text-3xl">
            {t('Trayectoria académica', 'Academic path')}
          </h2>
          <Ornament />
        </motion.header>

        <motion.section
          aria-roledescription={t('carrusel', 'carousel')}
          aria-label={t('Formación de Javier', "Javier's education")}
          initial={{ y: 24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 220, damping: 24, delay: 0.08 }}
          className="relative mt-4 flex flex-col items-center"
          // lo más grande posible dejando ver la foto entera (16:10), la placa y la línea de tiempo
          style={{ width: 'min(1280px, 94vw, calc((100dvh - 290px) * 1.6))' }}
        >
          {/* marco dorado */}
          <div
            className="relative w-full p-[14px] shadow-[0_26px_50px_rgba(0,0,0,.6)] compact:p-2"
            style={{ background: GILT, boxShadow: 'inset 0 0 0 2px #5c4214, inset 0 0 0 6px rgba(255,240,200,.25), 0 26px 50px rgba(0,0,0,.6)' }}
          >
            <div
              className="relative aspect-[16/10] overflow-hidden bg-[#0d0d12] shadow-[inset_0_0_0_3px_#3d2b0c,0_0_0_2px_#2a1d08]"
              onTouchStart={onTouchStart}
              onTouchEnd={onTouchEnd}
            >
              <AnimatePresence initial={false} custom={dir} mode="popLayout">
                <motion.div
                  key={slide.src}
                  custom={dir}
                  variants={{
                    enter: (d: number) => ({ x: `${d * 100}%` }),
                    center: { x: 0 },
                    exit: (d: number) => ({ x: `${-d * 100}%` }),
                  }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ type: 'spring', stiffness: 260, damping: 32 }}
                  className="absolute inset-0"
                >
                  {/* relleno: la misma imagen, ampliada y desenfocada, para las fotos que no son 16:10 */}
                  <img
                    src={slideUrl(slide.src)}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="absolute inset-0 h-full w-full scale-110 object-cover blur-xl brightness-75"
                  />
                  <img src={slideUrl(slide.src)} alt={caption} draggable={false} className="absolute inset-0 h-full w-full object-contain" />
                </motion.div>
              </AnimatePresence>
              {/* barniz del cuadro: un brillo suave arriba */}
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(160deg,rgba(255,255,255,.08),transparent_35%)]" />

              <NavArrow side="left" disabled={index === 0} onClick={() => go(index - 1)} />
              <NavArrow side="right" disabled={index === last} onClick={() => go(index + 1)} />
            </div>
          </div>

          {/* placa de latón con el nombre de la etapa */}
          <div
            className="relative -mt-1 min-w-[min(520px,90%)] px-8 pt-2 pb-2.5 text-center text-[#2e2108] shadow-[0_2px_0_#5a4317,0_10px_20px_rgba(0,0,0,.45)] compact:min-w-0 compact:px-4"
            style={{ background: BRASS }}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={caption}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="m-0 text-[26px] leading-tight font-semibold [text-shadow:0_1px_0_rgba(255,240,200,.6)] compact:text-lg"
                aria-live="polite"
              >
                <span className="mr-3 text-base tracking-[0.2em] text-[#5a4317]">{ROMAN[index]}</span>
                {caption}
                {note && <span className="mt-0.5 block text-base italic text-[#4a3812]">{note}</span>}
              </motion.p>
            </AnimatePresence>
          </div>

          {/* línea de tiempo: una medalla por etapa, unidas por un hilo dorado */}
          {SLIDES.length > 1 && (
            <ol className="relative m-0 mt-5 flex w-full max-w-2xl list-none items-start justify-between p-0 compact:mt-3">
              <span aria-hidden="true" className="absolute top-[15px] right-[15px] left-[15px] h-px bg-[#c9a55a]/35" />
              <motion.span
                aria-hidden="true"
                className="absolute top-[14px] left-[15px] h-[3px] bg-[#e2c479]"
                animate={{ width: `calc(${(index / last) * 100}% - ${(index / last) * 30}px)` }}
                transition={{ type: 'spring', stiffness: 260, damping: 32 }}
              />
              {SLIDES.map((s, i) => (
                <li key={s.src} className="relative flex flex-col items-center">
                  <button
                    type="button"
                    onClick={() => go(i)}
                    aria-label={`${i + 1}. ${pick(s, 'caption')}`}
                    aria-current={i === index ? 'step' : undefined}
                    className="-m-1.5 block cursor-pointer rounded-full border-0 bg-transparent p-1.5 outline-none focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-solid focus-visible:outline-[#f2d27a]"
                  >
                    <span
                      className={`flex h-[30px] w-[30px] items-center justify-center rounded-full text-[13px] font-semibold transition-all ${
                        i <= index ? 'text-[#2e2108] shadow-[0_2px_6px_rgba(0,0,0,.5)]' : 'border border-[#c9a55a]/50 bg-[#1b1418] text-[#c9a55a]/70'
                      } ${i === index ? 'scale-125' : ''}`}
                      style={i <= index ? { background: BRASS } : undefined}
                    >
                      {ROMAN[i]}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          )}
        </motion.section>
      </div>

      <ExitButton onExit={onExit} />
    </div>
  )
}

/** Adorno bajo el título: dos filetes y un rombo. */
function Ornament() {
  return (
    <div aria-hidden="true" className="mx-auto mt-2 flex w-64 items-center gap-2">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#c9a55a]" />
      <span className="h-1.5 w-1.5 rotate-45 bg-[#c9a55a]" />
      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#c9a55a]" />
    </div>
  )
}

/** Sala de la galería: pared de terciopelo granate, zócalo de madera y focos sobre el cuadro. */
function Hall() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0">
      <div
        className="absolute inset-0"
        style={{
          backgroundColor: '#3a1219',
          backgroundImage: `${grain(0.35, 0.9)}, linear-gradient(180deg,#4a1620 0%,#33101a 60%,#1e0a0f 100%)`,
        }}
      />
      {/* foco cenital sobre el cuadro */}
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 45% 55% at 50% 30%, rgba(255,226,170,.22), transparent 70%)' }} />
      {/* zócalo de madera con moldura */}
      <div className="absolute inset-x-0 bottom-0 h-[11%] border-t-4 border-[#1a0d06]" style={{ background: 'linear-gradient(180deg,#5a3720,#2f1b0d)' }}>
        <div className="absolute inset-x-0 top-2 h-px bg-[#c9a55a]/30" />
      </div>
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 40%, transparent 45%, rgba(0,0,0,.6) 100%)' }} />
    </div>
  )
}

function NavArrow({ side, disabled, onClick }: { side: 'left' | 'right'; disabled: boolean; onClick: () => void }) {
  const { t } = useLang()
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={side === 'left' ? t('Foto anterior', 'Previous photo') : t('Foto siguiente', 'Next photo')}
      className={`absolute top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-0 text-[#2e2108] shadow-[0_3px_0_#5a4317,0_8px_16px_rgba(0,0,0,.5)] transition-[opacity,transform] outline-none hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-[#f2d27a] disabled:pointer-events-none disabled:opacity-0 compact:h-10 compact:w-10 ${
        side === 'left' ? 'left-4 compact:left-2' : 'right-4 compact:right-2'
      }`}
      style={{ background: BRASS }}
    >
      <svg viewBox="0 0 24 24" className="h-6 w-6 compact:h-5 compact:w-5" fill="none" stroke="currentColor" strokeWidth={3.5}>
        <path d={side === 'left' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )
}
