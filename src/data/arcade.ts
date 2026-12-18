import HIT from './arcadeHit.json'
import DATA from '../content/arcade.json'

/**
 * Salón Recreativo (Arcade): la sala, los objetos que se pueden tocar y lo que hay dentro de cada uno.
 *
 * Colocación: x, y = punto de apoyo (centro de la base de la imagen) en % del escenario;
 * width = % del ancho del escenario. Se ajusta con el editor: `npm run dev`, abrir
 * `/?arcade-edit`, entrar en el Arcade, colocar y pulsar "Copiar coordenadas".
 */

export type ArcadeObjectId = 'vinilo' | 'recreativa' | 'mesa'
export type ArcadePieceId = 'sala' | ArcadeObjectId

/** Escenario virtual (proporción del recuadro donde se dibuja la sala). */
export const STAGE = { width: 1600, height: 1000 }

export interface ArcadePlacement {
  id: ArcadePieceId
  x: number
  y: number
  width: number
  flip?: boolean
}

export const PLACEMENTS: ArcadePlacement[] = [
  { id: 'sala', x: 50.6, y: 93.2, width: 102.6 },
  { id: 'vinilo', x: 22.1, y: 81.6, width: 29.5 },
  { id: 'recreativa', x: 42.2, y: 63.6, width: 24.9 },
  { id: 'mesa', x: 71.9, y: 85.8, width: 44.9 },
]

/** Nombre que sale en la etiqueta al pasar el ratón. */
export const LABELS: Record<ArcadeObjectId, string> = {
  vinilo: 'Mi música',
  recreativa: 'Mis juegos',
  mesa: 'Mi campaña de DnD',
}

export const LABELS_EN: Record<ArcadeObjectId, string> = {
  vinilo: 'My music',
  recreativa: 'My games',
  mesa: 'My DnD campaign',
}

export const ARCADE_HIT = HIT as {
  sala: { width: number; height: number }
} & Record<ArcadeObjectId | 'corcho', { width: number; height: number; polygons: number[][][] }>

export const arcadeUrl = (file: string) => `${import.meta.env.BASE_URL}arcade/${file}.webp`

// ---------------------------------------------------------------------------
// Mesa de DnD
// ---------------------------------------------------------------------------

/** Tu página de DnD. Mientras esté vacío, la mesa avisa de que llegará pronto. */
export const DND_URL = DATA.dndUrl

// ---------------------------------------------------------------------------
// Tocadiscos: mis grupos favoritos y sus canciones
// ---------------------------------------------------------------------------

export interface Track {
  title: string
  /** Enlace a la canción en Spotify. Si falta, se abre la búsqueda de Spotify con grupo + título. */
  spotify?: string
  /** Carátula del disco de esta canción (la galleta del vinilo). Si falta, la del grupo. */
  cover?: string
}

export interface Album {
  id: string
  /** Nombre del grupo o del álbum. */
  title: string
  /** Artista, si la carpeta es un álbum y no un grupo. */
  artist?: string
  year?: number
  /** Foto del grupo para el carrusel (p. ej. 'arcade/grupos/eminem.webp'). Si falta, se usa la carátula. */
  photo?: string
  /** Carátula: ruta en public/ (p. ej. 'arcade/albumes/x.webp') o URL. Si falta, se dibuja una funda con el título. */
  cover?: string
  /** Enlace en Spotify (se usa si una canción no tiene el suyo). */
  spotify?: string
  /** Color de la funda dibujada y del brillo del disco. */
  color: string
  tracks: Track[]
}

// Grupos y canciones: se editan desde /admin (src/content/arcade.json).
export const ALBUMS: Album[] = DATA.albums

export const trackUrl = (album: Album, track: Track) =>
  track.spotify ?? `https://open.spotify.com/search/${encodeURIComponent(`${album.artist ?? album.title} ${track.title}`)}`

// ---------------------------------------------------------------------------
// Máquina recreativa: juegos favoritos
// ---------------------------------------------------------------------------

export interface Game {
  title: string
  /** Número de la app en Steam: sale en la URL de la tienda, store.steampowered.com/app/<número>/ */
  steamId?: number
  /** Para juegos que no están en Steam: enlace a su página. */
  url?: string
  /** Carátula propia (ruta en public/ o URL). Los de Steam la sacan solos de la tienda. */
  cover?: string
  /** Etiqueta corta opcional (plataforma, género, una frase). */
  note?: string
}

// En el mismo orden que mi lista de "Juegos que me gustan". Las carátulas son cuadradas, en public/arcade/juegos/.
export const GAMES: Game[] = DATA.games

export const gameUrl = (g: Game) => g.url ?? `https://store.steampowered.com/app/${g.steamId}/`
/** Carátula vertical de la biblioteca de Steam; si no existe, se prueba la cabecera horizontal. */
export const steamCover = (g: Game) => `https://cdn.cloudflare.steamstatic.com/steam/apps/${g.steamId}/library_600x900.jpg`
export const steamHeader = (g: Game) => `https://cdn.cloudflare.steamstatic.com/steam/apps/${g.steamId}/header.jpg`
