/**
 * Proyectos que se ven en La Empresa, en el orden en que aparecen.
 * Para añadir uno basta con meter otra entrada aquí: el índice lateral y las secciones salen solos.
 * Todo lo que tiene versión `En` se muestra en inglés con el botón ES/EN.
 */

export type ProjectIcon = 'chart' | 'team' | 'rescue' | 'turtlebot' | 'vision' | 'scara' | 'city'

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
  role: string
  roleEn?: string
  period: string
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
    id: 'star-uma',
    name: 'STAR UMA',
    tagline: 'El equipo de robótica de la Universidad de Málaga',
    taglineEn: "The University of Málaga's robotics team",
    role: 'Co-líder de proyecto y jefe de hardware',
    roleEn: 'Project co-lead and head of hardware',
    period: '11/2023 – 04/2026',
    status: 'Etapa cerrada',
    statusEn: 'Chapter closed',
    color: '#4d9de0',
    icon: 'team',
    summary:
      'Co-dirigí un equipo multidisciplinar de software, hardware y marketing que desarrollaba robots autónomos, entre ellos un robot de rescate. Me encargaba de la planificación, del reparto de tareas y del seguimiento de hitos.',
    summaryEn:
      'I co-led a multidisciplinary team (software, hardware and marketing) building autonomous robots, including a rescue robot. I handled planning, task assignment and milestone tracking.',
    highlights: [
      'Fui el contacto principal con patrocinadores y socios corporativos.',
      'Tomé decisiones de arquitectura del sistema y de gestión de recursos.',
      'Monté plataformas robóticas móviles, integré sus sensores y las puse en marcha.',
      'Diagnóstico de averías, pruebas hardware-in-the-loop (HIL) y prototipado en CAD e impresión 3D.',
    ],
    highlightsEn: [
      'I was the main contact for sponsors and corporate partners.',
      'I made system architecture and resource management decisions.',
      'I built mobile robotic platforms, integrated their sensors and brought them up.',
      'Troubleshooting, hardware-in-the-loop (HIL) testing, and CAD and 3D-printing prototyping.',
    ],
    stats: [
      { value: '10 → 50', label: 'miembros en el equipo', labelEn: 'team members' },
      { value: '~50.000 €', label: 'en patrocinios', labelEn: 'in sponsorships' },
    ],
    stack: ['ROS / ROS2', 'Sensores', 'HIL', 'CAD', 'Impresión 3D'],
    stackEn: ['ROS / ROS2', 'Sensors', 'HIL', 'CAD', '3D printing'],
    links: [],
  },
  {
    id: 'rescate',
    name: 'Robot terrestre de rescate',
    nameEn: 'Ground rescue robot',
    tagline: 'Un robot autónomo para entrar donde no puede entrar una persona',
    taglineEn: "An autonomous robot that goes where a person can't",
    role: 'Hardware y puesta en marcha',
    roleEn: 'Hardware and bring-up',
    period: '2025 – 2026',
    status: 'Terminado',
    statusEn: 'Finished',
    color: '#ffd23f',
    icon: 'rescue',
    summary:
      'El robot de rescate que desarrollamos en STAR UMA: una plataforma móvil terrestre pensada para misiones de búsqueda y rescate.',
    summaryEn: 'The rescue robot we built at STAR UMA: a ground mobile platform designed for search and rescue missions.',
    highlights: [],
    stack: ['Robótica móvil', 'Sensores', 'CAD', 'Impresión 3D'],
    stackEn: ['Mobile robotics', 'Sensors', 'CAD', '3D printing'],
    links: [{ label: 'Código en GitHub', labelEn: 'Code on GitHub', url: gh('Ground-Rescue-Drone'), kind: 'github' }],
  },
  {
    id: 'turtlebot',
    name: 'Robot autónomo con ROS',
    nameEn: 'Autonomous robot with ROS',
    tagline: 'Navegación autónoma con un TurtleBot, ROS y Python',
    taglineEn: 'Autonomous navigation with a TurtleBot, ROS and Python',
    role: 'Desarrollo',
    roleEn: 'Development',
    period: '2026',
    status: 'Terminado',
    statusEn: 'Finished',
    color: '#3bceac',
    icon: 'turtlebot',
    summary: 'Un TurtleBot que se mueve solo por su entorno, programado con ROS y Python.',
    summaryEn: 'A TurtleBot that moves around its environment on its own, programmed with ROS and Python.',
    highlights: [],
    stack: ['ROS', 'Python', 'TurtleBot'],
    links: [{ label: 'Código en GitHub', labelEn: 'Code on GitHub', url: gh('Turtlebot-Navigation-with-ROS-Python'), kind: 'github' }],
  },
  {
    id: 'yolo',
    name: 'Detección de objetos con YOLOv8',
    nameEn: 'Object detection with YOLOv8',
    tagline: 'Un detector entrenado para reconocer mis propios objetos',
    taglineEn: 'A detector trained to recognize my own objects',
    role: 'Desarrollo',
    roleEn: 'Development',
    period: '2026',
    status: 'Terminado',
    statusEn: 'Finished',
    color: '#ee4266',
    icon: 'vision',
    summary: 'Detección de objetos personalizada con YOLOv8: un modelo de visión artificial entrenado con un conjunto de datos propio.',
    summaryEn: 'Custom object detection with YOLOv8: a computer vision model trained on a custom dataset.',
    highlights: [],
    stack: ['YOLOv8', 'Python', 'Visión artificial'],
    stackEn: ['YOLOv8', 'Python', 'Computer vision'],
    links: [{ label: 'Código en GitHub', labelEn: 'Code on GitHub', url: gh('Custom-Object-Detection-with-Yolov26'), kind: 'github' }],
  },
  {
    id: 'scara',
    name: 'Empaquetado de huevos con robots SCARA',
    nameEn: 'Egg packaging with SCARA robots',
    tagline: 'Una línea de empaquetado automatizada con brazos SCARA',
    taglineEn: 'An automated packaging line with SCARA arms',
    role: 'Proyecto de la FP de Automatización y Robótica',
    roleEn: 'Industrial Automation and Robotics degree project',
    period: '2023',
    status: 'Terminado',
    statusEn: 'Finished',
    color: '#4d9de0',
    icon: 'scara',
    summary: 'Automatización del empaquetado de huevos con robots SCARA, de la FP de Automatización y Robótica Industrial.',
    summaryEn: 'Automated egg packaging with SCARA robots, from my vocational degree in Industrial Automation and Robotics.',
    highlights: [],
    stack: ['Robots SCARA', 'Automatización industrial'],
    stackEn: ['SCARA robots', 'Industrial automation'],
    links: [{ label: 'Código en GitHub', labelEn: 'Code on GitHub', url: gh('Automated-Egg-Packaging-with-SCARA-Robots'), kind: 'github' }],
  },
  {
    id: 'fjah-city',
    name: 'FJAH City',
    tagline: 'Esta misma web: un portfolio que es una ciudad',
    taglineEn: 'This very website: a portfolio that is a city',
    role: 'Diseño y desarrollo',
    roleEn: 'Design and development',
    period: '2026',
    status: 'Publicada',
    statusEn: 'Live',
    color: '#3bceac',
    icon: 'city',
    summary:
      'Una ciudad ilustrada en la que cada edificio es una sección. Estás dentro de uno de ellos.',
    summaryEn: "An illustrated city where every building is a section. You're inside one of them right now.",
    highlights: [
      'Globo 3D de viajes con Three.js y d3-geo, un menú arcade, música ambiente e interfaz en español e inglés.',
      'Las zonas clicables de cada edificio salen de su contorno con un pipeline en Python y OpenCV.',
      'Un editor de colocación propio para el modo de desarrollo.',
      'Se compila y se publica sola en GitHub Pages con GitHub Actions.',
    ],
    highlightsEn: [
      'A 3D travel globe with Three.js and d3-geo, an arcade menu, ambient music and a Spanish/English interface.',
      "Each building's clickable area comes from its outline through a Python and OpenCV pipeline.",
      'A custom placement editor for development mode.',
      'It builds and publishes itself to GitHub Pages with GitHub Actions.',
    ],
    stack: ['React 19', 'TypeScript', 'Vite', 'Tailwind CSS v4', 'Framer Motion', 'Three.js', 'OpenCV'],
    links: [{ label: 'Código en GitHub', labelEn: 'Code on GitHub', url: gh('fjaguayo.github.io'), kind: 'github' }],
  },
]
