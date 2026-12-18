import DATA from '../content/cine.json'

/**
 * Catálogo del Cine (FJAHFLIX).
 *
 * Para añadir un título:
 *   1. Busca la ficha en IMDb y copia el id de la URL: imdb.com/title/tt0903747/ -> 'tt0903747'.
 *   2. Carátula (opcional): guarda la imagen como public/cine/<imdbId>.webp (unos 360 px de ancho)
 *      y pon su nombre en `poster`. También vale una URL completa (https://...).
 *      Si no hay carátula, se dibuja una tarjeta con el título.
 *   3. `tag` (opcional) es una etiqueta corta que sale junto al año, como el estudio.
 */

export type CategoryId = 'series' | 'peliculas' | 'peliculas_animadas' | 'series_animadas' | 'anime'

export interface Title {
  title: string
  /** Título en inglés, si cambia. Opcional. */
  titleEn?: string
  year: string
  /** Id de IMDb, p. ej. 'tt0903747'. El enlace se monta solo. */
  imdbId: string
  /** Archivo dentro de public/cine/ o URL completa. Opcional. */
  poster?: string
  /** Etiqueta corta junto al año (p. ej. el estudio). Opcional. */
  tag?: string
}

export interface Category {
  id: CategoryId
  label: string
  labelEn: string
  items: Title[]
}

export const CATEGORIES = DATA.categories as Category[]

export const imdbUrl = (id: string) => `https://www.imdb.com/title/${id}/`

export const posterUrl = (poster: string) =>
  /^https?:\/\//.test(poster) ? poster : `${import.meta.env.BASE_URL}cine/${poster}`
