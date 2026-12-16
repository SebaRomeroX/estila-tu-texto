import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ComponentesMuestra } from './ComponentesMuestra'
import { VistaComponentes } from './VistaComponentes'
import { IdiomaProvider } from '../context/IdiomaProvider'
import { PaletasProvider } from '../context/PaletasProvider'

const PALETA = { color: '#ff0000', armonia: 'complementario' }

beforeEach(() => {
  localStorage.clear()
})

describe('ComponentesMuestra', () => {
  it('muestra botón, tarjeta, alerta y código con los roles de la paleta', () => {
    render(
      <IdiomaProvider>
        <ComponentesMuestra paleta={PALETA} />
      </IdiomaProvider>,
    )

    const boton = screen.getByRole('button', { name: 'Botón primario' })
    expect(boton).toHaveStyle({
      backgroundColor: '#00ffff',
      color: '#000000',
    })
    expect(
      screen.getByRole('button', { name: 'Botón secundario' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Tarjeta de ejemplo' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Alerta de ejemplo con el color de acento.'),
    ).toBeInTheDocument()
    expect(screen.getByText('--color-base: #FF0000;')).toBeInTheDocument()
  })
})

describe('VistaComponentes', () => {
  it('pinta los componentes con la paleta activa', () => {
    render(
      <IdiomaProvider>
        <PaletasProvider>
          <VistaComponentes />
        </PaletasProvider>
      </IdiomaProvider>,
    )

    expect(
      screen.getByRole('heading', { name: 'Componentes de muestra' }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        'La paleta aplicada a un botón, una tarjeta, una alerta y un bloque de código.',
      ),
    ).toBeInTheDocument()
  })
})
