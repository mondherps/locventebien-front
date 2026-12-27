const MAX_SIDE = 2000
const TARGET_SIZE = 400 * 1024
const JPEG_QUALITIES = [0.8, 0.7, 0.6]

/** Fichier refusé avant tout décodage (SVG). */
export class UnsupportedImageTypeError extends Error {}

/** Le navigateur ne sait pas lire l'image (ex. HEIC). */
export class ImageDecodeError extends Error {}

async function loadImage(url: string): Promise<HTMLImageElement> {
  const image = new Image()
  image.src = url
  try {
    // L'orientation EXIF est appliquée par le navigateur
    await image.decode()
  } catch {
    throw new ImageDecodeError('Décodage impossible')
  }
  return image
}

function toJpegBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Encodage JPEG impossible'))),
      'image/jpeg',
      quality,
    )
  })
}

async function encodeJpeg(image: HTMLImageElement, canvas: HTMLCanvasElement): Promise<Blob> {
  const scale = Math.min(1, MAX_SIDE / Math.max(image.naturalWidth, image.naturalHeight))
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))

  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas indisponible')

  // Le JPEG n'a pas de transparence : fond blanc
  context.fillStyle = '#fff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.imageSmoothingQuality = 'high'
  context.drawImage(image, 0, 0, canvas.width, canvas.height)

  let blob!: Blob
  for (const quality of JPEG_QUALITIES) {
    blob = await toJpegBlob(canvas, quality)
    if (blob.size <= TARGET_SIZE) break
  }
  return blob
}

/**
 * Réduit et réencode une photo en JPEG avant l'envoi.
 * Le réencodage supprime les métadonnées EXIF (dont la position GPS) :
 * en cas d'échec, une erreur est levée et l'original ne doit pas être envoyé.
 */
export async function resizeImageForUpload(file: File): Promise<File> {
  if (file.type === 'image/svg+xml') {
    throw new UnsupportedImageTypeError('SVG refusé')
  }

  const url = URL.createObjectURL(file)
  const canvas = document.createElement('canvas')
  try {
    const image = await loadImage(url)
    const blob = await encodeJpeg(image, canvas)
    const baseName = file.name.replace(/\.[^.]*$/, '') || 'photo'
    return new File([blob], `${baseName}.jpg`, { type: 'image/jpeg' })
  } finally {
    URL.revokeObjectURL(url)
    canvas.width = 0
    canvas.height = 0
  }
}
