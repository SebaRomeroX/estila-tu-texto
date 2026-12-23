import { beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { ComparadorPaletas } from './ComparadorPaletas'
import { IdiomaProvider } from '../context/IdiomaProvider'
import { PaletasProvider } from '../context/PaletasProvider'
import { guardarPaletas } from '../lib/paletasGuardadas'

beforeEach(() => {
  localStorage.clear()
})

function renderComparador() {
  const resultado = render(
    <IdiomaProvider>
      <PaletasProvider>
        <ComparadorPaletas />
      </PaletasProvider>
    </IdiomaProvider>,
  )
  fireEvent.click(
    screen.getByRole('button', { name: 'Comparador A/B de paletas' }),
  )
  return resultado
}

describe('ComparadorPaletas', () => {
  it('muestra dos muestras lado a lado con la actual y un preset', () => {
    renderComparador()

    expect(
      screen.getByRole('heading', { name: 'Comparador A/B de paletas' }),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Paleta A')).toHaveValue('actual')
    expect(screen.getByLabelText('Paleta B')).toHaveValue('preset:cobalto')
    expect(
      screen.getAllByRole('button', { name: 'Botón primario' }),
    ).toHaveLength(2)
    expect(screen.getAllByText('Tarjeta de ejemplo')).toHaveLength(2)
  })

  it('permite elegir otra paleta, inclusive una guardada', () => {
    guardarPaletas([{ nombre: 'Mía', color: '#123456', armonia: 'analogico' }])
    renderComparador()

    fireEvent.change(screen.getByLabelText('Paleta A'), {
      target: { value: 'preset:esmeralda' },
    })
    fireEvent.change(screen.getByLabelText('Paleta B'), {
      target: { value: 'guardada:Mía' },
    })

    expect(screen.getByLabelText('Paleta A')).toHaveValue('preset:esmeralda')
    expect(screen.getByLabelText('Paleta B')).toHaveValue('guardada:Mía')
    expect(screen.getAllByText('Guardada: Mía').length).toBeGreaterThan(0)
  })
})
