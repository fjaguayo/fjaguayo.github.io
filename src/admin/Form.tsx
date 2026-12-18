import { createContext, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import type { Field, Obj } from './sections'
import { imageToWebp, slug, type Prepared } from './media'

/** Imágenes subidas en esta sesión que aún no se han publicado (ruta en el repo -> archivo). */
export interface Uploads {
  add: (repoPath: string, file: Prepared) => void
  get: (repoPath: string) => Prepared | undefined
}

export const UploadsContext = createContext<Uploads>({ add: () => {}, get: () => undefined })

const BASE = import.meta.env.BASE_URL
const isUrl = (v: string) => /^https?:\/\//.test(v)

// ---------------------------------------------------------------------------
// Piezas de interfaz
// ---------------------------------------------------------------------------

const inputCls =
  'w-full rounded-lg border-[3px] border-ink bg-white px-3 py-2 text-[15px] text-ink outline-none focus:border-sky focus:shadow-[0_0_0_3px_rgba(77,157,224,0.25)]'

export function Btn({
  children,
  onClick,
  tone = 'cream',
  small,
  disabled,
  title,
  type = 'button',
}: {
  children: ReactNode
  onClick?: () => void
  tone?: 'cream' | 'sun' | 'berry' | 'mint' | 'sky' | 'ghost'
  small?: boolean
  disabled?: boolean
  title?: string
  type?: 'button' | 'submit'
}) {
  const bg = {
    cream: 'bg-cream',
    sun: 'bg-sun',
    berry: 'bg-berry text-white',
    mint: 'bg-mint',
    sky: 'bg-sky text-white',
    ghost: 'bg-transparent shadow-none border-transparent hover:border-ink/20',
  }[tone]
  return (
    <button
      type={type}
      title={title}
      aria-label={title}
      disabled={disabled}
      onClick={onClick}
      className={`${bg} inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border-[3px] border-ink font-bold text-ink shadow-[3px_3px_0_var(--color-ink)] transition-transform hover:-translate-y-0.5 active:translate-y-0 active:shadow-none disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 ${
        small ? 'px-2 py-1 text-xs' : 'px-4 py-2 text-sm'
      } ${tone === 'ghost' ? '!shadow-none' : ''}`}
    >
      {children}
    </button>
  )
}

function Label({ field, htmlFor }: { field: Field; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1 block text-sm font-bold text-ink">
      {field.label}
      {field.optional && <span className="ml-1.5 font-normal text-ink/50">opcional</span>}
    </label>
  )
}

function Hint({ text }: { text?: string }) {
  return text ? <p className="mt-1 mb-0 text-xs text-ink/60">{text}</p> : null
}

// ---------------------------------------------------------------------------
// Campos
// ---------------------------------------------------------------------------

/** Pone o quita una clave sin cambiar el orden del resto. */
function setKey(obj: Obj, key: string, value: unknown, optional?: boolean): Obj {
  const next = { ...obj }
  if (optional && (value === '' || value === undefined || value === null)) delete next[key]
  else next[key] = value
  return next
}

export function Fields({ fields, value, onChange }: { fields: Field[]; value: Obj; onChange: (v: Obj) => void }) {
  return (
    <div className="flex flex-col gap-4">
      {fields.map((f) => (
        <FieldView key={f.key} field={f} obj={value} onChange={onChange} />
      ))}
    </div>
  )
}

function FieldView({ field, obj, onChange }: { field: Field; obj: Obj; onChange: (v: Obj) => void }) {
  const id = useId()
  const raw = obj[field.key]
  const set = (v: unknown) => onChange(setKey(obj, field.key, v, field.optional))

  switch (field.type) {
    case 'text':
      return (
        <div>
          <Label field={field} htmlFor={id} />
          {field.long ? (
            <textarea id={id} rows={3} className={inputCls} value={(raw as string) ?? ''} placeholder={field.placeholder} onChange={(e) => set(e.target.value)} />
          ) : (
            <input id={id} className={inputCls} value={(raw as string) ?? ''} placeholder={field.placeholder} onChange={(e) => set(e.target.value)} />
          )}
          <Hint text={field.hint} />
        </div>
      )
    case 'number':
      return (
        <div>
          <Label field={field} htmlFor={id} />
          <input
            id={id}
            type="number"
            step={field.step ?? 1}
            className={inputCls}
            value={raw === undefined || raw === null ? '' : String(raw)}
            onChange={(e) => set(e.target.value === '' ? (field.optional ? undefined : 0) : Number(e.target.value))}
          />
          <Hint text={field.hint} />
        </div>
      )
    case 'color':
      return (
        <div>
          <Label field={field} htmlFor={id} />
          <div className="flex items-center gap-2">
            <input id={id} type="color" className="h-10 w-14 cursor-pointer rounded-lg border-[3px] border-ink bg-white p-0.5" value={(raw as string) || '#9a9a9a'} onChange={(e) => set(e.target.value)} />
            <code className="text-sm text-ink/70">{(raw as string) || ''}</code>
          </div>
        </div>
      )
    case 'image':
      return <ImageField field={field} obj={obj} onChange={onChange} />
    case 'country':
      return <CountryField field={field} obj={obj} onChange={onChange} />
    case 'list':
      return (
        <ListField
          field={field}
          items={(raw as Obj[]) ?? []}
          onChange={(items) => onChange({ ...obj, [field.key]: items })}
        />
      )
    case 'record': {
      const rec = (raw as Record<string, Obj>) ?? {}
      return (
        <div>
          <h3 className="mt-0 mb-2 text-base font-bold">{field.label}</h3>
          <div className="flex flex-col gap-3">
            {Object.entries(rec).map(([k, item]) => (
              <Card key={k} title={field.title(item, k)} defaultOpen>
                <Fields fields={field.fields} value={item} onChange={(v) => onChange({ ...obj, [field.key]: { ...rec, [k]: v } })} />
              </Card>
            ))}
          </div>
        </div>
      )
    }
  }
}

// ---------------------------------------------------------------------------
// Listas
// ---------------------------------------------------------------------------

function Card({
  title,
  children,
  defaultOpen,
  actions,
  forceOpen,
}: {
  title: string
  children: ReactNode
  defaultOpen?: boolean
  actions?: ReactNode
  forceOpen?: boolean
}) {
  const [open, setOpen] = useState(!!defaultOpen)
  useEffect(() => {
    if (forceOpen) setOpen(true)
  }, [forceOpen])
  return (
    <div className="rounded-xl border-[3px] border-ink bg-white shadow-[3px_3px_0_var(--color-ink)]">
      <div className="flex items-center gap-2 px-3 py-2">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 border-0 bg-transparent p-0 text-left text-[15px] font-bold text-ink"
        >
          <span className={`inline-block w-3 text-xs transition-transform ${open ? 'rotate-90' : ''}`}>▶</span>
          <span className="truncate">{title}</span>
        </button>
        {actions}
      </div>
      {open && <div className="border-t-[3px] border-ink/10 px-4 pt-3 pb-4">{children}</div>}
    </div>
  )
}

function ListField({ field, items, onChange }: { field: Extract<Field, { type: 'list' }>; items: Obj[]; onChange: (items: Obj[]) => void }) {
  const [justAdded, setJustAdded] = useState<number | null>(null)
  const move = (i: number, d: number) => {
    const j = i + d
    if (j < 0 || j >= items.length) return
    const next = [...items]
    ;[next[i], next[j]] = [next[j], next[i]]
    onChange(next)
  }
  const remove = (i: number) => {
    const name = field.title(items[i], i)
    if (!window.confirm(`¿Quitar "${name}"?`)) return
    onChange(items.filter((_, k) => k !== i))
  }
  const add = () => {
    onChange([...items, field.newItem ? field.newItem() : {}])
    setJustAdded(items.length)
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="m-0 text-base font-bold">
          {field.label} <span className="font-normal text-ink/50">({items.length})</span>
        </h3>
      </div>
      <Hint text={field.hint} />
      <div className="flex flex-col gap-2.5">
        {items.map((item, i) => (
          <Card
            // las claves por índice bastan: al mover, el contenido se vuelve a pintar con sus datos
            key={i}
            title={field.title(item, i)}
            defaultOpen={field.open || justAdded === i}
            forceOpen={justAdded === i}
            actions={
              !field.fixed && (
                <div className="flex gap-1">
                  <Btn small tone="ghost" title="Subir" onClick={() => move(i, -1)} disabled={i === 0}>
                    ↑
                  </Btn>
                  <Btn small tone="ghost" title="Bajar" onClick={() => move(i, 1)} disabled={i === items.length - 1}>
                    ↓
                  </Btn>
                  <Btn small tone="ghost" title="Quitar" onClick={() => remove(i)}>
                    ✕
                  </Btn>
                </div>
              )
            }
          >
            <Fields fields={field.fields} value={item} onChange={(v) => onChange(items.map((it, k) => (k === i ? v : it)))} />
          </Card>
        ))}
      </div>
      {!field.fixed && (
        <div className="mt-3">
          <Btn small tone="mint" onClick={add}>
            + Añadir
          </Btn>
        </div>
      )}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Imágenes
// ---------------------------------------------------------------------------

function ImageField({ field, obj, onChange }: { field: Extract<Field, { type: 'image' }>; obj: Obj; onChange: (v: Obj) => void }) {
  const uploads = useContext(UploadsContext)
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const value = (obj[field.key] as string) ?? ''

  // ruta en el repo y dirección para la vista previa
  const repoPath = !value || isUrl(value) ? '' : `public/${field.store === 'name' ? `${field.dir}/${value}` : value}`
  const pending = repoPath ? uploads.get(repoPath) : undefined
  const src = pending?.preview ?? (isUrl(value) ? value : value ? `${BASE}${repoPath.slice('public/'.length)}` : '')

  const pick = async (file: File) => {
    setBusy(true)
    setError('')
    try {
      const prepared = await imageToWebp(file, field.maxWidth, field.square)
      const from = field.nameFrom ? String(obj[field.nameFrom] ?? '') : ''
      const name = `${slug(from || file.name)}-${Date.now().toString(36).slice(-4)}.webp`
      const stored = field.store === 'name' ? name : `${field.dir}/${name}`
      uploads.add(`public/${field.dir}/${name}`, prepared)
      onChange(setKey(obj, field.key, stored))
    } catch {
      setError('No se ha podido abrir esa imagen. Prueba con un JPG o un PNG.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <Label field={field} />
      <div className="flex items-start gap-3">
        <div
          className={`flex shrink-0 items-center justify-center overflow-hidden rounded-lg border-[3px] border-ink bg-[repeating-conic-gradient(#eee_0_25%,#fff_0_50%)] bg-[length:16px_16px] ${
            field.square ? 'h-20 w-20' : 'h-20 w-28'
          }`}
        >
          {src ? <img src={src} alt="" className="h-full w-full object-contain" /> : <span className="text-xs text-ink/40">Sin imagen</span>}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Btn small tone="sun" onClick={() => input.current?.click()} disabled={busy}>
              {busy ? 'Preparando…' : value ? 'Cambiar imagen' : 'Subir imagen'}
            </Btn>
            {value && field.optional && (
              <Btn small tone="ghost" onClick={() => onChange(setKey(obj, field.key, '', true))}>
                Quitar
              </Btn>
            )}
            {pending && <span className="rounded bg-sun/40 px-1.5 py-0.5 text-xs font-bold">Nueva, sin publicar</span>}
          </div>
          <input
            className={`${inputCls} !py-1 !text-xs text-ink/70`}
            value={value}
            placeholder="o pega el enlace de una imagen (https://…)"
            aria-label={`${field.label}: archivo o enlace`}
            onChange={(e) => onChange(setKey(obj, field.key, e.target.value.trim(), field.optional))}
          />
          {error && <p className="m-0 text-xs font-bold text-berry">{error}</p>}
          <Hint text={field.hint} />
        </div>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*"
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

// ---------------------------------------------------------------------------
// País del globo
// ---------------------------------------------------------------------------

interface AtlasCountry {
  id: string
  name: string
  lat: number
  lon: number
}

let atlas: Promise<AtlasCountry[]> | null = null
function loadAtlas() {
  atlas ??= (async () => {
    const [{ feature }, { geoCentroid }, world] = await Promise.all([
      import('topojson-client'),
      import('d3-geo'),
      import('world-atlas/countries-50m.json').then((m) => m.default as unknown as Parameters<typeof import('topojson-client').feature>[0]),
    ])
    const fc = feature(world, (world as unknown as { objects: { countries: never } }).objects.countries) as unknown as {
      features: { id: string; properties: { name: string } }[]
    }
    return fc.features
      .filter((f) => f.id)
      .map((f) => {
        const [lon, lat] = geoCentroid(f as never)
        return { id: String(f.id), name: f.properties.name, lat: Math.round(lat * 10) / 10, lon: Math.round(lon * 10) / 10 }
      })
      .sort((a, b) => a.name.localeCompare(b.name))
  })()
  return atlas
}

function CountryField({ field, obj, onChange }: { field: Field; obj: Obj; onChange: (v: Obj) => void }) {
  const id = useId()
  const [list, setList] = useState<AtlasCountry[]>([])
  useEffect(() => {
    void loadAtlas().then(setList)
  }, [])
  const value = String(obj[field.key] ?? '')
  return (
    <div>
      <Label field={field} htmlFor={id} />
      <select
        id={id}
        className={inputCls}
        value={value}
        onChange={(e) => {
          const c = list.find((x) => x.id === e.target.value)
          if (!c) return
          onChange({
            ...obj,
            [field.key]: c.id,
            name: obj.name || c.name,
            nameEn: c.name,
            lat: c.lat,
            lon: c.lon,
          })
        }}
      >
        <option value="">{list.length ? 'Elige un país…' : 'Cargando países…'}</option>
        {list.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
      <Hint text="Los nombres de la lista están en inglés. Escribe abajo cómo quieres que salga en español." />
    </div>
  )
}
