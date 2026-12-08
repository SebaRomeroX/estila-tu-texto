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

  it('crea una paleta nueva a partir del color actual', () => {
    renderConPaletas(
      <ColoresPropios
        etiqueta='Color letra'
        colorActual='#abcdef'
        alElegir={() => {}}
      />,
    )

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Crear paleta nueva con #ABCDEF',
      }),
    )

    const guardadas = JSON.parse(localStorage.getItem(CLAVE_PALETAS))
    expect(guardadas).toHaveLength(1)
    expect(guardadas[0]).toMatchObject({ color: '#abcdef' })
    expect(screen.getByRole('status')).toHaveTextContent(
      `Paleta «${guardadas[0].nombre}» creada`,
    )
  })

  it('no duplica la paleta al crear el mismo color dos veces', () => {
    renderConPaletas(
      <ColoresPropios
        etiqueta='Color letra'
        colorActual='#abcdef'
        alElegir={() => {}}
      />,
    )

    const crear = screen.getByRole('button', {
      name: 'Crear paleta nueva con #ABCDEF',
    })
    fireEvent.click(crear)
    fireEvent.click(crear)

    expect(JSON.parse(localStorage.getItem(CLAVE_PALETAS))).toHaveLength(1)
    expect(screen.getByRole('status')).toHaveTextContent(
      'Esa paleta ya está guardada',
    )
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
