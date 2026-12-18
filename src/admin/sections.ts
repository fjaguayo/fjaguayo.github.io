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
  /** Lista de textos: uno por línea. */
  | (Base & { type: 'lines'; rows?: number })
  | (Base & { type: 'select'; options: { value: string; label: string }[] })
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
  | (Base & { type: 'group'; fields: Field[] })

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
    intro: 'Versiones en español e inglés del currículum. Al reemplazar un PDF, las imágenes de cada página se generan automáticamente.',
    fields: [],
  },
  {
    id: 'contacto',
    file: 'contacto',
    title: 'Contacto',
    where: 'Correos',
    intro: 'Dirección de correo que recibe los mensajes del formulario de contacto y asunto con el que llegan.',
    fields: [
      { type: 'text', key: 'email', label: 'Correo', placeholder: 'tucorreo@gmail.com' },
      { type: 'text', key: 'subject', label: 'Asunto (español)' },
      { type: 'text', key: 'subjectEn', label: 'Asunto (inglés)' },
      {
        type: 'text',
        key: 'formspreeId',
        label: 'Identificador de Formspree',
        hint: 'Con identificador, el mensaje se envía desde la web. Sin él, se abre el cliente de correo del visitante.',
      },
    ],
  },
  {
    id: 'redes',
    file: 'redes',
    title: 'Redes sociales',
    where: 'Centro Cívico',
    intro: 'Perfiles mostrados en el tablón de redes. Se recomienda un logotipo cuadrado con fondo transparente (PNG).',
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
    intro: 'Etapas de formación del carrusel, en orden. Se recomiendan imágenes horizontales en proporción 16:10.',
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
    intro: 'Países marcados en el globo. Al seleccionar el país, el código y la posición de la chincheta se completan automáticamente.',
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
    intro: 'Catálogo por categoría. El identificador de IMDb figura en la dirección de cada ficha, por ejemplo imdb.com/title/tt0903747/.',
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
              { type: 'text', key: 'imdbId', label: 'Identificador de IMDb', placeholder: 'tt0903747' },
              { type: 'image', key: 'poster', label: 'Carátula', optional: true, dir: 'cine', store: 'name', maxWidth: 360, nameFrom: 'imdbId' },
              { type: 'text', key: 'tag', label: 'Etiqueta', optional: true, hint: 'Texto breve junto al año, por ejemplo el estudio.' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'proyectos',
    file: 'proyectos',
    title: 'Proyectos',
    where: 'El Taller',
    intro: 'Proyectos propios mostrados en El Taller, en orden. La ilustración se elige entre las disponibles.',
    fields: [
      {
        type: 'list',
        key: 'projects',
        label: 'Proyectos',
        title: (p) => str(p.name) || 'Proyecto nuevo',
        newItem: () => ({
          id: `proyecto-${Date.now().toString(36)}`,
          name: '',
          short: '',
          tagline: '',
          year: String(new Date().getFullYear()),
          license: 'MIT',
          language: '',
          accent: '#4d9de0',
          visual: 'nisguard',
          summary: '',
          features: [],
          stack: [],
          github: 'https://github.com/fjaguayo/',
        }),
        fields: [
          { type: 'text', key: 'name', label: 'Nombre' },
          { type: 'text', key: 'github', label: 'Repositorio en GitHub' },
          { type: 'text', key: 'short', label: 'Descripción corta (español)', hint: 'Una línea para la pestaña.' },
          { type: 'text', key: 'shortEn', label: 'Descripción corta (inglés)', optional: true },
          { type: 'text', key: 'tagline', label: 'Lema (español)', long: true },
          { type: 'text', key: 'taglineEn', label: 'Lema (inglés)', long: true, optional: true },
          { type: 'text', key: 'summary', label: 'Resumen (español)', long: true },
          { type: 'text', key: 'summaryEn', label: 'Resumen (inglés)', long: true, optional: true },
          { type: 'lines', key: 'features', label: 'Características (español)', hint: 'Una por línea.' },
          { type: 'lines', key: 'featuresEn', label: 'Características (inglés)', optional: true, hint: 'Una por línea, en el mismo orden.' },
          { type: 'lines', key: 'stack', label: 'Tecnologías (español)', rows: 3, hint: 'Una por línea.' },
          { type: 'lines', key: 'stackEn', label: 'Tecnologías (inglés)', rows: 3, optional: true },
          { type: 'text', key: 'year', label: 'Año' },
          { type: 'text', key: 'language', label: 'Lenguaje principal' },
          { type: 'text', key: 'license', label: 'Licencia' },
          {
            type: 'select',
            key: 'accent',
            label: 'Color de acento',
            options: [
              { value: '#4d9de0', label: 'Azul' },
              { value: '#3bceac', label: 'Verde menta' },
              { value: '#ee4266', label: 'Rojo' },
              { value: '#ffd23f', label: 'Amarillo' },
            ],
          },
          {
            type: 'select',
            key: 'visual',
            label: 'Ilustración',
            options: [
              { value: 'nisguard', label: 'Plano de seguridad (NISGUARD)' },
              { value: 'contraste', label: 'Noticia con verificación (Contraste)' },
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
    intro: 'Juegos de la máquina recreativa, grupos del tocadiscos y enlace de la campaña de DnD.',
    fields: [
      { type: 'text', key: 'dndUrl', label: 'Web de la campaña de DnD', hint: 'Si se deja vacío, se muestra el aviso «Próximamente».' },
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
            label: 'Identificador de Steam',
            optional: true,
            hint: 'Número que aparece en la tienda: store.steampowered.com/app/<número>/',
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
          { type: 'image', key: 'cover', label: 'Carátula', optional: true, dir: 'arcade/grupos', store: 'path', maxWidth: 640, square: true, hint: 'Admite también la URL de la imagen en Spotify.' },
          { type: 'color', key: 'color', label: 'Color del disco' },
          {
            type: 'list',
            key: 'tracks',
            label: 'Canciones',
            title: (t) => str(t.title) || 'Canción nueva',
            newItem: () => ({ title: '' }),
            fields: [
              { type: 'text', key: 'title', label: 'Canción' },
              { type: 'text', key: 'spotify', label: 'Enlace de Spotify', optional: true, hint: 'Compartir → Copiar enlace. Si se omite, se abre la búsqueda de Spotify.' },
              { type: 'image', key: 'cover', label: 'Carátula', optional: true, dir: 'arcade/grupos', store: 'path', maxWidth: 640, square: true, hint: 'Si se omite, se utiliza la del grupo.' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'gym',
    file: 'gym',
    title: 'Gimnasio',
    where: 'Gimnasio',
    intro: 'Rango de Symmetry y rutinas de entrenamiento. Las dos primeras rutinas se muestran a la izquierda y el resto a la derecha.',
    fields: [
      {
        type: 'group',
        key: 'symmetry',
        label: 'Rango de Symmetry',
        fields: [
          { type: 'text', key: 'rank', label: 'Rango', placeholder: 'Plata II' },
          { type: 'text', key: 'percentile', label: 'Percentil', placeholder: 'Top 55 % más fuerte' },
          { type: 'text', key: 'url', label: 'Enlace al perfil' },
        ],
      },
      {
        type: 'list',
        key: 'routines',
        label: 'Rutinas',
        title: (r) => str(r.name) || 'Rutina nueva',
        newItem: () => ({ id: `rutina-${Date.now().toString(36)}`, name: '', meta: '', focus: '', color: 'var(--color-sky)', exercises: [] }),
        fields: [
          { type: 'text', key: 'name', label: 'Nombre' },
          { type: 'text', key: 'meta', label: 'Duración o lugar', placeholder: '6 ejercicios' },
          { type: 'text', key: 'focus', label: 'Músculos principales', placeholder: 'Dorsales · Pecho · Hombros' },
          {
            type: 'select',
            key: 'color',
            label: 'Color',
            options: [
              { value: 'var(--color-sky)', label: 'Azul' },
              { value: 'var(--color-mint)', label: 'Verde menta' },
              { value: 'var(--color-berry)', label: 'Rojo' },
              { value: 'var(--color-sun)', label: 'Amarillo' },
            ],
          },
          {
            type: 'list',
            key: 'exercises',
            label: 'Ejercicios',
            title: (e) => [str(e.name) || 'Ejercicio nuevo', e.sets ? `${e.sets} × ${str(e.reps)}` : ''].filter(Boolean).join(' · '),
            newItem: () => ({ name: '', sets: 3, reps: '10' }),
            fields: [
              { type: 'text', key: 'name', label: 'Ejercicio' },
              { type: 'text', key: 'gear', label: 'Material', optional: true, placeholder: 'Máquina, Mancuerna, Barra EZ…' },
              { type: 'number', key: 'sets', label: 'Series' },
              { type: 'text', key: 'reps', label: 'Repeticiones o tiempo', placeholder: '10 o 45 s' },
            ],
          },
        ],
      },
      {
        type: 'list',
        key: 'translations',
        label: 'Traducciones al inglés',
        hint: 'Cada texto del gimnasio en español con su versión en inglés. Lo que no esté aquí se muestra igual en los dos idiomas.',
        title: (t) => (str(t.es) ? `${str(t.es)} → ${str(t.en)}` : 'Traducción nueva'),
        newItem: () => ({ es: '', en: '' }),
        fields: [
          { type: 'text', key: 'es', label: 'Español' },
          { type: 'text', key: 'en', label: 'Inglés' },
        ],
      },
    ],
  },
  {
    id: 'mascotas',
    file: 'mascotas',
    title: 'Mascotas',
    where: 'El Parque',
    intro: 'Información que muestra la ficha de cada mascota al seleccionar su terrario.',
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
