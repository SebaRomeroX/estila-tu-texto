import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { ColoresPropios } from './ColoresPropios'
import { InputColor } from './InputColor'
import { EstilosProvider } from '../../context/EstilosProvider'
import { IdiomaProvider } from '../../context/IdiomaProvider'
import { PaletasProvider } from '../../context/PaletasProvider'
import { CLAVE_PALETAS } from '../../lib/persistencia'

function renderConPaletas(ui) {
  return render(
    <IdiomaProvider>
      <PaletasProvider>{ui}</PaletasProvider>
    </IdiomaProvider>,
  )
}

beforeEach(() => {
  localStorage.clear()
})

describe('ColoresPropios', () => {
  it('muestra los colores de la paleta activa y permite aplicarlos', () => {
    const alElegir = vi.fn()
    renderConPaletas(
      <ColoresPropios
        etiqueta='Color letra'
        colorActual='#ff0000'
        alElegir={alElegir}
      />,
    )

    fireEvent.click(
      screen.getByRole('button', { name: 'Usar #00FFFF en Color letra' }),
    )

    expect(alElegir).toHaveBeenCalledWith('#00ffff')
  })

  it('marca el color aplicado sin depender solo del tono', () => {
    renderConPaletas(
      <ColoresPropios
        etiqueta='Color letra'
        colorActual='#00FFFF'
        alElegir={() => {}}
      />,
    )

    expect(
      screen.getByRole('button', { name: 'Usar #00FFFF en Color letra' }),
    ).toHaveAttribute('aria-pressed', 'true')
    expect(
      screen.getByRole('button', { name: 'Usar #FF0000 en Color letra' }),
    ).toHaveAttribute('aria-pressed', 'false')
  })

  it('no ofrece colores de las paletas guardadas ni crea paletas', () => {
    localStorage.setItem(
      CLAVE_PALETAS,
      JSON.stringify([
        { nombre: 'Magenta', color: '#00ff00', armonia: 'complementario' },
      ]),
    )

    renderConPaletas(
      <ColoresPropios
        etiqueta='Color letra'
        colorActual='#ff0000'
        alElegir={() => {}}
      />,
    )

    expect(
      screen.queryByRole('button', { name: 'Usar #FF00FF en Color letra' }),
    ).not.toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: /Crear paleta nueva/ }),
    ).not.toBeInTheDocument()
  })
})

describe('InputColor', () => {
  it('aplica un color propio al campo de texto', () => {
    render(
      <IdiomaProvider>
        <EstilosProvider>
          <PaletasProvider>
            <InputColor elemento={{ label: 'Color letra', campo: 'color' }} />
          </PaletasProvider>
        </EstilosProvider>
      </IdiomaProvider>,
    )

    fireEvent.click(
      screen.getByRole('button', { name: 'Usar #00FFFF en Color letra' }),
    )

    expect(screen.getByLabelText('Color letra')).toHaveValue('#00ffff')
  })
})
