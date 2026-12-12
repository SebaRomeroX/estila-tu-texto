import { useContext } from 'react'
import { IdiomaContext } from '../../context/idiomaContext'
import { PaletasContext } from '../../context/paletasContext'

interface Props {
  /** nombre visible del campo, para que el botón diga dónde se aplica */
  etiqueta: string
  colorActual: string
  alElegir: (color: string) => void
}

/**
 * Fila con los colores de la paleta seleccionada para aplicarlos a un campo
 * del editor de texto. El color libre se elige con el input del propio campo.
 */
export const ColoresPropios = ({ etiqueta, colorActual, alElegir }: Props) => {
  const { t } = useContext(IdiomaContext)
  const { coloresDisponibles } = useContext(PaletasContext)

  return (
    <div
      className='colores-propios'
      role='group'
      aria-label={t('Colores de la paleta seleccionada')}
    >
      {coloresDisponibles.map((color) => (
        <button
          key={color}
          type='button'
          className='color-propio-boton'
          style={{ backgroundColor: color }}
          aria-pressed={color.toLowerCase() === colorActual.toLowerCase()}
          aria-label={t('Usar {color} en {campo}', {
            color: color.toUpperCase(),
            campo: etiqueta,
          })}
          title={color.toUpperCase()}
          onClick={() => alElegir(color)}
        />
      ))}
    </div>
  )
}
