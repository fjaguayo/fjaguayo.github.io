import DATA from '../content/viajes.json'

/**
 * Países visitados, para el globo del Aeropuerto.
 * `id` es el código ISO numérico que usa world-atlas (sirve para pintar el país en el mapa).
 * `lat`/`lon` es donde se clava la chincheta.
 */
export interface Country {
  name: string
  nameEn: string
  id: string
  lat: number
  lon: number
}

export const VISITED: Country[] = DATA.countries
