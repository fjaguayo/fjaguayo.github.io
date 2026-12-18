/**
 * Acceso al panel con contraseña.
 *
 * La web es estática y el repositorio es público, así que la contraseña nunca se guarda: lo que se
 * publica en /admin/acceso.json es el token de GitHub cifrado con ella (PBKDF2-SHA-256 con 600.000
 * iteraciones y AES-GCM). Con la contraseña correcta se descifra el token y se entra; sin ella, el
 * archivo no sirve de nada. La protección real sigue siendo el token, que solo puede escribir en este repo.
 */

import { fromBase64, toBase64 } from './github'

export const VAULT_PATH = 'public/admin/acceso.json'
const ITERATIONS = 600_000

export interface Vault {
  v: 1
  kdf: 'PBKDF2-SHA256'
  iterations: number
  salt: string
  iv: string
  data: string
}

async function keyFrom(password: string, salt: Uint8Array, iterations: number) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: salt as BufferSource, iterations },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

export async function lock(token: string, password: string): Promise<Vault> {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const key = await keyFrom(password, salt, ITERATIONS)
  const data = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(token)))
  return { v: 1, kdf: 'PBKDF2-SHA256', iterations: ITERATIONS, salt: toBase64(salt), iv: toBase64(iv), data: toBase64(data) }
}

/** Devuelve el token, o null si la contraseña no es la correcta. */
export async function unlock(vault: Vault, password: string): Promise<string | null> {
  try {
    const key = await keyFrom(password, fromBase64(vault.salt), vault.iterations)
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromBase64(vault.iv) as BufferSource }, key, fromBase64(vault.data) as BufferSource)
    return new TextDecoder().decode(plain)
  } catch {
    return null
  }
}

/**
 * Lee el acceso publicado. Primero de GitHub (está al día nada más guardarlo) y, si no se puede,
 * del propio sitio. null si todavía no se ha configurado.
 */
export async function fetchVault(): Promise<Vault | null> {
  const urls = [
    `https://raw.githubusercontent.com/fjaguayo/fjaguayo.github.io/main/${VAULT_PATH}?t=${Date.now()}`,
    `${import.meta.env.BASE_URL}admin/acceso.json?t=${Date.now()}`,
  ]
  for (const url of urls) {
    try {
      const res = await fetch(url, { cache: 'no-store' })
      if (!res.ok) continue
      const v = (await res.json()) as Vault
      if (v && v.v === 1 && v.data) return v
    } catch {
      /* siguiente */
    }
  }
  return null
}
