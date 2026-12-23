const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME?.trim() || ''
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET?.trim() || ''

export const isCloudinaryConfigured = Boolean(CLOUD_NAME && UPLOAD_PRESET)

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Could not read the selected image.'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Please choose a valid image file.'))
      img.onload = () => resolve({ img, dataUrl: reader.result })
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}

export async function compressImageBlob(file, { maxWidth = 1400, quality = 0.82 } = {}) {
  const { img } = await loadImageFromFile(file)
  const scale = img.width > maxWidth ? maxWidth / img.width : 1
  const width = Math.max(1, Math.round(img.width * scale))
  const height = Math.max(1, Math.round(img.height * scale))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  ctx.drawImage(img, 0, 0, width, height)

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Could not compress this image.'))
          return
        }
        resolve(blob)
      },
      'image/jpeg',
      quality
    )
  })
}

export async function compressImageToDataUrl(file, { maxWidth = 1000, quality = 0.78 } = {}) {
  const { img } = await loadImageFromFile(file)
  const scale = img.width > maxWidth ? maxWidth / img.width : 1
  const width = Math.max(1, Math.round(img.width * scale))
  const height = Math.max(1, Math.round(img.height * scale))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  ctx.drawImage(img, 0, 0, width, height)
  return canvas.toDataURL('image/jpeg', quality)
}

/**
 * Compresses an image client-side and uploads it directly to Cloudinary
 * using an unsigned upload preset. Returns only the permanent `secure_url`.
 */
export async function uploadToCloudinary(file, { folder = '' } = {}) {
  if (!isCloudinaryConfigured) {
    throw new Error(
      'Cloudinary is not configured yet. Add VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET to .env.'
    )
  }

  const blob = await compressImageBlob(file)
  const formData = new FormData()
  formData.append('file', blob, file.name.replace(/\.[^.]+$/, '.jpg') || 'memory.jpg')
  formData.append('upload_preset', UPLOAD_PRESET)
  if (folder) {
    formData.append('folder', folder)
  }

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(CLOUD_NAME)}/image/upload`
  const response = await fetch(endpoint, {
    method: 'POST',
    body: formData,
  })

  if (!response.ok) {
    let detail = ''
    try {
      const errJson = await response.json()
      detail = errJson?.error?.message || ''
    } catch {
      detail = ''
    }
    throw new Error(detail || 'Image upload to Cloudinary failed. Please try again.')
  }

  const data = await response.json()
  if (!data?.secure_url) {
    throw new Error('Cloudinary did not return a secure image URL.')
  }

  return data.secure_url
}
