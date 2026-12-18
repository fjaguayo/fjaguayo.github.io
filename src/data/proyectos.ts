/**
 * Proyectos que se ven en La Empresa, en el orden en que aparecen.
 * Para añadir uno basta con meter otra entrada aquí: el índice lateral y las secciones salen solos.
 * Todo lo que tiene versión `En` se muestra en inglés con el botón ES/EN.
 */

export type ProjectIcon = 'chart' | 'shield' | 'news'

export interface ProjectLink {
  label: string
  labelEn?: string
  url: string
  kind: 'web' | 'github'
}

export interface ProjectStat {
  value: string
  label: string
  labelEn?: string
}

export interface Project {
  id: string
  name: string
  nameEn?: string
  /** Una línea bajo el nombre. */
  tagline: string
  taglineEn?: string
  /** Papel de Javier en el proyecto. */
  role?: string
  roleEn?: string
  period?: string
  periodEn?: string
  /** Etiqueta de estado (en producción, terminado...). */
  status: string
  statusEn?: string
  /** Color de la sección, de la paleta de la web. */
  color: string
  icon: ProjectIcon
  summary: string
  summaryEn?: string
  highlights: string[]
  highlightsEn?: string[]
  stats?: ProjectStat[]
  stack: string[]
  stackEn?: string[]
  links: ProjectLink[]
}

const gh = (repo: string) => `https://github.com/fjaguayo/${repo}`

export const PROJECTS: Project[] = [
  {
    id: 'icb',
    name: 'ICB',
    nameEn: 'ICB',
    tagline: 'Intelligent Comercial B2B: un SaaS de inteligencia comercial con IA',
    taglineEn: 'Intelligent Comercial B2B: an AI-powered sales intelligence SaaS',
    role: 'CTO y desarrollador full-stack',
    roleEn: 'CTO and full-stack developer',
    period: '07/2026 – hoy',
    periodEn: '07/2026 – present',
    status: 'En producción',
    statusEn: 'In production',
    color: '#ee4266',
    icon: 'chart',
    summary:
      'La empresa que montamos entre tres socios (CEO, CFO y CTO). Llevo la arquitectura técnica y las decisiones de producto, de la especificación al despliegue, revisando cada pull request antes de que llegue a main.',
    summaryEn:
      'The company three of us founded (CEO, CFO and CTO). I own the technical architecture and product decisions, from spec to deployment, reviewing every pull request before it reaches main.',
    highlights: [
      'Un CRM comercial (cuentas, contactos, actividad, exportación a Excel y JSON) y un dashboard en tiempo real.',
      'Base de datos en PostgreSQL (Supabase) con permisos por rol mediante Row Level Security, y entornos separados de staging y producción.',
      'La API de Claude genera dosieres de empresa validados con JSON Schema, y hay un chat de IA dentro de la app con control de tokens por usuario.',
      'Una cola de trabajos asíncrona con reintentos, control de concurrencia y contabilidad atómica de créditos, movida por Vercel Cron.',
      'Informes PDF al píxel con Chromium headless y una web pública bilingüe con Zod, Cloudflare Turnstile y Resend.',
    ],
    highlightsEn: [
      'A sales CRM (accounts, contacts, activity, Excel and JSON export) and a real-time dashboard.',
      'PostgreSQL database (Supabase) with role-based access through Row Level Security, and separate staging and production environments.',
      'The Claude API generates company dossiers validated with JSON Schema, plus an in-app AI chat with per-user token limits.',
      'An async job queue with retries, concurrency control and atomic credit accounting, run by Vercel Cron.',
      'Pixel-perfect PDF reports with headless Chromium and a bilingual public website with Zod, Cloudflare Turnstile and Resend.',
    ],
    stats: [
      { value: '3', label: 'socios fundadores', labelEn: 'co-founders' },
      { value: '10', label: 'testers en la beta de diciembre', labelEn: 'testers in the December beta' },
      { value: '01/2027', label: 'lanzamiento previsto', labelEn: 'planned launch' },
    ],
    stack: ['Next.js 16', 'React 19', 'TypeScript', 'PostgreSQL', 'Supabase', 'API de Claude', 'Vercel', 'Zod'],
    stackEn: ['Next.js 16', 'React 19', 'TypeScript', 'PostgreSQL', 'Supabase', 'Claude API', 'Vercel', 'Zod'],
    links: [{ label: 'Ver la web', labelEn: 'Visit the website', url: 'https://mvpproyect.vercel.app/es', kind: 'web' }],
  },
  {
    id: 'nisguard',
    name: 'NISGUARD',
    tagline: 'Revisa tu código contra la normativa europea de ciberseguridad',
    taglineEn: 'Checks your code against EU cybersecurity regulation',
    period: '2026',
    status: 'Código abierto · MIT',
    statusEn: 'Open source · MIT',
    color: '#4d9de0',
    icon: 'shield',
    summary:
      'Una skill para Claude y un escáner sin dependencias que revisan un repositorio contra las medidas técnicas de NIS2, el RGPD, la Ley de IA y DORA: encuentran lo que no cumple y proponen qué cambiar.',
    summaryEn:
      'A Claude skill and a dependency-free scanner that review a repository against the technical measures of NIS2, the GDPR, the AI Act and DORA: they find what fails and propose what to change.',
    highlights: [
      'Comprueba las medidas técnicas de la directiva NIS2 (artículos 21 y 23), además del RGPD, la Ley de IA y DORA.',
      'El escáner no necesita dependencias: se lanza sobre el código tal cual.',
      'Como skill de Claude, también ayuda a escribir código nuevo que sea seguro por defecto.',
    ],
    highlightsEn: [
      'Checks the technical measures of the NIS2 Directive (Articles 21 and 23), plus the GDPR, the AI Act and DORA.',
      'The scanner has no dependencies: it runs on the code as it is.',
      'As a Claude skill, it also helps write new code that is secure by default.',
    ],
    stack: ['Python', 'Claude Code', 'Skills', 'NIS2', 'RGPD', 'Ley de IA', 'DORA'],
    stackEn: ['Python', 'Claude Code', 'Skills', 'NIS2', 'GDPR', 'AI Act', 'DORA'],
    links: [{ label: 'Código en GitHub', labelEn: 'Code on GitHub', url: gh('nis2-guard'), kind: 'github' }],
  },
  {
    id: 'contraste',
    name: 'Contraste',
    tagline: 'Una extensión libre para contrastar noticias',
    taglineEn: 'A free extension for fact-checking the news',
    period: '2026',
    status: 'Gratis · CC0',
    statusEn: 'Free · CC0',
    color: '#3bceac',
    icon: 'news',
    summary:
      'Una extensión del navegador que, al leer una noticia, te da un índice de fiabilidad, señala las frases que conviene revisar y te propone fuentes para contrastarla.',
    summaryEn:
      'A browser extension that, as you read a news story, gives you a reliability score, flags the sentences worth checking and suggests sources to verify it.',
    highlights: [
      'Índice de fiabilidad de cada noticia.',
      'Frases marcadas para revisar.',
      'Fuentes con las que contrastarla.',
      'Gratis y con licencia CC0: cualquiera puede usarla y modificarla.',
    ],
    highlightsEn: [
      'A reliability score for each story.',
      'Sentences flagged for review.',
      'Sources to check it against.',
      'Free and CC0-licensed: anyone can use and modify it.',
    ],
    stack: ['Extensión de navegador', 'JavaScript'],
    stackEn: ['Browser extension', 'JavaScript'],
    links: [{ label: 'Código en GitHub', labelEn: 'Code on GitHub', url: gh('contraste'), kind: 'github' }],
  },
]
