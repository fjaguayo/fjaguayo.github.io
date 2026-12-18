import { useEffect } from 'react'

const loaded = new Set<string>()

/**
 * Carga una o varias familias de Google Fonts solo cuando hacen falta.
 * Cada interior trae su propia tipografía y no pesa en la carga de la ciudad.
 * Ejemplo: useFonts('Oswald:wght@500;700', 'Patrick+Hand')
 */
export function useFonts(...families: string[]) {
  const key = families.join('&family=')
  useEffect(() => {
    if (loaded.has(key)) return
    loaded.add(key)
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = `https://fonts.googleapis.com/css2?family=${key}&display=swap`
    document.head.appendChild(link)
  }, [key])
}
