import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { BRANCH, GitHub, GitHubError, OWNER, REPO, utf8 } from './github'
import { SECTIONS, type Obj } from './sections'
import { Badge, Btn, Fields, Icon, UploadsContext, inputCls, type Uploads } from './Form'
import { VAULT_PATH, fetchVault, lock, unlock, type Vault } from './vault'
import CvEditor, { type CvData, type CvDraft, type CvLang } from './CvEditor'
import type { Prepared } from './media'

/**
 * Panel /admin: editar los contenidos de la web sin tocar código.
 *
 * Cómo funciona: lee los JSON de src/content/ directamente de GitHub, los edita con formularios
 * y al publicar hace un commit en `main` con los cambios y las imágenes nuevas. GitHub Actions
 * compila y publica la web sola en un par de minutos.
 *
 * El token de GitHub solo se guarda en esta pestaña: al cerrarla hay que volver a ponerla.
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
  return <Editor gh={gh} token={token} onLogout={logout} />
}

// ---------------------------------------------------------------------------
// Entrada
// ---------------------------------------------------------------------------

function Login({ onToken }: { onToken: (t: string) => void }) {
  // Con la contraseña ya configurada solo se pide la contraseña. La primera vez (o si el token
  // caduca) hay un paso de configuración: token de GitHub + contraseña nueva, en una sola pantalla.
  const [vault, setVault] = useState<Vault | null | undefined>(undefined)
  const [setup, setSetup] = useState(false)
  const [password, setPassword] = useState('')
  const [token, setToken] = useState('')
  const [pw1, setPw1] = useState('')
  const [pw2, setPw2] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    void fetchVault().then((v) => {
      setVault(v)
      if (!v) setSetup(true)
    })
  }, [])

  const checkToken = async (t: string): Promise<boolean> => {
    try {
      const { canPush } = await new GitHub(t).check()
      if (!canPush) {
        setError('El token es válido, pero no tiene permiso de escritura. Asígnele "Contents: Read and write".')
        return false
      }
      return true
    } catch (err) {
      setError(
        err instanceof GitHubError && (err.status === 401 || err.status === 404)
          ? `El token no es válido o no tiene acceso a ${REPO}. Compruebe que está completo y que el repositorio está seleccionado.`
          : 'No se ha podido conectar con GitHub. Inténtelo de nuevo en unos instantes.',
      )
      return false
    }
  }

  const enter = (t: string) => {
    sessionStorage.setItem(TOKEN_KEY, t)
    onToken(t)
  }

  const submitPassword = async (e: FormEvent) => {
    e.preventDefault()
    if (!vault || !password) return
    setBusy(true)
    setError('')
    const t = await unlock(vault, password)
    if (!t) {
      setError('Contraseña incorrecta.')
      setBusy(false)
      return
    }
    if (await checkToken(t)) enter(t)
    else setError('La contraseña es correcta, pero el acceso a GitHub ha caducado. Pulse «Configurar el acceso de nuevo».')
    setBusy(false)
  }

  const pwOk = pw1.length >= 10 && pw1 === pw2
  const submitSetup = async (e: FormEvent) => {
    e.preventDefault()
    const t = token.trim()
    if (!t || !pwOk) return
    setBusy(true)
    setError('')
    try {
      if (!(await checkToken(t))) return
      const v = await lock(t, pw1)
      await new GitHub(t).commit({ [VAULT_PATH]: utf8(toJson(v)) }, 'Panel: configura la contraseña de acceso')
      enter(t)
    } catch (err) {
      setError(`No se ha podido guardar la configuración: ${err instanceof Error ? err.message : 'error desconocido'}`)
    } finally {
      setBusy(false)
    }
  }

  const errorBox = error && (
    <p className="mt-4 mb-0 flex gap-2 rounded-md bg-red-50 px-3 py-2.5 text-sm text-red-800 ring-1 ring-red-200 ring-inset">
      <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
      {error}
    </p>
  )

  return (
    <div className="flex min-h-full flex-col items-center justify-center bg-slate-50 px-4 py-12">
      <div className="mb-6 flex items-center gap-3">
        <Logo />
        <div>
          <p className="m-0 text-base font-semibold text-slate-900">FJAH City</p>
          <p className="m-0 text-xs text-slate-500">Panel de administración</p>
        </div>
      </div>

      {vault === undefined ? (
        <p className="text-sm text-slate-500">Cargando…</p>
      ) : !setup ? (
        <form onSubmit={submitPassword} className="w-full max-w-[400px] rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="px-7 pt-7 pb-6">
            <h1 className="m-0 text-xl font-semibold tracking-tight text-slate-900">Iniciar sesión</h1>
            <p className="mt-1.5 mb-6 text-sm text-slate-500">Introduzca la contraseña del panel.</p>
            <input type="text" name="username" autoComplete="username" value="admin" readOnly hidden />
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-800">
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              name="password"
              autoComplete="current-password"
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputCls}
            />
            {errorBox}
            <div className="mt-5">
              <Btn type="submit" variant="primary" full disabled={busy || !password}>
                {busy ? 'Verificando…' : 'Acceder'}
              </Btn>
            </div>
          </div>
          <div className="rounded-b-xl border-t border-slate-200 bg-slate-50 px-7 py-3 text-center">
            <button
              type="button"
              onClick={() => {
                setSetup(true)
                setError('')
              }}
              className="cursor-pointer border-0 bg-transparent p-0 text-xs text-slate-500 hover:text-slate-800 hover:underline"
            >
              Configurar el acceso de nuevo
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={submitSetup} className="w-full max-w-[480px] rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="px-7 pt-7 pb-6">
            <h1 className="m-0 text-xl font-semibold tracking-tight text-slate-900">Configuración del acceso</h1>
            <p className="mt-1.5 mb-6 text-sm leading-relaxed text-slate-500">
              Solo se hace una vez. A partir de ahora se entrará al panel únicamente con la contraseña que elija aquí.
            </p>

            <p className="mt-0 mb-2 text-xs font-semibold tracking-wider text-slate-400 uppercase">1 · Conexión con GitHub</p>
            <label htmlFor="token" className="mb-1.5 block text-sm font-medium text-slate-800">
              Token de GitHub
            </label>
            <input
              id="token"
              type="password"
              autoComplete="off"
              placeholder="github_pat_…"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              className={`${inputCls} font-mono`}
            />
            <details className="group mt-2 text-sm text-slate-600">
              <summary className="cursor-pointer list-none text-xs font-medium text-blue-700 [&::-webkit-details-marker]:hidden">Cómo obtener el token</summary>
              <ol className="mt-2 mb-0 list-decimal space-y-1 rounded-md bg-slate-50 py-3 pr-3 pl-8 text-xs leading-relaxed">
                <li>
                  Abra el{' '}
                  <a href={TOKEN_URL} target="_blank" rel="noopener noreferrer" className="font-medium text-blue-700">
                    formulario de GitHub
                  </a>
                  , que ya incluye la configuración necesaria.
                </li>
                <li>
                  En <b className="font-medium">Repository access</b>, seleccione <b className="font-medium">Only select repositories</b> y marque{' '}
                  <b className="font-medium">{REPO}</b>.
                </li>
                <li>
                  Pulse <b className="font-medium">Generate token</b>, cópielo y péguelo arriba.
                </li>
              </ol>
            </details>

            <p className="mt-6 mb-2 text-xs font-semibold tracking-wider text-slate-400 uppercase">2 · Contraseña del panel</p>
            <input type="text" name="username" autoComplete="username" value="admin" readOnly hidden />
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="pw1" className="mb-1.5 block text-sm font-medium text-slate-800">
                  Contraseña
                </label>
                <input id="pw1" type="password" autoComplete="new-password" className={inputCls} value={pw1} onChange={(e) => setPw1(e.target.value)} />
              </div>
              <div>
                <label htmlFor="pw2" className="mb-1.5 block text-sm font-medium text-slate-800">
                  Repetir contraseña
                </label>
                <input id="pw2" type="password" autoComplete="new-password" className={inputCls} value={pw2} onChange={(e) => setPw2(e.target.value)} />
              </div>
            </div>
            <p className="mt-1.5 mb-0 text-xs text-slate-500">
              {pw1 && pw1.length < 10 ? 'Mínimo 10 caracteres.' : pw2 && pw1 !== pw2 ? 'Las contraseñas no coinciden.' : 'Mínimo 10 caracteres. Utilice una que no use en otros servicios.'}
            </p>
            {errorBox}
            <div className="mt-6 flex gap-2">
              {vault && (
                <Btn
                  onClick={() => {
                    setSetup(false)
                    setError('')
                  }}
                >
                  Volver
                </Btn>
              )}
              <div className="flex-1">
                <Btn type="submit" variant="primary" full disabled={busy || !token.trim() || !pwOk}>
                  {busy ? 'Guardando…' : 'Guardar y entrar'}
                </Btn>
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  )
}

/** Ventana para crear o cambiar la contraseña: cifra el token actual con ella y lo publica. */
function PasswordDialog({ gh, token, onClose }: { gh: GitHub; token: string; onClose: () => void }) {
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [state, setState] = useState<'idle' | 'saving' | 'done' | 'error'>('idle')
  const [error, setError] = useState('')

  const tooShort = pw.length > 0 && pw.length < 10
  const mismatch = pw2.length > 0 && pw !== pw2
  const ok = pw.length >= 10 && pw === pw2

  const save = async (e: FormEvent) => {
    e.preventDefault()
    if (!ok) return
    setState('saving')
    try {
      const vault = await lock(token, pw)
      await gh.commit({ [VAULT_PATH]: utf8(toJson(vault)) }, 'Panel: actualiza la contraseña de acceso')
      setState('done')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'error desconocido')
      setState('error')
    }
  }

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-slate-900/40 p-4" role="dialog" aria-modal="true" aria-labelledby="pw-title">
      <form onSubmit={save} className="w-full max-w-[460px] rounded-xl border border-slate-200 bg-white shadow-xl">
        <div className="px-6 pt-6 pb-5">
          <h2 id="pw-title" className="m-0 text-lg font-semibold text-slate-900">
            Contraseña de acceso
          </h2>
          <p className="mt-1.5 mb-5 text-sm leading-relaxed text-slate-500">
            Permite entrar al panel solo con contraseña. Se publica el token actual cifrado con ella; la contraseña no se guarda en ningún
            sitio. Utilice una contraseña que no use en otros servicios.
          </p>
          {state === 'done' ? (
            <p className="m-0 flex gap-2 rounded-md bg-emerald-50 px-3 py-2.5 text-sm text-emerald-800 ring-1 ring-emerald-200 ring-inset">
              <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0" />
              Contraseña guardada. Estará activa en unos minutos, cuando se publique el sitio.
            </p>
          ) : (
            <div className="flex flex-col gap-4">
              <input type="text" name="username" autoComplete="username" value="admin" readOnly hidden />
              <div>
                <label htmlFor="pw1" className="mb-1.5 block text-sm font-medium text-slate-800">
                  Nueva contraseña
                </label>
                <input id="pw1" type="password" autoComplete="new-password" className={inputCls} value={pw} onChange={(e) => setPw(e.target.value)} />
                {tooShort && <p className="mt-1.5 mb-0 text-xs text-red-700">Mínimo 10 caracteres.</p>}
              </div>
              <div>
                <label htmlFor="pw2" className="mb-1.5 block text-sm font-medium text-slate-800">
                  Repetir contraseña
                </label>
                <input id="pw2" type="password" autoComplete="new-password" className={inputCls} value={pw2} onChange={(e) => setPw2(e.target.value)} />
                {mismatch && <p className="mt-1.5 mb-0 text-xs text-red-700">Las contraseñas no coinciden.</p>}
              </div>
              {state === 'error' && <p className="m-0 text-sm text-red-700">No se ha podido guardar: {error}</p>}
            </div>
          )}
        </div>
        <div className="flex justify-end gap-2 rounded-b-xl border-t border-slate-200 bg-slate-50 px-6 py-3">
          <Btn onClick={onClose}>{state === 'done' ? 'Cerrar' : 'Cancelar'}</Btn>
          {state !== 'done' && (
            <Btn type="submit" variant="primary" disabled={!ok || state === 'saving'}>
              {state === 'saving' ? 'Guardando…' : 'Guardar contraseña'}
            </Btn>
          )}
        </div>
      </form>
    </div>
  )
}

function Logo() {
  return (
    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-sm font-semibold tracking-tight text-white">FJ</span>
  )
}

// ---------------------------------------------------------------------------
// Editor
// ---------------------------------------------------------------------------

function Editor({ gh, token, onLogout }: { gh: GitHub; token: string; onLogout: () => void }) {
  const [pwOpen, setPwOpen] = useState(false)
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
      else setLoadError('No se han podido cargar los contenidos desde GitHub.')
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
          `Durante la edición, ${moved.join(', ')} se ha modificado en GitHub. Si continúa, sus cambios sustituirán esa versión. ¿Desea continuar?`,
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
            ? 'GitHub ha recibido otro cambio simultáneo. Vuelva a pulsar «Publicar cambios».'
            : `No se ha podido publicar: ${err instanceof Error ? err.message : 'error desconocido'}`,
      })
    }
  }

  const section = SECTIONS.find((s) => s.id === active)!

  return (
    <UploadsContext.Provider value={uploadsCtx}>
      <div className="flex h-full flex-col bg-slate-50">
        <header className="flex h-14 shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-5">
          <Logo />
          <div className="leading-tight">
            <p className="m-0 text-sm font-semibold text-slate-900">FJAH City</p>
            <p className="m-0 text-xs text-slate-500">Panel de administración</p>
          </div>
          <span className="ml-3 hidden items-center gap-1.5 rounded-md bg-slate-100 px-2 py-1 font-mono text-xs text-slate-600 md:inline-flex">
            {OWNER}/{REPO}
            <span className="text-slate-400">·</span>
            {BRANCH}
          </span>
          <div className="ml-auto flex items-center gap-1">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-md px-3 text-sm font-medium text-slate-700 no-underline hover:bg-slate-100"
            >
              Ver sitio
              <Icon name="external" className="h-3.5 w-3.5" />
            </a>
            <Btn variant="ghost" onClick={() => setPwOpen(true)}>
              Cambiar contraseña
            </Btn>
            <Btn variant="ghost" onClick={onLogout}>
              Cerrar sesión
            </Btn>
          </div>
        </header>

        <div className="flex min-h-0 flex-1">
          <nav aria-label="Secciones" className="w-64 shrink-0 overflow-y-auto border-r border-slate-200 bg-white px-3 py-4">
            <p className="mx-3 mt-0 mb-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">Contenidos</p>
            <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
              {SECTIONS.map((s) => {
                const on = active === s.id
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => setActive(s.id)}
                      aria-current={on ? 'page' : undefined}
                      className={`relative flex w-full cursor-pointer items-center gap-2 rounded-md border-0 px-3 py-2 text-left transition-colors ${
                        on ? 'bg-slate-100 text-slate-900' : 'bg-transparent text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      {on && <span className="absolute top-1.5 bottom-1.5 left-0 w-0.5 rounded-full bg-slate-900" />}
                      <span className="min-w-0 flex-1">
                        <span className={`block text-sm ${on ? 'font-semibold' : 'font-medium'}`}>{s.title}</span>
                        <span className="block text-xs text-slate-400">{s.where}</span>
                      </span>
                      {changed.has(s.id) && <span title="Cambios sin publicar" className="h-2 w-2 shrink-0 rounded-full bg-amber-500" />}
                    </button>
                  </li>
                )
              })}
            </ul>
          </nav>

          <main className="min-w-0 flex-1 overflow-y-auto">
            {loadError ? (
              <div className="p-10">
                <p className="mt-0 text-sm text-red-700">{loadError}</p>
                <Btn onClick={() => void load()}>Reintentar</Btn>
              </div>
            ) : !data ? (
              <p className="p-10 text-sm text-slate-500">Cargando contenidos…</p>
            ) : (
              <div className="mx-auto max-w-[920px] px-8 pt-8 pb-36">
                <div className="mb-6 border-b border-slate-200 pb-5">
                  <p className="m-0 text-xs font-medium tracking-wide text-slate-500 uppercase">{section.where}</p>
                  <div className="mt-1 flex items-center gap-3">
                    <h2 className="m-0 text-2xl font-semibold tracking-tight text-slate-900">{section.title}</h2>
                    {changed.has(section.id) && <Badge tone="amber">Cambios sin publicar</Badge>}
                  </div>
                  <p className="mt-2 mb-0 max-w-[680px] text-sm leading-relaxed text-slate-600">{section.intro}</p>
                </div>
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
                  <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-xs">
                    <Fields fields={section.fields} value={data[section.id]} onChange={(v) => setData({ ...data, [section.id]: v })} />
                  </div>
                )}
              </div>
            )}
          </main>
        </div>

        {pwOpen && <PasswordDialog gh={gh} token={token} onClose={() => setPwOpen(false)} />}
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
        return { tone: 'blue' as const, text: 'Guardando cambios en GitHub…' }
      case 'deploying':
        return { tone: 'blue' as const, text: 'Cambios guardados. Publicando el sitio (aprox. 2 minutos)…' }
      case 'live':
        return { tone: 'green' as const, text: 'Publicado. Los cambios ya están visibles en fjaguayo.github.io.' }
      case 'unknown':
        return { tone: 'green' as const, text: 'Cambios guardados. El sitio se actualizará en unos minutos.' }
      case 'failed':
        return { tone: 'red' as const, text: 'Cambios guardados, pero la publicación ha fallado.' }
      case 'error':
        return { tone: 'red' as const, text: publish.message }
      default:
        return null
    }
  })()

  if (!changed && !status) return null
  const busy = publish.state === 'saving' || publish.state === 'deploying'
  return (
    <div className="fixed inset-x-0 bottom-0 z-10 border-t border-slate-200 bg-white/95 shadow-[0_-4px_16px_rgba(15,23,42,0.06)] backdrop-blur">
      <div className="ml-64 flex min-h-16 flex-wrap items-center gap-3 px-8 py-3">
        {status && (
          <Badge tone={status.tone}>
            {publish.state === 'live' || publish.state === 'unknown' ? <Icon name="check" className="h-3.5 w-3.5" /> : null}
            {(publish.state === 'failed' || publish.state === 'error') && <Icon name="alert" className="h-3.5 w-3.5" />}
            {busy && <span className="h-2 w-2 animate-pulse rounded-full bg-blue-600" />}
            {status.text}
            {publish.state === 'failed' && (
              <a href={`https://github.com/${OWNER}/${REPO}/actions`} target="_blank" rel="noopener noreferrer" className="ml-1 font-semibold text-red-800">
                Ver detalles
              </a>
            )}
          </Badge>
        )}
        {status && !changed && !busy && (
          <Btn small variant="ghost" onClick={onClose}>
            Cerrar
          </Btn>
        )}
        {changed > 0 && (
          <div className="ml-auto flex items-center gap-3">
            <span className="text-sm text-slate-600">
              {changed === 1 ? '1 sección con cambios sin publicar' : `${changed} secciones con cambios sin publicar`}
            </span>
            <Btn onClick={onDiscard} disabled={publish.state === 'saving'}>
              Descartar
            </Btn>
            <Btn variant="primary" onClick={onPublish} disabled={publish.state === 'saving'}>
              Publicar cambios
            </Btn>
          </div>
        )}
      </div>
    </div>
  )
}
