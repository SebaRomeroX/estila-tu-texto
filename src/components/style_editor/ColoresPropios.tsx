import { useContext, useState } from 'react'
import { IdiomaContext } from '../../context/idiomaContext'
import { PaletasContext } from '../../context/paletasContext'

interface Props {
  /** nombre visible del campo, para que el botón diga dónde se aplica */
  etiqueta: string
  colorActual: string
  alElegir: (color: string) => void
}

/**
 * Fila de colores propios (paleta activa + paletas guardadas) para aplicar a
 * un campo del editor de texto, más un botón para crear una paleta nueva a
 * partir del color actual del campo.
 */
export const ColoresPropios = ({ etiqueta, colorActual, alElegir }: Props) => {
  const { t } = useContext(IdiomaContext)
  const { coloresDisponibles, crearDesdeColor } = useContext(PaletasContext)
  const [mensaje, setMensaje] = useState('')

  function crearPaleta() {
    const nombre = crearDesdeColor(colorActual)
    setMensaje(
      nombre
        ? t('Paleta «{nombre}» creada', { nombre })
        : t('Esa paleta ya está guardada'),
    )
  }

  return (
    <div
      className='colores-propios'
      role='group'
      aria-label={t('Colores de tus paletas')}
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
      <button
        type='button'
        className='color-propio-boton color-propio-crear'
        aria-label={t('Crear paleta nueva con {color}', {
          color: colorActual.toUpperCase(),
        })}
        title={t('Crear paleta nueva')}
        onClick={crearPaleta}
      >
        +
      </button>
      <span className='sr-only' role='status' aria-live='polite'>
        {mensaje}
      </span>
    </div>
  )
}
