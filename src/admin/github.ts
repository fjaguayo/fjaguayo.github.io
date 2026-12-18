/**
 * Cliente mínimo de la API de GitHub para el panel /admin.
 *
 * La web es estática: "guardar" significa hacer un commit en `main` del repo.
 * Al llegar el commit, GitHub Actions vuelve a compilar y publicar la web sola.
 */

export const OWNER = 'fjaguayo'
export const REPO = 'fjaguayo.github.io'
export const BRANCH = 'main'

const API = `https://api.github.com/repos/${OWNER}/${REPO}`

export class GitHubError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export class GitHub {
  private token: string
  constructor(token: string) {
    this.token = token
  }

  async req<T>(path: string, init: RequestInit = {}): Promise<T> {
    const res = await fetch(path.startsWith('http') ? path : `${API}${path}`, {
      ...init,
      cache: 'no-store',
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${this.token}`,
        'X-GitHub-Api-Version': '2022-11-28',
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      },
    })
    if (!res.ok) {
      let msg = res.statusText
      try {
        msg = ((await res.json()) as { message?: string }).message ?? msg
      } catch {
        /* sin cuerpo */
      }
      throw new GitHubError(res.status, msg)
    }
    return (res.status === 204 ? undefined : await res.json()) as T
  }

  /** Comprueba que la llave sirve y que puede escribir en el repo. */
  async check(): Promise<{ canPush: boolean }> {
    const repo = await this.req<{ permissions?: { push?: boolean } }>('')
    return { canPush: !!repo.permissions?.push }
  }

  async headSha(): Promise<string> {
    const ref = await this.req<{ object: { sha: string } }>(`/git/ref/heads/${BRANCH}`)
    return ref.object.sha
  }

  /** Lee un archivo de texto de `main` y su sha (para detectar cambios hechos por otro lado). */
  async readText(path: string): Promise<{ text: string; sha: string }> {
    const f = await this.req<{ content: string; sha: string }>(`/contents/${path}?ref=${BRANCH}`)
    return { text: new TextDecoder().decode(fromBase64(f.content)), sha: f.sha }
  }

  /** sha del archivo en `main` ahora mismo, o null si no existe. */
  async fileSha(path: string): Promise<string | null> {
    try {
      const f = await this.req<{ sha: string }>(`/contents/${path}?ref=${BRANCH}`)
      return f.sha
    } catch (e) {
      if (e instanceof GitHubError && e.status === 404) return null
      throw e
    }
  }

  /**
   * Un solo commit con todos los cambios: archivos nuevos o cambiados (bytes) y archivos a borrar (null).
   * Devuelve el sha del commit.
   */
  async commit(files: Record<string, Uint8Array | null>, message: string): Promise<string> {
    const head = await this.headSha()
    const headCommit = await this.req<{ tree: { sha: string } }>(`/git/commits/${head}`)

    const tree: { path: string; mode: '100644'; type: 'blob'; sha: string | null }[] = []
    for (const [path, bytes] of Object.entries(files)) {
      if (bytes === null) {
        tree.push({ path, mode: '100644', type: 'blob', sha: null })
        continue
      }
      const blob = await this.req<{ sha: string }>('/git/blobs', {
        method: 'POST',
        body: JSON.stringify({ content: toBase64(bytes), encoding: 'base64' }),
      })
      tree.push({ path, mode: '100644', type: 'blob', sha: blob.sha })
    }

    const newTree = await this.req<{ sha: string }>('/git/trees', {
      method: 'POST',
      body: JSON.stringify({ base_tree: headCommit.tree.sha, tree }),
    })
    const commit = await this.req<{ sha: string }>('/git/commits', {
      method: 'POST',
      body: JSON.stringify({ message, tree: newTree.sha, parents: [head] }),
    })
    await this.req(`/git/refs/heads/${BRANCH}`, {
      method: 'PATCH',
      body: JSON.stringify({ sha: commit.sha, force: false }),
    })
    return commit.sha
  }

  /** Estado de la publicación (GitHub Actions) de un commit. null si la llave no puede verlo. */
  async deployStatus(sha: string): Promise<'pending' | 'success' | 'failure' | null> {
    try {
      const r = await this.req<{ workflow_runs: { status: string; conclusion: string | null }[] }>(
        `/actions/runs?head_sha=${sha}&per_page=5`,
      )
      const run = r.workflow_runs[0]
      if (!run || run.status !== 'completed') return 'pending'
      return run.conclusion === 'success' ? 'success' : 'failure'
    } catch {
      return null
    }
  }
}

export function toBase64(bytes: Uint8Array): string {
  let s = ''
  const CHUNK = 0x8000
  for (let i = 0; i < bytes.length; i += CHUNK) s += String.fromCharCode(...bytes.subarray(i, i + CHUNK))
  return btoa(s)
}

export function fromBase64(b64: string): Uint8Array {
  const s = atob(b64.replace(/\s/g, ''))
  const out = new Uint8Array(s.length)
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i)
  return out
}

export const utf8 = (text: string) => new TextEncoder().encode(text)
