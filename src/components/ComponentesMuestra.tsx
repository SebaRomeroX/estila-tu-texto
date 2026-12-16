import { useContext } from 'react'
import { IdiomaContext } from '../context/idiomaContext'
import { rolesMuestra } from '../lib/componentesMuestra'
import type { PaletaActual } from '../types'

interface Props {
  paleta: PaletaActual
}

/**
 * Componentes de muestra pintados con los roles de una paleta: botón, botón
 * secundario, tarjeta, alerta y bloque de código. Se reutiliza en la vista
 * previa y en cada lado del comparador A/B.
 */
export const ComponentesMuestra = ({ paleta }: Props) => {
  const { t } = useContext(IdiomaContext)
  const roles = rolesMuestra(paleta)

  return (
    <div
      className='componentes-muestra'
      style={{ backgroundColor: roles.fondo, color: roles.texto }}
    >
      <div className='componentes-muestra-fila'>
        <button
          type='button'
          className='muestra-boton'
          style={{ backgroundColor: roles.acento, color: roles.textoAcento }}
        >
          {t('Botón primario')}
        </button>
        <button
          type='button'
          className='muestra-boton-secundario'
          style={{
            borderColor: roles.borde,
            color: roles.texto,
          }}
        >
          {t('Botón secundario')}
        </button>
      </div>

      <article
        className='muestra-tarjeta'
        style={{
          backgroundColor: roles.superficie,
          color: roles.textoSuperficie,
          borderColor: roles.borde,
        }}
      >
        <h4>{t('Tarjeta de ejemplo')}</h4>
        <p>{t('Superficie con borde y texto legibles.')}</p>
      </article>

      <p
        className='muestra-alerta'
        role='note'
        style={{
          backgroundColor: roles.alerta,
          color: roles.textoAlerta,
          borderLeftColor: roles.bordeAlerta,
        }}
      >
        <strong>{t('Aviso')}</strong>{' '}
        {t('Alerta de ejemplo con el color de acento.')}
      </p>

      <pre
        className='muestra-codigo'
        style={{
          backgroundColor: roles.codigo,
          color: roles.textoCodigo,
          borderColor: roles.borde,
        }}
      >
        <code>{`--color-base: ${paleta.color.toUpperCase()};`}</code>
      </pre>
    </div>
  )
}
