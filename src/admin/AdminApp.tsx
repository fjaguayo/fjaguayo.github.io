import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { BRANCH, GitHub, GitHubError, OWNER, REPO, utf8 } from './github'
import { SECTIONS, type Obj } from './sections'
import { Btn, Fields, UploadsContext, type Uploads } from './Form'
import CvEditor, { type CvData, type CvDraft, type CvLang } from './CvEditor'
import type { Prepared } from './media'

/**
 * Panel /admin: editar los contenidos de la web sin tocar código.
 *
 * Cómo funciona: lee los JSON de src/content/ directamente de GitHub, los edita con formularios
 * y al publicar hace un commit en `main` con los cambios y las imágenes nuevas. GitHub Actions
 * compila y publica la web sola en un par de minutos.
 *
 * La llave (un token de GitHub) solo se guarda en esta pestaña: al cerrarla hay que volver a ponerla.
 */

const TOKEN_KEY = 'fjah-admin-token'
const contentPath = (file: string) => `src/content/${file}.json`
const toJson = (v: unknown) => JSON.stringify(v, null, 2) + '\n'

const TOKEN_URL =
  'https://github.com/settings/personal-access-tokens/new?' +
  new URLSearchParams({
    name: 'Panel FJAH City',
    description: 'Editar la web desde fjaguayo.github.io/admin',
    target_name: OWNER,
    expires_in: '366',
    contents: 'write',
    actions: 'read',
  }).toString()

type Publish =
  | { state: 'idle' }
  | { state: 'saving' }
  | { state: 'deploying'; sha: string; since: number }
  | { state: 'live'; sha: string }
  | { state: 'unknown'; sha: string }
  | { state: 'failed'; sha: string }
  | { state: 'error'; message: string }

export default function AdminApp() {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY) ?? '')
  const gh = useMemo(() => (token ? new GitHub(token) : null), [token])

  const logout = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY)
    setToken('')
  }, [])

  if (!gh) return <Login onToken={setToken} />
  return <Editor gh={gh} onLogout={logout} />
}

// ---------------------------------------------------------------------------
// Entrada
// ---------------------------------------------------------------------------

function Login({ onToken }: { onToken: (t: string) => void }) {
  const [value, setValue] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const t = value.trim()
    if (!t) return
    setBusy(true)
    setError('')
    try {
      const { canPush } = await new GitHub(t).check()
      if (!canPush) {
        setError('La llave funciona, pero no tiene permiso para escribir. Dale "Contents: Read and write".')
        return
      }
      sessionStorage.setItem(TOKEN_KEY, t)
      onToken(t)
    } catch (err) {
      setError(
        err instanceof GitHubError && (err.status === 401 || err.status === 404)
          ? `Esa llave no sirve o no tiene acceso a ${REPO}. Revisa que la hayas copiado entera y que el repositorio esté elegido.`
          : 'No se ha podido conectar con GitHub. Prueba otra vez en un momento.',
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-full items-center justify-center p-6">
      <form
        onSubmit={submit}
        className="w-full max-w-[520px] rounded-2xl border-4 border-ink bg-cream shadow-[8px_8px_0_var(--color-ink)]"
      >
        <header className="rounded-t-xl border-b-4 border-ink bg-sun px-6 py-4">
          <h1 className="m-0 font-display text-3xl uppercase leading-none tracking-wide">Panel de FJAH City</h1>
          <p className="mt-1 mb-0 text-sm font-semibold">Cambia el CV, tus listas y tus textos sin tocar código.</p>
        </header>
        <div className="flex flex-col gap-4 px-6 py-5">
          {/* el usuario oculto deja que el gestor de contraseñas guarde la llave */}
          <input type="text" name="username" autoComplete="username" value={OWNER} readOnly hidden />
          <div>
            <label htmlFor="token" className="mb-1 block text-sm font-bold">
              Tu llave de GitHub
            </label>
            <input
              id="token"
              type="password"
              name="password"
              autoComplete="current-password"
              placeholder="github_pat_…"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="w-full rounded-lg border-[3px] border-ink bg-white px-3 py-2 font-mono text-sm outline-none focus:border-sky"
            />
          </div>
          {error && <p className="m-0 text-sm font-bold text-berry">{error}</p>}
          <Btn type="submit" tone="sun" disabled={busy || !value.trim()}>
            {busy ? 'Comprobando…' : 'Entrar'}
          </Btn>

          <details className="rounded-lg border-2 border-ink/20 bg-white px-4 py-3 text-sm">
            <summary className="cursor-pointer font-bold">¿No tienes llave? Se hace una vez</summary>
            <ol className="mb-0 list-decimal pl-5 leading-relaxed">
              <li>
                Abre{' '}
                <a href={TOKEN_URL} target="_blank" rel="noopener noreferrer" className="font-bold text-sky">
                  este enlace de GitHub
                </a>
                . Ya viene casi todo rellenado.
              </li>
              <li>
                En <b>Repository access</b>, elige <b>Only select repositories</b> y marca <b>{REPO}</b>.
              </li>
              <li>
                Comprueba que en permisos sale <b>Contents: Read and write</b> (y <b>Actions: Read</b>, para ver cuándo se ha
                publicado).
              </li>
              <li>
                Pulsa <b>Generate token</b>, copia la llave y pégala aquí. Deja que el navegador la guarde como contraseña y no
                tendrás que buscarla otra vez.
              </li>
            </ol>
            <p className="mt-2 mb-0 text-xs text-ink/60">
              La llave solo vale para este repositorio y caduca en un año. Aquí solo se guarda mientras la pestaña esté
              abierta.
            </p>
          </details>
        </div>
      </form>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Editor
// ---------------------------------------------------------------------------

function Editor({ gh, onLogout }: { gh: GitHub; onLogout: () => void }) {
  const [loadError, setLoadError] = useState('')
  const [data, setData] = useState<Record<string, Obj> | null>(null)
  const [saved, setSaved] = useState<Record<string, string>>({})
  const [shas, setShas] = useState<Record<string, string>>({})
  const [active, setActive] = useState(SECTIONS[0].id)
  const [uploads, setUploads] = useState<Map<string, Prepared>>(new Map())
  const [cvDrafts, setCvDrafts] = useState<Partial<Record<CvLang, CvDraft>>>({})
  const [publish, setPublish] = useState<Publish>({ state: 'idle' })

  const load = useCallback(async () => {
    setLoadError('')
    try {
      const files = await Promise.all(SECTIONS.map((s) => gh.readText(contentPath(s.file))))
      const d: Record<string, Obj> = {}
      const sv: Record<string, string> = {}
      const sh: Record<string, string> = {}
      SECTIONS.forEach((s, i) => {
        d[s.id] = JSON.parse(files[i].text) as Obj
        sv[s.id] = toJson(d[s.id])
        sh[s.id] = files[i].sha
      })
      setData(d)
      setSaved(sv)
      setShas(sh)
    } catch (err) {
      if (err instanceof GitHubError && err.status === 401) onLogout()
      else setLoadError('No se han podido leer los contenidos de GitHub.')
    }
  }, [gh, onLogout])

  useEffect(() => {
    void load()
  }, [load])

  const changed = useMemo(() => {
    if (!data) return new Set<string>()
    const s = new Set(SECTIONS.filter((x) => toJson(data[x.id]) !== saved[x.id]).map((x) => x.id))
    if (Object.keys(cvDrafts).length) s.add('cv')
    return s
  }, [data, saved, cvDrafts])

  // avisar antes de cerrar con cambios sin publicar
  useEffect(() => {
    if (!changed.size) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [changed])

  // seguir la publicación en GitHub Actions
  useEffect(() => {
    if (publish.state !== 'deploying') return
    const t = window.setInterval(async () => {
      const st = await gh.deployStatus(publish.sha)
      if (st === null) setPublish({ state: 'unknown', sha: publish.sha })
      else if (st === 'success') setPublish({ state: 'live', sha: publish.sha })
      else if (st === 'failure') setPublish({ state: 'failed', sha: publish.sha })
      else if (Date.now() - publish.since > 8 * 60_000) setPublish({ state: 'unknown', sha: publish.sha })
    }, 8000)
    return () => window.clearInterval(t)
  }, [publish, gh])

  const uploadsCtx: Uploads = useMemo(
    () => ({
      add: (path, file) => setUploads((m) => new Map(m).set(path, file)),
      get: (path) => uploads.get(path),
    }),
    [uploads],
  )

  const discard = () => {
    if (!data || !window.confirm('¿Descartar todos los cambios sin publicar?')) return
    const d: Record<string, Obj> = {}
    for (const s of SECTIONS) d[s.id] = JSON.parse(saved[s.id]) as Obj
    setData(d)
    setCvDrafts({})
    setUploads(new Map())
  }

  const doPublish = async () => {
    if (!data || !changed.size) return
    setPublish({ state: 'saving' })
    try {
      const files: Record<string, Uint8Array | null> = {}
      const next = { ...data }

      // CV: PDF y páginas nuevas; se borran las páginas que sobren
      if (Object.keys(cvDrafts).length) {
        const cv = structuredClone(next.cv) as unknown as CvData
        for (const lang of Object.keys(cvDrafts) as CvLang[]) {
          const draft = cvDrafts[lang]!
          files[`public/cv/${cv[lang].pdf}`] = draft.pdf
          const names = draft.pages.map((_, i) => `pagina_${i + 1}${lang === 'en' ? '_en' : ''}.webp`)
          draft.pages.forEach((p, i) => (files[`public/cv/${names[i]}`] = p.bytes))
          for (const old of cv[lang].pages) if (!names.includes(old)) files[`public/cv/${old}`] = null
          cv[lang].pages = names
        }
        cv.version += 1
        next.cv = cv as unknown as Obj
      }

      const touched = SECTIONS.filter((s) => toJson(next[s.id]) !== saved[s.id])
      for (const s of touched) files[contentPath(s.file)] = utf8(toJson(next[s.id]))

      // imágenes nuevas que siguen en uso
      const allJson = touched.map((s) => toJson(next[s.id])).join('\n')
      for (const [path, file] of uploads) {
        const name = path.split('/').pop()!
        if (allJson.includes(name)) files[path] = file.bytes
      }

      // ¿alguien ha cambiado estos archivos desde que se abrió el panel?
      const moved: string[] = []
      for (const s of touched) {
        const now = await gh.fileSha(contentPath(s.file))
        if (now !== shas[s.id]) moved.push(s.title)
      }
      if (
        moved.length &&
        !window.confirm(
          `Mientras editabas, ${moved.join(', ')} ha cambiado en GitHub por otro lado. Si publicas, tus cambios lo sustituyen. ¿Seguir?`,
        )
      ) {
        setPublish({ state: 'idle' })
        return
      }

      const what = [...new Set(touched.map((s) => s.title.toLowerCase()))].join(', ')
      const sha = await gh.commit(files, `Panel: actualiza ${what}`)

      // lo publicado pasa a ser lo guardado
      const sv = { ...saved }
      const sh = { ...shas }
      for (const s of touched) {
        sv[s.id] = toJson(next[s.id])
        sh[s.id] = (await gh.fileSha(contentPath(s.file))) ?? ''
      }
      setData(next)
      setSaved(sv)
      setShas(sh)
      setCvDrafts({})
      setUploads(new Map())
      setPublish({ state: 'deploying', sha, since: Date.now() })
    } catch (err) {
      setPublish({
        state: 'error',
        message:
          err instanceof GitHubError && err.status === 422
            ? 'GitHub ha recibido otro cambio a la vez. Vuelve a pulsar Publicar.'
            : `No se ha podido publicar: ${err instanceof Error ? err.message : 'error desconocido'}`,
      })
    }
  }

  const section = SECTIONS.find((s) => s.id === active)!

  return (
    <UploadsContext.Provider value={uploadsCtx}>
      <div className="flex h-full flex-col">
        <header className="flex shrink-0 items-center gap-4 border-b-4 border-ink bg-ink px-5 py-3 text-cream">
          <h1 className="m-0 font-display text-2xl uppercase leading-none tracking-wide text-sun">Panel de FJAH City</h1>
          <span className="hidden text-sm text-cream/60 sm:inline">
            {OWNER}/{REPO} · {BRANCH}
          </span>
          <div className="ml-auto flex items-center gap-3">
            <a href="/" target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-cream underline-offset-4 hover:underline">
              Ver la web
            </a>
            <button type="button" onClick={onLogout} className="cursor-pointer border-0 bg-transparent text-sm font-bold text-cream/70 hover:text-cream">
              Salir
            </button>
          </div>
        </header>

        <div className="flex min-h-0 flex-1">
          <nav aria-label="Secciones" className="w-60 shrink-0 overflow-y-auto border-r-4 border-ink bg-[#f3e6c9] p-3">
            <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => setActive(s.id)}
                    aria-current={active === s.id ? 'page' : undefined}
                    className={`flex w-full cursor-pointer items-center gap-2 rounded-lg border-[3px] px-3 py-2 text-left ${
                      active === s.id ? 'border-ink bg-sun shadow-[3px_3px_0_var(--color-ink)]' : 'border-transparent bg-transparent hover:bg-white/60'
                    }`}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold leading-tight">{s.title}</span>
                      <span className="block text-xs text-ink/60">{s.where}</span>
                    </span>
                    {changed.has(s.id) && <span title="Cambios sin publicar" className="h-2.5 w-2.5 shrink-0 rounded-full border-2 border-ink bg-berry" />}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <main className="min-w-0 flex-1 overflow-y-auto">
            {loadError ? (
              <div className="p-8">
                <p className="font-bold text-berry">{loadError}</p>
                <Btn onClick={() => void load()}>Reintentar</Btn>
              </div>
            ) : !data ? (
              <p className="p-8 font-bold text-ink/60">Cargando contenidos…</p>
            ) : (
              <div className="mx-auto max-w-[860px] px-6 pt-6 pb-32">
                <h2 className="m-0 font-display text-3xl uppercase tracking-wide">{section.title}</h2>
                <p className="mt-1 mb-6 text-[15px] text-ink/70">
                  <b className="text-ink">{section.where}.</b> {section.intro}
                </p>
                {section.id === 'cv' ? (
                  <CvEditor
                    cv={data.cv as unknown as CvData}
                    drafts={cvDrafts}
                    onDraft={(lang, d) =>
                      setCvDrafts((cur) => {
                        const n = { ...cur }
                        if (d) n[lang] = d
                        else delete n[lang]
                        return n
                      })
                    }
                  />
                ) : (
                  <Fields fields={section.fields} value={data[section.id]} onChange={(v) => setData({ ...data, [section.id]: v })} />
                )}
              </div>
            )}
          </main>
        </div>

        <PublishBar changed={changed.size} publish={publish} onPublish={() => void doPublish()} onDiscard={discard} onClose={() => setPublish({ state: 'idle' })} />
      </div>
    </UploadsContext.Provider>
  )
}

function PublishBar({
  changed,
  publish,
  onPublish,
  onDiscard,
  onClose,
}: {
  changed: number
  publish: Publish
  onPublish: () => void
  onDiscard: () => void
  onClose: () => void
}) {
  const status = (() => {
    switch (publish.state) {
      case 'saving':
        return { tone: 'bg-sun', text: 'Guardando en GitHub…' }
      case 'deploying':
        return { tone: 'bg-sky text-white', text: 'Guardado. Publicando la web, tarda un par de minutos…' }
      case 'live':
        return { tone: 'bg-mint', text: 'Publicado. Ya se ve en fjaguayo.github.io (recarga la web si la tenías abierta).' }
      case 'unknown':
        return { tone: 'bg-mint', text: 'Guardado. La web se actualiza sola en un par de minutos.' }
      case 'failed':
        return { tone: 'bg-berry text-white', text: 'Guardado, pero la publicación ha fallado. Mira la pestaña Actions del repositorio.' }
      case 'error':
        return { tone: 'bg-berry text-white', text: publish.message }
      default:
        return null
    }
  })()

  if (!changed && !status) return null
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-10 flex justify-center p-4">
      <div className="pointer-events-auto flex max-w-[900px] flex-wrap items-center gap-3 rounded-2xl border-4 border-ink bg-cream px-4 py-3 shadow-[6px_6px_0_var(--color-ink)]">
        {status && (
          <span className={`rounded-lg border-[3px] border-ink px-3 py-1.5 text-sm font-bold ${status.tone}`}>
            {status.text}
            {publish.state === 'failed' && (
              <a href={`https://github.com/${OWNER}/${REPO}/actions`} target="_blank" rel="noopener noreferrer" className="ml-2 text-white underline">
                Abrir
              </a>
            )}
          </span>
        )}
        {status && !changed && publish.state !== 'saving' && publish.state !== 'deploying' && (
          <Btn small tone="ghost" onClick={onClose}>
            Cerrar
          </Btn>
        )}
        {changed > 0 && (
          <>
            <span className="text-sm font-bold">
              {changed === 1 ? '1 sección con cambios' : `${changed} secciones con cambios`}
            </span>
            <Btn tone="ghost" onClick={onDiscard} disabled={publish.state === 'saving'}>
              Descartar
            </Btn>
            <Btn tone="berry" onClick={onPublish} disabled={publish.state === 'saving'}>
              Publicar cambios
            </Btn>
          </>
        )}
      </div>
    </div>
  )
}
