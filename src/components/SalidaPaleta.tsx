import { useContext, useMemo } from 'react'
import { IdiomaContext } from '../context/idiomaContext'
import { PaletasContext } from '../context/paletasContext'
import { crearEnlacePaleta } from '../lib/compartir'
import { descargarCss } from '../lib/descargar'
import { generatePaleta } from '../lib/generatePaleta'
import { resaltarCodigo } from '../lib/resaltar'
import { CodigoResaltado } from './CodigoResaltado'
import { useCopiar } from './useCopiar'

interface EstadoCopia {
  emoji: string
  mensaje: string
}

// feedback del copiar: emoji para la vista, texto para lectores de pantalla
const ESTADOS_COPIA: Record<string, EstadoCopia> = {
  espera: { emoji: '📝', mensaje: '' },
  ok: { emoji: '✔', mensaje: 'CSS copiado al portapapeles' },
  error: { emoji: '❗', mensaje: 'Error al copiar el CSS' },
}

const ESTADOS_ENLACE: Record<string, EstadoCopia> = {
  espera: { emoji: '🔗', mensaje: '' },
  ok: { emoji: '✔', mensaje: 'Enlace de la paleta copiado al portapapeles' },
  error: { emoji: '❗', mensaje: 'No se pudo copiar el enlace' },
}

/**
 * Salida de código de la paleta activa: variables CSS listas para copiar o
 * descargar. Se actualiza con el color y la armonía elegidos en el disco.
 */
export const SalidaPaleta = () => {
  const { paletaActual } = useContext(PaletasContext)
  const { idioma, t } = useContext(IdiomaContext)
  const copia = useCopiar()
  const enlace = useCopiar()

  const codigo = generatePaleta(paletaActual, idioma)
  // el resaltado es solo de presentación: parte del mismo string que se copia
  const lineas = useMemo(() => resaltarCodigo(codigo, 'css'), [codigo])
  const { emoji, mensaje } = ESTADOS_COPIA[copia.estado]
  const { emoji: emojiEnlace, mensaje: mensajeEnlace } =
    ESTADOS_ENLACE[enlace.estado]

  function compartir() {
    // no toca la URL actual: arma el enlace y lo copia
    enlace.copiar(crearEnlacePaleta(paletaActual, window.location.href))
  }

  return (
    <section className='seccion'>
      <article className='salida-codigo'>
        <header>
          <div className='salida-codigo-titulo'>
            <h2>{t('Código de la paleta')}</h2>
            <span className='codigo-lenguaje'>CSS</span>
          </div>
          <div className='salida-codigo-acciones'>
            <button type='button' onClick={compartir}>
              {t('Compartir paleta')}{' '}
              <span aria-hidden='true'>{emojiEnlace}</span>
              <span className='sr-only' role='status' aria-live='polite'>
                {t(mensajeEnlace)}
              </span>
            </button>
            <button type='button' onClick={() => descargarCss(codigo)}>
              {t('Descargar .css')} <span aria-hidden='true'>⤓</span>
            </button>
            <button
              type='button'
              aria-label={t('Copiar CSS')}
              onClick={() => copia.copiar(codigo)}
            >
              {t('Copiar CSS')} <span aria-hidden='true'>{emoji}</span>
              <span className='sr-only' role='status' aria-live='polite'>
                {t(mensaje)}
              </span>
            </button>
          </div>
        </header>

        <CodigoResaltado lineas={lineas} />
      </article>
    </section>
  )
}
