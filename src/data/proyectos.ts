/**
 * Proyectos propios que se ven en El Taller, en el orden en que aparecen.
 * Para añadir uno basta con meter otra entrada aquí (y, si quieres, su ilustración en TallerInterior).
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

const gh = (repo: string) => `https://github.com/fjaguayo/${repo}`

export const PROJECTS: Project[] = [
  {
    id: 'nisguard',
    name: 'NISGUARD',
    short: 'Cumplimiento normativo en el código',
    shortEn: 'Regulatory compliance in code',
    tagline: 'Revisa un repositorio contra la normativa europea de ciberseguridad y propone qué cambiar.',
    taglineEn: 'Reviews a repository against EU cybersecurity regulation and proposes what to change.',
    year: '2026',
    license: 'MIT',
    language: 'Python',
    accent: '#4d9de0',
    visual: 'nisguard',
    summary:
      'Una skill para Claude y un escáner sin dependencias que comprueban el código frente a las medidas técnicas de NIS2, el RGPD, la Ley de IA y DORA. Encuentran lo que no cumple, explican por qué y proponen el cambio.',
    summaryEn:
      'A Claude skill and a dependency-free scanner that check code against the technical measures of NIS2, the GDPR, the AI Act and DORA. They find what fails, explain why and propose the fix.',
    features: [
      'Medidas técnicas de la directiva NIS2 (artículos 21 y 23), además del RGPD, la Ley de IA y DORA.',
      'Escáner sin dependencias: se lanza sobre el código tal cual.',
      'Como skill de Claude Code, también ayuda a escribir código nuevo seguro por defecto.',
    ],
    featuresEn: [
      'Technical measures of the NIS2 Directive (Articles 21 and 23), plus the GDPR, the AI Act and DORA.',
      'Dependency-free scanner: it runs on the code as it is.',
      'As a Claude Code skill, it also helps write new code that is secure by default.',
    ],
    stack: ['Claude Code', 'Skills', 'NIS2', 'RGPD', 'Ley de IA', 'DORA'],
    stackEn: ['Claude Code', 'Skills', 'NIS2', 'GDPR', 'AI Act', 'DORA'],
    github: gh('nis2-guard'),
  },
  {
    id: 'contraste',
    name: 'Contraste',
    short: 'Verificación de noticias',
    shortEn: 'News fact-checking',
    tagline: 'Una extensión libre para contrastar noticias mientras las lees.',
    taglineEn: 'A free extension for fact-checking the news as you read it.',
    year: '2026',
    license: 'CC0',
    language: 'JavaScript',
    accent: '#3bceac',
    visual: 'contraste',
    summary:
      'Una extensión del navegador que, al abrir una noticia, calcula un índice de fiabilidad, señala las frases que conviene revisar y propone fuentes para contrastarla. Es gratis y de dominio público.',
    summaryEn:
      'A browser extension that, when you open a news story, computes a reliability score, flags the sentences worth checking and suggests sources to verify it. Free and in the public domain.',
    features: [
      'Índice de fiabilidad de cada noticia.',
      'Frases marcadas para revisar, en el propio texto.',
      'Fuentes con las que contrastar lo que dice.',
    ],
    featuresEn: [
      'A reliability score for each story.',
      'Sentences flagged for review, right in the text.',
      'Sources to check its claims against.',
    ],
    stack: ['Extensión de navegador', 'Dominio público'],
    stackEn: ['Browser extension', 'Public domain'],
    github: gh('contraste'),
  },
]
