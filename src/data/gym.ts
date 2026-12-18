import DATA from '../content/gym.json'

/**
 * Gimnasio: rango de Symmetry y la rutina de Javier en cuatro bloques (tres del gimnasio y el core en casa).
 * Se edita desde /admin (src/content/gym.json).
 * Las series y repeticiones salen de sus plantillas en la app.
 */

export const SYMMETRY = DATA.symmetry

export interface Exercise {
  name: string
  /** Detalle entre paréntesis: máquina, mancuerna, barra... */
  gear?: string
  sets: number
  /** Repeticiones o tiempo, tal y como se muestra ("10", "45 s"). */
  reps: string
}

export interface Routine {
  id: string
  name: string
  /** Dónde se hace o cuánto dura. */
  meta: string
  /** Músculos principales que trabaja. */
  focus: string
  color: string
  exercises: Exercise[]
}

export const ROUTINES: Routine[] = DATA.routines

export const gymUrl = (name: string) => `${import.meta.env.BASE_URL}gym/${name}.webp`

/** Textos del gimnasio en inglés. Lo que no aparezca aquí se deja igual (p. ej. "Pec Deck"). */
export const GYM_EN: Record<string, string> = Object.fromEntries(DATA.translations.map((t) => [t.es, t.en]))
