import { useContext } from 'react'
import { IdiomaContext } from '../context/idiomaContext'
import type { Pantalla } from '../types'

interface PantallaDisponible {
  id: Pantalla
  texto: string
}

const PANTALLAS: ReadonlyArray<PantallaDisponible> = [
  { id: 'texto', texto: 'Estilar texto' },
  { id: 'paleta', texto: 'Constructor de paletas' },
]

interface Props {
  pantalla: Pantalla
  cambiarPantalla: (pantalla: Pantalla) => void
}

/**
 * Navegación principal. Es un `nav` con botones (no enlaces): las pantallas se
 * montan en la misma página, sin router ni recargas.
 */
export const BarraLateral = ({ pantalla, cambiarPantalla }: Props) => {
  const { t } = useContext(IdiomaContext)

  return (
    <nav className='barra-lateral' aria-label={t('Pantallas')}>
      <p className='barra-lateral-etiqueta'>{t('Pantallas')}</p>
      <ul className='barra-lateral-lista'>
        {PANTALLAS.map(({ id, texto }) => (
          <li key={id}>
            <button
              type='button'
              className='barra-lateral-boton'
              aria-current={pantalla === id ? 'page' : undefined}
              onClick={() => cambiarPantalla(id)}
            >
              {t(texto)}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
