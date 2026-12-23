import { useContext, useState } from 'react'
import { IdiomaContext } from '../context/idiomaContext'
import { PaletasContext } from '../context/paletasContext'
import {
  CONTRASTES_MINIMOS,
  armoniasCompatibles,
} from '../lib/paletasAleatorias'
import { ARMONIAS, NOMBRES_ARMONIA } from '../lib/paletasGuardadas'
import { SeccionPlegable } from './SeccionPlegable'
import type { FiltroArmonia } from '../types'

/**
 * Controles para generar una paleta aleatoria: filtro de armonía y contraste
 * mínimo con el base. Los colores fijados en las tarjetas se conservan.
 */
export const PaletaAleatoria = () => {
  const { paletaActual, regenerar } = useContext(PaletasContext)
  const { t } = useContext(IdiomaContext)
  const [filtro, setFiltro] = useState<FiltroArmonia>('todas')
  const [contraste, setContraste] = useState(1)
  const compatibles = armoniasCompatibles(paletaActual.fijados)
  // si los fijados actuales ya no dejan lugar al filtro elegido, vuelve a todas
  const filtroEfectivo =
    filtro !== 'todas' && !compatibles.includes(filtro) ? 'todas' : filtro

  return (
    <SeccionPlegable
      id='paleta-aleatoria'
      titulo={t('Paleta aleatoria')}
      className='paleta-aleatoria'
    >
      <p className='paleta-aleatoria-ayuda'>
        {t(
          'Generá colores nuevos con filtros; los colores fijados se conservan y solo se habilitan las armonías que les dan lugar.',
        )}
      </p>
      <div className='paleta-aleatoria-controles'>
        <label>
          <span>{t('Filtro de paleta')}</span>
          <select
            value={filtroEfectivo}
            onChange={(e) => setFiltro(e.target.value as FiltroArmonia)}
          >
            <option value='todas'>{t('Todas')}</option>
            {ARMONIAS.map((opcion) => (
              <option
                key={opcion}
                value={opcion}
                disabled={!compatibles.includes(opcion)}
              >
                {t(NOMBRES_ARMONIA[opcion])}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>{t('Contraste mínimo')}</span>
          <select
            value={contraste}
            onChange={(e) => setContraste(Number(e.target.value))}
          >
            {CONTRASTES_MINIMOS.map((valor) => (
              <option key={valor} value={valor}>
                {valor}:1
              </option>
            ))}
          </select>
        </label>
        <button
          type='button'
          onClick={() =>
            regenerar({ armonia: filtroEfectivo, contrasteMinimo: contraste })
          }
        >
          {t('Generar paleta aleatoria')} <span aria-hidden='true'>🎲</span>
        </button>
      </div>
    </SeccionPlegable>
  )
}
