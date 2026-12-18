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

export const inputCls =
  'block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-xs outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-3 focus:ring-blue-600/15'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

export function Btn({
  children,
  onClick,
  variant = 'secondary',
  small,
  disabled,
  title,
  type = 'button',
  full,
}: {
  children: ReactNode
  onClick?: () => void
  variant?: Variant
  small?: boolean
  disabled?: boolean
  title?: string
  type?: 'button' | 'submit'
  full?: boolean
}) {
  const look = {
    primary: 'border-transparent bg-slate-900 text-white hover:bg-slate-700',
    secondary: 'border-slate-300 bg-white text-slate-800 shadow-xs hover:bg-slate-50',
    ghost: 'border-transparent bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900',
    danger: 'border-transparent bg-transparent text-slate-500 hover:bg-red-50 hover:text-red-700',
  }[variant]
  return (
    <button
      type={type}
      title={title}
      aria-label={title}
      disabled={disabled}
      onClick={onClick}
      className={`${look} ${full ? 'w-full' : ''} inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md border font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50 ${
        small ? 'h-8 px-2.5 text-xs' : 'h-9 px-4 text-sm'
      }`}
    >
      {children}
    </button>
  )
}

/** Iconos de trazo, 16 px. */
export function Icon({ name, className = 'h-4 w-4' }: { name: 'up' | 'down' | 'trash' | 'plus' | 'chevron' | 'upload' | 'external' | 'check' | 'alert'; className?: string }) {
  const d = {
    up: 'M8 13V3m0 0L4 7m4-4 4 4',
    down: 'M8 3v10m0 0 4-4m-4 4-4-4',
    trash: 'M3 4.5h10M6.5 4.5V3h3v1.5m-5 0 .5 8.5h6l.5-8.5',
    plus: 'M8 3v10M3 8h10',
    chevron: 'm6 4 4 4-4 4',
    upload: 'M8 11V3m0 0L5 6m3-3 3 3M3 11v2h10v-2',
    external: 'M9 3h4v4m0-4L7 9m-1-5H3v9h9v-3',
    check: 'm3.5 8.5 3 3 6-7',
    alert: 'M8 5v4m0 2.5v.01M8 1.5 1 14h14L8 1.5Z',
  }[name]
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={d} />
    </svg>
  )
}

function Label({ field, htmlFor }: { field: Field; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-slate-800">
      {field.label}
      {field.optional && <span className="ml-1.5 text-xs font-normal text-slate-400">Opcional</span>}
    </label>
  )
}

function Hint({ text }: { text?: string }) {
  return text ? <p className="mt-1.5 mb-0 text-xs leading-relaxed text-slate-500">{text}</p> : null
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

/** Los campos sencillos van en rejilla de dos columnas; listas, imágenes y textos largos ocupan la fila entera. */
const isWide = (f: Field) => f.type === 'lines' || f.type === 'list' || f.type === 'record' || f.type === 'group' || f.type === 'image' || (f.type === 'text' && f.long)

export function Fields({ fields, value, onChange }: { fields: Field[]; value: Obj; onChange: (v: Obj) => void }) {
  return (
    <div className="grid grid-cols-1 gap-x-5 gap-y-5 md:grid-cols-2">
      {fields.map((f) => (
        <div key={f.key} className={isWide(f) ? 'md:col-span-2' : ''}>
          <FieldView field={f} obj={value} onChange={onChange} />
        </div>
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
            <input
              id={id}
              type="color"
              className="h-9 w-12 cursor-pointer rounded-md border border-slate-300 bg-white p-1"
              value={(raw as string) || '#9a9a9a'}
              onChange={(e) => set(e.target.value)}
            />
            <code className="font-mono text-xs text-slate-500">{(raw as string) || ''}</code>
          </div>
        </div>
      )
    case 'lines':
      return (
        <div>
          <Label field={field} htmlFor={id} />
          <LinesInput id={id} rows={field.rows ?? 4} value={(raw as string[]) ?? []} onChange={(v) => set(v.length ? v : field.optional ? undefined : [])} />
          <Hint text={field.hint} />
        </div>
      )
    case 'select':
      return (
        <div>
          <Label field={field} htmlFor={id} />
          <select id={id} className={inputCls} value={(raw as string) ?? ''} onChange={(e) => set(e.target.value)}>
            {field.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <Hint text={field.hint} />
        </div>
      )
    case 'image':
      return <ImageField field={field} obj={obj} onChange={onChange} />
    case 'country':
      return <CountryField field={field} obj={obj} onChange={onChange} />
    case 'list':
      return <ListField field={field} items={(raw as Obj[]) ?? []} onChange={(items) => onChange({ ...obj, [field.key]: items })} />
    case 'group':
      return (
        <fieldset className="m-0 rounded-lg border border-slate-200 bg-slate-50/60 px-4 pt-3 pb-4">
          <legend className="px-1 text-sm font-semibold text-slate-900">{field.label}</legend>
          <Fields fields={field.fields} value={(raw as Obj) ?? {}} onChange={(v) => onChange({ ...obj, [field.key]: v })} />
        </fieldset>
      )
    case 'record': {
      const rec = (raw as Record<string, Obj>) ?? {}
      return (
        <div>
          <ListHeader label={field.label} count={Object.keys(rec).length} />
          <div className="divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white">
            {Object.entries(rec).map(([k, item]) => (
              <Row key={k} title={field.title(item, k)}>
                <Fields fields={field.fields} value={item} onChange={(v) => onChange({ ...obj, [field.key]: { ...rec, [k]: v } })} />
              </Row>
            ))}
          </div>
        </div>
      )
    }
  }
}

/** Textarea con un elemento por línea. Guarda el texto tal cual mientras se escribe y lo divide al cambiar. */
function LinesInput({ id, rows, value, onChange }: { id: string; rows: number; value: string[]; onChange: (v: string[]) => void }) {
  const [text, setText] = useState(value.join('\n'))
  const joined = value.join('\n')
  // si el valor cambia desde fuera (descartar, mover), se vuelve a pintar
  useEffect(() => {
    setText((t) => (t.split('\n').map((l) => l.trim()).filter(Boolean).join('\n') === joined ? t : joined))
  }, [joined])
  return (
    <textarea
      id={id}
      rows={rows}
      className={inputCls}
      value={text}
      onChange={(e) => {
        setText(e.target.value)
        onChange(e.target.value.split('\n').map((l) => l.trim()).filter(Boolean))
      }}
    />
  )
}

// ---------------------------------------------------------------------------
// Listas
// ---------------------------------------------------------------------------

function ListHeader({ label, count, hint }: { label: string; count: number; hint?: string }) {
  return (
    <div className="mb-2">
      <h3 className="m-0 flex items-baseline gap-2 text-sm font-semibold text-slate-900">
        {label}
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">{count}</span>
      </h3>
      <Hint text={hint} />
    </div>
  )
}

function Row({ title, children, defaultOpen, actions, forceOpen, index }: { title: string; children: ReactNode; defaultOpen?: boolean; actions?: ReactNode; forceOpen?: boolean; index?: number }) {
  const [open, setOpen] = useState(!!defaultOpen)
  useEffect(() => {
    if (forceOpen) setOpen(true)
  }, [forceOpen])
  return (
    <div className={open ? 'bg-white' : 'bg-white hover:bg-slate-50'}>
      <div className="flex items-center gap-2 py-1.5 pr-2 pl-3">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="flex min-h-9 min-w-0 flex-1 cursor-pointer items-center gap-2.5 border-0 bg-transparent p-0 text-left text-sm text-slate-900"
        >
          <Icon name="chevron" className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform ${open ? 'rotate-90' : ''}`} />
          {index !== undefined && <span className="w-5 shrink-0 text-xs tabular-nums text-slate-400">{index + 1}</span>}
          <span className={`truncate ${open ? 'font-semibold' : 'font-medium'}`}>{title}</span>
        </button>
        {actions}
      </div>
      {open && <div className="border-t border-slate-100 bg-slate-50/50 px-4 pt-4 pb-5 sm:pl-11">{children}</div>}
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
    if (!window.confirm(`¿Eliminar "${name}"?`)) return
    onChange(items.filter((_, k) => k !== i))
  }
  const add = () => {
    onChange([...items, field.newItem ? field.newItem() : {}])
    setJustAdded(items.length)
  }

  return (
    <div>
      <ListHeader label={field.label} count={items.length} hint={field.hint} />
      {items.length > 0 && (
        <div className="divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white">
          {items.map((item, i) => (
            <Row
              // las claves por índice bastan: al mover, el contenido se vuelve a pintar con sus datos
              key={i}
              index={field.fixed ? undefined : i}
              title={field.title(item, i)}
              defaultOpen={field.open || justAdded === i}
              forceOpen={justAdded === i}
              actions={
                !field.fixed && (
                  <div className="flex shrink-0 gap-0.5">
                    <Btn small variant="ghost" title="Subir" onClick={() => move(i, -1)} disabled={i === 0}>
                      <Icon name="up" />
                    </Btn>
                    <Btn small variant="ghost" title="Bajar" onClick={() => move(i, 1)} disabled={i === items.length - 1}>
                      <Icon name="down" />
                    </Btn>
                    <Btn small variant="danger" title="Eliminar" onClick={() => remove(i)}>
                      <Icon name="trash" />
                    </Btn>
                  </div>
                )
              }
            >
              <Fields fields={field.fields} value={item} onChange={(v) => onChange(items.map((it, k) => (k === i ? v : it)))} />
            </Row>
          ))}
        </div>
      )}
      {!field.fixed && (
        <div className="mt-2.5">
          <Btn small onClick={add}>
            <Icon name="plus" className="h-3.5 w-3.5" />
            Añadir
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
      setError('No se ha podido abrir la imagen. Utilice un archivo JPG o PNG.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <Label field={field} />
      <div className="flex items-start gap-4 rounded-lg border border-slate-200 bg-white p-3">
        <div
          className={`flex shrink-0 items-center justify-center overflow-hidden rounded-md border border-slate-200 bg-slate-100 ${field.square ? 'h-20 w-20' : 'h-20 w-32'}`}
        >
          {src ? <img src={src} alt="" className="h-full w-full object-contain" /> : <span className="text-xs text-slate-400">Sin imagen</span>}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Btn small onClick={() => input.current?.click()} disabled={busy}>
              <Icon name="upload" className="h-3.5 w-3.5" />
              {busy ? 'Procesando…' : value ? 'Reemplazar' : 'Subir imagen'}
            </Btn>
            {value && field.optional && (
              <Btn small variant="ghost" onClick={() => onChange(setKey(obj, field.key, '', true))}>
                Quitar
              </Btn>
            )}
            {pending && <Badge tone="amber">Pendiente de publicar</Badge>}
          </div>
          <input
            className={`${inputCls} !py-1.5 font-mono !text-xs text-slate-600`}
            value={value}
            placeholder="Nombre del archivo o URL (https://…)"
            aria-label={`${field.label}: archivo o URL`}
            onChange={(e) => onChange(setKey(obj, field.key, e.target.value.trim(), field.optional))}
          />
          {error && <p className="m-0 text-xs font-medium text-red-700">{error}</p>}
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

export function Badge({ children, tone = 'slate' }: { children: ReactNode; tone?: 'slate' | 'amber' | 'green' | 'blue' | 'red' }) {
  const look = {
    slate: 'bg-slate-100 text-slate-700 ring-slate-200',
    amber: 'bg-amber-50 text-amber-800 ring-amber-200',
    green: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
    blue: 'bg-blue-50 text-blue-800 ring-blue-200',
    red: 'bg-red-50 text-red-800 ring-red-200',
  }[tone]
  return <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${look}`}>{children}</span>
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
          onChange({ ...obj, [field.key]: c.id, name: obj.name || c.name, nameEn: c.name, lat: c.lat, lon: c.lon })
        }}
      >
        <option value="">{list.length ? 'Seleccione un país…' : 'Cargando países…'}</option>
        {list.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
      <Hint text="Los nombres de la lista están en inglés. El nombre en español se indica en el campo correspondiente." />
    </div>
  )
}
