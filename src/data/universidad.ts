import DATA from '../content/universidad.json'

/**
 * Carrusel de la Universidad: etapas de formación, en orden.
 * Imágenes en public/universidad/. Cualquier proporción vale: se ven enteras, y si no son 16:10
 * el hueco que sobra se rellena con la misma imagen desenfocada.
 */
export interface Slide {
  src: string
  caption: string
  captionEn?: string
  /** Texto pequeño bajo el subtítulo. Opcional. */
  note?: string
  noteEn?: string
}

export const SLIDES: Slide[] = DATA.slides

export const slideUrl = (src: string) => `${import.meta.env.BASE_URL}universidad/${src}`
