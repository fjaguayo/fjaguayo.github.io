import { useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { assetUrl } from '../../data/buildings'
import { EMAIL, FORMSPREE_ID, SUBJECT, SUBJECT_EN, gmailUrl, mailtoUrl } from '../../data/contacto'
import ExitButton from './ExitButton'
import { useLang } from '../../lib/i18n'
import { useFonts } from '../../lib/useFonts'

// Máquina de escribir para los rótulos y letra a mano para lo que escribe el visitante.
const TYPE = "'Courier Prime', 'Courier New', monospace"
const HAND = "'Caveat', 'Patrick Hand', cursive"
// rótulos y botones en una sans estrecha y clara; la máquina de escribir solo en el matasellos
const SANS = "'IBM Plex Sans Condensed', 'Arial Narrow', sans-serif"
const grain = (opacity: number, freq: number, rgb: string) => {
  const [r, g, b] = rgb.split(' ')
  return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 ${r} 0 0 0 0 ${g} 0 0 0 0 ${b} 0 0 0 ${opacity} 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`
}

interface Props {
  onExit: () => void
}

// Sellos para elegir: edificios de la propia ciudad.
const STAMPS = [
  { id: 'cine', color: '#c2453f' },
  { id: 'aeropuerto', color: '#3f6fa8' },
  { id: 'universidad', color: '#4f8f74' },
  { id: 'parque', color: '#d9a838' },
] as const

type Status = 'idle' | 'sending' | 'sent' | 'error'

/** Oficina de Correos: una postal para escribir a Javier, más atajos para usar tu propio correo. */
export default function CorreosInterior({ onExit }: Props) {
  const [stamp, setStamp] = useState<(typeof STAMPS)[number]['id']>('cine')
  const [status, setStatus] = useState<Status>('idle')
  const [copied, setCopied] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const { lang, en, t, buildingName } = useLang()
  const subject = en ? SUBJECT_EN : SUBJECT
  useFonts('Courier+Prime:wght@400;700', 'Caveat:wght@500', 'IBM+Plex+Sans+Condensed:wght@500;600;700')

  const body = form.message ? `${form.message}\n\n— ${form.name}${form.email ? ` (${form.email})` : ''}` : ''

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!FORMSPREE_ID) {
      // sin servicio de envío: se abre el correo del visitante con la postal ya escrita
      window.location.href = mailtoUrl(body, subject)
      return
    }
    setStatus('sending')
    try {
      const res = await fetch(`https://formspree.io/f/${FORMSPREE_ID}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...form, _subject: `Postal de ${form.name} desde FJAH City`, sello: stamp, idioma: lang }),
      })
      setStatus(res.ok ? 'sent' : 'error')
    } catch {
      setStatus('error')
    }
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      /* sin permiso para el portapapeles: no pasa nada */
    }
  }

  const field =
    // 16 px en el móvil: con menos, el iPhone hace zoom al escribir
    'w-full border-0 border-b border-[#3a2f22]/40 bg-transparent px-1 py-1.5 text-base text-[#1e2a4a] outline-none placeholder:text-[#3a2f22]/40 focus-visible:border-[#a3262a] sm:text-[17px]'

  return (
    <div className="fixed inset-0 flex overflow-y-auto overscroll-contain px-4 pt-20 pb-6 compact:px-3 compact:pt-16 compact:pb-[calc(var(--safe-bottom)+16px)]">
      <PostOffice />

      <motion.section
        aria-label={t('Oficina de Correos: escríbele a Javier', 'Post office: write to Javier')}
        initial={{ y: 40, rotate: -3, opacity: 0 }}
        animate={{ y: 0, rotate: -0.6, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 24 }}
        className="relative m-auto w-[min(980px,94vw)] compact:w-full compact:max-w-[980px]"
        style={{ fontFamily: SANS }}
      >
        {/* la postal, con el ribete de correo aéreo alrededor */}
        <form
          onSubmit={submit}
          className="relative p-[10px] shadow-[0_2px_2px_rgba(0,0,0,.2),0_30px_60px_rgba(0,0,0,.5)]"
          style={{ background: 'repeating-linear-gradient(135deg,#b3282d 0 16px,#f3ead6 16px 24px,#1f3f7a 24px 40px,#f3ead6 40px 48px)' }}
        >
          <div
            className="relative grid grid-cols-1 sm:grid-cols-[1.25fr_1fr]"
            style={{ backgroundColor: '#f3ead6', backgroundImage: `${grain(0.2, 0.8, '0.35 0.28 0.18')}, radial-gradient(ellipse at 80% 10%, rgba(255,255,255,.4), transparent 50%), radial-gradient(ellipse at 10% 100%, rgba(150,110,60,.15), transparent 60%)` }}
          >
            {/* lado izquierdo: el mensaje, a mano */}
            <div className="flex flex-col gap-3 border-b border-[#3a2f22]/30 p-7 sm:border-r sm:border-b-0 compact:p-4">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="m-0 text-[13px] font-bold tracking-[0.35em] text-[#a3262a] uppercase">{t('Tarjeta postal', 'Post card')}</h2>
                <span className="text-[11px] tracking-[0.25em] text-[#3a2f22]/55 uppercase">Par avion</span>
              </div>
              <label className="sr-only" htmlFor="postal-mensaje">
                {t('Mensaje', 'Message')}
              </label>
              <textarea
                id="postal-mensaje"
                required
                rows={9}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder={t('Hola Javier, te escribo porque…', "Hi Javier, I'm writing because…")}
                className="w-full flex-1 resize-none border-0 bg-transparent px-1 text-[24px] leading-[34px] text-[#1e2a4a] outline-none placeholder:text-[#3a2f22]/35 max-sm:h-[170px] short:h-[170px]"
                // renglones de papel de carta
                style={{ fontFamily: HAND, backgroundImage: 'repeating-linear-gradient(transparent 0 33px, rgba(58,47,34,.22) 33px 34px)', backgroundAttachment: 'local' }}
              />
            </div>

            {/* lado derecho: sello, remitente y destinatario */}
            <div className="relative flex flex-col gap-5 p-7 compact:gap-3 compact:p-4">
              <fieldset className="m-0 border-0 p-0">
                <legend className="mb-2 text-[11px] font-bold tracking-[0.25em] text-[#3a2f22]/70 uppercase">{t('Elige un sello', 'Pick a stamp')}</legend>
                <div className="flex gap-3">
                  {STAMPS.map((s) => (
                    <label key={s.id} className="cursor-pointer">
                      <input type="radio" name="sello" value={s.id} checked={stamp === s.id} onChange={() => setStamp(s.id)} className="peer sr-only" />
                      <span
                        className="block p-[5px] drop-shadow-[0_2px_2px_rgba(0,0,0,.3)] transition-transform peer-checked:-translate-y-1 peer-checked:-rotate-3 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#a3262a]"
                        // borde dentado de sello: agujeros del color de la postal que solo asoman en el margen
                        style={{
                          background: 'radial-gradient(circle, #f3ead6 2.2px, transparent 2.7px) -1px -1px / 8px 8px, #fbf7ee',
                          opacity: stamp === s.id ? 1 : 0.72,
                        }}
                      >
                        <span className="block h-[60px] w-[50px] p-1" style={{ background: s.color }}>
                          <img src={assetUrl(s.id)} alt={buildingName(s.id)} draggable={false} className="h-full w-full object-contain" />
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {/* matasellos de la oficina, siempre visible */}
              <Postmark className="pointer-events-none absolute top-[92px] right-4 h-20 w-36 -rotate-6 opacity-40 max-sm:hidden" />

              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-bold tracking-[0.25em] text-[#3a2f22]/70 uppercase" htmlFor="postal-nombre">
                  {t('Remitente', 'From')}
                </label>
                <input
                  id="postal-nombre"
                  required
                  autoComplete="name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder={t('Tu nombre', 'Your name')}
                  className={field}
                  style={{ fontFamily: HAND, fontSize: 22 }}
                />
                <label className="sr-only" htmlFor="postal-email">
                  {t('Tu email', 'Your email')}
                </label>
                <input
                  id="postal-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder={t('Tu email, para que pueda responderte', 'Your email, so I can reply')}
                  className={field}
                  style={{ fontFamily: HAND, fontSize: 22 }}
                />
              </div>

              <div className="text-[#1e2a4a]">
                <p className="m-0 text-[11px] font-bold tracking-[0.25em] text-[#3a2f22]/70 uppercase">{t('Destinatario', 'To')}</p>
                <p className="m-0 border-b border-[#3a2f22]/40 py-1 text-[22px] font-semibold tracking-wide">Javier Aguayo</p>
                <p className="m-0 border-b border-[#3a2f22]/40 py-1 text-base">{t('Oficina de Correos, FJAH City', 'Post Office, FJAH City')}</p>
              </div>

              <button
                type="submit"
                disabled={status === 'sending'}
                className="mt-auto flex cursor-pointer items-center justify-center gap-2 rounded-[3px] border-0 bg-[#a3262a] px-4 py-3 text-[15px] font-bold tracking-[0.22em] text-[#f6ecd6] uppercase shadow-[0_3px_0_#5e1316,0_8px_16px_rgba(0,0,0,.25)] transition-transform outline-none hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-[#1e2a4a] disabled:opacity-70"
              >
                {status === 'sending' ? t('Enviando…', 'Sending…') : t('Echar al buzón', 'Post it')}
              </button>
              {status === 'error' && (
                <p role="alert" className="m-0 text-sm font-bold text-[#a3262a]">
                  {t('No se ha podido enviar. Prueba con uno de los botones de abajo.', "It couldn't be sent. Try one of the buttons below.")}
                </p>
              )}
            </div>

            {/* matasellos al enviar */}
            <AnimatePresence>
              {status === 'sent' && (
                <motion.div role="status" className="absolute inset-0 z-10 flex items-center justify-center bg-[#f3ead6]/70" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <motion.div
                    initial={{ scale: 2.4, rotate: -30, opacity: 0 }}
                    animate={{ scale: 1, rotate: -12, opacity: 0.9 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                    className="flex h-56 w-56 flex-col items-center justify-center rounded-full border-[6px] border-double border-[#a3262a] text-center text-[#a3262a] compact:h-44 compact:w-44"
                  >
                    <span className="text-4xl leading-none font-bold tracking-[0.15em] uppercase compact:text-3xl">{t('Enviado', 'Sent')}</span>
                    <span className="mt-2 text-sm font-bold tracking-widest uppercase">FJAH City</span>
                    <span className="text-sm font-bold">{new Date().toLocaleDateString(en ? 'en-GB' : 'es-ES')}</span>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </form>

        {/* atajos para escribir con tu propio correo, como etiquetas de ventanilla */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 compact:mt-4 compact:gap-2">
          <span className="text-[13px] font-bold tracking-[0.2em] text-[#f3ead6]/85 uppercase max-sm:w-full max-sm:text-center">{t('¿Prefieres tu correo?', 'Prefer your own email?')}</span>
          <a href={gmailUrl('', subject)} target="_blank" rel="noopener noreferrer" className={tag}>
            {t('Escribir con Gmail', 'Write with Gmail')}
          </a>
          <a href={mailtoUrl('', subject)} className={tag}>
            {t('Abrir mi app de correo', 'Open my mail app')}
          </a>
          <button type="button" onClick={copy} className={`cursor-pointer ${tag}`}>
            <span aria-live="polite">{copied ? t('¡Copiada!', 'Copied!') : t('Copiar dirección', 'Copy address')}</span>
          </button>
        </div>
      </motion.section>

      <ExitButton onExit={onExit} />
    </div>
  )
}

const tag =
  'rounded-[3px] border-0 bg-[#f3ead6] px-3.5 py-1.5 text-[13px] font-bold tracking-[0.12em] text-[#3a2f22] uppercase no-underline shadow-[0_2px_0_rgba(0,0,0,.35)] transition-transform hover:-translate-y-0.5 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-[#f2d27a]'

/** Matasellos de ondas con el círculo de la oficina. */
function Postmark({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 200 110" className={className} aria-hidden="true" fill="none" stroke="#1e2a4a" strokeWidth="2.4">
      <circle cx="55" cy="55" r="42" />
      <circle cx="55" cy="55" r="34" strokeWidth="1.2" />
      <text x="55" y="50" textAnchor="middle" fill="#1e2a4a" stroke="none" fontSize="11" fontWeight="700" letterSpacing="1.5" fontFamily={TYPE}>
        FJAH CITY
      </text>
      <text x="55" y="66" textAnchor="middle" fill="#1e2a4a" stroke="none" fontSize="9" letterSpacing="1" fontFamily={TYPE}>
        CORREOS
      </text>
      {[30, 45, 60, 75].map((y) => (
        <path key={y} d={`M100 ${y} q 12 -7 24 0 t 24 0 t 24 0 t 24 0`} />
      ))}
    </svg>
  )
}

/** La oficina de correos de fondo: pared de apartados de latón numerados y el mostrador de madera. */
function PostOffice() {
  const cols = 14
  const rows = 8
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden" style={{ background: '#2a1d12' }}>
      <div
        className="absolute inset-x-[-2%] top-[-2%] bottom-[16%] grid gap-[6px] p-[6px]"
        style={{ gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)`, background: 'linear-gradient(180deg,#3b2817,#2a1b0e)' }}
      >
        {Array.from({ length: cols * rows }, (_, i) => (
          <div
            key={i}
            className="relative rounded-[2px] shadow-[inset_0_0_0_1px_rgba(60,40,10,.7),inset_0_1px_0_rgba(255,240,200,.5),0_2px_3px_rgba(0,0,0,.5)]"
            style={{ background: 'linear-gradient(160deg,#d8bb76 0%,#a8853f 45%,#8a6a2c 60%,#c4a35d 100%)' }}
          >
            {/* ventanilla de cristal */}
            <span className="absolute top-[14%] left-1/2 h-[34%] w-[56%] -translate-x-1/2 rounded-[2px] bg-[linear-gradient(160deg,#3c3a36,#15130f)] shadow-[inset_0_0_0_1px_rgba(60,40,10,.8)]" />
            <span className="absolute bottom-[14%] left-1/2 -translate-x-1/2 text-[10px] font-bold text-[#3a2a0c]/80" style={{ fontFamily: TYPE }}>
              {100 + i}
            </span>
          </div>
        ))}
      </div>
      {/* mostrador */}
      <div className="absolute inset-x-0 bottom-0 h-[16%] border-t-[6px] border-[#1a0f07]" style={{ background: 'linear-gradient(180deg,#6b4428,#3a2313)' }} />
      {/* luz y desenfoque: la pared se queda al fondo para que la postal mande */}
      <div className="absolute inset-0 backdrop-blur-[3px]" />
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 60% 60% at 50% 45%, rgba(20,12,6,.35), rgba(10,6,3,.82) 100%)' }} />
    </div>
  )
}
