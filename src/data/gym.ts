/**
 * Gimnasio: rango de Symmetry y la rutina de Javier en cuatro bloques (tres del gimnasio y el core en casa).
 * Las series y repeticiones salen de sus plantillas en la app.
 */

export const SYMMETRY = {
  rank: 'Plata II',
  percentile: 'Top 55 % más fuerte',
  url: 'https://symmetry.club/share/jackks/2940659',
}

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

export const ROUTINES: Routine[] = [
  {
    id: 'pecho-espalda',
    name: 'Pecho y espalda',
    meta: '6 ejercicios',
    focus: 'Dorsales · Pecho · Hombros',
    color: 'var(--color-sky)',
    exercises: [
      { name: 'Press de banca inclinado', gear: 'Barra recta', sets: 1, reps: '10' },
      { name: 'Press de banca inclinado', gear: 'Mancuerna', sets: 4, reps: '10' },
      { name: 'Press de pecho', gear: 'Máquina', sets: 3, reps: '10' },
      { name: 'Pullover en polea alta', gear: 'Cuerda', sets: 1, reps: '10' },
      { name: 'Jalón al pecho agarre supino', gear: 'Máquina', sets: 4, reps: '10' },
      { name: 'Remo agarre supino', gear: 'Máquina', sets: 3, reps: '12' },
    ],
  },
  {
    id: 'piernas',
    name: 'Piernas',
    meta: '5 ejercicios',
    focus: 'Cuádriceps · Aductores · Glúteos',
    color: 'var(--color-mint)',
    exercises: [
      { name: 'Aducción de cadera', gear: 'Máquina', sets: 4, reps: '10' },
      { name: 'Extensión de rodilla', gear: 'Máquina', sets: 3, reps: '12' },
      { name: 'Sentadilla', gear: 'Máquina Smith', sets: 1, reps: '10' },
      { name: 'Sentadilla búlgara', gear: 'Máquina Smith', sets: 3, reps: '10' },
      { name: 'Peso muerto rumano', gear: 'Barra recta', sets: 1, reps: '10' },
    ],
  },
  {
    id: 'brazo-hombro',
    name: 'Brazo y hombro',
    meta: '8 ejercicios',
    focus: 'Hombros · Bíceps · Tríceps',
    color: 'var(--color-berry)',
    exercises: [
      { name: 'Press de hombros', gear: 'Máquina', sets: 3, reps: '10' },
      { name: 'Elevaciones laterales', gear: 'Mancuerna', sets: 3, reps: '10' },
      { name: 'Aperturas inversas', gear: 'Pec Deck', sets: 4, reps: '10' },
      { name: 'Curl de bíceps', gear: 'Barra EZ', sets: 3, reps: '12' },
      { name: 'Curl martillo alternando', gear: 'Mancuerna', sets: 1, reps: '10' },
      { name: 'Extensión de tríceps con agarre V', gear: 'Cable', sets: 3, reps: '10' },
      { name: 'Extensión de tríceps tras nuca', gear: 'Cuerda', sets: 1, reps: '10' },
      { name: 'Cardio', sets: 1, reps: '40 min' },
    ],
  },
  {
    id: 'core',
    name: 'Core en casa',
    meta: 'En casa',
    focus: 'Abdomen · Oblicuos · Lumbar',
    color: 'var(--color-sun)',
    exercises: [
      { name: 'Plancha', sets: 3, reps: '45 s' },
      { name: 'Crunch abdominal', sets: 3, reps: '15' },
      { name: 'Elevación de piernas', sets: 3, reps: '12' },
      { name: 'Russian twist', sets: 3, reps: '20' },
    ],
  },
]

export const gymUrl = (name: string) => `${import.meta.env.BASE_URL}gym/${name}.webp`

/** Textos del gimnasio en inglés. Lo que no aparezca aquí se deja igual (p. ej. "Pec Deck"). */
export const GYM_EN: Record<string, string> = {
  // rango
  'Plata II': 'Silver II',
  'Top 55 % más fuerte': 'Top 55 % strongest',
  // bloques
  'Brazo y hombro': 'Arms and shoulders',
  'Pecho y espalda': 'Chest and back',
  Piernas: 'Legs',
  'Core en casa': 'Core at home',
  'En casa': 'At home',
  '5 ejercicios': '5 exercises',
  '6 ejercicios': '6 exercises',
  '8 ejercicios': '8 exercises',
  'Dorsales · Pecho · Hombros': 'Lats · Chest · Shoulders',
  'Cuádriceps · Aductores · Glúteos': 'Quads · Adductors · Glutes',
  'Hombros · Bíceps · Tríceps': 'Shoulders · Biceps · Triceps',
  'Abdomen · Oblicuos · Lumbar': 'Abs · Obliques · Lower back',
  // ejercicios
  'Press de banca inclinado': 'Incline bench press',
  'Press de pecho': 'Chest press',
  'Pullover en polea alta': 'High cable pullover',
  'Jalón al pecho agarre supino': 'Underhand lat pulldown',
  'Remo agarre supino': 'Underhand row',
  'Aducción de cadera': 'Hip adduction',
  'Extensión de rodilla': 'Leg extension',
  Sentadilla: 'Squat',
  'Sentadilla búlgara': 'Bulgarian split squat',
  'Peso muerto rumano': 'Romanian deadlift',
  'Press de hombros': 'Shoulder press',
  'Elevaciones laterales': 'Lateral raises',
  'Aperturas inversas': 'Reverse fly',
  'Curl de bíceps': 'Biceps curl',
  'Curl martillo alternando': 'Alternating hammer curl',
  'Extensión de tríceps con agarre V': 'V-bar triceps pushdown',
  'Extensión de tríceps tras nuca': 'Overhead triceps extension',
  Plancha: 'Plank',
  'Crunch abdominal': 'Crunch',
  'Elevación de piernas': 'Leg raise',
  // material
  'Barra EZ': 'EZ bar',
  'Barra recta': 'Barbell',
  Cuerda: 'Rope',
  Cable: 'Cable',
  Máquina: 'Machine',
  Mancuerna: 'Dumbbell',
  'Máquina Smith': 'Smith machine',
}
