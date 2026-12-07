import { useContext, useState } from 'react'
import { IdiomaContext } from '../context/idiomaContext'
import { RuedaColor } from './RuedaColor'

const COLOR_INICIAL = '#ff0000'

/**
 * Pantalla del constructor de paletas. Por ahora permite elegir el color base
 * con el disco; la paleta completa se construye sobre este estado.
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
        <p className='color-elegido'>
          <span
            className='color-elegido-muestra'
            aria-hidden='true'
            style={{ backgroundColor: color }}
          />
          <code>{color.toUpperCase()}</code>
        </p>
      </div>
    </section>
  )
}
