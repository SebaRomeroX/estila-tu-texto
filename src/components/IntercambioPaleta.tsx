import { useContext, useState } from 'react'
import type { FormEvent } from 'react'
import { IdiomaContext } from '../context/idiomaContext'
import { PaletasContext } from '../context/paletasContext'
import { descargarCss, descargarJson, descargarScss } from '../lib/descargar'
import {
  generarCssOscuro,
  generarScss,
  generarTokensJson,
  importarPaleta,
} from '../lib/intercambio'
import { SeccionPlegable } from './SeccionPlegable'

/**
 * Importación y exportación de la paleta activa: pegar una lista de hex o
 * variables CSS para aplicarla, y descargar JSON de tokens, SCSS o la
 * variante oscura de roles.
 */
export const IntercambioPaleta = () => {
  const { paletaActual, aplicar } = useContext(PaletasContext)
  const { idioma, t } = useContext(IdiomaContext)
  const [texto, setTexto] = useState('')
  const [mensaje, setMensaje] = useState('')

  function importar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const paleta = importarPaleta(texto)
    if (!paleta) {
      setMensaje(t('No se encontraron colores hex en el texto'))
      return
    }

    aplicar(paleta)
    setTexto('')
    setMensaje(
      t('Paleta importada con {cantidad} colores', {
        cantidad: 1 + (paleta.fijados?.filter(Boolean).length ?? 0),
      }),
    )
  }

  return (
    <SeccionPlegable
      id='intercambio-paleta'
      titulo={t('Importar y exportar')}
      className='intercambio-paleta'
    >
      <p className='intercambio-paleta-ayuda'>
        {t(
          'Pegá una lista de colores hex o variables CSS para aplicar una paleta, o descargala en otros formatos.',
        )}
      </p>
      <form className='intercambio-importar' onSubmit={importar}>
        <label>
          <span>{t('Colores o variables CSS')}</span>
          <textarea
            value={texto}
            rows={3}
            placeholder={t('#FF0000, #00FF00, #0000FF')}
            onChange={(e) => setTexto(e.target.value)}
          />
        </label>
        <button type='submit'>{t('Importar paleta')}</button>
        <span className='sr-only' role='status' aria-live='polite'>
          {mensaje}
        </span>
      </form>
      <div className='intercambio-exportar'>
        <button
          type='button'
          onClick={() => descargarJson(generarTokensJson(paletaActual, idioma))}
        >
          {t('Descargar JSON')} <span aria-hidden='true'>⤓</span>
        </button>
        <button
          type='button'
          onClick={() => descargarScss(generarScss(paletaActual, idioma))}
        >
          {t('Descargar SCSS')} <span aria-hidden='true'>⤓</span>
        </button>
        <button
          type='button'
          onClick={() =>
            descargarCss(
              generarCssOscuro(paletaActual),
              'estila-tu-texto-oscuro.css',
            )
          }
        >
          {t('Descargar CSS oscuro')} <span aria-hidden='true'>⤓</span>
        </button>
      </div>
    </SeccionPlegable>
  )
}
