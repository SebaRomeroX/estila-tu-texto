import { useContext } from 'react'
import { IdiomaContext } from '../context/idiomaContext'
import { PaletasContext } from '../context/paletasContext'
import { coloresDePaleta } from '../lib/coloresPaleta'
import {
  MINIMO_AA,
  matrizContraste,
  paresBajos,
} from '../lib/contrastePaleta'
import { NOMBRES_ARMONIA } from '../lib/paletasGuardadas'

/**
 * Chequeo WCAG de la paleta activa: matriz de cada color como texto sobre
 * cada color como fondo y aviso de los pares que no alcanzan AA. La diagonal
 * (un color sobre sí mismo) se muestra pero no se marca como problema.
 */
export const ContrastePaleta = () => {
  const { paletaActual } = useContext(PaletasContext)
  const { t } = useContext(IdiomaContext)
  const colores = coloresDePaleta(paletaActual)
  const matriz = matrizContraste(colores)
  const bajos = paresBajos(colores)
  const nombreArmonia = t(NOMBRES_ARMONIA[paletaActual.armonia])
  const generados = colores.length - 1
  const etiquetas = [
    t('Base'),
    ...colores.slice(1).map((_, indice) =>
      generados > 1
        ? `${nombreArmonia} ${indice + 1}`
        : nombreArmonia,
    ),
  ]
  const resumen =
    bajos.length === 0
      ? t('Todos los pares alcanzan AA (4.5:1).')
      : bajos.length === 1
        ? t('1 par no alcanza AA (4.5:1).')
        : t('{cantidad} pares no alcanzan AA (4.5:1).', {
            cantidad: bajos.length,
          })

  return (
    <section className='contraste-paleta'>
      <h3>{t('Contraste de la paleta')}</h3>
      <p className='contraste-paleta-ayuda'>
        {t('Ratio entre cada color como texto y como fondo. AA exige 4.5:1.')}
      </p>
      <div className='contraste-paleta-scroll'>
        <table className='contraste-matriz'>
          <caption className='sr-only'>
            {t('Matriz de contraste de la paleta')}
          </caption>
          <thead>
            <tr>
              <th scope='col'>{t('Texto / fondo')}</th>
              {colores.map((color, indice) => (
                <th scope='col' key={`${color}-${indice}`}>
                  <span
                    className='contraste-muestra'
                    aria-hidden='true'
                    style={{ backgroundColor: color }}
                  />
                  {etiquetas[indice]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {colores.map((color, fila) => (
              <tr key={`${color}-fila-${fila}`}>
                <th scope='row'>
                  <span
                    className='contraste-muestra'
                    aria-hidden='true'
                    style={{ backgroundColor: color }}
                  />
                  {etiquetas[fila]}
                </th>
                {colores.map((_, columna) => {
                  const resultado = matriz[fila][columna]
                  const bajo =
                    fila !== columna &&
                    resultado !== null &&
                    resultado.ratio < MINIMO_AA

                  return (
                    <td
                      // fila/columna identifican la celda aunque haya colores
                      // repetidos en la paleta
                      key={`${fila}-${columna}`}
                      className={bajo ? 'contraste-celda-baja' : undefined}
                      aria-label={
                        resultado
                          ? t(
                              '{texto} sobre {fondo}: {ratio}:1, {nivel}',
                              {
                                texto: etiquetas[fila],
                                fondo: etiquetas[columna],
                                ratio: resultado.ratio.toFixed(2),
                                nivel: t(resultado.nivel),
                              },
                            )
                          : undefined
                      }
                    >
                      {resultado ? `${resultado.ratio.toFixed(2)}:1` : '—'}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p
        className={
          bajos.length > 0
            ? 'contraste-paleta-aviso'
            : 'contraste-paleta-aviso contraste-paleta-aviso-ok'
        }
        role='status'
      >
        {resumen}
      </p>
      {bajos.length > 0 && (
        <ul className='contraste-paleta-pares'>
          {bajos.map(({ texto, fondo, resultado }, indice) => (
            <li key={`${texto}-${fondo}-${indice}`}>
              {texto.toUpperCase()} / {fondo.toUpperCase()} ·{' '}
              {resultado.ratio.toFixed(2)}:1
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
