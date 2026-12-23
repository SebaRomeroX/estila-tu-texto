import { beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { ContrastePaleta } from './ContrastePaleta'
import { IdiomaProvider } from '../context/IdiomaProvider'
import { PaletasProvider } from '../context/PaletasProvider'
import { CLAVE_PALETA_ACTUAL } from '../lib/persistencia'

function renderContraste() {
  const resultado = render(
    <IdiomaProvider>
      <PaletasProvider>
        <ContrastePaleta />
      </PaletasProvider>
    </IdiomaProvider>,
  )
  fireEvent.click(
    screen.getByRole('button', { name: 'Contraste de la paleta' }),
  )
  return resultado
}

beforeEach(() => {
  localStorage.clear()
})

describe('ContrastePaleta', () => {
  it('muestra la matriz de cada color sobre cada fondo', () => {
    renderContraste()

    expect(
      screen.getByRole('heading', { name: 'Contraste de la paleta' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('table', {
        name: 'Matriz de contraste de la paleta',
      }),
    ).toBeInTheDocument()
    // base roja y complementario cian: 2 encabezados de fila y 2 de columna
    expect(screen.getAllByRole('rowheader', { name: /Base/ })).toHaveLength(1)
    expect(
      screen.getAllByRole('columnheader', { name: /Complementario/ }),
    ).toHaveLength(1)
    // la celda de un color sobre sí mismo siempre da 1:1
    expect(screen.getByLabelText(/Base sobre Base: 1.00:1/)).toHaveTextContent(
      '1.00:1',
    )
  })

  it('avisa los pares que no alcanzan AA y los lista', () => {
    renderContraste()

    expect(screen.getByText('1 par no alcanza AA (4.5:1).')).toBeInTheDocument()
    expect(screen.getByText('#FF0000 / #00FFFF · 3.19:1')).toBeInTheDocument()
    expect(screen.getByLabelText(/Base sobre Complementario/)).toHaveClass(
      'contraste-celda-baja',
    )
  })

  it('celebra cuando todos los pares alcanzan AA', () => {
    localStorage.setItem(
      CLAVE_PALETA_ACTUAL,
      JSON.stringify({ color: '#0000ff', armonia: 'complementario' }),
    )
    renderContraste()

    expect(
      screen.getByText('Todos los pares alcanzan AA (4.5:1).'),
    ).toBeInTheDocument()
    expect(screen.queryByText(/no alcanza|no alcanzan/)).not.toBeInTheDocument()
  })

  it('etiqueta cada color generado cuando la armonía tiene varios', () => {
    localStorage.setItem(
      CLAVE_PALETA_ACTUAL,
      JSON.stringify({ color: '#000000', armonia: 'triadico' }),
    )
    renderContraste()

    expect(
      screen.getByRole('rowheader', { name: /Triádico 1/ }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('rowheader', { name: /Triádico 2/ }),
    ).toBeInTheDocument()
  })

  it('incluye en la matriz los colores fijados extra', () => {
    localStorage.setItem(
      CLAVE_PALETA_ACTUAL,
      JSON.stringify({
        color: '#ff0000',
        armonia: 'complementario',
        fijados: ['#ff0000', null, '#00ff00'],
      }),
    )
    renderContraste()

    expect(
      screen.getByRole('rowheader', { name: /Color fijado 1/ }),
    ).toBeInTheDocument()
  })
})
