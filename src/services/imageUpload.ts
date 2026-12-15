/**
 * Redimensiona e comprime a foto do produto no próprio navegador.
 * Evita guardar arquivos de vários MB no localStorage e mantém a prévia rápida.
 */
export const MAX_PHOTO_BYTES = 12 * 1024 * 1024

export function prepareProductPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const image = new Image()

    const cleanup = () => URL.revokeObjectURL(objectUrl)

    image.onload = () => {
      try {
        const maxDimension = 1200
        const scale = Math.min(1, maxDimension / Math.max(image.width, image.height))
        const width = Math.max(1, Math.round(image.width * scale))
        const height = Math.max(1, Math.round(image.height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const context = canvas.getContext('2d')
        if (!context) throw new Error('Canvas indisponível')
        context.fillStyle = '#ffffff'
        context.fillRect(0, 0, width, height)
        context.drawImage(image, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      } catch (error) {
        reject(error)
      } finally {
        cleanup()
      }
    }

    image.onerror = () => {
      cleanup()
      reject(new Error('Formato de imagem não suportado'))
    }

    image.src = objectUrl
  })
}
