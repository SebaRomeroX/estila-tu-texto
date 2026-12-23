import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { IntercambioPaleta } from './IntercambioPaleta'
import { IdiomaProvider } from '../context/IdiomaProvider'
import { PaletasProvider } from '../context/PaletasProvider'
import { descargarCss, descargarJson, descargarScss } from '../lib/descargar'
import {
  generarCssOscuro,
  generarScss,
  generarTokensJson,
} from '../lib/intercambio'
import { CLAVE_PALETA_ACTUAL } from '../lib/persistencia'

vi.mock('../lib/descargar', () => ({
  descargarCss: vi.fn(),
  descargarJson: vi.fn(),
  descargarScss: vi.fn(),
}))

const PALETA = { color: '#ff0000', armonia: 'complementario' }

function renderIntercambio() {
  const resultado = render(
    <IdiomaProvider>
      <PaletasProvider>
        <IntercambioPaleta />
      </PaletasProvider>
    </IdiomaProvider>,
  )
  fireEvent.click(screen.getByRole('button', { name: 'Importar y exportar' }))
  return resultado
}

beforeEach(() => {
  localStorage.clear()
  vi.clearAllMocks()
})

describe('IntercambioPaleta', () => {
  it('avisa cuando el texto no tiene colores hex', () => {
    renderIntercambio()

    fireEvent.change(screen.getByLabelText('Colores o variables CSS'), {
      target: { value: 'sin colores' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Importar paleta' }))

    expect(
      screen.getByText('No se encontraron colores hex en el texto'),
    ).toBeInTheDocument()
  })

  it('importa una lista de hex y la aplica al borrador', () => {
    renderIntercambio()

    fireEvent.change(screen.getByLabelText('Colores o variables CSS'), {
      target: { value: '#FF0000, #00FF00' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Importar paleta' }))

    expect(
      screen.getByText('Paleta importada con 2 colores'),
    ).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(CLAVE_PALETA_ACTUAL))).toEqual({
      color: '#ff0000',
      armonia: 'complementario',
      fijados: [null, '#00ff00'],
    })
    expect(screen.getByLabelText('Colores o variables CSS')).toHaveValue('')
  })

  it('importa variables CSS con roles', () => {
    renderIntercambio()

    fireEvent.change(screen.getByLabelText('Colores o variables CSS'), {
      target: {
        value: '--color-base: #FF0000; --color-fondo: #00FF00;',
      },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Importar paleta' }))

    expect(JSON.parse(localStorage.getItem(CLAVE_PALETA_ACTUAL))).toMatchObject(
      {
        color: '#ff0000',
        roles: { fondo: 1 },
      },
    )
  })

  it('descarga JSON, SCSS y la variante oscura de la paleta activa', () => {
    renderIntercambio()

    fireEvent.click(screen.getByRole('button', { name: 'Descargar JSON' }))
    fireEvent.click(screen.getByRole('button', { name: 'Descargar SCSS' }))
    fireEvent.click(
      screen.getByRole('button', { name: 'Descargar CSS oscuro' }),
    )

    expect(descargarJson).toHaveBeenCalledWith(generarTokensJson(PALETA, 'es'))
    expect(descargarScss).toHaveBeenCalledWith(generarScss(PALETA, 'es'))
    expect(descargarCss).toHaveBeenCalledWith(
      generarCssOscuro(PALETA),
      'estila-tu-texto-oscuro.css',
    )
  })
})
