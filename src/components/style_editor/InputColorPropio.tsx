import { useContext } from 'react'
import { EstilosContext } from '../../context/estilosContext'
import { IdiomaContext } from '../../context/idiomaContext'
import { ColoresPropios } from './ColoresPropios'
import type { CampoEstilo } from '../../types'

interface ParametrosInputColorPropio {
  etiqueta: string
  campo: CampoEstilo
  etiquetaPropio: string
}

/**
 * Color propio de un bloque (título o subtítulo). El estado vacío significa
 * heredar: el input de color muestra el color del cuerpo, así al activarlo no
 * hay salto de contraste ni queda guardado un color viejo si el cuerpo cambia.
 */
export const InputColorPropio = ({
  etiqueta,
  campo,
  etiquetaPropio,
}: ParametrosInputColorPropio) => {
  const { estilos, actualizarEstilos } = useContext(EstilosContext)
  const { t } = useContext(IdiomaContext)
  const valor = estilos[campo]
  const propio = valor !== ''
  const id = `color-${campo}`

  return (
    <div className='campo-color campo-color-con-propio'>
      <div className='campo-color-fila'>
        <label htmlFor={id}>{t(etiqueta)}</label>
        {/* valor visible: el estado no depende solo del color (WCAG 1.4.1) */}
        <span className='valor-color' aria-hidden='true'>
          {propio ? valor : t('heredado')}
        </span>
      </div>
      <div className='campo-color-controles'>
        <input
          id={id}
          type='color'
          value={propio ? valor : estilos.color}
          onChange={(e) => actualizarEstilos(campo, e.target.value)}
        />
        <label className='campo-color-heredar'>
          <input
            type='checkbox'
            checked={propio}
            onChange={(e) =>
              actualizarEstilos(campo, e.target.checked ? estilos.color : '')
            }
          />
          <span>{t(etiquetaPropio)}</span>
        </label>
      </div>
      <ColoresPropios
        etiqueta={t(etiqueta)}
        colorActual={propio ? valor : estilos.color}
        alElegir={(color) => actualizarEstilos(campo, color)}
      />
    </div>
  )
}
