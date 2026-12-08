import { useContext, useState } from 'react'
import { IdiomaContext } from '../context/idiomaContext'
import { coloresArmonia } from '../lib/color'
import { RuedaColor } from './RuedaColor'
import type { Armonia } from '../types'

const COLOR_INICIAL = '#ff0000'

const NOMBRES: Readonly<Record<Armonia, string>> = {
  complementario: 'Complementario',
  triadico: 'Triádico',
  analogico: 'Analógico',
}

const ARMONIAS: ReadonlyArray<Armonia> = [
  'complementario',
  'triadico',
  'analogico',
]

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
 * con el disco y genera los colores de la armonía elegida; la paleta completa
 * se construye sobre este estado.
 */
export const ConstructorPaletas = () => {
  const { t } = useContext(IdiomaContext)
  const [color, setColor] = useState(COLOR_INICIAL)
  const [armonia, setArmonia] = useState<Armonia>('complementario')

  const generados = coloresArmonia(color, armonia)
  const nombre = t(NOMBRES[armonia])

  return (
    <section className='seccion'>
      <h2>{t('Constructor de paletas')}</h2>
      <p className='pantalla-pendiente'>
        {t('Elegí un color base para empezar tu paleta.')}
      </p>
      <div className='constructor-paletas'>
        <RuedaColor color={color} onCambiarColor={setColor} />
        <div className='colores-paleta'>
          <label className='armonia-selector'>
            <span>{t('Armonía')}</span>
            <select
              value={armonia}
              onChange={(e) => setArmonia(e.target.value as Armonia)}
            >
              {ARMONIAS.map((opcion) => (
                <option key={opcion} value={opcion}>
                  {t(NOMBRES[opcion])}
                </option>
              ))}
            </select>
          </label>
          <Muestra etiqueta={t('Seleccionado')} color={color} />
          {generados.map((generado, indice) => (
            <Muestra
              key={`${generado}-${indice}`}
              etiqueta={
                generados.length > 1 ? `${nombre} ${indice + 1}` : nombre
              }
              color={generado}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
