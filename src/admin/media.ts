/**
 * Preparar archivos en el navegador antes de subirlos: las fotos se pasan a WebP con el tamaño
 * justo y los PDF del CV se convierten en una imagen por página, como los que ya hay en public/cv/.
 */

export interface Prepared {
  bytes: Uint8Array
  /** URL local para enseñar la vista previa antes de publicar. */
  preview: string
}

async function canvasToWebp(canvas: HTMLCanvasElement, quality = 0.85): Promise<Prepared> {
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('No se pudo convertir la imagen'))), 'image/webp', quality),
  )
  return { bytes: new Uint8Array(await blob.arrayBuffer()), preview: URL.createObjectURL(blob) }
}

/** Cualquier imagen (JPG, PNG, WebP, HEIC si el navegador la abre) a WebP, con `maxWidth` como mucho. */
export async function imageToWebp(file: File, maxWidth: number, square = false): Promise<Prepared> {
  const bitmap = await createImageBitmap(file)
  let sx = 0
  let sy = 0
  let sw = bitmap.width
  let sh = bitmap.height
  if (square) {
    const side = Math.min(sw, sh)
    sx = (sw - side) / 2
    sy = (sh - side) / 2
    sw = sh = side
  }
  const scale = Math.min(1, maxWidth / sw)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(sw * scale)
  canvas.height = Math.round(sh * scale)
  const ctx = canvas.getContext('2d')!
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(bitmap, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return canvasToWebp(canvas)
}

/** Las páginas de un PDF como imágenes WebP de `width` px de ancho. */
export async function pdfToPages(file: File, width = 1406): Promise<{ pdf: Uint8Array; pages: Prepared[] }> {
  const pdfjs = await import('pdfjs-dist')
  const worker = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default
  pdfjs.GlobalWorkerOptions.workerSrc = worker

  const pdf = new Uint8Array(await file.arrayBuffer())
  // pdf.js se queda con el buffer que recibe: le pasamos una copia
  const task = pdfjs.getDocument({ data: pdf.slice() })
  const doc = await task.promise
  const pages: Prepared[] = []
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n)
    const base = page.getViewport({ scale: 1 })
    const viewport = page.getViewport({ scale: width / base.width })
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(viewport.width)
    canvas.height = Math.round(viewport.height)
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    await page.render({ canvas, canvasContext: ctx, viewport }).promise
    pages.push(await canvasToWebp(canvas))
  }
  await task.destroy()
  return { pdf, pages }
}

/** Nombre de archivo limpio: "Mi Foto (1).JPG" -> "mi-foto-1". */
export function slug(name: string): string {
  return (
    name
      .replace(/\.[^.]+$/, '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'imagen'
  )
}
