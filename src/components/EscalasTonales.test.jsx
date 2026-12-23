import { beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { EscalasTonales } from './EscalasTonales'
import { IdiomaProvider } from '../context/IdiomaProvider'
import { PaletasProvider } from '../context/PaletasProvider'
import { CLAVE_PALETA_ACTUAL } from '../lib/persistencia'

function renderEscalas() {
  const resultado = render(
    <IdiomaProvider>
      <PaletasProvider>
        <EscalasTonales />
      </PaletasProvider>
    </IdiomaProvider>,
  )
  fireEvent.click(screen.getByRole('button', { name: 'Escalas tonales' }))
  return resultado
}

beforeEach(() => {
  localStorage.clear()
})

describe('EscalasTonales', () => {
  it('muestra una escala de 50 a 900 por cada color de la paleta', () => {
    renderEscalas()

    expect(
      screen.getByRole('heading', { name: 'Escalas tonales' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Base' })).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Complementario' }),
    ).toBeInTheDocument()
    expect(
      screen
        .getAllByRole('listitem')
        .filter((item) => item.getAttribute('aria-label')?.startsWith('Tono ')),
    ).toHaveLength(20)
  })

  it('incluye el hex, el texto recomendado y el contraste de cada tono', () => {
    renderEscalas()

    const claro = screen.getByLabelText(/^Tono 50: #F5C4C4, texto #000000/)
    const oscuro = screen.getByLabelText(/^Tono 900: #240000, texto #FFFFFF/)

    expect(claro).toHaveTextContent('50')
    expect(claro).toHaveTextContent('Aa')
    expect(claro.style.color).toBe('rgb(0, 0, 0)')
    expect(oscuro.style.backgroundColor).toBe('rgb(36, 0, 0)')
    expect(oscuro).toHaveAttribute('title', expect.stringContaining(':'))
  })

  it('muestra las escalas de los colores fijados extra', () => {
    localStorage.setItem(
      CLAVE_PALETA_ACTUAL,
      JSON.stringify({
        color: '#ff0000',
        armonia: 'complementario',
        fijados: ['#ff0000', null, '#00ff00'],
      }),
    )
    renderEscalas()

    expect(
      screen.getByRole('heading', { name: 'Color fijado 1' }),
    ).toBeInTheDocument()
    expect(
      screen
        .getAllByRole('listitem')
        .filter((item) => item.getAttribute('aria-label')?.startsWith('Tono ')),
    ).toHaveLength(30)
  })
})
