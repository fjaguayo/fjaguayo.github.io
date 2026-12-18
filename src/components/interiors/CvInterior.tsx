import { motion } from 'framer-motion'
import ExitButton from './ExitButton'
import { useLang } from '../../lib/i18n'
import { useFonts } from '../../lib/useFonts'
import { enterBuilding } from '../../lib/enterBuilding'
import CV from '../../content/cv.json'

interface Props {
  onExit: () => void
}

const BASE = import.meta.env.BASE_URL
// Un CV por idioma: el español por defecto y el inglés cuando la web está en inglés.
// Se cambia desde /admin (src/content/cv.json); `version` evita que el navegador enseñe el CV antiguo.
const file = (name: string) => `${BASE}cv/${name}?v=${CV.version}`
const CV_URL = { es: file(CV.es.pdf), en: file(CV.en.pdf) } as const
// Las páginas del PDF como imágenes: se ven igual en todos los navegadores, también en los que no muestran PDF.
const PAGES = { es: CV.es.pages.map(file), en: CV.en.pages.map(file) } as const

// Resumen rápido, sacado del propio CV, para quien no va a leerlo entero.
const FACTS = [
  { es: ['Perfil', 'Desarrollador full-stack, CTO de ICB'], en: ['Profile', 'Full-stack developer, CTO at ICB'] },
  { es: ['Formación', 'Ing. Electrónica Industrial, Universidad de Málaga'], en: ['Education', 'Industrial Electronics Eng., University of Málaga'] },
  { es: ['Stack', 'Next.js, React, TypeScript, PostgreSQL, API de Claude'], en: ['Stack', 'Next.js, React, TypeScript, PostgreSQL, Claude API'] },
  { es: ['Idiomas', 'Español nativo, inglés B2'], en: ['Languages', 'Native Spanish, B2 English'] },
  { es: ['Ubicación', 'Córdoba, España'], en: ['Location', 'Córdoba, Spain'] },
] as const

// Máquina de escribir para el expediente y una sans sobria para las etiquetas.
const TYPE = "'Courier Prime', 'Courier New', monospace"
const LABEL = "'IBM Plex Sans Condensed', 'Arial Narrow', sans-serif"
// el texto que se lee, en una sans clara: la máquina de escribir solo para el nombre
const BODY = "'IBM Plex Sans', system-ui, sans-serif"

const grain = (opacity: number, freq: number, rgb: string) => {
  const [r, g, b] = rgb.split(' ')
  return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='260'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} 0 0 0 ${opacity} 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`
}

const focusRing = 'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-[#f2d27a]'

/**
 * La Bienvenida abre el CV sobre una mesa de despacho: a la izquierda, la carpeta del expediente
 * con el resumen y los botones; a la derecha, las hojas del CV para leerlo entero.
 */
export default function CvInterior({ onExit }: Props) {
  useFonts('Courier+Prime:wght@700', 'IBM+Plex+Sans+Condensed:wght@500;600', 'IBM+Plex+Sans:wght@400;500')
  const { t, lang } = useLang()
  const pages = PAGES[lang]

  return (
    <div className="fixed inset-0 overflow-hidden max-md:overflow-y-auto">
      <Desk />

      <div className="relative mx-auto grid h-full w-full max-w-[1320px] grid-cols-[minmax(300px,360px)_1fr] gap-10 px-8 pt-[calc(var(--safe-top)+88px)] pb-6 max-md:h-auto max-md:grid-cols-1 max-md:gap-6 compact:px-3 compact:pt-[calc(var(--safe-top)+70px)]">
        {/* carpeta del expediente */}
        <motion.aside
          initial={{ x: -30, rotate: -3, opacity: 0 }}
          animate={{ x: 0, rotate: -1.2, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 22 }}
          className="relative self-start pt-7 max-md:pt-6"
          style={{ fontFamily: BODY }}
        >
          {/* pestaña de la carpeta */}
          <span
            className="absolute top-0 left-5 rounded-t-md px-5 pt-1.5 pb-2 text-xs font-semibold tracking-[0.28em] text-[#5a4320] uppercase"
            style={{ fontFamily: LABEL, background: '#d9b978', backgroundImage: grain(0.25, 0.9, '0.35 0.25 0.1') }}
          >
            {t('Expediente', 'File')} · 001
          </span>
          <div
            className="relative rounded-md rounded-tl-none p-6 text-[#2a2216] shadow-[0_2px_0_#a88a4d,0_24px_40px_rgba(0,0,0,.45)] compact:p-4"
            style={{ backgroundColor: '#e3c78a', backgroundImage: `${grain(0.22, 0.9, '0.35 0.25 0.1')}, linear-gradient(160deg, rgba(255,255,255,.18), transparent 50%)` }}
          >
            {/* hoja de resumen sujeta con un clip */}
            <div className="relative rounded-[2px] bg-[#fbf8f1] px-5 pt-6 pb-5 shadow-[0_2px_6px_rgba(0,0,0,.18)]" style={{ backgroundImage: grain(0.08, 0.8, '0.3 0.3 0.3') }}>
              <PaperClip />
              <h2 className="m-0 text-[26px] leading-tight font-bold tracking-tight" style={{ fontFamily: TYPE }}>Javier Aguayo</h2>
              <p className="m-0 mt-0.5 text-[13px] tracking-wide text-[#2a2216]/60 uppercase">{t('Currículum · Resumen', 'Résumé · Summary')}</p>
              <dl className="m-0 mt-4 flex flex-col gap-3 border-t border-dashed border-[#2a2216]/30 pt-4">
                {FACTS.map((f, i) => (
                  <motion.div key={f.es[0]} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 + i * 0.12, duration: 0.3 }}>
                    <dt className="text-[11px] font-semibold tracking-[0.2em] text-[#8a2f22] uppercase" style={{ fontFamily: LABEL }}>
                      {f[lang][0]}
                    </dt>
                    <dd className="m-0 text-base leading-snug text-[#221b10]">{f[lang][1]}</dd>
                  </motion.div>
                ))}
              </dl>
            </div>

            <div className="mt-5 flex flex-col gap-2.5" style={{ fontFamily: LABEL }}>
              <a
                href={CV_URL[lang]}
                download
                className={`flex items-center justify-center gap-2 rounded-[3px] bg-[#1d2a3a] px-4 py-3 text-[15px] font-semibold tracking-[0.18em] text-[#f4efe3] uppercase no-underline shadow-[0_3px_0_#0c121a] transition-transform hover:-translate-y-0.5 active:translate-y-0.5 ${focusRing}`}
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                  <path d="M12 4v11m0 0l-5-5m5 5l5-5M5 20h14" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {t('Descargar PDF', 'Download PDF')}
              </a>
              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={CV_URL[lang]}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`rounded-[3px] border border-[#2a2216]/35 bg-[#fbf8f1]/70 px-3 py-2 text-center text-[13px] font-semibold tracking-[0.12em] text-[#2a2216] uppercase no-underline transition-colors hover:bg-[#fbf8f1] ${focusRing}`}
                >
                  {t('Abrir aparte', 'Open in tab')}
                </a>
                <button
                  type="button"
                  onClick={() => enterBuilding('oficina_correos')}
                  className={`cursor-pointer rounded-[3px] border border-[#2a2216]/35 bg-[#fbf8f1]/70 px-3 py-2 text-[13px] font-semibold tracking-[0.12em] text-[#2a2216] uppercase transition-colors hover:bg-[#fbf8f1] ${focusRing}`}
                >
                  {t('Contactar', 'Contact')}
                </button>
              </div>
            </div>
          </div>
        </motion.aside>

        {/* hojas del CV, una debajo de otra */}
        <motion.section
          aria-label={t('Currículum de Javier Aguayo', "Javier Aguayo's résumé")}
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 24, delay: 0.1 }}
          className="no-scrollbar relative min-h-0 overflow-y-auto overscroll-contain px-4 pt-2 pb-10 max-md:overflow-visible max-md:px-0"
          tabIndex={0}
        >
          {pages.map((src, i) => (
            <img
              key={src}
              src={src}
              alt={t(`Currículum, página ${i + 1} de ${pages.length}`, `Résumé, page ${i + 1} of ${pages.length}`)}
              loading={i === 0 ? 'eager' : 'lazy'}
              draggable={false}
              className="mx-auto mb-8 block w-full max-w-[820px] bg-white shadow-[0_1px_1px_rgba(0,0,0,.15),0_18px_36px_rgba(0,0,0,.45)] last:mb-0 compact:mb-4"
              style={{ rotate: `${[0.4, -0.5, 0.3][i % 3]}deg` }}
            />
          ))}
        </motion.section>
      </div>

      <ExitButton onExit={onExit} />
    </div>
  )
}

/** Clip metálico que sujeta la hoja de resumen. */
function PaperClip() {
  return (
    <svg viewBox="0 0 30 70" className="absolute -top-5 right-6 h-14 w-6 drop-shadow-[1px_2px_1px_rgba(0,0,0,.3)]" aria-hidden="true">
      <defs>
        <linearGradient id="clip-metal" x1="0" x2="1">
          <stop offset="0" stopColor="#9aa1aa" />
          <stop offset="0.5" stopColor="#f1f3f6" />
          <stop offset="1" stopColor="#7b828c" />
        </linearGradient>
      </defs>
      <path d="M10 60V14a7 7 0 0114 0v42a10 10 0 01-20 0V20" fill="none" stroke="url(#clip-metal)" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

/** Mesa de nogal con luz de flexo. Solo madera, luz y sombra. */
function Desk() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0">
      <div
        className="absolute inset-0"
        style={{
          backgroundColor: '#3b2414',
          // vetas alargadas: ruido estirado en horizontal
          backgroundImage: `${grain(0.5, 0.008, '0.12 0.06 0.02').replace("baseFrequency='0.008'", "baseFrequency='0.004 0.08'")}, ${grain(0.18, 0.9, '0.1 0.05 0.02')}, linear-gradient(180deg,#4a2e1a,#2e1b0e)`,
        }}
      />
      {/* luz cálida del flexo, arriba a la izquierda */}
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 55% 60% at 30% 25%, rgba(255,214,150,.28), transparent 70%)' }} />
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(0,0,0,.55) 100%)' }} />
    </div>
  )
}
