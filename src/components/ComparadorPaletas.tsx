import { useContext, useState } from 'react'
import { IdiomaContext } from '../context/idiomaContext'
import { PaletasContext } from '../context/paletasContext'
import { PRESETS_PALETA } from '../lib/presetsPaleta'
import { ComponentesMuestra } from './ComponentesMuestra'
import { SeccionPlegable } from './SeccionPlegable'
import type { PaletaActual } from '../types'

interface OpcionPaleta {
  id: string
  nombre: string
  paleta: PaletaActual
}

/**
 * Comparador A/B de paletas: dos selectores (paleta actual, presets o
 * guardadas) y las mismas piezas de muestra lado a lado para comparar.
 */
export const ComparadorPaletas = () => {
  const { paletaActual, paletas } = useContext(PaletasContext)
  const { t } = useContext(IdiomaContext)
  const [idA, setIdA] = useState('actual')
  const [idB, setIdB] = useState(`preset:${PRESETS_PALETA[1].id}`)

  const opciones: OpcionPaleta[] = [
    { id: 'actual', nombre: t('Paleta actual'), paleta: paletaActual },
    ...PRESETS_PALETA.map(({ id, nombre, paleta }) => ({
      id: `preset:${id}`,
      nombre: t(nombre),
      paleta,
    })),
    ...paletas.map((guardada) => ({
      id: `guardada:${guardada.nombre}`,
      nombre: t('Guardada: {nombre}', { nombre: guardada.nombre }),
      paleta: guardada,
    })),
  ]

  const opcionA = opciones.find(({ id }) => id === idA) ?? opciones[0]
  const opcionB = opciones.find(({ id }) => id === idB) ?? opciones[0]

  return (
    <SeccionPlegable
      id='comparador-paletas'
      titulo={t('Comparador A/B de paletas')}
      className='seccion comparador-paletas'
    >
      <p className='comparador-paletas-ayuda'>
        {t(
          'Elegí dos paletas y compará botón, tarjeta, alerta y código lado a lado.',
        )}
      </p>
      <div className='comparador-paletas-controles'>
        <label>
          <span>{t('Paleta A')}</span>
          <select value={opcionA.id} onChange={(e) => setIdA(e.target.value)}>
            {opciones.map(({ id, nombre }) => (
              <option key={id} value={id}>
                {nombre}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>{t('Paleta B')}</span>
          <select value={opcionB.id} onChange={(e) => setIdB(e.target.value)}>
            {opciones.map(({ id, nombre }) => (
              <option key={id} value={id}>
                {nombre}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className='comparador-paletas-muestras'>
        <div className='comparador-paleta-muestra'>
          <h4>
            <span className='comparador-badge' aria-hidden='true'>
              A
            </span>{' '}
            {opcionA.nombre}
          </h4>
          <ComponentesMuestra paleta={opcionA.paleta} />
        </div>
        <div className='comparador-paleta-muestra'>
          <h4>
            <span className='comparador-badge' aria-hidden='true'>
              B
            </span>{' '}
            {opcionB.nombre}
          </h4>
          <ComponentesMuestra paleta={opcionB.paleta} />
        </div>
      </div>
    </SeccionPlegable>
  )
}
