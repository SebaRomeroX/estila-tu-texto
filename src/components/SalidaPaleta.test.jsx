import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { SalidaPaleta } from './SalidaPaleta'
import { descargarCss } from '../lib/descargar'
import { generatePaleta } from '../lib/generatePaleta'

vi.mock('../lib/descargar', () => ({ descargarCss: vi.fn() }))

const CODIGO = generatePaleta({ color: '#ff0000', armonia: 'complementario' })

beforeEach(() => {
  vi.clearAllMocks()
  // el mock global de clipboard no devuelve promesa: useCopiar la espera
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: vi.fn().mockResolvedValue(undefined) },
    configurable: true,
  })
})

describe('SalidaPaleta', () => {
  it('muestra el código CSS de la paleta activa', () => {
    render(<SalidaPaleta />)

    expect(
      screen.getByRole('heading', { name: 'Código de la paleta' }),
    ).toBeInTheDocument()
    expect(screen.getByText('CSS')).toBeInTheDocument()
    expect(document.querySelector('pre')?.textContent).toBe(CODIGO)
  })

  it('copia exactamente el código que muestra', async () => {
    render(<SalidaPaleta />)

    fireEvent.click(screen.getByRole('button', { name: 'Copiar CSS' }))

    await screen.findByText('CSS copiado al portapapeles')
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(CODIGO)
  })

  it('descarga el CSS de la paleta', () => {
    render(<SalidaPaleta />)

    fireEvent.click(screen.getByRole('button', { name: 'Descargar .css' }))

    expect(descargarCss).toHaveBeenCalledWith(CODIGO)
  })
})
