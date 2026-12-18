import { useRef, useState } from 'react'
import { Btn } from './Form'
import { pdfToPages, type Prepared } from './media'

export type CvLang = 'es' | 'en'
export interface CvData {
  version: number
  es: { pdf: string; pages: string[] }
  en: { pdf: string; pages: string[] }
}
/** PDF nuevo de un idioma, ya convertido en páginas, a falta de publicar. */
export interface CvDraft {
  fileName: string
  pdf: Uint8Array
  pages: Prepared[]
}

const BASE = import.meta.env.BASE_URL
const LANGS: { id: CvLang; label: string }[] = [
  { id: 'es', label: 'Español' },
  { id: 'en', label: 'Inglés' },
]

export default function CvEditor({
  cv,
  drafts,
  onDraft,
}: {
  cv: CvData
  drafts: Partial<Record<CvLang, CvDraft>>
  onDraft: (lang: CvLang, draft: CvDraft | null) => void
}) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {LANGS.map((l) => (
        <CvCard key={l.id} lang={l.id} label={l.label} cv={cv} draft={drafts[l.id]} onDraft={(d) => onDraft(l.id, d)} />
      ))}
    </div>
  )
}

function CvCard({
  lang,
  label,
  cv,
  draft,
  onDraft,
}: {
  lang: CvLang
  label: string
  cv: CvData
  draft?: CvDraft
  onDraft: (d: CvDraft | null) => void
}) {
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const current = cv[lang]
  const pages = draft ? draft.pages.map((p) => p.preview) : current.pages.map((p) => `${BASE}cv/${p}?v=${cv.version}`)

  const pick = async (file: File) => {
    setBusy(true)
    setError('')
    try {
      const { pdf, pages } = await pdfToPages(file)
      onDraft({ fileName: file.name, pdf, pages })
    } catch {
      setError('No se ha podido leer ese PDF. ¿Seguro que es un PDF?')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="rounded-xl border-[3px] border-ink bg-white p-4 shadow-[3px_3px_0_var(--color-ink)]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="m-0 font-display text-xl uppercase tracking-wide">CV en {label.toLowerCase()}</h3>
        {draft ? (
          <span className="rounded bg-sun/50 px-2 py-0.5 text-xs font-bold">Nuevo, sin publicar</span>
        ) : (
          <a href={`${BASE}cv/${current.pdf}?v=${cv.version}`} target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-sky">
            Ver el PDF actual
          </a>
        )}
      </div>

      <div className="mb-3 flex gap-2 overflow-x-auto rounded-lg bg-[#d9d4c7] p-2">
        {pages.map((src, i) => (
          <img key={src} src={src} alt={`Página ${i + 1}`} className="h-44 w-auto rounded border border-ink/20 bg-white shadow" />
        ))}
      </div>
      <p className="mt-0 mb-3 text-xs text-ink/60">
        {draft ? `${draft.fileName} · ${draft.pages.length} páginas` : `${pages.length} páginas`}
      </p>

      <div className="flex flex-wrap gap-2">
        <Btn tone="sun" onClick={() => input.current?.click()} disabled={busy}>
          {busy ? 'Leyendo el PDF…' : 'Subir PDF nuevo'}
        </Btn>
        {draft && (
          <Btn tone="ghost" onClick={() => onDraft(null)}>
            Deshacer
          </Btn>
        )}
      </div>
      {error && <p className="mt-2 mb-0 text-sm font-bold text-berry">{error}</p>}
      <input
        ref={input}
        type="file"
        accept="application/pdf,.pdf"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0]
          e.target.value = ''
          if (f) void pick(f)
        }}
      />
    </div>
  )
}
