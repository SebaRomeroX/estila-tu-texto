import { useContext, useState } from 'react'
import { IdiomaContext } from '../context/idiomaContext'
import { colorComplementario } from '../lib/color'
import { RuedaColor } from './RuedaColor'

const COLOR_INICIAL = '#ff0000'

interface MuestraProps {
  etiqueta: string
  color: string
}

const Muestra = ({ etiqueta, color }: MuestraProps) => (
  <div className='color-tarjeta'>
    <span
      className='color-tarjeta-muestra'
      aria-hidden='true'
      style={{ backgroundColor: color }}
    />
    <span className='color-tarjeta-datos'>
      <span className='color-tarjeta-etiqueta'>{etiqueta}</span>
      <code>{color.toUpperCase()}</code>
    </span>
  </div>
)

/**
 * Pantalla del constructor de paletas. Por ahora permite elegir el color base
 * con el disco y muestra su complementario; la paleta completa se construye
 * sobre este estado.
 */
export const ConstructorPaletas = () => {
  const { t } = useContext(IdiomaContext)
  const [color, setColor] = useState(COLOR_INICIAL)

  return (
    <section className='seccion'>
      <h2>{t('Constructor de paletas')}</h2>
      <p className='pantalla-pendiente'>
        {t('Elegí un color base para empezar tu paleta.')}
      </p>
      <div className='constructor-paletas'>
        <RuedaColor color={color} onCambiarColor={setColor} />
        <div className='colores-paleta'>
          <Muestra etiqueta={t('Seleccionado')} color={color} />
          <Muestra
            etiqueta={t('Complementario')}
            color={colorComplementario(color)}
          />
        </div>
      </div>
    </section>
  )
}
