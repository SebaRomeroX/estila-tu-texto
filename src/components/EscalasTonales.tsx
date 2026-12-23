import { useContext } from 'react'
import { IdiomaContext } from '../context/idiomaContext'
import { PaletasContext } from '../context/paletasContext'
import { coloresDePaleta, totalColoresArmonia } from '../lib/coloresPaleta'
import { escalaTonal } from '../lib/escalasTonales'
import { NOMBRES_ARMONIA } from '../lib/paletasGuardadas'
import { SeccionPlegable } from './SeccionPlegable'

/**
 * Escalas tonales 50–900 de cada color de la paleta activa. Cada tono se
 * dibuja con el color de texto que mejor contrasta y expone el hex y el
 * ratio en su etiqueta accesible.
 */
export const EscalasTonales = () => {
  const { paletaActual } = useContext(PaletasContext)
  const { t } = useContext(IdiomaContext)
  const colores = coloresDePaleta(paletaActual)
  const nombreArmonia = t(NOMBRES_ARMONIA[paletaActual.armonia])
  const totalArmonia = totalColoresArmonia(paletaActual)
  const generadosArmonia = totalArmonia - 1
  const etiquetas = colores.map((_, indice) => {
    if (indice === 0) return t('Base')
    if (indice >= totalArmonia) {
      return t('Color fijado {numero}', {
        numero: indice - totalArmonia + 1,
      })
    }
    return generadosArmonia > 1 ? `${nombreArmonia} ${indice}` : nombreArmonia
  })

  return (
    <SeccionPlegable
      id='escalas-tonales'
      titulo={t('Escalas tonales')}
      className='escalas-tonales'
    >
      <p className='escalas-tonales-ayuda'>
        {t(
          'Pasos 50–900 derivados del mismo matiz. Cada tono usa el color de texto con mejor contraste.',
        )}
      </p>
      <div className='escalas-tonales-grupos'>
        {colores.map((color, indice) => (
          <div className='escala-tonal-grupo' key={`${color}-${indice}`}>
            <h4>{etiquetas[indice]}</h4>
            <ol className='escala-tonal-lista'>
              {escalaTonal(color).map(
                ({ paso, color: tono, texto, contraste }) => (
                  <li
                    key={paso}
                    className='escala-tonal-tono'
                    style={{ backgroundColor: tono, color: texto }}
                    title={`${tono.toUpperCase()} · ${contraste.toFixed(2)}:1`}
                    aria-label={t(
                      'Tono {paso}: {color}, texto {texto}, contraste {ratio}:1',
                      {
                        paso,
                        color: tono.toUpperCase(),
                        texto: texto.toUpperCase(),
                        ratio: contraste.toFixed(2),
                      },
                    )}
                  >
                    <span className='escala-tonal-paso'>{paso}</span>
                    <span className='escala-tonal-muestra' aria-hidden='true'>
                      Aa
                    </span>
                  </li>
                ),
              )}
            </ol>
          </div>
        ))}
      </div>
    </SeccionPlegable>
  )
}
