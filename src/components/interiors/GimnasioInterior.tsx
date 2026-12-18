import { motion } from 'framer-motion'
import { GYM_EN, ROUTINES, SYMMETRY, gymUrl, type Routine } from '../../data/gym'
import ExitButton from './ExitButton'
import { useLang } from '../../lib/i18n'
import { useFonts } from '../../lib/useFonts'

/** Traduce un texto del gimnasio si la web está en inglés. */
function useGymText() {
  const { en } = useLang()
  return (s: string) => (en ? (GYM_EN[s] ?? s) : s)
}

interface Props {
  onExit: () => void
}

// Tipografías del gimnasio: letras de cartel condensadas y tiza en la pizarra.
const SIGN = "'Oswald', 'Arial Narrow', sans-serif"
const CHALK = "'Cabin Sketch', 'Patrick Hand', cursive"
const HAND = "'Patrick Hand', 'Comic Sans MS', cursive"

// Ruido para el hormigón y el polvo de tiza (SVG en línea, sin peticiones).
const noise = (opacity: number, freq = 0.9) =>
  `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 ${opacity} 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`

/** El Gimnasio: una sala oscura con la rutina escrita a tiza y el rango de Symmetry junto al espejo. */
export default function GimnasioInterior({ onExit }: Props) {
  useFonts('Oswald:wght@500;700', 'Cabin+Sketch:wght@700', 'Patrick+Hand')
  const { t } = useLang()

  return (
    <div className="fixed inset-0 overflow-y-auto overscroll-contain bg-[#141416] text-[#e9e9ec]" style={{ fontFamily: SIGN }}>
      <GymRoom />

      <div className="relative mx-auto flex min-h-full w-full max-w-[1400px] flex-col px-6 pt-[calc(var(--safe-top)+22px)] pb-8 compact:px-3 compact:pt-[calc(var(--safe-top)+70px)]">
        <GymSign />

        <section
          aria-label={t('Gimnasio: rango y rutina de entrenamiento', 'Gym: rank and training routine')}
          className="mt-5 grid flex-1 grid-cols-[minmax(260px,320px)_1fr] items-stretch gap-7 max-lg:grid-cols-1 compact:mt-4 compact:gap-5"
        >
          <MirrorPanel />
          <Chalkboard />
        </section>
      </div>

      <ExitButton onExit={onExit} />
    </div>
  )
}

/** Paredes de hormigón, focos colgados y suelo de caucho. Todo decorativo. */
function GymRoom() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0">
      {/* pared */}
      <div
        className="absolute inset-0"
        style={{
          backgroundColor: '#1c1c1f',
          backgroundImage: `${noise(0.07)}, linear-gradient(180deg, #232327 0%, #19191c 70%, #0d0d0f 100%)`,
        }}
      />
      {/* juntas de los paneles de hormigón */}
      <div
        className="absolute inset-x-0 top-0 bottom-[18%]"
        style={{
          backgroundImage:
            'linear-gradient(90deg, rgba(0,0,0,.35) 2px, transparent 2px), linear-gradient(180deg, rgba(0,0,0,.3) 2px, transparent 2px)',
          backgroundSize: '320px 100%, 100% 260px',
        }}
      />
      {/* conos de luz de los focos */}
      {[18, 50, 82].map((x) => (
        <div key={x} className="absolute top-0 h-[85%] w-[36%] -translate-x-1/2" style={{ left: `${x}%` }}>
          <div
            className="absolute inset-x-0 top-0 bottom-0"
            style={{ background: 'radial-gradient(ellipse 50% 90% at 50% 0%, rgba(255,248,220,.10), transparent 70%)' }}
          />
        </div>
      ))}
      {/* franja de seguridad y suelo de caucho */}
      <div className="absolute inset-x-0 bottom-[18%] h-3" style={{ background: 'repeating-linear-gradient(-45deg,#e8c547 0 14px,#111 14px 28px)', opacity: 0.22 }} />
      <div
        className="absolute inset-x-0 bottom-0 h-[18%]"
        style={{
          backgroundColor: '#0c0c0d',
          backgroundImage: `radial-gradient(rgba(255,255,255,.06) 1px, transparent 1.4px), linear-gradient(180deg, #121214, #070708)`,
          backgroundSize: '9px 9px, 100% 100%',
        }}
      />
      {/* viñeta */}
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(0,0,0,.6) 100%)' }} />
    </div>
  )
}

/** Cartel metálico atornillado a la pared. */
function GymSign() {
  const { t } = useLang()
  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      className="relative mx-auto flex flex-col items-center rounded-md border-[3px] border-black px-12 pt-3 pb-2.5 shadow-[0_10px_30px_rgba(0,0,0,.6),inset_0_1px_0_rgba(255,255,255,.35)] compact:px-7"
      style={{ background: 'linear-gradient(180deg,#5d6068 0%,#3b3d43 48%,#2a2b30 52%,#40424a 100%)' }}
    >
      {[
        'top-1.5 left-1.5',
        'top-1.5 right-1.5',
        'bottom-1.5 left-1.5',
        'bottom-1.5 right-1.5',
      ].map((p) => (
        <span key={p} aria-hidden="true" className={`absolute ${p} h-2.5 w-2.5 rounded-full bg-[#9aa0aa] shadow-[inset_-1px_-1px_0_#33353a]`} />
      ))}
      <h2 className="m-0 text-6xl leading-none font-bold tracking-[0.12em] text-[#f2f2f4] uppercase [text-shadow:0_3px_0_#000] compact:text-4xl">
        {t('Gimnasio', 'Gym')}
      </h2>
      <p className="m-0 mt-1 text-sm font-medium tracking-[0.35em] text-[#b9bcc4] uppercase compact:text-xs compact:tracking-[0.2em]">
        {t('Sin excusas · Rutina semanal', 'No excuses · Weekly routine')}
      </p>
    </motion.header>
  )
}

/** A la izquierda: el mapa muscular como si se viera en el espejo, y el rango grabado en un disco de pesas. */
function MirrorPanel() {
  const { t } = useLang()
  const g = useGymText()
  return (
    <motion.div
      initial={{ x: -30, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 240, damping: 24, delay: 0.1 }}
      className="flex flex-col gap-4"
    >
      {/* espejo con marco de aluminio */}
      <div
        className="relative flex flex-1 flex-col items-center justify-center overflow-hidden rounded-lg border-[6px] border-[#8d9199] p-4 shadow-[0_0_0_3px_#000,0_18px_40px_rgba(0,0,0,.55)]"
        style={{ background: 'linear-gradient(160deg,#2b2e34 0%,#101114 55%,#1d1f24 100%)' }}
      >
        {/* reflejo del cristal */}
        <span aria-hidden="true" className="pointer-events-none absolute -top-10 -left-24 h-[160%] w-24 rotate-[25deg] bg-white/[0.06]" />
        <span aria-hidden="true" className="pointer-events-none absolute -top-10 left-4 h-[160%] w-6 rotate-[25deg] bg-white/[0.04]" />
        <img
          src={gymUrl('cuerpo')}
          alt={t('Mapa muscular de Symmetry: core y aductores en oro, el resto del cuerpo en plata', 'Symmetry muscle map: core and adductors in gold, the rest of the body in silver')}
          draggable={false}
          className="relative w-auto object-contain mix-blend-lighten"
          style={{ maxHeight: 'max(220px, calc(100dvh - 500px))' }}
        />
      </div>

      {/* el rango, en un disco de 20 kg */}
      <div className="flex items-center gap-4">
        <WeightPlate label={g(SYMMETRY.rank)} />
        <div className="min-w-0">
          <span className="block text-xs font-medium tracking-[0.25em] text-[#8f939b] uppercase">{t('Rango Symmetry', 'Symmetry rank')}</span>
          <span className="block text-3xl leading-tight font-bold tracking-wide text-[#dfe4ea] uppercase">{g(SYMMETRY.rank)}</span>
          <span className="block text-sm font-medium text-[#b9bcc4]">{g(SYMMETRY.percentile)}</span>
        </div>
      </div>

      <motion.a
        href={SYMMETRY.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t('Ver mi perfil en Symmetry (se abre en otra pestaña)', 'See my Symmetry profile (opens in a new tab)')}
        whileHover={{ y: -2 }}
        whileFocus={{ y: -2 }}
        whileTap={{ y: 1 }}
        className="group relative flex items-center justify-center gap-2 overflow-hidden rounded-md border-2 border-black bg-[#e8c547] px-4 py-3 text-lg font-bold tracking-[0.18em] text-black uppercase no-underline shadow-[0_4px_0_#000] outline-none focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-white"
      >
        {t('Ver mi Symmetry', 'See my Symmetry')}
        <svg viewBox="0 0 24 24" className="h-5 w-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" fill="none" stroke="currentColor" strokeWidth={3}>
          <path d="M7 17L17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </motion.a>
    </motion.div>
  )
}

/** Disco de pesas de hierro con el rango grabado. Gira un poco al pasar el ratón por encima. */
function WeightPlate({ label }: { label: string }) {
  return (
    <motion.svg
      viewBox="0 0 120 120"
      className="h-28 w-28 shrink-0 drop-shadow-[0_6px_10px_rgba(0,0,0,.6)]"
      aria-hidden="true"
      initial={{ rotate: -40 }}
      animate={{ rotate: 0 }}
      whileHover={{ rotate: 30 }}
      transition={{ type: 'spring', stiffness: 120, damping: 14 }}
    >
      <defs>
        <radialGradient id="plate" cx="0.4" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#4b4e55" />
          <stop offset="1" stopColor="#1b1c20" />
        </radialGradient>
        <linearGradient id="plate-silver" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.5" stopColor="#c3ccd6" />
          <stop offset="1" stopColor="#7d8a99" />
        </linearGradient>
        <path id="plate-ring" d="M60,60 m-40,0 a40,40 0 1,1 80,0 a40,40 0 1,1 -80,0" />
      </defs>
      <circle cx="60" cy="60" r="58" fill="url(#plate)" stroke="#000" strokeWidth="3" />
      <circle cx="60" cy="60" r="48" fill="none" stroke="#000" strokeOpacity=".5" strokeWidth="2" />
      <text fontFamily={SIGN} fontSize="9.5" fontWeight="700" letterSpacing="1.6" fill="url(#plate-silver)">
        <textPath href="#plate-ring">{`FJAH GYM · 20 KG · ${label.toUpperCase()} · 20 KG ·`}</textPath>
      </text>
      <circle cx="60" cy="60" r="26" fill="url(#plate-silver)" stroke="#000" strokeWidth="2.5" />
      <circle cx="60" cy="60" r="10" fill="#0d0d0f" stroke="#000" strokeWidth="2" />
    </motion.svg>
  )
}

/** A la derecha: la pizarra con la rutina escrita a tiza. */
function Chalkboard() {
  const { t } = useLang()
  return (
    <motion.div
      initial={{ x: 30, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 240, damping: 24, delay: 0.18 }}
      className="relative flex flex-col"
    >
      <div
        className="relative flex flex-1 flex-col rounded-md border-[10px] border-[#6b6f78] px-7 py-5 shadow-[0_0_0_3px_#000,inset_0_0_60px_rgba(0,0,0,.65),0_18px_40px_rgba(0,0,0,.55)] compact:p-4"
        style={{
          backgroundColor: '#25292a',
          backgroundImage: `${noise(0.06, 0.6)}, radial-gradient(ellipse at 30% 20%, rgba(255,255,255,.07), transparent 60%), radial-gradient(ellipse at 80% 85%, rgba(255,255,255,.05), transparent 50%)`,
          borderStyle: 'ridge',
        }}
      >
        <h3 className="m-0 mb-3 text-center text-[32px] leading-none text-white/90 compact:text-3xl" style={{ fontFamily: CHALK }}>
          {t('Rutina de la semana', "This week's routine")}
          <svg viewBox="0 0 300 12" className="mx-auto mt-1 block h-3 w-64" aria-hidden="true">
            <path d="M4 8 C 60 2, 120 11, 180 5 S 270 4, 296 7" fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </h3>

        <div className="grid flex-1 content-evenly grid-cols-2 gap-x-10 gap-y-5 max-md:grid-cols-1 compact:gap-y-5">
          {ROUTINES.map((r, i) => (
            <ChalkRoutine key={r.id} routine={r} index={i} />
          ))}
        </div>
      </div>

      {/* bandeja de la pizarra con tizas y un borrador */}
      <div aria-hidden="true" className="relative mx-3 h-4 rounded-b-md bg-[#55585f] shadow-[0_3px_0_#000,0_10px_18px_rgba(0,0,0,.5)]">
        <span className="absolute -top-1.5 left-[12%] h-2.5 w-10 rounded-sm bg-[#f3f3f0]" />
        <span className="absolute -top-1.5 left-[18%] h-2.5 w-7 rotate-6 rounded-sm bg-[#f3e9a8]" />
        <span className="absolute -top-3 right-[14%] h-4 w-20 rounded-sm bg-[#3d2c22] shadow-[inset_0_-5px_0_#cfc6b6]" />
      </div>
    </motion.div>
  )
}

/** Un bloque de la rutina, escrito a mano. */
function ChalkRoutine({ routine, index }: { routine: Routine; index: number }) {
  const g = useGymText()
  return (
    <motion.article
      initial={{ opacity: 0, filter: 'blur(4px)' }}
      animate={{ opacity: 1, filter: 'blur(0px)' }}
      transition={{ duration: 0.5, delay: 0.35 + index * 0.12 }}
      style={{ fontFamily: HAND }}
    >
      <header className="flex items-end justify-between gap-3">
        <h4 className="m-0 text-[28px] leading-none text-white compact:text-2xl" style={{ fontFamily: CHALK }}>
          {g(routine.name)}
        </h4>
        {/* la duración, rodeada con tiza */}
        <span className="relative shrink-0 px-2.5 py-0.5 text-lg text-[#f3e9a8]">
          <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
            <path d="M8 20 C 8 6, 90 2, 94 18 S 30 40, 10 26" fill="none" stroke="rgba(243,233,168,.7)" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          <span className="relative">{g(routine.meta)}</span>
        </span>
      </header>
      <p className="m-0 mt-1 text-base tracking-wide text-white/55">{g(routine.focus)}</p>

      <ol className="m-0 mt-2 list-none p-0">
        {routine.exercises.map((ex) => (
          <li key={ex.name + ex.gear} className="flex items-baseline gap-2 border-b border-dashed border-white/15 py-[3px] text-[17px] leading-tight text-white/90 last:border-b-0 compact:text-[17px]">
            <span className="min-w-0 flex-1">
              {g(ex.name)}
              {ex.gear && <span className="text-white/50"> ({g(ex.gear)})</span>}
            </span>
            <span className="shrink-0 text-[19px] text-[#f3e9a8] compact:text-lg">
              {ex.sets}×{ex.reps}
            </span>
          </li>
        ))}
      </ol>
    </motion.article>
  )
}
