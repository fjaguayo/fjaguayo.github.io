import DATA from '../content/proyectos.json'

/**
 * Proyectos propios que se ven en El Taller, en el orden en que aparecen.
 * Se editan desde /admin (src/content/proyectos.json). La ilustración (`visual`) se elige entre las
 * que ya hay dibujadas en TallerInterior.
 * Todo lo que tiene versión `En` se muestra en inglés con el botón ES/EN.
 */

export type ProjectVisual = 'nisguard' | 'contraste'

export interface Project {
  id: string
  name: string
  /** Una línea corta para la pestaña. */
  short: string
  shortEn?: string
  tagline: string
  taglineEn?: string
  year: string
  license: string
  language: string
  /** Color de acento, de la paleta de la web. */
  accent: string
  visual: ProjectVisual
  summary: string
  summaryEn?: string
  features: string[]
  featuresEn?: string[]
  stack: string[]
  stackEn?: string[]
  github: string
}

// Se editan desde /admin (src/content/proyectos.json).
export const PROJECTS = DATA.projects as Project[]
