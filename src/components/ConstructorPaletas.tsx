import { useContext } from 'react'
import { IdiomaContext } from '../context/idiomaContext'

/**
 * Pantalla del constructor de paletas. Por ahora es el punto de entrada: el
 * editor de paletas se construye en el próximo paso del roadmap.
 */
export const ConstructorPaletas = () => {
  const { t } = useContext(IdiomaContext)

  return (
    <section className='seccion'>
      <h2>{t('Constructor de paletas')}</h2>
      <p className='pantalla-pendiente'>
        {t(
          'Todavía no hay un editor de paletas acá. En el próximo paso vas a poder crear, previsualizar y exportar paletas de color para tus componentes.',
        )}
      </p>
    </section>
  )
}
