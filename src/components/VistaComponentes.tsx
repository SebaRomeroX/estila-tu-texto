import { useContext } from 'react'
import { IdiomaContext } from '../context/idiomaContext'
import { PaletasContext } from '../context/paletasContext'
import { ComponentesMuestra } from './ComponentesMuestra'
import { SeccionPlegable } from './SeccionPlegable'

/**
 * Vista previa de la paleta activa sobre componentes de muestra: botón,
 * tarjeta, alerta y bloque de código.
 */
export const VistaComponentes = () => {
  const { paletaActual } = useContext(PaletasContext)
  const { t } = useContext(IdiomaContext)

  return (
    <SeccionPlegable
      id='vista-componentes'
      nivel={2}
      titulo={t('Componentes de muestra')}
      className='seccion vista-componentes-seccion'
    >
      <p className='vista-componentes-ayuda'>
        {t(
          'La paleta aplicada a un botón, una tarjeta, una alerta y un bloque de código.',
        )}
      </p>
      <ComponentesMuestra paleta={paletaActual} />
    </SeccionPlegable>
  )
}
