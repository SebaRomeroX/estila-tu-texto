import { useContext } from 'react'
import { IdiomaContext } from '../context/idiomaContext'
import { IDIOMAS } from '../lib/i18n'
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
 * Barra de navegación principal: marca, pantallas y selector de idioma. Es un
 * shell fijo, así que el título de la app no se repite en cada pantalla.
 */
export const BarraLateral = ({ pantalla, cambiarPantalla }: Props) => {
  const { idioma, cambiarIdioma, t } = useContext(IdiomaContext)

  return (
    <aside className='barra-lateral'>
      <h1 className='barra-lateral-marca'>Estila tu Texto</h1>
      <nav aria-label={t('Pantallas')}>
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
      <label className='barra-lateral-idioma idioma-selector'>
        <span className='sr-only'>{t('Idioma')}</span>
        <select
          aria-label={t('Idioma')}
          value={idioma}
          onChange={(e) => cambiarIdioma(e.target.value)}
        >
          {IDIOMAS.map((opcion) => (
            <option key={opcion.id} value={opcion.id}>
              {opcion.nombre}
            </option>
          ))}
        </select>
      </label>
    </aside>
  )
}
