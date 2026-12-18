import { motion } from 'framer-motion'
import ExitButton from './ExitButton'
import { useLang } from '../../lib/i18n'
import { useFonts } from '../../lib/useFonts'
import { enterBuilding } from '../../lib/enterBuilding'

interface Props {
  onExit: () => void
}

interface Network {
  name: string
  handle: string
  url: string
  logo: string
  /** Planta del directorio. */
  floor: string
  es: string
  en: string
}

// El directorio del vestíbulo: una planta por red, primero las profesionales.
const NETWORKS: Network[] = [
  {
    name: 'LinkedIn',
    handle: 'Javier Aguayo',
    url: 'https://www.linkedin.com/in/francisco-javier-aguayo-hern%C3%A1ndez-10a50b295/',
    logo: 'linkedin',
    floor: '1',
    es: 'Trayectoria y trabajo',
    en: 'Career and work',
  },
  { name: 'GitHub', handle: 'fjaguayo', url: 'https://github.com/fjaguayo', logo: 'github', floor: '2', es: 'Código y proyectos', en: 'Code and projects' },
  { name: 'Instagram', handle: '@jaguayo27', url: 'https://www.instagram.com/jaguayo27/', logo: 'instagram', floor: '3', es: 'Fotos y día a día', en: 'Photos and everyday life' },
  { name: 'Steam', handle: 'jackks7', url: 'https://steamcommunity.com/id/jackks7/', logo: 'steam', floor: '4', es: 'A qué estoy jugando', en: "What I'm playing" },
  { name: 'Spotify', handle: 'glachimon127', url: 'https://open.spotify.com/user/glachimon127', logo: 'spotify', floor: '5', es: 'Lo que suena ahora', en: "What's playing now" },
]

const logoUrl = (name: string) => `${import.meta.env.BASE_URL}social/${name}.webp`

// Letras de plástico blanco del tablero de fieltro y rótulos grabados en latón.
const BOARD = "'IBM Plex Sans Condensed', 'Arial Narrow', sans-serif"
const ENGRAVED = "'Cormorant SC', 'Times New Roman', serif"
const BRASS = 'linear-gradient(180deg,#f1d99a 0%,#c9a55a 45%,#a07c36 55%,#d9bb72 100%)'

// Grano del mármol y del fieltro (SVG en línea, sin peticiones).
const grain = (opacity: number, freq: number, rgb = '1 1 1') => {
  const [r, g, b] = rgb.split(' ')
  return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} 0 0 0 ${opacity} 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`
}

/** El Centro Cívico: el vestíbulo con el directorio de fieltro, una red social por planta. */
export default function SocialInterior({ onExit }: Props) {
  useFonts('IBM+Plex+Sans+Condensed:wght@400;500;600', 'Cormorant+SC:wght@500;700')
  const { t, lang } = useLang()
  const newTab = t('(se abre en otra pestaña)', '(opens in a new tab)')

  return (
    <div className="fixed inset-0 overflow-y-auto overscroll-contain">
      <Lobby />

      <div className="relative mx-auto flex min-h-full w-full max-w-[1100px] flex-col items-center justify-center px-6 pt-[calc(var(--safe-top)+84px)] pb-[16vh] compact:px-3 compact:pt-[calc(var(--safe-top)+70px)]">
        {/* placa de latón atornillada sobre el directorio */}
        <motion.header
          initial={{ y: -14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 240, damping: 22 }}
          className="relative rounded-[3px] px-12 py-2.5 text-center shadow-[0_2px_0_#5a4317,0_10px_24px_rgba(0,0,0,.35)] compact:px-7"
          style={{ background: BRASS, fontFamily: ENGRAVED }}
        >
          <Screw className="top-1/2 left-3 -translate-y-1/2" />
          <Screw className="top-1/2 right-3 -translate-y-1/2" />
          <h2 className="m-0 text-[34px] leading-none font-bold tracking-[0.14em] text-[#3a2a0c] [text-shadow:0_1px_0_rgba(255,240,200,.7)] compact:text-2xl">
            {t('Centro Cívico', 'Civic Center')}
          </h2>
          <p className="m-0 mt-0.5 text-sm font-medium tracking-[0.3em] text-[#4a3812]">{t('Directorio', 'Directory')}</p>
        </motion.header>

        {/* tablero de fieltro negro con marco de madera oscura */}
        <motion.section
          aria-label={t('Redes sociales de Javier Aguayo', "Javier Aguayo's social networks")}
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 220, damping: 24, delay: 0.08 }}
          className="relative mt-6 w-full max-w-[920px] rounded-[6px] p-3 shadow-[0_0_0_2px_#0d0805,0_30px_60px_rgba(0,0,0,.45)] compact:p-2"
          style={{ background: 'linear-gradient(135deg,#3a2618,#1f130b 50%,#33200f)', fontFamily: BOARD }}
        >
          <div
            className="rounded-[2px] px-8 py-6 shadow-[inset_0_0_0_1px_#000,inset_0_10px_30px_rgba(0,0,0,.7)] compact:px-3 compact:py-3"
            style={{
              backgroundColor: '#161616',
              // ranuras del fieltro donde se clavan las letras
              backgroundImage: `${grain(0.09, 1.2)}, repeating-linear-gradient(180deg, rgba(0,0,0,.55) 0 2px, rgba(255,255,255,.025) 2px 3px, transparent 3px 14px)`,
            }}
          >
            <div className="mb-3 flex items-end justify-between border-b border-white/15 pb-2 text-[13px] font-medium tracking-[0.32em] text-white/55 uppercase compact:text-[11px] compact:tracking-[0.18em]">
              <span>{t('Planta', 'Floor')}</span>
              <span className="flex-1 pl-8 compact:pl-4">{t('Servicio', 'Service')}</span>
              <span className="max-sm:hidden">{t('Usuario', 'Handle')}</span>
            </div>

            <ul className="m-0 list-none p-0">
              {NETWORKS.map((n, i) => (
                <motion.li
                  key={n.name}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.35, delay: 0.25 + i * 0.09 }}
                >
                  <a
                    href={n.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${n.name}: ${n.handle}, ${n[lang]} ${newTab}`}
                    className="group flex items-center gap-5 rounded-[3px] px-2 py-3 text-[#efeee9] no-underline outline-none transition-colors hover:bg-white/[0.04] focus-visible:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-solid focus-visible:outline-[#e6c36f] compact:gap-3 compact:py-2"
                  >
                    <span className="w-10 shrink-0 text-center text-[30px] leading-none font-semibold text-white/80 tabular-nums transition-colors group-hover:text-[#f3d27c] compact:w-7 compact:text-2xl">
                      {n.floor}
                    </span>
                    <img
                      src={logoUrl(n.logo)}
                      alt=""
                      draggable={false}
                      className="h-10 w-10 shrink-0 rounded-[6px] opacity-90 grayscale-[35%] transition group-hover:opacity-100 group-hover:grayscale-0 compact:h-8 compact:w-8"
                    />
                    <span className="flex min-w-0 flex-1 items-baseline gap-3">
                      <span className="shrink-0 text-[28px] leading-none font-semibold tracking-[0.08em] uppercase transition-colors group-hover:text-[#f3d27c] [text-shadow:0_1px_0_rgba(0,0,0,.9)] compact:text-xl">
                        {n.name}
                      </span>
                      {/* línea de puntos, como en los directorios de siempre */}
                      <span aria-hidden="true" className="mb-1 min-w-6 flex-1 border-b-2 border-dotted border-white/25 max-sm:hidden" />
                      <span className="truncate text-base tracking-[0.06em] text-white/55 uppercase max-sm:hidden">{n[lang]}</span>
                    </span>
                    <span className="flex w-44 shrink-0 items-center justify-end gap-2 text-lg tracking-[0.04em] text-white/80 max-sm:hidden">
                      {n.handle}
                      <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 -translate-x-1 opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100" fill="none" stroke="#f3d27c" strokeWidth={2.5}>
                        <path d="M7 17L17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  </a>
                </motion.li>
              ))}
            </ul>
          </div>
        </motion.section>

        {/* para quien prefiere escribir: salto directo a Correos */}
        <motion.button
          type="button"
          onClick={() => enterBuilding('oficina_correos')}
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 240, damping: 24, delay: 0.7 }}
          className="mt-6 flex cursor-pointer items-center gap-3 rounded-[3px] border-0 px-5 py-2 text-[#3a2a0c] shadow-[0_2px_0_#5a4317,0_8px_18px_rgba(0,0,0,.3)] outline-none transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-[#1b1b2f]"
          style={{ background: BRASS, fontFamily: ENGRAVED }}
        >
          <span className="text-lg font-bold tracking-[0.12em]">{t('¿Prefieres escribirme? Correos', 'Prefer to write? Post Office')}</span>
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.5}>
            <path d="M5 12h14m-6-6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </motion.button>
      </div>

      <ExitButton onExit={onExit} />
    </div>
  )
}

function Screw({ className }: { className: string }) {
  return (
    <span aria-hidden="true" className={`absolute h-2.5 w-2.5 rounded-full bg-[radial-gradient(circle_at_35%_35%,#fff3cf,#8c6a2a)] shadow-[inset_0_0_0_1px_rgba(60,40,10,.6)] ${className}`}>
      <span className="absolute top-1/2 left-[15%] h-px w-[70%] -translate-y-1/2 rotate-45 bg-[#4a3812]" />
    </span>
  )
}

/** Vestíbulo: pared de mármol claro con zócalo de madera y luz de apliques. Solo materiales y luz. */
function Lobby() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0">
      <div
        className="absolute inset-0"
        style={{
          backgroundColor: '#e9e4da',
          backgroundImage: `${grain(0.22, 0.012, '0.45 0.42 0.38')}, ${grain(0.12, 0.6, '0.5 0.47 0.42')}, linear-gradient(180deg,#f2eee6 0%,#e3ddd1 70%)`,
        }}
      />
      {/* juntas de las losas de mármol */}
      <div
        className="absolute inset-x-0 top-0 bottom-[14%]"
        style={{ backgroundImage: 'linear-gradient(90deg, rgba(120,110,95,.18) 1px, transparent 1px), linear-gradient(180deg, rgba(120,110,95,.18) 1px, transparent 1px)', backgroundSize: '480px 100%, 100% 300px' }}
      />
      {/* luz cálida de los apliques */}
      {[12, 88].map((x) => (
        <div key={x} className="absolute top-[8%] h-[60%] w-[30%] -translate-x-1/2" style={{ left: `${x}%`, background: 'radial-gradient(ellipse 50% 60% at 50% 20%, rgba(255,214,140,.35), transparent 70%)' }} />
      ))}
      {/* zócalo de madera */}
      <div
        className="absolute inset-x-0 bottom-0 h-[14%] border-t-[3px] border-[#2a1a0e]"
        style={{ background: 'linear-gradient(180deg,#5b3a22,#3b2414)', boxShadow: 'inset 0 6px 12px rgba(0,0,0,.35)' }}
      />
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(40,30,20,.35) 100%)' }} />
    </div>
  )
}
