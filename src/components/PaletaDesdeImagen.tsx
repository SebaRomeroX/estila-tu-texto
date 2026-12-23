import { useContext, useState } from 'react'
import type { ChangeEvent } from 'react'
import { IdiomaContext } from '../context/idiomaContext'
import { PaletasContext } from '../context/paletasContext'
import {
  dimensionesMuestra,
  extraerColoresImagen,
} from '../lib/extraerPaletaImagen'
import { paletaDesdeColores } from '../lib/intercambio'
import { SeccionPlegable } from './SeccionPlegable'

/** Carga un archivo local como imagen, liberando la URL temporal al terminar. */
function cargarImagen(archivo: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(archivo)
    const imagen = new Image()
    imagen.onload = () => {
      URL.revokeObjectURL(url)
      resolve(imagen)
    }
    imagen.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('No se pudo leer la imagen'))
    }
    imagen.src = url
  })
}

/** Dibuja la imagen reducida en un canvas y devuelve sus colores dominantes. */
async function coloresDeImagen(archivo: File): Promise<string[]> {
  const imagen = await cargarImagen(archivo)
  const { ancho, alto } = dimensionesMuestra(
    imagen.naturalWidth || imagen.width,
    imagen.naturalHeight || imagen.height,
  )
  const lienzo = document.createElement('canvas')
  lienzo.width = ancho
  lienzo.height = alto
  const contexto = lienzo.getContext('2d')
  if (!contexto) throw new Error('Sin canvas')
  contexto.drawImage(imagen, 0, 0, ancho, alto)
  return extraerColoresImagen(contexto.getImageData(0, 0, ancho, alto).data)
}

/**
 * Extrae una paleta de una imagen local con canvas nativo: busca hasta cinco
 * colores dominantes y los aplica como nueva paleta, sin dependencias.
 */
export const PaletaDesdeImagen = () => {
  const { aplicar } = useContext(PaletasContext)
  const { t } = useContext(IdiomaContext)
  const [procesando, setProcesando] = useState(false)
  const [mensaje, setMensaje] = useState('')

  async function alElegirArchivo(e: ChangeEvent<HTMLInputElement>) {
    const archivo = e.target.files?.[0]
    if (!archivo) return

    setProcesando(true)
    setMensaje('')
    try {
      const colores = await coloresDeImagen(archivo)
      const paleta = paletaDesdeColores(colores)
      if (!paleta) {
        setMensaje(t('No se encontraron colores en la imagen'))
        return
      }

      aplicar(paleta)
      setMensaje(
        t('Paleta extraída con {cantidad} colores', {
          cantidad: 1 + (paleta.fijados?.filter(Boolean).length ?? 0),
        }),
      )
    } catch {
      setMensaje(t('No se pudo leer la imagen'))
    } finally {
      setProcesando(false)
    }
  }

  return (
    <SeccionPlegable
      id='paleta-imagen'
      titulo={t('Paleta desde una imagen')}
      className='paleta-imagen'
    >
      <p className='paleta-imagen-ayuda'>
        {t(
          'Subí una imagen y extraé hasta cinco colores dominantes como nueva paleta.',
        )}
      </p>
      <label className='paleta-imagen-cargar'>
        <span>{t('Elegir imagen')}</span>
        <input
          type='file'
          accept='image/*'
          disabled={procesando}
          onChange={alElegirArchivo}
        />
      </label>
      <p className='paleta-imagen-estado' role='status'>
        {procesando ? t('Analizando imagen…') : mensaje}
      </p>
    </SeccionPlegable>
  )
}
