import { useContext, useState } from 'react'
import { IdiomaContext } from '../context/idiomaContext'
import { PaletasContext } from '../context/paletasContext'
import { CONTRASTES_MINIMOS } from '../lib/paletasAleatorias'
import { ARMONIAS, NOMBRES_ARMONIA } from '../lib/paletasGuardadas'
import { SeccionPlegable } from './SeccionPlegable'
import type { FiltroArmonia } from '../types'

/**
 * Controles para generar una paleta aleatoria: filtro de armonía y contraste
 * mínimo con el base. Los colores fijados en las tarjetas se conservan.
 */
export const PaletaAleatoria = () => {
  const { regenerar } = useContext(PaletasContext)
  const { t } = useContext(IdiomaContext)
  const [filtro, setFiltro] = useState<FiltroArmonia>('todas')
  const [contraste, setContraste] = useState(1)

  return (
    <SeccionPlegable
      id='paleta-aleatoria'
      titulo={t('Paleta aleatoria')}
      className='paleta-aleatoria'
    >
      <p className='paleta-aleatoria-ayuda'>
        {t(
          'Generá colores nuevos con filtros; los colores fijados se conservan.',
        )}
      </p>
      <div className='paleta-aleatoria-controles'>
        <label>
          <span>{t('Filtro de paleta')}</span>
          <select
            value={filtro}
            onChange={(e) => setFiltro(e.target.value as FiltroArmonia)}
          >
            <option value='todas'>{t('Todas')}</option>
            {ARMONIAS.map((opcion) => (
              <option key={opcion} value={opcion}>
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
            regenerar({ armonia: filtro, contrasteMinimo: contraste })
          }
        >
          {t('Generar paleta aleatoria')} <span aria-hidden='true'>🎲</span>
        </button>
      </div>
    </SeccionPlegable>
  )
}
