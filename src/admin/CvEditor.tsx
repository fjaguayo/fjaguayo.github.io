import { useRef, useState } from 'react'
import { Badge, Btn, Icon } from './Form'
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
    <div className="grid gap-5 xl:grid-cols-2">
      {LANGS.map((l) => (
        <CvCard key={l.id} lang={l.id} label={l.label} cv={cv} draft={drafts[l.id]} onDraft={(d) => onDraft(l.id, d)} />
      ))}
    </div>
  )
}

function CvCard({ lang, label, cv, draft, onDraft }: { lang: CvLang; label: string; cv: CvData; draft?: CvDraft; onDraft: (d: CvDraft | null) => void }) {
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
      setError('No se ha podido leer el archivo. Compruebe que es un PDF válido.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xs">
      <header className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5">
        <div>
          <h3 className="m-0 text-sm font-semibold text-slate-900">Currículum · {label}</h3>
          <p className="m-0 mt-0.5 font-mono text-xs text-slate-500">{draft ? draft.fileName : current.pdf}</p>
        </div>
        {draft ? <Badge tone="amber">Pendiente de publicar</Badge> : <Badge tone="green">Publicado</Badge>}
      </header>

      <div className="flex gap-3 overflow-x-auto bg-slate-100 px-5 py-4">
        {pages.map((src, i) => (
          <figure key={src} className="m-0 shrink-0">
            <img src={src} alt={`Página ${i + 1}`} className="h-48 w-auto rounded-sm bg-white shadow-sm ring-1 ring-slate-200" />
            <figcaption className="mt-1.5 text-center text-[11px] text-slate-500">Página {i + 1}</figcaption>
          </figure>
        ))}
      </div>

      <footer className="flex flex-wrap items-center gap-2 border-t border-slate-200 px-5 py-3">
        <Btn onClick={() => input.current?.click()} disabled={busy}>
          <Icon name="upload" />
          {busy ? 'Procesando PDF…' : 'Reemplazar PDF'}
        </Btn>
        {draft ? (
          <Btn variant="ghost" onClick={() => onDraft(null)}>
            Deshacer
          </Btn>
        ) : (
          <a
            href={`${BASE}cv/${current.pdf}?v=${cv.version}`}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 no-underline hover:underline"
          >
            Abrir PDF actual
            <Icon name="external" className="h-3.5 w-3.5" />
          </a>
        )}
        <span className={`text-xs text-slate-500 ${draft ? 'ml-auto' : 'hidden'}`}>{pages.length} páginas</span>
      </footer>
      {error && <p className="m-0 border-t border-red-100 bg-red-50 px-5 py-2.5 text-sm text-red-700">{error}</p>}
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
    </section>
  )
}
