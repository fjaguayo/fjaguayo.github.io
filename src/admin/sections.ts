/**
 * Qué se puede editar desde /admin y cómo se ve cada formulario.
 * Cada sección es un archivo de src/content/. Para añadir un campo nuevo a la web:
 * ponlo en el JSON, úsalo en el componente y descríbelo aquí.
 */

export type Obj = Record<string, unknown>

interface Base {
  key: string
  label: string
  hint?: string
  /** Si se deja vacío, el campo se quita del JSON en vez de guardarse como "". */
  optional?: boolean
}

export type Field =
  | (Base & { type: 'text'; long?: boolean; placeholder?: string })
  | (Base & { type: 'number'; step?: number })
  | (Base & { type: 'color' })
  | (Base & {
      type: 'image'
      /** Carpeta de public/ donde se guarda la imagen. */
      dir: string
      /** 'name': se guarda solo el nombre del archivo; 'path': la ruta desde public/ (p. ej. arcade/juegos/x.webp). */
      store: 'name' | 'path'
      maxWidth: number
      square?: boolean
      /** Campo hermano que da nombre al archivo (p. ej. el id de IMDb). Si no, el título o el nombre del archivo. */
      nameFrom?: string
    })
  | (Base & { type: 'country' })
  | (Base & {
      type: 'list'
      fields: Field[]
      /** Texto de la cabecera de cada elemento. */
      title: (item: Obj, index: number) => string
      newItem?: () => Obj
      /** Lista cerrada: se editan los elementos pero no se añaden ni se quitan. */
      fixed?: boolean
      /** Abiertos al cargar (listas cortas). */
      open?: boolean
    })
  | (Base & { type: 'record'; fields: Field[]; title: (item: Obj, key: string) => string })

export interface Section {
  id: string
  /** Nombre del archivo en src/content/ (sin .json). Vacío en el CV, que tiene su propio editor. */
  file: string
  title: string
  /** Edificio de la ciudad donde se ve. */
  where: string
  intro: string
  fields: Field[]
}

const str = (v: unknown) => (typeof v === 'string' ? v : '')

export const SECTIONS: Section[] = [
  {
    id: 'cv',
    file: 'cv',
    title: 'Currículum',
    where: 'Cartel de bienvenida',
    intro: 'Sube el PDF nuevo en español o en inglés. Las páginas que se ven en la web se generan solas a partir del PDF.',
    fields: [],
  },
  {
    id: 'contacto',
    file: 'contacto',
    title: 'Contacto',
    where: 'Correos',
    intro: 'El correo al que llegan las postales y el asunto con el que llegan.',
    fields: [
      { type: 'text', key: 'email', label: 'Correo', placeholder: 'tucorreo@gmail.com' },
      { type: 'text', key: 'subject', label: 'Asunto (español)' },
      { type: 'text', key: 'subjectEn', label: 'Asunto (inglés)' },
      {
        type: 'text',
        key: 'formspreeId',
        label: 'Id de Formspree',
        hint: 'Con id, la postal se envía desde la web. Vacío, se abre el correo del visitante.',
      },
    ],
  },
  {
    id: 'redes',
    file: 'redes',
    title: 'Redes sociales',
    where: 'Centro Cívico',
    intro: 'Cada tarjeta del tablón. El logo se ve mejor cuadrado y con fondo transparente (PNG).',
    fields: [
      {
        type: 'list',
        key: 'networks',
        label: 'Redes',
        open: true,
        title: (n) => str(n.name) || 'Red nueva',
        newItem: () => ({ name: '', handle: '', url: 'https://', logo: '' }),
        fields: [
          { type: 'text', key: 'name', label: 'Nombre' },
          { type: 'text', key: 'handle', label: 'Usuario', placeholder: '@usuario' },
          { type: 'text', key: 'url', label: 'Enlace' },
          { type: 'image', key: 'logo', label: 'Logo', dir: 'social', store: 'name', maxWidth: 256, square: true, nameFrom: 'name' },
        ],
      },
    ],
  },
  {
    id: 'universidad',
    file: 'universidad',
    title: 'Formación',
    where: 'Universidad',
    intro: 'Las diapositivas del carrusel, en orden. Las fotos se ven enteras; mejor apaisadas (16:10).',
    fields: [
      {
        type: 'list',
        key: 'slides',
        label: 'Etapas',
        open: true,
        title: (s) => str(s.caption) || 'Etapa nueva',
        newItem: () => ({ src: '', caption: '' }),
        fields: [
          { type: 'image', key: 'src', label: 'Foto', dir: 'universidad', store: 'name', maxWidth: 1200, nameFrom: 'caption' },
          { type: 'text', key: 'caption', label: 'Título (español)' },
          { type: 'text', key: 'captionEn', label: 'Título (inglés)', optional: true },
          { type: 'text', key: 'note', label: 'Nota pequeña (español)', optional: true, placeholder: '(3 años, sin finalizar)' },
          { type: 'text', key: 'noteEn', label: 'Nota pequeña (inglés)', optional: true },
        ],
      },
    ],
  },
  {
    id: 'viajes',
    file: 'viajes',
    title: 'Viajes',
    where: 'Aeropuerto',
    intro: 'Los países que se pintan en el globo. Elige el país en la lista y se rellenan solos el código y la chincheta.',
    fields: [
      {
        type: 'list',
        key: 'countries',
        label: 'Países visitados',
        title: (c) => str(c.name) || 'País nuevo',
        newItem: () => ({ name: '', nameEn: '', id: '', lat: 0, lon: 0 }),
        fields: [
          { type: 'country', key: 'id', label: 'País en el mapa' },
          { type: 'text', key: 'name', label: 'Nombre (español)' },
          { type: 'text', key: 'nameEn', label: 'Nombre (inglés)' },
          { type: 'number', key: 'lat', label: 'Latitud de la chincheta', step: 0.1 },
          { type: 'number', key: 'lon', label: 'Longitud de la chincheta', step: 0.1 },
        ],
      },
    ],
  },
  {
    id: 'cine',
    file: 'cine',
    title: 'Cine',
    where: 'Cine',
    intro: 'Series, pelis y anime por categoría. El id de IMDb sale en la dirección de la ficha: imdb.com/title/tt0903747/.',
    fields: [
      {
        type: 'list',
        key: 'categories',
        label: 'Categorías',
        fixed: true,
        title: (c) => str(c.label),
        fields: [
          { type: 'text', key: 'label', label: 'Nombre (español)' },
          { type: 'text', key: 'labelEn', label: 'Nombre (inglés)' },
          {
            type: 'list',
            key: 'items',
            label: 'Títulos',
            title: (t) => [str(t.title) || 'Título nuevo', str(t.year)].filter(Boolean).join(' · '),
            newItem: () => ({ title: '', year: '', imdbId: '' }),
            fields: [
              { type: 'text', key: 'title', label: 'Título (español)' },
              { type: 'text', key: 'titleEn', label: 'Título (inglés)', optional: true, hint: 'Solo si cambia.' },
              { type: 'text', key: 'year', label: 'Año' },
              { type: 'text', key: 'imdbId', label: 'Id de IMDb', placeholder: 'tt0903747' },
              { type: 'image', key: 'poster', label: 'Carátula', optional: true, dir: 'cine', store: 'name', maxWidth: 360, nameFrom: 'imdbId' },
              { type: 'text', key: 'tag', label: 'Etiqueta', optional: true, hint: 'Corta, junto al año. Por ejemplo, el estudio.' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'arcade',
    file: 'arcade',
    title: 'Arcade',
    where: 'Arcade',
    intro: 'Tus juegos de la recreativa, los grupos del tocadiscos y el enlace de la mesa de DnD.',
    fields: [
      { type: 'text', key: 'dndUrl', label: 'Página de la campaña de DnD', hint: 'Vacío: la mesa avisa de que llegará pronto.' },
      {
        type: 'list',
        key: 'games',
        label: 'Juegos',
        title: (g) => str(g.title) || 'Juego nuevo',
        newItem: () => ({ title: '' }),
        fields: [
          { type: 'text', key: 'title', label: 'Nombre' },
          {
            type: 'number',
            key: 'steamId',
            label: 'Número de Steam',
            optional: true,
            hint: 'El número de la tienda: store.steampowered.com/app/<número>/',
          },
          { type: 'text', key: 'url', label: 'Enlace', optional: true, hint: 'Solo para juegos que no están en Steam.' },
          { type: 'image', key: 'cover', label: 'Carátula', optional: true, dir: 'arcade/juegos', store: 'path', maxWidth: 720, square: true, nameFrom: 'title' },
          { type: 'text', key: 'note', label: 'Nota', optional: true },
        ],
      },
      {
        type: 'list',
        key: 'albums',
        label: 'Grupos del tocadiscos',
        title: (a) => str(a.title) || 'Grupo nuevo',
        newItem: () => ({ id: `grupo-${Date.now().toString(36)}`, title: '', color: '#9a9a9a', tracks: [] }),
        fields: [
          { type: 'text', key: 'title', label: 'Grupo o álbum' },
          { type: 'text', key: 'artist', label: 'Artista', optional: true, hint: 'Solo si es un álbum y no un grupo.' },
          { type: 'image', key: 'photo', label: 'Foto del grupo', optional: true, dir: 'arcade/grupos', store: 'path', maxWidth: 447, square: true, nameFrom: 'title' },
          { type: 'image', key: 'cover', label: 'Carátula', optional: true, dir: 'arcade/grupos', store: 'path', maxWidth: 640, square: true, hint: 'También vale pegar el enlace de la imagen de Spotify.' },
          { type: 'color', key: 'color', label: 'Color del disco' },
          {
            type: 'list',
            key: 'tracks',
            label: 'Canciones',
            title: (t) => str(t.title) || 'Canción nueva',
            newItem: () => ({ title: '' }),
            fields: [
              { type: 'text', key: 'title', label: 'Canción' },
              { type: 'text', key: 'spotify', label: 'Enlace de Spotify', optional: true, hint: 'Compartir → Copiar enlace. Si falta, se abre la búsqueda.' },
              { type: 'image', key: 'cover', label: 'Carátula', optional: true, dir: 'arcade/grupos', store: 'path', maxWidth: 640, square: true, hint: 'Si falta, la del grupo.' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'mascotas',
    file: 'mascotas',
    title: 'Mascotas',
    where: 'El Parque',
    intro: 'Lo que cuenta la ficha de cada mascota al pulsar su terrario.',
    fields: [
      {
        type: 'record',
        key: 'pets',
        label: 'Mascotas',
        title: (p) => str(p.name),
        fields: [
          { type: 'text', key: 'name', label: 'Nombre (español)' },
          { type: 'text', key: 'nameEn', label: 'Nombre (inglés)', optional: true, hint: 'Solo si cambia.' },
          { type: 'text', key: 'species', label: 'Especie (español)' },
          { type: 'text', key: 'speciesEn', label: 'Especie (inglés)' },
          { type: 'text', key: 'info', label: 'Descripción (español)', long: true },
          { type: 'text', key: 'infoEn', label: 'Descripción (inglés)', long: true },
        ],
      },
    ],
  },
]
