import { useContext } from 'react'
import { EstilosContext } from '../../context/estilosContext'
import { IdiomaContext } from '../../context/idiomaContext'
import { ColoresPropios } from './ColoresPropios'
import type { ParametrosInput } from '../../types'

export const InputColor = ({ elemento }: ParametrosInput) => {
  const { label, campo } = elemento
  const { estilos, actualizarEstilos } = useContext(EstilosContext)
  const { t } = useContext(IdiomaContext)

  const valorObtenido = estilos[campo]
  const id = `color-${campo}`

  return (
    <div className='campo-color'>
      <div className='campo-color-fila'>
        <label htmlFor={id}>{t(label)}</label>
        {/* valor visible: el estado no depende solo del color (WCAG 1.4.1) */}
        <span className='valor-color' aria-hidden='true'>
          {valorObtenido}
        </span>
      </div>
      <input
        id={id}
        type='color'
        onChange={(e) => actualizarEstilos(campo, e.target.value)}
        value={valorObtenido}
      />
      <ColoresPropios
        etiqueta={t(label)}
        colorActual={valorObtenido}
        alElegir={(color) => actualizarEstilos(campo, color)}
      />
    </div>
  )
}
